import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const { errorResponse } = await requireAuth(undefined, "GET", "/api/admin/master-data");
  if (errorResponse) return errorResponse;

  const items = await prisma.masterData.findMany({
    where: { deletedAt: null },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(["ROLE_PEMERINTAH"], "POST", "/api/admin/master-data");
  if (errorResponse || !session) return errorResponse!;

  try {
    const { category, code, label, valueJson } = await req.json();
    if (!category || !code || !label) {
      return NextResponse.json({ error: "category, code, dan label wajib diisi." }, { status: 400 });
    }

    const item = await prisma.masterData.create({
      data: {
        category: String(category).toUpperCase(),
        code: String(code).toUpperCase(),
        label: String(label),
        valueJson: typeof valueJson === "string" ? valueJson : JSON.stringify(valueJson ?? {}),
      },
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "MASTER_DATA_CREATED",
      entityType: "MASTER_DATA",
      entityId: String(item.id),
      httpStatus: 201,
      method: "POST",
      path: "/api/admin/master-data",
      details: { category: item.category, code: item.code },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal menambah master data (kode mungkin duplikat)." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const { session, errorResponse } = await requireAuth(["ROLE_PEMERINTAH"], "DELETE", "/api/admin/master-data");
  if (errorResponse || !session) return errorResponse!;

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "id wajib diisi." }, { status: 400 });
  }

  await prisma.masterData.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "MASTER_DATA_SOFT_DELETED",
    entityType: "MASTER_DATA",
    entityId: String(id),
    httpStatus: 200,
    method: "DELETE",
    path: "/api/admin/master-data",
  });

  return NextResponse.json({ ok: true });
}
