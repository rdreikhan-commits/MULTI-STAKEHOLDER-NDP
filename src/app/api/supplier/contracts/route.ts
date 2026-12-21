import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";

export async function GET() {
  const { session, errorResponse } = await requireAuth(
    ["ROLE_SUPPLIER"],
    "GET",
    "/api/supplier/contracts"
  );
  if (errorResponse || !session) return errorResponse!;

  const quotes = await prisma.supplierQuote.findMany({
    where: { supplierId: session.userId },
    include: {
      project: {
        select: {
          id: true,
          projectCode: true,
          title: true,
          status: true,
          currentStageNo: true,
          owner: { select: { fullName: true, umkmProfile: { select: { businessName: true } } } },
        },
      },
      material: { select: { id: true, name: true, materialCode: true, unit: true, stockStatus: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ contracts: quotes });
}
