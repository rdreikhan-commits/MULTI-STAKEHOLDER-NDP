import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, assertProjectStageEditable } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

// M5.1 - M5.3: Concept docs, co-design specs, dynamic concept test questionnaire
export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const path = `/api/projects/${id}/concepts`;
  const { session, errorResponse } = await requireAuth(
    ["ROLE_UMKM", "ROLE_AKADEMISI", "ROLE_SUPPLIER"],
    "POST",
    path
  );
  if (errorResponse || !session) return errorResponse!;

  const stageCheck = await assertProjectStageEditable({
    projectId: id,
    stageNo: 3,
    actorId: session.userId,
    actorRole: session.roleCode,
    method: "POST",
    path,
  });
  if (stageCheck.errorResponse) return stageCheck.errorResponse;

  const body = await req.json();

  if (body.action === "CREATE_TEST") {
    if (!["ROLE_AKADEMISI", "ROLE_UMKM"].includes(session.roleCode)) {
      return NextResponse.json(
        { error: "Perancangan survei uji konsep hanya untuk Akademisi atau UMKM." },
        { status: 403 }
      );
    }
    const test = await prisma.conceptTest.create({
      data: {
        projectId: id,
        conceptId: body.conceptId || null,
        testType: "CONCEPT_TEST",
        title: String(body.title),
        description: String(body.description || "Survei uji konsep produk."),
        questionnaireSchemaJson:
          typeof body.questionnaireSchema === "string"
            ? body.questionnaireSchema
            : JSON.stringify(body.questionnaireSchema || []),
        isPublic: true,
        status: "OPEN",
        createdBy: session.userId,
      },
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "CONCEPT_TEST_CREATED",
      entityType: "CONCEPT_TEST",
      entityId: test.id,
      projectId: id,
      httpStatus: 201,
      method: "POST",
      path,
    });

    return NextResponse.json({ test }, { status: 201 });
  }

  const existingCount = await prisma.productConcept.count({ where: { projectId: id } });
  const concept = await prisma.productConcept.create({
    data: {
      projectId: id,
      versionNo: body.versionNo || `v${existingCount + 1}.0`,
      title: String(body.title),
      conceptSummary: String(body.conceptSummary),
      variantsJson:
        typeof body.variantsJson === "string"
          ? body.variantsJson
          : JSON.stringify(body.variants || []),
      technicalSpecs: String(body.technicalSpecs || ""),
      materialSpecs: String(body.materialSpecs || ""),
      authorId: session.userId,
      coDesignNotes: body.coDesignNotes || null,
      attachmentUrl: body.attachmentUrl || null,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "PRODUCT_CONCEPT_CREATED",
    entityType: "PRODUCT_CONCEPT",
    entityId: concept.id,
    projectId: id,
    httpStatus: 201,
    method: "POST",
    path,
    details: { versionNo: concept.versionNo },
  });

  return NextResponse.json({ concept }, { status: 201 });
}
