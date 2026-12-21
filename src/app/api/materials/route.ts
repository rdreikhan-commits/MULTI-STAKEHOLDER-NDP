import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, forbidWithAudit } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

export async function GET(req: Request) {
  const { session, errorResponse } = await requireAuth(undefined, "GET", "/api/materials");
  if (errorResponse || !session) return errorResponse!;

  const { searchParams } = new URL(req.url);
  const mineOnly = searchParams.get("mine") === "true";

  const materials = await prisma.rawMaterial.findMany({
    where: {
      deletedAt: null,
      ...(mineOnly && session.roleCode === "ROLE_SUPPLIER" ? { supplierId: session.userId } : {}),
    },
    include: {
      supplier: {
        select: {
          id: true,
          fullName: true,
          stakeholderProfile: { select: { institutionName: true, districtRegency: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ materials });
}

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(["ROLE_SUPPLIER"], "POST", "/api/materials");
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await req.json();
    if (!body.name || !body.category || !body.unit || !body.unitPriceEst) {
      return NextResponse.json({ error: "Nama material, kategori, satuan, dan estimasi harga wajib diisi." }, { status: 400 });
    }

    const materialCode = body.materialCode || `MAT-GRT-${Date.now().toString().slice(-4)}`;
    const material = await prisma.rawMaterial.create({
      data: {
        supplierId: session.userId,
        materialCode,
        name: String(body.name).trim(),
        category: String(body.category),
        specifications: String(body.specifications || "-"),
        unit: String(body.unit),
        minOrderQty: Number(body.minOrderQty || 50),
        unitPriceEst: Number(body.unitPriceEst),
        leadTimeDays: Number(body.leadTimeDays || 7),
        stockStatus: String(body.stockStatus || "AVAILABLE"),
        isEcoCertified: Boolean(body.isEcoCertified),
      },
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "RAW_MATERIAL_CREATED",
      entityType: "RAW_MATERIAL",
      entityId: material.id,
      httpStatus: 201,
      method: "POST",
      path: "/api/materials",
    });

    return NextResponse.json({ material }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal menambahkan material." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const { session, errorResponse } = await requireAuth(["ROLE_SUPPLIER"], "PATCH", "/api/materials");
  if (errorResponse || !session) return errorResponse!;

  try {
    const { materialId, stockStatus, minOrderQty, unitPriceEst, leadTimeDays } = await req.json();
    if (!materialId) {
      return NextResponse.json({ error: "materialId wajib diisi." }, { status: 400 });
    }

    const existing = await prisma.rawMaterial.findUnique({ where: { id: materialId } });
    if (!existing || existing.deletedAt) {
      return NextResponse.json({ error: "Material tidak ditemukan." }, { status: 404 });
    }
    if (existing.supplierId !== session.userId) {
      return forbidWithAudit({
        actorId: session.userId,
        actorRole: session.roleCode,
        action: "MATERIAL_UPDATE_NOT_OWNER",
        entityType: "RAW_MATERIAL",
        entityId: materialId,
        httpStatus: 403,
        method: "PATCH",
        path: "/api/materials",
        message: "Anda hanya dapat memperbarui stok material milik Anda sendiri.",
      });
    }

    const updated = await prisma.rawMaterial.update({
      where: { id: materialId },
      data: {
        ...(stockStatus && ["AVAILABLE", "LIMITED", "OUT_OF_STOCK"].includes(stockStatus)
          ? { stockStatus }
          : {}),
        ...(minOrderQty !== undefined ? { minOrderQty: Number(minOrderQty) } : {}),
        ...(unitPriceEst !== undefined ? { unitPriceEst: Number(unitPriceEst) } : {}),
        ...(leadTimeDays !== undefined ? { leadTimeDays: Number(leadTimeDays) } : {}),
      },
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "RAW_MATERIAL_STOCK_UPDATED",
      entityType: "RAW_MATERIAL",
      entityId: updated.id,
      httpStatus: 200,
      method: "PATCH",
      path: "/api/materials",
      details: { stockStatus: updated.stockStatus, minOrderQty: updated.minOrderQty },
    });

    return NextResponse.json({ material: updated });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal memperbarui stok material." }, { status: 500 });
  }
}
