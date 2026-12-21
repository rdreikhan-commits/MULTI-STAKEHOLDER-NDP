import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, forbidWithAudit } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";
import { NPD_STAGES_META, PLS_SEM_EMPIRICAL_MODEL, DISSERTATION_MODEL_H1_H6 } from "@/lib/constants";

// M11.1 - M11.4: Kinerja NPD, MCE Survey Index & Macro Ecosystem Dashboard (agg)
export async function GET() {
  const { errorResponse } = await requireAuth(undefined, "GET", "/api/analytics");
  if (errorResponse) return errorResponse;

  const projects = await prisma.npdProject.findMany({
    where: { deletedAt: null },
    include: {
      stages: true,
      performanceMetric: true,
      ideas: { where: { deletedAt: null } },
      labTests: true,
    },
  });

  // Count projects by stage & sector (anonymized agg)
  const stageCounts = NPD_STAGES_META.map((s) => ({
    stageNo: s.stageNo,
    name: s.shortName,
    activeCount: projects.filter((p) => p.currentStageNo === s.stageNo && p.status !== "ARCHIVED").length,
    completedCount: projects.filter((p) =>
      p.stages.some((st) => st.stageNo === s.stageNo && st.status === "COMPLETED")
    ).length,
  }));

  const sectorMap = new Map<string, number>();
  for (const p of projects) {
    sectorMap.set(p.sector, (sectorMap.get(p.sector) || 0) + 1);
  }
  const sectorDistribution = Array.from(sectorMap.entries()).map(([sector, count]) => ({
    sector,
    count,
  }));

  const metrics = await prisma.npdPerformanceMetric.findMany({
    include: { project: { select: { id: true, projectCode: true, title: true, status: true } } },
  });

  const avgDimensions = metrics.length
    ? {
        timeToMarket: Number(
          (metrics.reduce((a, b) => a + b.scoreTimeToMarket, 0) / metrics.length).toFixed(2)
        ),
        costEfficiency: Number(
          (metrics.reduce((a, b) => a + b.scoreCostEfficiency, 0) / metrics.length).toFixed(2)
        ),
        productQuality: Number(
          (metrics.reduce((a, b) => a + b.scoreProductQuality, 0) / metrics.length).toFixed(2)
        ),
        marketAcceptance: Number(
          (metrics.reduce((a, b) => a + b.scoreMarketAcceptance, 0) / metrics.length).toFixed(2)
        ),
        overallNpdScore: Number(
          (metrics.reduce((a, b) => a + b.overallNpdScore, 0) / metrics.length).toFixed(2)
        ),
      }
    : {
        timeToMarket: 0,
        costEfficiency: 0,
        productQuality: 0,
        marketAcceptance: 0,
        overallNpdScore: 0,
      };

  // MCE Survey Aggregated Index (without author_id or PII)
  const mceSurveys = await prisma.feedback.findMany({
    where: { feedbackType: "MCE_SURVEY", deletedAt: null, moderatedStatus: "VISIBLE" },
  });

  const mceTotals = { coordination: 0, communication: 0, trust: 0, knowledge_sharing: 0, satisfaction: 0 };
  let mceCount = 0;
  for (const s of mceSurveys) {
    try {
      const ans = JSON.parse(s.answersJson || "{}");
      mceTotals.coordination += Number(ans.coordination || 0);
      mceTotals.communication += Number(ans.communication || 0);
      mceTotals.trust += Number(ans.trust || 0);
      mceTotals.knowledge_sharing += Number(ans.knowledge_sharing || 0);
      mceTotals.satisfaction += Number(ans.satisfaction || 0);
      mceCount += 1;
    } catch {
      // skip malformed
    }
  }

  const mceDimensions = mceCount
    ? {
        coordination: Number((mceTotals.coordination / mceCount).toFixed(2)),
        communication: Number((mceTotals.communication / mceCount).toFixed(2)),
        trust: Number((mceTotals.trust / mceCount).toFixed(2)),
        knowledgeSharing: Number((mceTotals.knowledge_sharing / mceCount).toFixed(2)),
        satisfaction: Number((mceTotals.satisfaction / mceCount).toFixed(2)),
        avgIndex: Number(
          (
            (mceTotals.coordination +
              mceTotals.communication +
              mceTotals.trust +
              mceTotals.knowledge_sharing +
              mceTotals.satisfaction) /
            (mceCount * 5)
          ).toFixed(2)
        ),
        respondentCount: mceCount,
      }
    : {
        coordination: 0,
        communication: 0,
        trust: 0,
        knowledgeSharing: 0,
        satisfaction: 0,
        avgIndex: 0,
        respondentCount: 0,
      };

  const allIdeas = await prisma.idea.findMany({
    where: { deletedAt: null },
    select: {
      sourceType: true,
      rdFeasibilityScore: true,
      weightedScore: true,
      status: true,
    },
  });

  const sourceGroups = new Map<string, { count: number; rdSum: number; rdCnt: number; wSum: number; wCnt: number; approved: number }>();
  for (const i of allIdeas) {
    const g = sourceGroups.get(i.sourceType) || { count: 0, rdSum: 0, rdCnt: 0, wSum: 0, wCnt: 0, approved: 0 };
    g.count += 1;
    if (i.rdFeasibilityScore !== null) {
      g.rdSum += i.rdFeasibilityScore;
      g.rdCnt += 1;
    }
    if (i.weightedScore !== null) {
      g.wSum += i.weightedScore;
      g.wCnt += 1;
    }
    if (i.status === "APPROVED") g.approved += 1;
    sourceGroups.set(i.sourceType, g);
  }

  const innovationClusters = Array.from(sourceGroups.entries()).map(([sourceType, g]) => ({
    sourceType,
    totalIdeas: g.count,
    approvedIdeas: g.approved,
    avgRdScore: g.rdCnt ? Number((g.rdSum / g.rdCnt).toFixed(2)) : 0,
    avgWeightedScore: g.wCnt ? Number((g.wSum / g.wCnt).toFixed(2)) : 0,
  }));

  const pilotDataset = projects.map((p) => ({
    projectCode: p.projectCode,
    title: p.title,
    sector: p.sector,
    status: p.status,
    currentStageNo: p.currentStageNo,
    ideaCount: p.ideas.length,
    timeToMarketDays: p.performanceMetric?.timeToMarketDays ?? null,
    scoreTimeToMarket: p.performanceMetric?.scoreTimeToMarket ?? null,
    scoreCostEfficiency: p.performanceMetric?.scoreCostEfficiency ?? null,
    scoreProductQuality: p.performanceMetric?.scoreProductQuality ?? null,
    scoreMarketAcceptance: p.performanceMetric?.scoreMarketAcceptance ?? null,
    overallNpdScore: p.performanceMetric?.overallNpdScore ?? null,
    mceAvgIndex: p.performanceMetric?.mceAvgIndex ?? null,
    hasInnovationCert:
      ["LAUNCHED", "CLOSED"].includes(p.status) ||
      p.labTests.some((l) => l.recordType === "INNOVATION_CERTIFICATE"),
  }));

  return NextResponse.json({
    macroSummary: {
      totalProjects: projects.length,
      activeProjects: projects.filter((p) => p.status === "ACTIVE").length,
      launchedProjects: projects.filter((p) => p.status === "LAUNCHED").length,
      archivedProjects: projects.filter((p) => p.status === "ARCHIVED").length,
      stageCounts,
      sectorDistribution,
      avgDimensions,
      mceDimensions,
    },
    projectMetrics: metrics,
    innovationClusters,
    pilotDataset,
    empiricalReference: PLS_SEM_EMPIRICAL_MODEL,
    modelStructure: DISSERTATION_MODEL_H1_H6,
  });
}

