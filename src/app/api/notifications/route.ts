import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";

export async function GET() {
  const { session, errorResponse } = await requireAuth(undefined, "GET", "/api/notifications");
  if (errorResponse || !session) return errorResponse!;

  const notifications = await prisma.notification.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ notifications });
}

export async function PATCH(req: Request) {
  const { session, errorResponse } = await requireAuth(undefined, "PATCH", "/api/notifications");
  if (errorResponse || !session) return errorResponse!;

  const { notificationId } = await req.json();
  if (notificationId === "ALL") {
    await prisma.notification.updateMany({
      where: { userId: session.userId, isRead: false },
      data: { isRead: true },
    });
  } else if (notificationId) {
    await prisma.notification.updateMany({
      where: { id: notificationId, userId: session.userId },
      data: { isRead: true },
    });
  }
  return NextResponse.json({ ok: true });
}
