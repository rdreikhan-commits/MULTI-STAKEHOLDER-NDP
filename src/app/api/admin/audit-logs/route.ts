import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";

// IMMUTABLE AUDIT LOG: Hanya GET (Read-Only) untuk ROLE_PEMERINTAH [Adm]
// Dilarang keras menyediakan endpoint PUT/PATCH/DELETE.
export async function GET(req: Request) {
  const { errorResponse } = await requireAuth(["ROLE_PEMERINTAH"], "GET", "/api/admin/audit-logs");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const actorRole = searchParams.get("actorRole");
  const projectId = searchParams.get("projectId");
  const statusFilter = searchParams.get("statusFilter"); // "ALERT" (403/409) or specific code

  const where: Record<string, unknown> = {};
  if (actorRole && actorRole !== "ALL") where.actorRole = actorRole;
  if (projectId && projectId !== "ALL") where.projectId = projectId;
  if (statusFilter === "ALERT") {
    where.httpStatus = { in: [403, 409] };
  } else if (statusFilter && statusFilter !== "ALL") {
    where.httpStatus = Number(statusFilter);
  }

  const logs = await prisma.auditLog.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  const alertCount = await prisma.auditLog.count({
    where: { httpStatus: { in: [403, 409] } },
  });

  return NextResponse.json({ logs, alertCount });
}
