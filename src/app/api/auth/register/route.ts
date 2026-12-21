import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { logAudit, createNotification } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      roleCode,
      email,
      password,
      fullName,
      phone,
      businessName,
      nibNumber,
      businessScale,
      sector,
      hasNpdExperience,
      districtRegency,
      address,
      institutionName,
      identifierType,
      identifierNumber,
      expertiseOrCategory,
    } = body;

    const allowedRoles = ["ROLE_UMKM", "ROLE_AKADEMISI", "ROLE_KONSUMEN", "ROLE_PEMERINTAH", "ROLE_SUPPLIER"];
    if (!allowedRoles.includes(roleCode)) {
      return NextResponse.json({ error: "Peran tidak valid (harus 1 dari 5 stakeholder resmi)." }, { status: 400 });
    }
    if (!email || !password || !fullName) {
      return NextResponse.json({ error: "Nama lengkap, email, dan kata sandi wajib diisi." }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json({ error: "Email sudah terdaftar." }, { status: 409 });
    }

    const role = await prisma.role.findUnique({ where: { code: roleCode } });
    if (!role) {
      return NextResponse.json({ error: "Referensi role tidak ditemukan." }, { status: 500 });
    }

    const isKonsumen = roleCode === "ROLE_KONSUMEN";
    const otpCode = isKonsumen ? String(Math.floor(100000 + Math.random() * 900000)) : null;

    const user = await prisma.user.create({
      data: {
        roleId: role.id,
        email: normalizedEmail,
        passwordHash: await hashPassword(String(password)),
        fullName: String(fullName),
        phone: phone ? String(phone) : null,
        status: "PENDING_VERIFICATION",
        otpCode,
      },
    });

    if (roleCode === "ROLE_UMKM") {
      await prisma.umkmProfile.create({
        data: {
          userId: user.id,
          businessName: businessName || fullName,
          nibNumber: nibNumber || "NIB-PENDING",
          businessScale: businessScale || "MIKRO",
          sector: sector || "Kerajinan Kulit & Fesyen",
          hasNpdExperience: Boolean(hasNpdExperience),
          districtRegency: districtRegency || "Kabupaten Garut, Jawa Barat",
          address: address || "Kabupaten Garut",
        },
      });
    } else {
      await prisma.stakeholderProfile.create({
        data: {
          userId: user.id,
          institutionName: institutionName || (isKonsumen ? "Publik / Konsumen" : "Institusi Mitra"),
          identifierType: identifierType || (roleCode === "ROLE_AKADEMISI" ? "NIDN" : roleCode === "ROLE_PEMERINTAH" ? "NIP" : roleCode === "ROLE_SUPPLIER" ? "SIUP" : "KTP"),
          identifierNumber: identifierNumber || "-",
          expertiseOrCategory: expertiseOrCategory || "Umum",
          districtRegency: districtRegency || "Kabupaten Garut, Jawa Barat",
        },
      });
    }

    if (!isKonsumen) {
      const govAdmins = await prisma.user.findMany({
        where: { role: { isPlatformAdmin: true }, status: "ACTIVE" },
      });
      for (const gov of govAdmins) {
        await createNotification({
          userId: gov.id,
          notifType: "VERIFICATION",
          title: `Permohonan Verifikasi Akun Baru (${role.name})`,
          message: `${fullName} (${normalizedEmail}) menunggu verifikasi legalitas oleh Pemerintah [Adm].`,
        });
      }
    }

    await logAudit({
      actorId: user.id,
      actorRole: roleCode,
      action: "USER_REGISTERED",
      entityType: "USER",
      entityId: user.id,
      httpStatus: 201,
      method: "POST",
      path: "/api/auth/register",
      details: { roleCode, isKonsumen },
    });

    return NextResponse.json(
      {
        message: isKonsumen
          ? "Registrasi berhasil. Masukkan kode OTP simulasi untuk aktivasi akun."
          : "Registrasi berhasil. Akun Anda masuk antrean verifikasi legalitas oleh Pemerintah [Adm].",
        userId: user.id,
        requiresOtp: isKonsumen,
        demoOtpCode: isKonsumen ? otpCode : undefined,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal memproses registrasi." }, { status: 500 });
  }
}
