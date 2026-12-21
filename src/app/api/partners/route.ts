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
      phone: true,
      createdAt: true,
      role: { select: { code: true, name: true } },
      stakeholderProfile: {
        select: {
          institutionName: true,
          identifierType: true,
          identifierNumber: true,
          expertiseOrCategory: true,
          districtRegency: true,
        },
      },
      rawMaterials: {
        where: { deletedAt: null },
        select: {
          id: true,
          materialCode: true,
          name: true,
          category: true,
          unit: true,
          unitPriceEst: true,
          minOrderQty: true,
          stockStatus: true,
          specifications: true,
        },
        take: 6,
      },
      _count: {
        select: {
          projectMemberships: true,
          ideas: true,
        },
      },
    },
    orderBy: { fullName: "asc" },
  });

  return NextResponse.json({ partners });
}
