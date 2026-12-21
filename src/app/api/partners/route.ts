import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";

// Direktori Pencarian Mitra Aktif (Partner Matchmaking untuk UMKM & Tim)
export async function GET(req: Request) {
  const { errorResponse } = await requireAuth(undefined, "GET", "/api/partners");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const roleFilter = searchParams.get("role"); // ROLE_AKADEMISI | ROLE_SUPPLIER | ROLE_PEMERINTAH

  const roles = roleFilter
    ? [roleFilter]
    : ["ROLE_AKADEMISI", "ROLE_SUPPLIER", "ROLE_PEMERINTAH"];

  const partners = await prisma.user.findMany({
    where: {
      status: "ACTIVE",
      deletedAt: null,
      role: { code: { in: roles } },
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: { select: { code: true, name: true } },
      stakeholderProfile: {
        select: {
          institutionName: true,
          expertiseOrCategory: true,
          districtRegency: true,
        },
      },
      rawMaterials: {
        where: { deletedAt: null },
        select: { id: true, name: true, category: true },
        take: 4,
      },
    },
    orderBy: { fullName: "asc" },
  });

  return NextResponse.json({ partners });
}
