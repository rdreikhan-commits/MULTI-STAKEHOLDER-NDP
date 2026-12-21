import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    const { email, otpCode } = await req.json();
    const user = await prisma.user.findUnique({
      where: { email: String(email).trim().toLowerCase() },
      include: { role: true },
    });

    if (!user || user.role.code !== "ROLE_KONSUMEN") {
      return NextResponse.json({ error: "Akun konsumen tidak ditemukan." }, { status: 404 });
    }
    if (!user.otpCode || user.otpCode !== String(otpCode).trim()) {
      return NextResponse.json({ error: "Kode OTP tidak sesuai." }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { status: "ACTIVE", otpCode: null, otpVerifiedAt: new Date() },
    });

    await logAudit({
      actorId: user.id,
      actorRole: user.role.code,
      action: "KONSUMEN_OTP_VERIFIED",
      entityType: "USER",
      entityId: user.id,
      httpStatus: 200,
      method: "POST",
      path: "/api/auth/verify-otp",
    });

    return NextResponse.json({ message: "OTP terverifikasi! Akun Konsumen kini ACTIVE." });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal verifikasi OTP." }, { status: 500 });
  }
}