// M11.1: Save 4 dimensions of Project NPD Performance (ROLE_UMKM owner only)
export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(["ROLE_UMKM"], "POST", "/api/analytics");
  if (errorResponse || !session) return errorResponse!;

  const body = await req.json();
  const project = await prisma.npdProject.findUnique({ where: { id: body.projectId } });
  if (!project || project.ownerUmkmId !== session.userId) {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "NPD_PERFORMANCE_NOT_OWNER",
      entityType: "NPD_PERFORMANCE_METRIC",
      projectId: body.projectId,
      httpStatus: 403,
      method: "POST",
      path: "/api/analytics",
      message: "Hanya UMKM pemilik proyek yang dapat mengisi evaluasi kinerja NPD proyek.",
    });
  }

  const s1 = Number(body.scoreTimeToMarket);
  const s2 = Number(body.scoreCostEfficiency);
  const s3 = Number(body.scoreProductQuality);
  const s4 = Number(body.scoreMarketAcceptance);
  const overall = Number(((s1 + s2 + s3 + s4) / 4).toFixed(2));

  // Compute live MCE avg index for this project if available
  const mceRows = await prisma.feedback.findMany({
    where: { projectId: project.id, feedbackType: "MCE_SURVEY", deletedAt: null },
  });
  let mceAvg = 0;
  if (mceRows.length > 0) {
    let sum = 0;
    let cnt = 0;
    for (const r of mceRows) {
      const a = JSON.parse(r.answersJson || "{}");
      const vals = [a.coordination, a.communication, a.trust, a.knowledge_sharing, a.satisfaction].map(Number);
      sum += vals.reduce((x, y) => x + y, 0);
      cnt += vals.length;
    }
    mceAvg = Number((sum / cnt).toFixed(2));
  }

  const metric = await prisma.npdPerformanceMetric.upsert({
    where: { projectId: project.id },
    update: {
      timeToMarketDays: Number(body.timeToMarketDays || 120),
      scoreTimeToMarket: s1,
      scoreCostEfficiency: s2,
      scoreProductQuality: s3,
      scoreMarketAcceptance: s4,
      overallNpdScore: overall,
      mceAvgIndex: mceAvg || Number(body.mceAvgIndex || 4.5),
      summaryNotes: body.summaryNotes || null,
    },
    create: {
      projectId: project.id,
      evaluatedBy: session.userId,
      timeToMarketDays: Number(body.timeToMarketDays || 120),
      scoreTimeToMarket: s1,
      scoreCostEfficiency: s2,
      scoreProductQuality: s3,
      scoreMarketAcceptance: s4,
      overallNpdScore: overall,
      mceAvgIndex: mceAvg || Number(body.mceAvgIndex || 4.5),
      summaryNotes: body.summaryNotes || null,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "NPD_PERFORMANCE_EVALUATED",
    entityType: "NPD_PERFORMANCE_METRIC",
    entityId: metric.id,
    projectId: project.id,
    httpStatus: 200,
    method: "POST",
    path: "/api/analytics",
    details: { overallNpdScore: overall, mceAvgIndex: metric.mceAvgIndex },
  });

  return NextResponse.json({ metric });
}
