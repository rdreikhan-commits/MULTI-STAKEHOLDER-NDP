import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, assertProjectStageEditable, forbidWithAudit } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

// M4.1: Set screening criteria (wajib total weight_percent = 100%)
export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const path = `/api/projects/${id}/screening`;
  const { session, errorResponse } = await requireAuth(["ROLE_UMKM"], "POST", path);
  if (errorResponse || !session) return errorResponse!;

  const stageCheck = await assertProjectStageEditable({
    projectId: id,
    stageNo: 2,
    actorId: session.userId,
    actorRole: session.roleCode,
    method: "POST",
    path,
  });
  if (stageCheck.errorResponse || !stageCheck.project) return stageCheck.errorResponse!;

  if (stageCheck.project.ownerUmkmId !== session.userId) {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "SCREENING_CRITERIA_NOT_OWNER",
      entityType: "SCREENING_CRITERIA",
      projectId: id,
      httpStatus: 403,
      method: "POST",
      path,
      message: "Hanya UMKM pemilik proyek yang dapat menetapkan bobot kriteria screening.",
    });
  }

  const { criteria } = await req.json();
  if (!Array.isArray(criteria) || criteria.length === 0) {
    return NextResponse.json({ error: "Daftar kriteria wajib diisi." }, { status: 400 });
  }

  const totalWeight = criteria.reduce((sum, c) => sum + Number(c.weightPercent || 0), 0);
  if (Math.abs(totalWeight - 100) > 0.01) {
    return NextResponse.json(
      {
        error: `Validasi Bisnis: Total bobot kriteria saat ini ${totalWeight}%. Total bobot wajib tepat 100%.`,
      },
      { status: 400 }
    );
  }

  await prisma.screeningCriterion.deleteMany({ where: { projectId: id } });
  const created = [];
  for (const c of criteria) {
    created.push(
      await prisma.screeningCriterion.create({
        data: {
          projectId: id,
          name: String(c.name).trim(),
          description: c.description ? String(c.description) : null,
          weightPercent: Number(c.weightPercent),
          createdBy: session.userId,
        },
      })
    );
  }

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "SCREENING_CRITERIA_UPDATED",
    entityType: "SCREENING_CRITERIA",
    projectId: id,
    httpStatus: 201,
    method: "POST",
    path,
    details: { count: created.length, totalWeight },
  });

  return NextResponse.json({ criteria: created }, { status: 201 });
}

// M4.5: Evaluate idea against criteria & compute weighted_score automatically
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const path = `/api/projects/${id}/screening`;
  const { session, errorResponse } = await requireAuth(
    ["ROLE_UMKM", "ROLE_AKADEMISI"],
    "PUT",
    path
  );
  if (errorResponse || !session) return errorResponse!;

  const stageCheck = await assertProjectStageEditable({
    projectId: id,
    stageNo: 2,
    actorId: session.userId,
    actorRole: session.roleCode,
    method: "PUT",
    path,
  });
  if (stageCheck.errorResponse) return stageCheck.errorResponse;

  const { ideaId, scores } = await req.json();
  // scores: [{ criterionId, score (1..5), notes }]
  if (!ideaId || !Array.isArray(scores)) {
    return NextResponse.json({ error: "ideaId dan daftar skor wajib diisi." }, { status: 400 });
  }

  const criteria = await prisma.screeningCriterion.findMany({ where: { projectId: id } });
  const totalWeight = criteria.reduce((sum, c) => sum + c.weightPercent, 0);
  if (Math.abs(totalWeight - 100) > 0.01) {
    return NextResponse.json({ error: "Total bobot kriteria proyek belum 100%." }, { status: 400 });
  }

  for (const s of scores) {
    const val = Number(s.score);
    if (val < 1 || val > 5) {
      return NextResponse.json({ error: "Skor tiap kriteria harus antara 1 hingga 5." }, { status: 400 });
    }
    await prisma.ideaEvaluation.upsert({
      where: {
        ideaId_criterionId_evaluatorId: {
          ideaId,
          criterionId: s.criterionId,
          evaluatorId: session.userId,
        },
      },
      update: { score: val, notes: s.notes || null },
      create: {
        ideaId,
        criterionId: s.criterionId,
        evaluatorId: session.userId,
        score: val,
        notes: s.notes || null,
      },
    });
  }

  // Recompute weighted score across all evaluations for this idea
  const allEvals = await prisma.ideaEvaluation.findMany({ where: { ideaId } });
  let weightedScore = 0;
  for (const c of criteria) {
    const evalsForC = allEvals.filter((e) => e.criterionId === c.id);
    if (evalsForC.length > 0) {
      const avgC = evalsForC.reduce((a, b) => a + b.score, 0) / evalsForC.length;
      weightedScore += avgC * (c.weightPercent / 100);
    }
  }
  weightedScore = Number(weightedScore.toFixed(2));

  const updatedIdea = await prisma.idea.update({
    where: { id: ideaId },
    data: {
      weightedScore,
      status: weightedScore >= 3.5 ? "APPROVED" : "SCREENING",
    },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "IDEA_WEIGHTED_SCORING_COMPUTED",
    entityType: "IDEA",
    entityId: ideaId,
    projectId: id,
    httpStatus: 200,
    method: "PUT",
    path,
    details: { weightedScore },
  });

  return NextResponse.json({ idea: updatedIdea, weightedScore });
}
