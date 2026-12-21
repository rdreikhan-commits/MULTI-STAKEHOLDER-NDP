import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";
import { NPD_STAGES_META } from "@/lib/constants";

export async function GET() {
  const { session, errorResponse } = await requireAuth(undefined, "GET", "/api/projects");
  if (errorResponse || !session) return errorResponse!;

  const whereClause =
    session.roleCode === "ROLE_UMKM"
      ? { deletedAt: null, ownerUmkmId: session.userId }
      : session.roleCode === "ROLE_PEMERINTAH"
        ? { deletedAt: null }
        : session.roleCode === "ROLE_KONSUMEN"
          ? { deletedAt: null, status: "LAUNCHED" }
          : {
              deletedAt: null,
              OR: [
                { members: { some: { userId: session.userId, invitationStatus: { in: ["PENDING", "ACCEPTED"] } } } },
                { status: "LAUNCHED" },
              ],
            };

  const projects = await prisma.npdProject.findMany({
    where: whereClause,
    include: {
      owner: { select: { id: true, fullName: true, umkmProfile: { select: { businessName: true, districtRegency: true } } } },
      stages: { orderBy: { stageNo: "asc" } },
      members: {
        include: {
          user: { select: { id: true, fullName: true, email: true, role: { select: { code: true, name: true } } } },
        },
      },
      performanceMetric: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ projects });
}

export async function POST(req: Request) {
  const { session, errorResponse } = await requireAuth(["ROLE_UMKM"], "POST", "/api/projects");
  if (errorResponse || !session) return errorResponse!;

  try {
    const { title, description, sector, targetReleaseDate, initialBudget, status, sourceIdeaId } =
      await req.json();
    if (!title || !description || !sector) {
      return NextResponse.json({ error: "Judul, deskripsi, dan sektor proyek wajib diisi." }, { status: 400 });
    }

    const count = await prisma.npdProject.count();
    const projectCode = `NPD-2027-${String(count + 10).padStart(4, "0")}`;
    const initialStatus = status === "DRAFT" ? "DRAFT" : "ACTIVE";
    const slaDue = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const project = await prisma.npdProject.create({
      data: {
        projectCode,
        title: String(title).trim(),
        description: String(description).trim(),
        sector: String(sector),
        ownerUmkmId: session.userId,
        status: initialStatus,
        currentStageNo: 1,
        targetReleaseDate: targetReleaseDate ? new Date(targetReleaseDate) : null,
        initialBudget: Number(initialBudget || 0),
        stages: {
          create: NPD_STAGES_META.map((s) => ({
            stageNo: s.stageNo,
            stageName: s.name,
            status: s.stageNo === 1 ? "IN_PROGRESS" : "LOCKED",
            versionNo: "v1.0",
            slaDueAt: s.stageNo === 1 ? slaDue : null,
          })),
        },
      },
      include: { stages: true },
    });

    if (sourceIdeaId) {
      await prisma.idea.updateMany({
        where: { id: String(sourceIdeaId), deletedAt: null },
        data: { projectId: project.id, status: "SELECTED" },
      });
    }

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "PROJECT_CREATED",
      entityType: "NPD_PROJECT",
      entityId: project.id,
      projectId: project.id,
      httpStatus: 201,
      method: "POST",
      path: "/api/projects",
      details: { projectCode: project.projectCode },
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal membuat proyek NPD baru." }, { status: 500 });
  }
}
