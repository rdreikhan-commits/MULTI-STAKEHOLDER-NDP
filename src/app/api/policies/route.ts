import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { logAudit, createNotification } from "@/lib/audit";

export async function GET() {
  const { errorResponse } = await requireAuth(undefined, "GET", "/api/policies");
  if (errorResponse) return errorResponse;

  const policies = await prisma.policyAnnouncement.findMany({
    where: { deletedAt: null },
    include: {
      author: { select: { fullName: true, stakeholderProfile: { select: { institutionName: true } } } },
    },
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ policies });
}

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(["ROLE_PEMERINTAH"], "POST", "/api/policies");
  if (errorResponse || !session) return errorResponse!;

  try {
    const { category, title, content, sector, incentiveQuota, isPinned } = await req.json();
    if (!title || !content) {
      return NextResponse.json({ error: "Judul dan isi kebijakan/pengumuman wajib diisi." }, { status: 400 });
    }

    const policy = await prisma.policyAnnouncement.create({
      data: {
        authorId: session.userId,
        category: category || "POLICY",
        title: String(title).trim(),
        content: String(content).trim(),
        sector: sector || null,
        incentiveQuota: incentiveQuota || null,
        isPinned: Boolean(isPinned),
      },
    });

    if (category === "BROADCAST") {
      const activeUsers = await prisma.user.findMany({
        where: { status: "ACTIVE", deletedAt: null, id: { not: session.userId } },
        select: { id: true },
      });
      for (const u of activeUsers) {
        await createNotification({
          userId: u.id,
          notifType: "BROADCAST",
          title: `[Broadcast Pemerintah] ${policy.title}`,
          message: policy.content,
        });
      }
    }

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: category === "BROADCAST" ? "BROADCAST_SENT" : "POLICY_PUBLISHED",
      entityType: "POLICY_ANNOUNCEMENT",
      entityId: policy.id,
      httpStatus: 201,
      method: "POST",
      path: "/api/policies",
    });

    return NextResponse.json({ policy }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal menerbitkan kebijakan/broadcast." }, { status: 500 });
  }
}

// M6.4: UMKM mengajukan insentif & Pemerintah [Adm] menyeleksi (APPROVED/REJECTED)
export async function PATCH(req: Request) {
  const { session, errorResponse } = await requireAuth(
    ["ROLE_UMKM", "ROLE_PEMERINTAH"],
    "PATCH",
    "/api/policies"
  );
  if (errorResponse || !session) return errorResponse!;

  const body = await req.json();
  const policy = await prisma.policyAnnouncement.findUnique({ where: { id: body.policyId } });
  if (!policy) {
    return NextResponse.json({ error: "Program insentif tidak ditemukan." }, { status: 404 });
  }

  let apps: Record<string, unknown>[] = [];
  try {
    apps = JSON.parse(policy.applicationsJson || "[]");
  } catch {
    apps = [];
  }

  if (body.action === "APPLY" && session.roleCode === "ROLE_UMKM") {
    const project = await prisma.npdProject.findUnique({
      where: { id: body.projectId },
      include: { owner: { include: { umkmProfile: true } } },
    });
    if (!project || project.ownerUmkmId !== session.userId) {
      return NextResponse.json({ error: "Proyek UMKM tidak valid." }, { status: 403 });
    }

    const newApp = {
      id: `inc-app-${Date.now()}`,
      projectId: project.id,
      projectCode: project.projectCode,
      projectTitle: project.title,
      umkmId: session.userId,
      umkmName: project.owner.umkmProfile?.businessName || session.fullName,
      amountRequested: Number(body.amountRequested || 0),
      proposalSummary: String(body.proposalSummary || ""),
      status: "PENDING",
      reviewerNote: "",
      createdAt: new Date().toISOString(),
    };
    apps.unshift(newApp);

    await prisma.policyAnnouncement.update({
      where: { id: policy.id },
      data: { applicationsJson: JSON.stringify(apps) },
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "INCENTIVE_APPLIED",
      entityType: "POLICY_ANNOUNCEMENT",
      entityId: policy.id,
      projectId: project.id,
      httpStatus: 200,
      method: "PATCH",
      path: "/api/policies",
    });

    return NextResponse.json({ application: newApp });
  }

  if (body.action === "REVIEW" && session.roleCode === "ROLE_PEMERINTAH") {
    apps = apps.map((a) =>
      a.id === body.applicationId
        ? { ...a, status: body.status, reviewerNote: body.reviewerNote || "" }
        : a
    );
    await prisma.policyAnnouncement.update({
      where: { id: policy.id },
      data: { applicationsJson: JSON.stringify(apps) },
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: `INCENTIVE_${body.status}`,
      entityType: "POLICY_ANNOUNCEMENT",
      entityId: policy.id,
      httpStatus: 200,
      method: "PATCH",
      path: "/api/policies",
      details: { applicationId: body.applicationId, status: body.status },
    });

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Aksi insentif tidak valid untuk peran Anda." }, { status: 403 });
}
