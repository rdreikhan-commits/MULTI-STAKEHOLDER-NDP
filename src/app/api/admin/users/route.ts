import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { logAudit, createNotification } from "@/lib/audit";

export async function GET() {
  const { session, errorResponse } = await requireAuth(["ROLE_PEMERINTAH"], "GET", "/api/admin/users");
  if (errorResponse || !session) return errorResponse!;

  const users = await prisma.user.findMany({
    where: { deletedAt: null },
    include: {
      role: true,
      umkmProfile: true,
      stakeholderProfile: true,
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({
    users: users.map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      phone: u.phone,
      status: u.status,
      rejectionReason: u.rejectionReason,
      roleCode: u.role.code,
      roleName: u.role.name,
      isPlatformAdmin: u.role.isPlatformAdmin,
      umkmProfile: u.umkmProfile,
      stakeholderProfile: u.stakeholderProfile,
      createdAt: u.createdAt,
    })),
  });
}

export async function PATCH(req: Request) {
  const { session, errorResponse } = await requireAuth(["ROLE_PEMERINTAH"], "PATCH", "/api/admin/users");
  if (errorResponse || !session) return errorResponse!;

  try {
    const { userId, action, reason, roleCode } = await req.json();
    if (!userId || !action) {
      return NextResponse.json({ error: "userId dan action wajib diisi." }, { status: 400 });
    }

    const target = await prisma.user.findUnique({ where: { id: userId }, include: { role: true } });
    if (!target) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
    }

    if (action === "APPROVE") {
      await prisma.user.update({
        where: { id: userId },
        data: { status: "ACTIVE", rejectionReason: null, verifiedBy: session.userId, verifiedAt: new Date() },
      });
      await createNotification({
        userId,
        notifType: "VERIFICATION",
        title: "Akun Disetujui Pemerintah [Adm]",
        message: "Legalitas akun Anda telah diverifikasi dan kini berstatus ACTIVE.",
      });
      await logAudit({
        actorId: session.userId,
        actorRole: session.roleCode,
        action: "USER_VERIFICATION_APPROVED",
        entityType: "USER",
        entityId: userId,
        httpStatus: 200,
        method: "PATCH",
        path: "/api/admin/users",
      });
    } else if (action === "REJECT") {
      if (!reason || String(reason).trim().length < 5) {
        return NextResponse.json({ error: "Alasan penolakan wajib diisi (minimal 5 karakter)." }, { status: 400 });
      }
      await prisma.user.update({
        where: { id: userId },
        data: { status: "REJECTED", rejectionReason: String(reason).trim(), verifiedBy: session.userId, verifiedAt: new Date() },
      });
      await createNotification({
        userId,
        notifType: "VERIFICATION",
        title: "Verifikasi Akun Ditolak Pemerintah [Adm]",
        message: `Alasan penolakan: ${String(reason).trim()}`,
      });
      await logAudit({
        actorId: session.userId,
        actorRole: session.roleCode,
        action: "USER_VERIFICATION_REJECTED",
        entityType: "USER",
        entityId: userId,
        httpStatus: 200,
        method: "PATCH",
        path: "/api/admin/users",
        details: { reason },
      });
    } else if (action === "SUSPEND" || action === "ACTIVATE") {
      const nextStatus = action === "SUSPEND" ? "SUSPENDED" : "ACTIVE";
      await prisma.user.update({
        where: { id: userId },
        data: { status: nextStatus, rejectionReason: action === "SUSPEND" ? reason || "Disuspend oleh Pemerintah [Adm]" : null },
      });
      await logAudit({
        actorId: session.userId,
        actorRole: session.roleCode,
        action: action === "SUSPEND" ? "USER_SUSPENDED" : "USER_REACTIVATED",
        entityType: "USER",
        entityId: userId,
        httpStatus: 200,
        method: "PATCH",
        path: "/api/admin/users",
        details: { reason },
      });
    } else if (action === "CHANGE_ROLE" && roleCode) {
      const role = await prisma.role.findUnique({ where: { code: roleCode } });
      if (!role) {
        return NextResponse.json({ error: "Role resmi tidak ditemukan." }, { status: 400 });
      }
      await prisma.user.update({
        where: { id: userId },
        data: { roleId: role.id },
      });
      await logAudit({
        actorId: session.userId,
        actorRole: session.roleCode,
        action: "USER_ROLE_CHANGED",
        entityType: "USER",
        entityId: userId,
        httpStatus: 200,
        method: "PATCH",
        path: "/api/admin/users",
        details: { fromRole: target.role.code, toRole: roleCode },
      });
    } else {
      return NextResponse.json({ error: "Aksi tidak dikenal." }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal memperbarui status pengguna." }, { status: 500 });
  }
}
