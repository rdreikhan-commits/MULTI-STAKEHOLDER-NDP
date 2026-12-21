import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, forbidWithAudit } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

// M6.2, M8.2, M9.4: Supplier Quotes (Strict `own` isolation!)
export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const path = `/api/projects/${id}/quotes`;
  const { session, errorResponse } = await requireAuth(
    ["ROLE_UMKM", "ROLE_SUPPLIER"],
    "GET",
    path
  );
  if (errorResponse || !session) return errorResponse!;

  const project = await prisma.npdProject.findUnique({ where: { id } });
  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  if (session.roleCode === "ROLE_UMKM" && project.ownerUmkmId !== session.userId) {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "SUPPLIER_QUOTES_CROSS_UMKM_BLOCKED",
      entityType: "SUPPLIER_QUOTE",
      projectId: id,
      httpStatus: 403,
      method: "GET",
      path,
      message: "Anda hanya dapat melihat penawaran untuk proyek milik Anda.",
    });
  }

  // Competitive isolation: Supplier strictly sees ONLY `supplierId === session.userId`
  const quotes = await prisma.supplierQuote.findMany({
    where: {
      projectId: id,
      ...(session.roleCode === "ROLE_SUPPLIER" ? { supplierId: session.userId } : {}),
    },
    include: {
      supplier: { select: { id: true, fullName: true, stakeholderProfile: { select: { institutionName: true } } } },
      material: { select: { id: true, name: true, materialCode: true, unit: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ quotes });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const path = `/api/projects/${id}/quotes`;
  const { session, errorResponse } = await requireAuth(["ROLE_SUPPLIER"], "POST", path);
  if (errorResponse || !session) return errorResponse!;

  const body = await req.json();
  if (!body.unitPrice || !body.moq || !body.leadTimeDays) {
    return NextResponse.json({ error: "Harga satuan, MOQ, dan lead time wajib diisi." }, { status: 400 });
  }

  const quote = await prisma.supplierQuote.create({
    data: {
      projectId: id,
      supplierId: session.userId,
      materialId: body.materialId || null,
      quoteType: body.quoteType || "BUSINESS_ANALYSIS",
      unitPrice: Number(body.unitPrice),
      moq: Number(body.moq),
      leadTimeDays: Number(body.leadTimeDays),
      monthlyCapacity: body.monthlyCapacity ? Number(body.monthlyCapacity) : null,
      qualityGuarantee: body.qualityGuarantee || null,
      deliverySchedule: body.deliverySchedule || null,
      notes: body.notes || null,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "SUPPLIER_QUOTE_SUBMITTED",
    entityType: "SUPPLIER_QUOTE",
    entityId: quote.id,
    projectId: id,
    httpStatus: 201,
    method: "POST",
    path,
  });

  return NextResponse.json({ quote }, { status: 201 });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const path = `/api/projects/${id}/quotes`;
  const { session, errorResponse } = await requireAuth(["ROLE_UMKM"], "PATCH", path);
  if (errorResponse || !session) return errorResponse!;

  const project = await prisma.npdProject.findUnique({ where: { id } });
  if (!project || project.ownerUmkmId !== session.userId) {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "QUOTE_SELECTION_NOT_OWNER",
      entityType: "SUPPLIER_QUOTE",
      projectId: id,
      httpStatus: 403,
      method: "PATCH",
      path,
      message: "Hanya UMKM pemilik proyek yang dapat memilih penawaran pemasok.",
    });
  }

  const { quoteId, status } = await req.json();
  const updated = await prisma.supplierQuote.update({
    where: { id: quoteId },
    data: { status },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "SUPPLIER_QUOTE_STATUS_UPDATED",
    entityType: "SUPPLIER_QUOTE",
    entityId: quoteId,
    projectId: id,
    httpStatus: 200,
    method: "PATCH",
    path,
    details: { status },
  });

  return NextResponse.json({ quote: updated });
}
