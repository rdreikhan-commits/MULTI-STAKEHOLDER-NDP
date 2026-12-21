import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, forbidWithAudit } from "@/lib/rbac";
import { createNotification, logAudit } from "@/lib/audit";

// Minta Kontribusi Mitra (Collaboration Request & Handoff lintas aktor)
export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const path = `/api/projects/${id}/collaborate`;
  const { session, errorResponse } = await requireAuth(["ROLE_UMKM"], "POST", path);
  if (errorResponse || !session) return errorResponse!;

  const project = await prisma.npdProject.findUnique({
    where: { id },
    include: {
      members: {
        where: { invitationStatus: "ACCEPTED" },
        include: { user: { include: { role: true } } },
      },
    },
  });

  if (!project || project.deletedAt) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }
  if (project.ownerUmkmId !== session.userId) {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "COLLAB_REQUEST_NOT_OWNER",
      entityType: "NPD_PROJECT",
      projectId: id,
      httpStatus: 403,
      method: "POST",
      path,
      message: "Hanya pemilik proyek yang dapat mengirim permintaan kontribusi mitra.",
    });
  }

  const { targetRole, stageNo, message } = await req.json();
  if (!targetRole || !message) {
    return NextResponse.json({ error: "Peran tujuan dan pesan wajib diisi." }, { status: 400 });
  }

  // Find matching team members or active stakeholders of targetRole
  const memberTargets = project.members
    .filter((m) => m.user.role.code === targetRole)
    .map((m) => m.userId);

  let recipientIds = memberTargets;
  if (recipientIds.length === 0) {
    const fallbackUsers = await prisma.user.findMany({
      where: { status: "ACTIVE", deletedAt: null, role: { code: targetRole } },
      select: { id: true },
      take: 3,
    });
    recipientIds = fallbackUsers.map((u) => u.id);
  }

  for (const uid of recipientIds) {
    await createNotification({
      userId: uid,
      projectId: id,
      notifType: "SLA_ALERT",
      title: `Permintaan Kolaborasi Tahap ${stageNo || project.currentStageNo}: ${project.projectCode}`,
      message: String(message).trim(),
    });
  }

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "COLLABORATION_REQUEST_SENT",
    entityType: "NPD_PROJECT",
    entityId: id,
    projectId: id,
    httpStatus: 200,
    method: "POST",
    path,
    details: { targetRole, stageNo, recipients: recipientIds.length },
  });

  return NextResponse.json({ ok: true, notifiedCount: recipientIds.length });
}
