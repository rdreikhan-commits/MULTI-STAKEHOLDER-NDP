import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const { session, errorResponse } = await requireAuth(undefined, "GET", "/api/auth/profile");
  if (errorResponse || !session) return errorResponse!;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      role: true,
      umkmProfile: true,
      stakeholderProfile: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      status: user.status,
      verifiedAt: user.verifiedAt,
      role: user.role,
      umkmProfile: user.umkmProfile,
      stakeholderProfile: user.stakeholderProfile,
    },
  });
}

export async function PATCH(req: Request) {
  const { session, errorResponse } = await requireAuth(undefined, "PATCH", "/api/auth/profile");
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await req.json();
    const {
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

    if (!fullName || String(fullName).trim().length < 2) {
      return NextResponse.json({ error: "Nama lengkap minimal 2 karakter." }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: session.userId },
      data: {
        fullName: String(fullName).trim(),
        phone: phone !== undefined ? (phone ? String(phone).trim() : null) : undefined,
      },
    });

    if (session.roleCode === "ROLE_UMKM") {
      await prisma.umkmProfile.upsert({
        where: { userId: session.userId },
        update: {
          ...(businessName !== undefined ? { businessName: String(businessName).trim() } : {}),
          ...(nibNumber !== undefined ? { nibNumber: String(nibNumber).trim() } : {}),
          ...(businessScale !== undefined ? { businessScale: String(businessScale) } : {}),
          ...(sector !== undefined ? { sector: String(sector).trim() } : {}),
          ...(hasNpdExperience !== undefined ? { hasNpdExperience: Boolean(hasNpdExperience) } : {}),
          ...(districtRegency !== undefined ? { districtRegency: String(districtRegency).trim() } : {}),
          ...(address !== undefined ? { address: String(address).trim() } : {}),
        },
        create: {
          userId: session.userId,
          businessName: String(businessName || fullName).trim(),
          nibNumber: String(nibNumber || "NIB-PENDING").trim(),
          businessScale: String(businessScale || "MIKRO"),
          sector: String(sector || "Kerajinan Kulit & Fesyen").trim(),
          hasNpdExperience: Boolean(hasNpdExperience),
          districtRegency: String(districtRegency || "Kabupaten Garut, Jawa Barat").trim(),
          address: String(address || "Kabupaten Garut").trim(),
        },
      });
    } else {
      await prisma.stakeholderProfile.upsert({
        where: { userId: session.userId },
        update: {
          ...(institutionName !== undefined ? { institutionName: String(institutionName).trim() } : {}),
          ...(identifierType !== undefined ? { identifierType: String(identifierType).trim() } : {}),
          ...(identifierNumber !== undefined ? { identifierNumber: String(identifierNumber).trim() } : {}),
          ...(expertiseOrCategory !== undefined
            ? { expertiseOrCategory: String(expertiseOrCategory).trim() }
            : {}),
          ...(districtRegency !== undefined ? { districtRegency: String(districtRegency).trim() } : {}),
        },
        create: {
          userId: session.userId,
          institutionName: String(institutionName || "Institusi Mitra").trim(),
          identifierType: String(identifierType || "ID").trim(),
          identifierNumber: String(identifierNumber || "-").trim(),
          expertiseOrCategory: String(expertiseOrCategory || "Umum").trim(),
          districtRegency: String(districtRegency || "Kabupaten Garut, Jawa Barat").trim(),
        },
      });
    }

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "PROFILE_UPDATED",
      entityType: "USER",
      entityId: session.userId,
      httpStatus: 200,
      method: "PATCH",
      path: "/api/auth/profile",
    });

    const refreshed = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { role: true, umkmProfile: true, stakeholderProfile: true },
    });

    return NextResponse.json({
      message: "Profil berhasil diperbarui.",
      user: refreshed,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal memperbarui profil." }, { status: 500 });
  }
}
