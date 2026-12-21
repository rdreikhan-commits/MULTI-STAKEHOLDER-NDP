import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, assertProjectStageEditable } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

export async function GET(req: Request) {
  const { errorResponse } = await requireAuth(undefined, "GET", "/api/ideas");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("projectId");

  const ideas = await prisma.idea.findMany({
    where: {
      deletedAt: null,
      ...(projectId ? { projectId } : {}),
    },
    include: {
      author: { select: { id: true, fullName: true, role: { select: { code: true, name: true } } } },
      project: { select: { id: true, projectCode: true, title: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ ideas });
}

export async function POST(req: Request) {
  // Matriks RBAC M3 (Ideasi & Riset): Pemerintah hanya Read (R), tidak mengajukan ide produk
  const { session, errorResponse } = await requireAuth(
    ["ROLE_UMKM", "ROLE_AKADEMISI", "ROLE_KONSUMEN", "ROLE_SUPPLIER"],
    "POST",
    "/api/ideas"
  );
  if (errorResponse || !session) return errorResponse!;

  try {
    const { projectId, sourceType, title, description, targetSegment, materialRef, attachmentUrl } =
      await req.json();
    if (!title || !description) {
      return NextResponse.json({ error: "Judul dan deskripsi ide wajib diisi." }, { status: 400 });
    }

    if (projectId) {
      const check = await assertProjectStageEditable({
        projectId,
        stageNo: 1,
        actorId: session.userId,
        actorRole: session.roleCode,
        method: "POST",
        path: "/api/ideas",
      });
      if (check.errorResponse) return check.errorResponse;
    }

    const idea = await prisma.idea.create({
      data: {
        projectId: projectId || null,
        authorId: session.userId,
        sourceType: sourceType || "COCREATION",
        title: String(title).trim(),
        description: String(description).trim(),
        targetSegment: targetSegment || null,
        materialRef: materialRef || null,
        attachmentUrl: attachmentUrl || null,
        status: "SUBMITTED",
      },
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "IDEA_CREATED",
      entityType: "IDEA",
      entityId: idea.id,
      projectId: projectId || null,
      httpStatus: 201,
      method: "POST",
      path: "/api/ideas",
    });

    return NextResponse.json({ idea }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal menyimpan ide." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  // Matriks RBAC M4: Konsumen hanya Read (R) pada penyaringan ide
  const { session, errorResponse } = await requireAuth(
    ["ROLE_UMKM", "ROLE_AKADEMISI", "ROLE_SUPPLIER", "ROLE_PEMERINTAH"],
    "PATCH",
    "/api/ideas"
  );
  if (errorResponse || !session) return errorResponse!;

  try {
    const { ideaId, rdFeasibilityScore, rdNotes, supplyAvailable, supplyNotes, regulationNotes, status } =
      await req.json();

    const idea = await prisma.idea.findUnique({ where: { id: ideaId } });
    if (!idea) {
      return NextResponse.json({ error: "Ide tidak ditemukan." }, { status: 404 });
    }

    const nextSupplyAvail =
      supplyAvailable !== undefined ? Boolean(supplyAvailable) : idea.supplyAvailable;
    const nextRegNotes = regulationNotes !== undefined ? regulationNotes : idea.regulationNotes;

    const supplyRisk = nextSupplyAvail === false;
    const regRisk =
      typeof nextRegNotes === "string" &&
      (nextRegNotes.toLowerCase().includes("risiko") ||
        nextRegNotes.toLowerCase().includes("belum") ||
        nextRegNotes.toLowerCase().includes("larang"));

    const riskFlag =
      supplyRisk && regRisk
        ? "DUAL_RISK"
        : supplyRisk
          ? "SUPPLY_RISK"
          : regRisk
            ? "REGULATION_RISK"
            : "NONE";

    const updated = await prisma.idea.update({
      where: { id: ideaId },
      data: {
        rdFeasibilityScore:
          rdFeasibilityScore !== undefined && session.roleCode === "ROLE_AKADEMISI"
            ? Number(rdFeasibilityScore)
            : idea.rdFeasibilityScore,
        rdNotes: rdNotes !== undefined ? rdNotes : idea.rdNotes,
        supplyAvailable: nextSupplyAvail,
        supplyNotes: supplyNotes !== undefined ? supplyNotes : idea.supplyNotes,
        regulationNotes: nextRegNotes,
        riskFlag,
        status: status ?? idea.status,
      },
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "IDEA_UPDATED_SCREENING_INPUT",
      entityType: "IDEA",
      entityId: ideaId,
      projectId: idea.projectId,
      httpStatus: 200,
      method: "PATCH",
      path: "/api/ideas",
      details: { riskFlag },
    });

    return NextResponse.json({ idea: updated });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal memperbarui tinjauan ide." }, { status: 500 });
  }
}
