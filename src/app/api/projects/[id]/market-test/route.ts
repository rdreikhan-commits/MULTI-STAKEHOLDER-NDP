import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, assertProjectStageEditable } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

// M8.1: Market Test Scenario (Stage 6)
export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const path = `/api/projects/${id}/market-test`;
  const { session, errorResponse } = await requireAuth(["ROLE_UMKM"], "POST", path);
  if (errorResponse || !session) return errorResponse!;

  const stageCheck = await assertProjectStageEditable({
    projectId: id,
    stageNo: 6,
    actorId: session.userId,
    actorRole: session.roleCode,
    method: "POST",
    path,
  });
  if (stageCheck.errorResponse) return stageCheck.errorResponse;

  const { title, description, location, testPrice, unitQuota } = await req.json();
  const test = await prisma.conceptTest.create({
    data: {
      projectId: id,
      testType: "MARKET_TEST",
      title: String(title || "Skenario Uji Pasar Terbatas"),
      description: String(description || "Evaluasi penerimaan pasar batch terbatas."),
      questionnaireSchemaJson: JSON.stringify([
        { id: "quality", label: "Kualitas fisik produk (1–5)", type: "rating" },
        { id: "value", label: "Kesesuaian harga dengan nilai produk (1–5)", type: "rating" },
      ]),
      location: String(location || "Kabupaten Garut & Bandung"),
      testPrice: Number(testPrice || 0),
      unitQuota: Number(unitQuota || 50),
      isPublic: true,
      status: "OPEN",
      createdBy: session.userId,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "MARKET_TEST_CREATED",
    entityType: "CONCEPT_TEST",
    entityId: test.id,
    projectId: id,
    httpStatus: 201,
    method: "POST",
    path,
  });

  return NextResponse.json({ test }, { status: 201 });
}
