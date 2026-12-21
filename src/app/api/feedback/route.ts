import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { hashRespondentId } from "@/lib/crypto";
import { logAudit } from "@/lib/audit";

export async function GET(req: Request) {
  const { session, errorResponse } = await requireAuth(undefined, "GET", "/api/feedback");
  if (errorResponse || !session) return errorResponse!;

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("projectId");
  const feedbackType = searchParams.get("feedbackType");

  const where: Record<string, unknown> = { deletedAt: null };
  if (projectId) where.projectId = projectId;
  if (feedbackType) where.feedbackType = feedbackType;
  if (session.roleCode !== "ROLE_PEMERINTAH") {
    where.moderatedStatus = "VISIBLE";
  }

  const feedbacks = await prisma.feedback.findMany({
    where,
    include: {
      project: { select: { id: true, projectCode: true, title: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const myHash = hashRespondentId(session.userId);
  const myFeedbacks = await prisma.feedback.findMany({
    where: {
      respondentHash: myHash,
      deletedAt: null,
    },
    select: {
      projectId: true,
      conceptTestId: true,
      feedbackType: true,
      answersJson: true,
      rating: true,
      convertedToBuy: true,
      comment: true,
      createdAt: true,
    },
  });

  const mySubmittedConceptTestIds = Array.from(
    new Set(
      myFeedbacks
        .filter((f) => f.conceptTestId && (f.feedbackType === "CONCEPT_RESPONSE" || f.feedbackType === "MARKET_RESPONSE"))
        .map((f) => f.conceptTestId as string)
    )
  );
  const mySubmittedMceProjectIds = Array.from(
    new Set(
      myFeedbacks
        .filter((f) => f.projectId && f.feedbackType === "MCE_SURVEY")
        .map((f) => f.projectId as string)
    )
  );
  const myMceResponses = myFeedbacks
    .filter((f) => f.projectId && f.feedbackType === "MCE_SURVEY")
    .map((f) => ({
      projectId: f.projectId as string,
      answersJson: f.answersJson,
      createdAt: f.createdAt,
    }));

  // Also return open surveys (CONCEPT_TEST / MARKET_TEST)
  const openTests = await prisma.conceptTest.findMany({
    where: { status: "OPEN", isPublic: true },
    include: {
      project: { select: { id: true, projectCode: true, title: true, currentStageNo: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    // Anonymized projection (never expose respondentHash / user id)
    feedbacks: feedbacks.map((f) => ({
      id: f.id,
      projectId: f.projectId,
      project: f.project,
      conceptTestId: f.conceptTestId,
      feedbackType: f.feedbackType,
      respondentRole: f.respondentRole,
      rating: f.rating,
      convertedToBuy: f.convertedToBuy,
      answersJson: f.answersJson,
      comment: f.comment,
      moderatedStatus: f.moderatedStatus,
      moderationReason: f.moderationReason,
      createdAt: f.createdAt,
    })),
    openTests,
    mySubmittedConceptTestIds,
    mySubmittedMceProjectIds,
    myMceResponses,
  });
}

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(undefined, "POST", "/api/feedback");
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await req.json();
    const { projectId, conceptTestId, feedbackType, rating, convertedToBuy, answers, comment } = body;

    const allowedTypes = ["CONCEPT_RESPONSE", "MARKET_RESPONSE", "POST_LAUNCH_REVIEW", "MCE_SURVEY"];
    if (!allowedTypes.includes(feedbackType)) {
      return NextResponse.json({ error: "Jenis feedback tidak valid." }, { status: 400 });
    }

    const respondentHash = hashRespondentId(session.userId);

    // Kunci 1x pengiriman per user per proyek (MCE_SURVEY) atau per uji konsep/pasar (kecuali proyek/survei lainnya)
    if (feedbackType === "MCE_SURVEY") {
      if (!projectId) {
        return NextResponse.json({ error: "Pilih proyek terlebih dahulu untuk survei MCE." }, { status: 400 });
      }
      const existingMce = await prisma.feedback.findFirst({
        where: {
          projectId: String(projectId),
          feedbackType: "MCE_SURVEY",
          respondentHash,
          deletedAt: null,
        },
      });
      if (existingMce) {
        return NextResponse.json(
          { error: "Survei MCE untuk proyek ini sudah dikirim dan terkunci. Silakan pilih proyek lainnya." },
          { status: 409 }
        );
      }
    }

    if ((feedbackType === "CONCEPT_RESPONSE" || feedbackType === "MARKET_RESPONSE") && conceptTestId) {
      const existingTest = await prisma.feedback.findFirst({
        where: {
          conceptTestId: String(conceptTestId),
          feedbackType,
          respondentHash,
          deletedAt: null,
        },
      });
      if (existingTest) {
        return NextResponse.json(
          { error: "Anda sudah mengisi survei ini dan respons sudah terkunci." },
          { status: 409 }
        );
      }
    }

    const fb = await prisma.feedback.create({
      data: {
        projectId: projectId || null,
        conceptTestId: conceptTestId || null,
        feedbackType,
        respondentHash,
        respondentRole: session.roleCode,
        rating: rating ? Number(rating) : null,
        convertedToBuy: convertedToBuy !== undefined ? Boolean(convertedToBuy) : null,
        answersJson: typeof answers === "string" ? answers : JSON.stringify(answers || {}),
        comment: comment ? String(comment).trim() : null,
      },
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: `FEEDBACK_SUBMITTED_${feedbackType}`,
      entityType: "FEEDBACK",
      entityId: fb.id,
      projectId: projectId || null,
      httpStatus: 201,
      method: "POST",
      path: "/api/feedback",
    });

    return NextResponse.json({ id: fb.id, message: "Umpan balik tersimpan secara anonim." }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal mengirim survei/ulasan." }, { status: 500 });
  }
}

// M10.4: Moderasi ulasan publik oleh Pemerintah [Adm] (soft delete `mod` + alasan wajib)
export async function PATCH(req: Request) {
  const { session, errorResponse } = await requireAuth(["ROLE_PEMERINTAH"], "PATCH", "/api/feedback");
  if (errorResponse || !session) return errorResponse!;

  const { feedbackId, reason } = await req.json();
  if (!reason || String(reason).trim().length < 5) {
    return NextResponse.json({ error: "Alasan moderasi wajib diisi (minimal 5 karakter)." }, { status: 400 });
  }

  const updated = await prisma.feedback.update({
    where: { id: feedbackId },
    data: {
      moderatedStatus: "MODERATED",
      moderationReason: String(reason).trim(),
      moderatedBy: session.userId,
      deletedAt: new Date(),
    },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "FEEDBACK_MODERATED_SOFT_DELETE",
    entityType: "FEEDBACK",
    entityId: updated.id,
    projectId: updated.projectId,
    httpStatus: 200,
    method: "PATCH",
    path: "/api/feedback",
    details: { reason },
  });

  return NextResponse.json({ ok: true });
}
