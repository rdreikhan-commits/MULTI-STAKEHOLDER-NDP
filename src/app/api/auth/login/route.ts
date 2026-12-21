import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signSessionToken, setSessionCookie, verifyPassword } from "@/lib/auth";
import { getSessionUser } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";
import type { RoleCode } from "@/lib/constants";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      status: true,
      role: { select: { code: true, name: true, isPlatformAdmin: true } },
      umkmProfile: true,
      stakeholderProfile: true,
    },
  });
  return NextResponse.json({ user });
}

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email dan kata sandi wajib diisi." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: String(email).trim().toLowerCase() },
      include: { role: true },
    });

    if (!user || user.deletedAt) {
      return NextResponse.json({ error: "Email atau kata sandi salah." }, { status: 401 });
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const minutesLeft = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
      await logAudit({
        actorId: user.id,
        actorRole: user.role.code,
        action: "LOGIN_RATE_LIMIT_LOCKED",
        entityType: "USER",
        entityId: user.id,
        httpStatus: 403,
        method: "POST",
        path: "/api/auth/login",
        details: { email: user.email, minutesLeft },
      });
      return NextResponse.json(
        { error: `Akun terkunci sementara akibat 5x gagal login. Coba lagi dalam ${minutesLeft} menit.` },
        { status: 429 }
      );
    }

    const valid = await verifyPassword(String(password), user.passwordHash);
    if (!valid) {
      const attempts = user.failedLoginAttempts + 1;
      const shouldLock = attempts >= 5;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: shouldLock ? 0 : attempts,
          lockedUntil: shouldLock ? new Date(Date.now() + 15 * 60 * 1000) : null,
        },
      });
      await logAudit({
        actorId: user.id,
        actorRole: user.role.code,
        action: shouldLock ? "LOGIN_LOCKED_5_FAILS" : "LOGIN_FAILED",
        entityType: "USER",
        entityId: user.id,
        httpStatus: 401,
        method: "POST",
        path: "/api/auth/login",
        details: { attempts },
      });
      return NextResponse.json(
        {
          error: shouldLock
            ? "Terlalu banyak percobaan gagal (5x). Akun dikunci selama 15 menit."
            : `Email atau kata sandi salah. Sisa percobaan: ${5 - attempts}.`,
        },
        { status: 401 }
      );
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        {
          error:
            user.status === "PENDING_VERIFICATION"
              ? "Akun Anda masih menunggu verifikasi legalitas oleh Pemerintah [Adm] atau OTP Email."
              : `Akun berstatus ${user.status}. ${user.rejectionReason ?? ""}`,
          status: user.status,
        },
        { status: 403 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      roleCode: user.role.code as RoleCode,
      isPlatformAdmin: user.role.isPlatformAdmin,
    });
    await setSessionCookie(token);

    await logAudit({
      actorId: user.id,
      actorRole: user.role.code,
      action: "LOGIN_SUCCESS",
      entityType: "USER",
      entityId: user.id,
      httpStatus: 200,
      method: "POST",
      path: "/api/auth/login",
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        roleCode: user.role.code,
        isPlatformAdmin: user.role.isPlatformAdmin,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Terjadi kesalahan saat login." }, { status: 500 });
  }
}
