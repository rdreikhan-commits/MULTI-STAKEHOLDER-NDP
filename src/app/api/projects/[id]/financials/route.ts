import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, assertProjectStageEditable, forbidWithAudit } from "@/lib/rbac";
import { encryptFinancialField } from "@/lib/crypto";
import { logAudit } from "@/lib/audit";

// M6.1 & M6.3: Marketing strategy (Akademisi/UMKM) + AES-256-GCM Encrypted Financials (UMKM Owner ONLY)
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const path = `/api/projects/${id}/financials`;
  const { session, errorResponse } = await requireAuth(
    ["ROLE_UMKM", "ROLE_AKADEMISI"],
    "PUT",
    path
  );
  if (errorResponse || !session) return errorResponse!;

  const stageCheck = await assertProjectStageEditable({
    projectId: id,
    stageNo: 4,
    actorId: session.userId,
    actorRole: session.roleCode,
    method: "PUT",
    path,
  });
  if (stageCheck.errorResponse || !stageCheck.project) return stageCheck.errorResponse!;

  const body = await req.json();
  const isOwner = stageCheck.project.ownerUmkmId === session.userId;

  if (body.marketingStrategy !== undefined && session.roleCode !== "ROLE_AKADEMISI") {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "MARKETING_STRATEGY_ROLE_BLOCKED",
      entityType: "PROJECT_FINANCIAL",
      projectId: id,
      httpStatus: 403,
      method: "PUT",
      path,
      message: "Strategi pemasaran disusun oleh Akademisi pendamping.",
    });
  }

  if (body.hpp !== undefined || body.bepUnits !== undefined || body.sellingPrice !== undefined) {
    if (!isOwner || session.roleCode !== "ROLE_UMKM") {
      return forbidWithAudit({
        actorId: session.userId,
        actorRole: session.roleCode,
        action: "FINANCIAL_ENCRYPTION_MUTATION_BLOCKED",
        entityType: "PROJECT_FINANCIAL",
        projectId: id,
        httpStatus: 403,
        method: "PUT",
        path,
        message: "Kalkulator HPP/BEP/Margin hanya boleh diisi oleh UMKM pemilik proyek.",
      });
    }
  }

  const existing = await prisma.projectFinancial.findUnique({ where: { projectId: id } });

  const hppVal = body.hpp !== undefined ? String(body.hpp) : undefined;
  const bepVal = body.bepUnits !== undefined ? String(body.bepUnits) : undefined;
  const sellVal = body.sellingPrice !== undefined ? String(body.sellingPrice) : undefined;
  const marginVal = body.marginPercent !== undefined ? String(body.marginPercent) : undefined;
  const riskVal = body.costRiskNotes !== undefined ? String(body.costRiskNotes) : undefined;

  const updated = await prisma.projectFinancial.upsert({
    where: { projectId: id },
    update: {
      ...(hppVal !== undefined ? { hppEncrypted: encryptFinancialField(hppVal) } : {}),
      ...(bepVal !== undefined ? { bepUnitsEncrypted: encryptFinancialField(bepVal) } : {}),
      ...(sellVal !== undefined ? { sellingPriceEncrypted: encryptFinancialField(sellVal) } : {}),
      ...(marginVal !== undefined ? { marginPercentEncrypted: encryptFinancialField(marginVal) } : {}),
      ...(riskVal !== undefined ? { costRiskNotesEncrypted: encryptFinancialField(riskVal) } : {}),
      ...(body.marketingStrategy !== undefined
        ? { marketingStrategyJson: JSON.stringify(body.marketingStrategy) }
        : {}),
      updatedBy: session.userId,
    },
    create: {
      projectId: id,
      hppEncrypted: encryptFinancialField(hppVal ?? "0"),
      bepUnitsEncrypted: encryptFinancialField(bepVal ?? "0"),
      sellingPriceEncrypted: encryptFinancialField(sellVal ?? "0"),
      marginPercentEncrypted: encryptFinancialField(marginVal ?? "0"),
      costRiskNotesEncrypted: encryptFinancialField(riskVal ?? "-"),
      marketingStrategyJson: JSON.stringify(body.marketingStrategy ?? {}),
      updatedBy: session.userId,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "PROJECT_FINANCIAL_OR_STRATEGY_SAVED",
    entityType: "PROJECT_FINANCIAL",
    entityId: updated.id,
    projectId: id,
    httpStatus: 200,
    method: "PUT",
    path,
    details: { encryptedFieldsUpdated: Boolean(hppVal || existing) },
  });

  return NextResponse.json({ ok: true, id: updated.id });
}
