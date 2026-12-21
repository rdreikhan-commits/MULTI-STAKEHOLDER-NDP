import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, forbidWithAudit } from "@/lib/rbac";
import { logAudit, createNotification } from "@/lib/audit";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { session, errorResponse } = await requireAuth(["ROLE_UMKM"], "POST", `/api/projects/${id}/members`);
  if (errorResponse || !session) return errorResponse!;

  const project = await prisma.npdProject.findUnique({ where: { id } });
  if (!project) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }
  if (project.ownerUmkmId !== session.userId) {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "PROJECT_INVITE_NOT_OWNER",
      entityType: "PROJECT_MEMBER",
      projectId: id,
      httpStatus: 403,
      method: "POST",
      path: `/api/projects/${id}/members`,
      message: "Hanya UMKM pemilik proyek yang berhak mengundang kolaborator.",
    });
  }

  const { userId, roleInProject, raciCode } = await req.json();
  const targetUser = await prisma.user.findUnique({
    where: { id: userId },
    include: { role: true },
  });

  if (!targetUser || targetUser.deletedAt || targetUser.status !== "ACTIVE") {
    return NextResponse.json(
      { error: "Validasi Bisnis: Hanya akun berstatus ACTIVE (terverifikasi) yang boleh diundang ke proyek." },
      { status: 400 }
    );
  }

  // Otomatisasi kode RACI standar per peran stakeholder sesuai Matriks RACI 5 Stakeholder
  const autoRaciByRole: Record<string, string> = {
    ROLE_AKADEMISI: "R",
    ROLE_SUPPLIER: "R",
    ROLE_PEMERINTAH: "C",
    ROLE_KONSUMEN: "C",
    ROLE_UMKM: "A",
  };
  const resolvedRaci = autoRaciByRole[targetUser.role.code] || raciCode || "R";

  const member = await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: id, userId } },
    update: {
      roleInProject: roleInProject || targetUser.role.name,
      raciCode: resolvedRaci,
      invitationStatus: "PENDING",
    },
    create: {
      projectId: id,
      userId,
      roleInProject: roleInProject || targetUser.role.name,
      raciCode: resolvedRaci,
      invitationStatus: "PENDING",
      invitedBy: session.userId,
    },
  });

  await createNotification({
    userId,
    projectId: id,
    notifType: "INVITATION",
    title: `Undangan Proyek NPD: ${project.projectCode}`,
    message: `${session.fullName} mengundang Anda sebagai ${member.roleInProject} (RACI: ${member.raciCode}) pada proyek "${project.title}".`,
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "PROJECT_MEMBER_INVITED",
    entityType: "PROJECT_MEMBER",
    entityId: member.id,
    projectId: id,
    httpStatus: 201,
    method: "POST",
    path: `/api/projects/${id}/members`,
    details: { invitedUserId: userId, roleCode: targetUser.role.code },
  });

  return NextResponse.json({ member }, { status: 201 });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { session, errorResponse } = await requireAuth(undefined, "PATCH", `/api/projects/${id}/members`);
  if (errorResponse || !session) return errorResponse!;

  const { decision } = await req.json(); // ACCEPTED | DECLINED
  if (!["ACCEPTED", "DECLINED"].includes(decision)) {
    return NextResponse.json({ error: "Respons harus ACCEPTED atau DECLINED." }, { status: 400 });
  }

  const membership = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId: id, userId: session.userId } },
  });
  if (!membership) {
    return NextResponse.json({ error: "Undangan proyek tidak ditemukan untuk akun Anda." }, { status: 404 });
  }

  const updated = await prisma.projectMember.update({
    where: { id: membership.id },
    data: { invitationStatus: decision, respondedAt: new Date() },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: `PROJECT_INVITATION_${decision}`,
    entityType: "PROJECT_MEMBER",
    entityId: updated.id,
    projectId: id,
    httpStatus: 200,
    method: "PATCH",
    path: `/api/projects/${id}/members`,
  });

  return NextResponse.json({ member: updated });
}
