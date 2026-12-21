import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signSessionToken, setSessionCookie } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import type { RoleCode } from "@/lib/constants";

const ALLOWED_DEMO_EMAILS = [
  "umkm@demo.id",
  "akademisi@demo.id",
  "konsumen@demo.id",
  "pemerintah@demo.id",
  "supplier@demo.id",
];

export async function POST(req: Request) {
  if (process.env.DEMO_MODE === "false") {
    return NextResponse.json({ error: "Mode Demo Sidang tidak diaktifkan." }, { status: 403 });
  }
  try {
    const { email } = await req.json();
    if (!ALLOWED_DEMO_EMAILS.includes(email)) {
      return NextResponse.json({ error: "Akun demo tidak valid." }, { status: 400 });
    }
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });
    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Akun demo tidak aktif." }, { status: 404 });
    }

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
      action: "DEMO_ROLE_SWITCH",
      entityType: "USER",
      entityId: user.id,
      httpStatus: 200,
      method: "POST",
      path: "/api/auth/demo-switch",
      details: { switchedTo: user.role.code },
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
    return NextResponse.json({ error: "Gagal mengganti peran demo." }, { status: 500 });
  }
}
