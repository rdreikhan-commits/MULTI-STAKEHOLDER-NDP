import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, forbidWithAudit } from "@/lib/rbac";
import { decryptFinancialField } from "@/lib/crypto";
import { logAudit } from "@/lib/audit";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { session, errorResponse } = await requireAuth(undefined, "GET", `/api/projects/${id}`);
  if (errorResponse || !session) return errorResponse!;

  const project = await prisma.npdProject.findUnique({
    where: { id },
    include: {
      owner: {
        select: {
          id: true,
          fullName: true,
          email: true,
          umkmProfile: true,
        },
      },
      stages: { orderBy: { stageNo: "asc" } },
      members: {
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              status: true,
              role: { select: { code: true, name: true } },
            },
          },
        },
      },
      gateHistory: { orderBy: { decidedAt: "desc" } },
      ideas: {
        where: { deletedAt: null },
        include: {
          author: { select: { id: true, fullName: true, role: { select: { code: true } } } },
          evaluations: true,
        },
        orderBy: { createdAt: "desc" },
      },
      screeningCriteria: { orderBy: { createdAt: "asc" } },
      concepts: { orderBy: { createdAt: "desc" } },
      conceptTests: { orderBy: { createdAt: "desc" } },
      supplierQuotes: {
        include: {
          supplier: { select: { id: true, fullName: true, stakeholderProfile: { select: { institutionName: true } } } },
          material: { select: { id: true, name: true, materialCode: true, unit: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      financials: true,
      sampleShipments: {
        include: {
          supplier: { select: { id: true, fullName: true } },
          material: { select: { id: true, name: true, materialCode: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      prototypes: { orderBy: { createdAt: "desc" } },
      labTests: { orderBy: { createdAt: "desc" } },
      events: { where: { deletedAt: null }, include: { registrations: true } },
      performanceMetric: true,
      forumThreads: {
        where: { deletedAt: null, threadType: "PROJECT_INTERNAL" },
        include: {
          author: { select: { fullName: true, role: { select: { code: true } } } },
          posts: {
            where: { deletedAt: null },
            include: { author: { select: { fullName: true, role: { select: { code: true } } } } },
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!project || project.deletedAt) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  const isOwner = project.ownerUmkmId === session.userId;
  const isMember = project.members.some((m) => m.userId === session.userId);
  const hasPublicCoCreation = project.conceptTests.some((t) => t.isPublic && t.status === "OPEN");

  // Strict Project-Based Access Control:
  // - Konsumen can view LAUNCHED products OR a sanitized Co-Creation preview if there is an open public survey (no financials/internal team!)
  // - UMKM cannot access another UMKM's private project
  // - Akademisi & Supplier must be invited/assigned members (unless project is LAUNCHED)
  if (
    session.roleCode === "ROLE_KONSUMEN" &&
    project.status !== "LAUNCHED" &&
    !hasPublicCoCreation
  ) {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "PROJECT_INTERNAL_ACCESS_DENIED",
      entityType: "NPD_PROJECT",
      entityId: id,
      projectId: id,
      httpStatus: 403,
      method: "GET",
      path: `/api/projects/${id}`,
      message: "Konsumen tidak memiliki akses ke ruang kerja internal proyek.",
    });
  }

  if (session.roleCode === "ROLE_UMKM" && !isOwner) {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "CROSS_UMKM_PROJECT_ACCESS_DENIED",
      entityType: "NPD_PROJECT",
      entityId: id,
      projectId: id,
      httpStatus: 403,
      method: "GET",
      path: `/api/projects/${id}`,
      message: "Anda hanya dapat mengakses proyek milik usaha Anda sendiri.",
    });
  }

  if (
    (session.roleCode === "ROLE_AKADEMISI" || session.roleCode === "ROLE_SUPPLIER") &&
    !isMember &&
    project.status !== "LAUNCHED"
  ) {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "UNASSIGNED_MEMBER_ACCESS_DENIED",
      entityType: "NPD_PROJECT",
      entityId: id,
      projectId: id,
      httpStatus: 403,
      method: "GET",
      path: `/api/projects/${id}`,
      message: "Anda belum diundang sebagai anggota proyek ini.",
    });
  }

  // Competitive isolation on supplier_quotes:
  // - ROLE_SUPPLIER only sees own quotes (`own`)
  // - ROLE_UMKM owner sees all quotes for this project
  // - Others see redacted count summary only
  const visibleQuotes = isOwner
    ? project.supplierQuotes
    : session.roleCode === "ROLE_SUPPLIER"
      ? project.supplierQuotes.filter((q) => q.supplierId === session.userId)
      : [];

  // AES-256-GCM Financial Confidentiality:
  // Decrypted numeric HPP/BEP/margin ONLY visible to ROLE_UMKM owner!
  // Hidden from Pemerintah [Adm], Supplier competitors, Akademisi, and Konsumen.
  let financialsView: Record<string, unknown> | null = null;
  if (project.financials) {
    let marketingStrategy = {};
    try {
      marketingStrategy = JSON.parse(project.financials.marketingStrategyJson || "{}");
    } catch {
      marketingStrategy = {};
    }

    if (isOwner && session.roleCode === "ROLE_UMKM") {
      financialsView = {
        id: project.financials.id,
        canViewEncrypted: true,
        hpp: decryptFinancialField(project.financials.hppEncrypted),
        bepUnits: decryptFinancialField(project.financials.bepUnitsEncrypted),
        sellingPrice: decryptFinancialField(project.financials.sellingPriceEncrypted),
        marginPercent: decryptFinancialField(project.financials.marginPercentEncrypted),
        costRiskNotes: decryptFinancialField(project.financials.costRiskNotesEncrypted),
        marketingStrategy,
      };
    } else {
      financialsView = {
        id: project.financials.id,
        canViewEncrypted: false,
        encryptionNotice:
          "Data finansial HPP, BEP, margin & risiko biaya dienkripsi AES-256-GCM dan dikunci khusus untuk UMKM pemilik proyek (tertutup bagi Pemerintah [Adm] & kompetitor).",
        marketingStrategy:
          session.roleCode === "ROLE_AKADEMISI" || session.roleCode === "ROLE_PEMERINTAH"
            ? marketingStrategy
            : undefined,
      };
    }
  }

  // Anonymized Feedback Aggregation (`agg`) — NEVER expose author_id / respondent identity
  const rawFeedbacks = await prisma.feedback.findMany({
    where: { projectId: project.id, deletedAt: null, moderatedStatus: "VISIBLE" },
    orderBy: { createdAt: "desc" },
  });

  const feedbackSummary = {
    totalResponses: rawFeedbacks.length,
    conceptResponses: rawFeedbacks.filter((f) => f.feedbackType === "CONCEPT_RESPONSE"),
    marketResponses: rawFeedbacks.filter((f) => f.feedbackType === "MARKET_RESPONSE"),
    postLaunchReviews: rawFeedbacks.filter((f) => f.feedbackType === "POST_LAUNCH_REVIEW"),
    mceSurveys: rawFeedbacks.filter((f) => f.feedbackType === "MCE_SURVEY"),
    avgConceptRating: (() => {
      const list = rawFeedbacks.filter((f) => f.feedbackType === "CONCEPT_RESPONSE" && f.rating);
      return list.length ? Number((list.reduce((a, b) => a + (b.rating ?? 0), 0) / list.length).toFixed(2)) : 0;
    })(),
    avgMarketRating: (() => {
      const list = rawFeedbacks.filter((f) => f.feedbackType === "MARKET_RESPONSE" && f.rating);
      return list.length ? Number((list.reduce((a, b) => a + (b.rating ?? 0), 0) / list.length).toFixed(2)) : 0;
    })(),
    marketConversionRate: (() => {
      const list = rawFeedbacks.filter((f) => f.feedbackType === "MARKET_RESPONSE");
      if (!list.length) return 0;
      const converted = list.filter((f) => f.convertedToBuy).length;
      return Number(((converted / list.length) * 100).toFixed(1));
    })(),
  };

  // Gate readiness checklist per stage (prevents blind fast-tracking)
  const totalWeight = project.screeningCriteria.reduce((s, c) => s + c.weightPercent, 0);
  const conceptResp = rawFeedbacks.filter((f) => f.feedbackType === "CONCEPT_RESPONSE");
  const conceptInterestPct = conceptResp.length
    ? Math.round((conceptResp.filter((r) => r.convertedToBuy).length / conceptResp.length) * 100)
    : 0;
  const marketResp = rawFeedbacks.filter((f) => f.feedbackType === "MARKET_RESPONSE");
  const marketAvg = marketResp.length
    ? marketResp.reduce((a, b) => a + (b.rating ?? 0), 0) / marketResp.length
    : 0;
  let hasMktStrategy = false;
  let positiveMargin = false;
  if (project.financials) {
    try {
      const mkt = JSON.parse(project.financials.marketingStrategyJson || "{}");
      hasMktStrategy = Boolean(mkt.segment && mkt.positioning);
    } catch {
      hasMktStrategy = false;
    }
    positiveMargin = Number(decryptFinancialField(project.financials.marginPercentEncrypted) || 0) > 0;
  }

  const gateChecklist: Record<number, { label: string; ok: boolean }[]> = {
    1: [{ label: "Minimal 1 ide produk tercatat", ok: project.ideas.length >= 1 }],
    2: [
      { label: "Total bobot kriteria = 100%", ok: Math.abs(totalWeight - 100) < 0.01 },
      { label: "Nilai kelayakan Akademisi ≥ 3.50/5", ok: project.ideas.some((i) => (i.weightedScore ?? 0) >= 3.5) },
      { label: "Verifikasi stok Supplier", ok: project.ideas.some((i) => i.supplyAvailable === true) },
      { label: "Tinjauan regulasi Pemerintah", ok: project.ideas.some((i) => Boolean(i.regulationNotes)) },
    ],
    3: [
      { label: "Dokumen konsep tersedia", ok: project.concepts.length >= 1 },
      { label: "Survei uji konsep Akademisi", ok: project.conceptTests.some((t) => t.testType === "CONCEPT_TEST") },
      { label: `Minat Konsumen ≥ 70% (${conceptInterestPct}%)`, ok: conceptResp.length >= 1 && conceptInterestPct >= 70 },
    ],
    4: [
      { label: "Strategi pemasaran Akademisi", ok: hasMktStrategy },
      { label: "Penawaran harga Supplier", ok: project.supplierQuotes.length >= 1 },
      { label: "Proyeksi margin positif UMKM", ok: positiveMargin },
    ],
    5: [
      { label: "Log prototipe UMKM tersedia", ok: project.prototypes.length >= 1 },
      {
        label: "Uji mutu lab Akademisi LULUS",
        ok: project.labTests.some((l) => l.recordType === "LAB_QUALITY_TEST" && l.resultStatus === "PASSED"),
      },
    ],
    6: [
      { label: "Skenario uji pasar dibuka", ok: project.conceptTests.some((t) => t.testType === "MARKET_TEST") },
      { label: `Rating Konsumen ≥ 3.5/5 (${marketAvg.toFixed(1)})`, ok: marketResp.length >= 1 && marketAvg >= 3.5 },
    ],
    7: [
      {
        label: "Izin lengkap diverifikasi Pemerintah",
        ok:
          ["LAUNCHED", "CLOSED"].includes(project.status) ||
          project.labTests.some(
            (l) =>
              ["HALAL_CHECKLIST", "SNI_CHECKLIST", "DISTRIBUTION_PERMIT"].includes(l.recordType) &&
              l.resultStatus === "PASSED"
          ),
      },
    ],
  };

  // Also fetch active verified stakeholders for team invitation dropdown (UMKM owner)
  const availableStakeholders = isOwner
    ? await prisma.user.findMany({
        where: {
          status: "ACTIVE",
          deletedAt: null,
          role: { code: { in: ["ROLE_AKADEMISI", "ROLE_SUPPLIER", "ROLE_PEMERINTAH"] } },
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          role: { select: { code: true, name: true } },
        },
      })
    : [];

  // Live Collaboration Activity Feed across all 5 stakeholders
  const collaborationFeed: {
    id: string;
    actorRole: string;
    actorName: string;
    summary: string;
    timestamp: Date;
  }[] = [];

  for (const idea of project.ideas.slice(0, 4)) {
    collaborationFeed.push({
      id: `idea-${idea.id}`,
      actorRole: idea.author?.role?.code || "ROLE_UMKM",
      actorName: idea.author?.fullName || "Anggota",
      summary: `Mengusulkan ide "${idea.title}"`,
      timestamp: idea.createdAt,
    });
  }
  for (const c of project.concepts.slice(0, 3)) {
    collaborationFeed.push({
      id: `concept-${c.id}`,
      actorRole: "ROLE_UMKM",
      actorName: project.owner.fullName,
      summary: `Menyusun konsep ${c.versionNo}: ${c.title}`,
      timestamp: c.createdAt,
    });
  }
  for (const s of project.sampleShipments.slice(0, 3)) {
    collaborationFeed.push({
      id: `ship-${s.id}`,
      actorRole: "ROLE_SUPPLIER",
      actorName: s.supplier?.fullName || "Supplier",
      summary: `Status sampel (${s.trackingNumber}): ${s.status}`,
      timestamp: s.updatedAt,
    });
  }
  for (const l of project.labTests.slice(0, 3)) {
    collaborationFeed.push({
      id: `lab-${l.id}`,
      actorRole: l.recordType === "LAB_QUALITY_TEST" ? "ROLE_AKADEMISI" : "ROLE_PEMERINTAH",
      actorName: l.recordType === "LAB_QUALITY_TEST" ? "Akademisi" : "Pemerintah",
      summary: `${l.title} → ${l.resultStatus}`,
      timestamp: l.updatedAt,
    });
  }
  for (const g of project.gateHistory.slice(0, 4)) {
    collaborationFeed.push({
      id: `gate-${g.id}`,
      actorRole: g.stageNo === 7 && g.decision === "PASS_GO" ? "ROLE_PEMERINTAH" : "ROLE_UMKM",
      actorName: g.stageNo === 7 && g.decision === "PASS_GO" ? "Pemerintah" : project.owner.fullName,
      summary: `Keputusan Gate ${g.stageNo}: ${g.decision}`,
      timestamp: g.decidedAt,
    });
  }
  collaborationFeed.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Sanitized Co-Creation payload for Konsumen (never expose internal financials, quotes, team, or internal chat)
  if (session.roleCode === "ROLE_KONSUMEN") {
    return NextResponse.json({
      isConsumerCoCreationView: true,
      project: {
        id: project.id,
        projectCode: project.projectCode,
        title: project.title,
        description: project.description,
        sector: project.sector,
        status: project.status,
        currentStageNo: project.currentStageNo,
        owner: { fullName: project.owner.fullName, umkmProfile: project.owner.umkmProfile },
        concepts: project.concepts,
        conceptTests: project.conceptTests.filter((t) => t.isPublic),
        feedbackSummary: {
          avgConceptRating: feedbackSummary.avgConceptRating,
          avgMarketRating: feedbackSummary.avgMarketRating,
          marketConversionRate: feedbackSummary.marketConversionRate,
          postLaunchReviews: feedbackSummary.postLaunchReviews.map((f) => ({
            id: f.id,
            rating: f.rating,
            comment: f.comment,
            createdAt: f.createdAt,
          })),
        },
      },
      gateChecklist: {},
      availableStakeholders: [],
      collaborationFeed: [],
      isOwner: false,
    });
  }

  return NextResponse.json({
    project: {
      ...project,
      supplierQuotes: visibleQuotes,
      totalQuotesCount: project.supplierQuotes.length,
      financials: financialsView,
      feedbackSummary: {
        ...feedbackSummary,
        // Strip respondentHash before sending to client
        conceptResponses: feedbackSummary.conceptResponses.map((f) => ({
          id: f.id,
          rating: f.rating,
          convertedToBuy: f.convertedToBuy,
          answersJson: f.answersJson,
          comment: f.comment,
          createdAt: f.createdAt,
        })),
        marketResponses: feedbackSummary.marketResponses.map((f) => ({
          id: f.id,
          rating: f.rating,
          convertedToBuy: f.convertedToBuy,
          answersJson: f.answersJson,
          comment: f.comment,
          createdAt: f.createdAt,
        })),
        postLaunchReviews: feedbackSummary.postLaunchReviews.map((f) => ({
          id: f.id,
          rating: f.rating,
          comment: f.comment,
          createdAt: f.createdAt,
        })),
        mceSurveys: feedbackSummary.mceSurveys.map((f) => ({
          id: f.id,
          respondentRole: f.respondentRole,
          rating: f.rating,
          answersJson: f.answersJson,
          createdAt: f.createdAt,
        })),
      },
    },
    availableStakeholders,
    gateChecklist,
    collaborationFeed: collaborationFeed.slice(0, 12),
    isOwner,
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { session, errorResponse } = await requireAuth(["ROLE_UMKM"], "PATCH", `/api/projects/${id}`);
  if (errorResponse || !session) return errorResponse!;

  const project = await prisma.npdProject.findUnique({ where: { id } });
  if (!project || project.deletedAt) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }
  if (project.ownerUmkmId !== session.userId) {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "PROJECT_UPDATE_NOT_OWNER",
      entityType: "NPD_PROJECT",
      entityId: id,
      projectId: id,
      httpStatus: 403,
      method: "PATCH",
      path: `/api/projects/${id}`,
      message: "Hanya UMKM pemilik proyek yang dapat mengubah konfigurasi proyek.",
    });
  }

  const body = await req.json();
  const updated = await prisma.npdProject.update({
    where: { id },
    data: {
      title: body.title ?? project.title,
      description: body.description ?? project.description,
      sector: body.sector ?? project.sector,
      initialBudget: body.initialBudget !== undefined ? Number(body.initialBudget) : project.initialBudget,
      status: body.status ?? project.status,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "PROJECT_UPDATED",
    entityType: "NPD_PROJECT",
    entityId: id,
    projectId: id,
    httpStatus: 200,
    method: "PATCH",
    path: `/api/projects/${id}`,
  });

  return NextResponse.json({ project: updated });
}
