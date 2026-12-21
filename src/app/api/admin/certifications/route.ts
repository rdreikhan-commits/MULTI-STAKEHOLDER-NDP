import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { logAudit, createNotification } from "@/lib/audit";

const REG_RECORD_TYPES = ["HALAL_CHECKLIST", "SNI_CHECKLIST", "DISTRIBUTION_PERMIT"];

export async function GET() {
  const { errorResponse } = await requireAuth(
    ["ROLE_PEMERINTAH"],
    "GET",
    "/api/admin/certifications"
  );
  if (errorResponse) return errorResponse;

  const records = await prisma.labTestCertification.findMany({
    where: { recordType: { in: [...REG_RECORD_TYPES, "INNOVATION_CERTIFICATE"] } },
    include: {
      project: {
        select: {
          id: true,
          projectCode: true,
          title: true,
          sector: true,
          status: true,
          currentStageNo: true,
          owner: { select: { id: true, fullName: true, umkmProfile: { select: { businessName: true } } } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ records });
}

export async function PATCH(req: Request) {
  const { session, errorResponse } = await requireAuth(
    ["ROLE_PEMERINTAH"],
    "PATCH",
    "/api/admin/certifications"
  );
  if (errorResponse || !session) return errorResponse!;

  try {
    const { recordId, resultStatus, certificateRef, recommendations } = await req.json();
    if (!recordId || !["PASSED", "FAILED", "CONDITIONAL", "PENDING"].includes(resultStatus)) {
      return NextResponse.json({ error: "recordId dan status verifikasi wajib valid." }, { status: 400 });
    }

    const existing = await prisma.labTestCertification.findUnique({
      where: { id: recordId },
      include: { project: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Dokumen sertifikasi tidak ditemukan." }, { status: 404 });
    }

    const updated = await prisma.labTestCertification.update({
      where: { id: recordId },
      data: {
        resultStatus,
        certificateRef: certificateRef !== undefined ? certificateRef : existing.certificateRef,
        recommendations: recommendations !== undefined ? recommendations : existing.recommendations,
        testedBy: session.userId,
      },
    });

    await createNotification({
      userId: existing.project.ownerUmkmId,
      projectId: existing.projectId,
      notifType: "VERIFICATION",
      title: `Verifikasi Regulasi (${updated.recordType}): ${updated.resultStatus}`,
      message: `${existing.title} pada ${existing.project.projectCode} diverifikasi oleh Pemerintah [Adm] (${updated.resultStatus}).`,
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: `GOV_CERTIFICATION_${updated.resultStatus}`,
      entityType: "LAB_TEST_CERTIFICATION",
      entityId: updated.id,
      projectId: existing.projectId,
      httpStatus: 200,
      method: "PATCH",
      path: "/api/admin/certifications",
      details: { certificateRef: updated.certificateRef },
    });

    return NextResponse.json({ record: updated });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal memverifikasi dokumen regulasi." }, { status: 500 });
  }
}
