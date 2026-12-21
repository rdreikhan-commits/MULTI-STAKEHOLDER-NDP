import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";

// Action-Oriented "Tugas Kolaborasi Hari Ini" per peran
export async function GET() {
  const { session, errorResponse } = await requireAuth(undefined, "GET", "/api/dashboard");
  if (errorResponse || !session) return errorResponse!;

  const tasks: {
    id: string;
    title: string;
    subtitle: string;
    nav: string;
    projectId?: string;
    priority: "high" | "normal";
  }[] = [];

  const unreadNotifs = await prisma.notification.findMany({
    where: { userId: session.userId, isRead: false },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  for (const n of unreadNotifs) {
    tasks.push({
      id: `notif-${n.id}`,
      title: n.title,
      subtitle: n.message,
      nav: n.projectId ? "projects" : "profile",
      projectId: n.projectId ?? undefined,
      priority: n.notifType === "SLA_ALERT" ? "high" : "normal",
    });
  }

  if (session.roleCode === "ROLE_UMKM") {
    const myProjects = await prisma.npdProject.findMany({
      where: { ownerUmkmId: session.userId, deletedAt: null, status: "ACTIVE" },
      include: { supplierQuotes: true, sampleShipments: true },
    });
    for (const p of myProjects) {
      const pendingShip = p.sampleShipments.filter((s) => s.status === "SHIPPED").length;
      if (pendingShip > 0) {
        tasks.push({
          id: `ship-${p.id}`,
          title: `Konfirmasi ${pendingShip} sampel diterima (${p.projectCode})`,
          subtitle: p.title,
          nav: "projects",
          projectId: p.id,
          priority: "high",
        });
      }
      if (p.currentStageNo === 4 && p.supplierQuotes.length > 0) {
        tasks.push({
          id: `quote-${p.id}`,
          title: `Tinjau ${p.supplierQuotes.length} penawaran pemasok (${p.projectCode})`,
          subtitle: p.title,
          nav: "projects",
          projectId: p.id,
          priority: "normal",
        });
      }
    }
  } else if (session.roleCode === "ROLE_AKADEMISI") {
    const invitations = await prisma.projectMember.findMany({
      where: { userId: session.userId, invitationStatus: "PENDING" },
      include: { project: true },
    });
    for (const inv of invitations) {
      tasks.push({
        id: `inv-${inv.id}`,
        title: `Undangan Proyek: ${inv.project.projectCode}`,
        subtitle: inv.project.title,
        nav: "projects",
        projectId: inv.projectId,
        priority: "high",
      });
    }
    const activeAssigned = await prisma.npdProject.findMany({
      where: {
        deletedAt: null,
        status: "ACTIVE",
        members: { some: { userId: session.userId, invitationStatus: "ACCEPTED" } },
      },
      include: { labTests: true },
    });
    for (const p of activeAssigned) {
      if (p.currentStageNo === 5 && !p.labTests.some((l) => l.recordType === "LAB_QUALITY_TEST")) {
        tasks.push({
          id: `lab-${p.id}`,
          title: `Input hasil uji mutu lab (${p.projectCode})`,
          subtitle: p.title,
          nav: "projects",
          projectId: p.id,
          priority: "high",
        });
      }
    }
  } else if (session.roleCode === "ROLE_SUPPLIER") {
    const invitations = await prisma.projectMember.findMany({
      where: { userId: session.userId, invitationStatus: "PENDING" },
      include: { project: true },
    });
    for (const inv of invitations) {
      tasks.push({
        id: `inv-${inv.id}`,
        title: `Undangan Proyek: ${inv.project.projectCode}`,
        subtitle: inv.project.title,
        nav: "projects",
        projectId: inv.projectId,
        priority: "high",
      });
    }
    const needQuote = await prisma.npdProject.findMany({
      where: {
        deletedAt: null,
        status: "ACTIVE",
        currentStageNo: 4,
        members: { some: { userId: session.userId, invitationStatus: "ACCEPTED" } },
      },
    });
    for (const p of needQuote) {
      tasks.push({
        id: `qreq-${p.id}`,
        title: `Kirim penawaran material (${p.projectCode})`,
        subtitle: p.title,
        nav: "projects",
        projectId: p.id,
        priority: "normal",
      });
    }
  } else if (session.roleCode === "ROLE_PEMERINTAH") {
    const pendingAccounts = await prisma.user.count({
      where: { status: "PENDING_VERIFICATION", deletedAt: null },
    });
    if (pendingAccounts > 0) {
      tasks.push({
        id: "gov-verify",
        title: `${pendingAccounts} akun menunggu verifikasi legalitas`,
        subtitle: "Buka Verifikasi Akun untuk menyetujui atau menolak",
        nav: "admin",
        priority: "high",
      });
    }
    const pendingPermits = await prisma.labTestCertification.findMany({
      where: { resultStatus: "PENDING" },
      include: { project: true },
    });
    for (const pt of pendingPermits) {
      tasks.push({
        id: `perm-${pt.id}`,
        title: `Verifikasi izin produk (${pt.project.projectCode})`,
        subtitle: pt.title,
        nav: "projects",
        projectId: pt.projectId,
        priority: "high",
      });
    }
  } else if (session.roleCode === "ROLE_KONSUMEN") {
    const openSurveys = await prisma.conceptTest.findMany({
      where: { status: "OPEN", isPublic: true },
      include: { project: true },
      take: 4,
    });
    for (const s of openSurveys) {
      tasks.push({
        id: `surv-${s.id}`,
        title: `Ikut Co-Creation / Survei: ${s.title}`,
        subtitle: s.project.title,
        nav: "ideas_surveys",
        priority: "high",
      });
    }
  }

  return NextResponse.json({ tasks });
}
