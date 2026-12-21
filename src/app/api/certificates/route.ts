import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import {
  buildCertificateNumber,
  buildDigitalSignatureHash,
  type InnovationCertificateData,
} from "@/lib/certificates";

export async function GET(req: Request) {
  const { errorResponse } = await requireAuth(undefined, "GET", "/api/certificates");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("projectId");

  const projects = await prisma.npdProject.findMany({
    where: {
      deletedAt: null,
      status: { in: ["LAUNCHED", "CLOSED"] },
      ...(projectId ? { id: projectId } : {}),
    },
    include: {
      owner: { include: { umkmProfile: true } },
      members: {
        where: { invitationStatus: "ACCEPTED" },
        include: {
          user: { include: { role: true, stakeholderProfile: true } },
        },
      },
      ideas: { where: { deletedAt: null }, take: 1, orderBy: { createdAt: "asc" } },
      labTests: true,
      gateHistory: {
        where: { stageNo: 7, decision: "PASS_GO" },
        orderBy: { decidedAt: "desc" },
        take: 1,
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const govSigner = await prisma.user.findFirst({
    where: { role: { code: "ROLE_PEMERINTAH" }, status: "ACTIVE" },
    include: { stakeholderProfile: true },
  });

  const certificates: InnovationCertificateData[] = projects.map((p) => {
    const existingCert = p.labTests.find((l) => l.recordType === "INNOVATION_CERTIFICATE");
    let parsedMeta: Record<string, unknown> = {};
    if (existingCert) {
      try {
        parsedMeta = JSON.parse(existingCert.metricsJson || "{}");
      } catch {
        parsedMeta = {};
      }
    }

    const issuedDate =
      (p.gateHistory[0]?.decidedAt as Date | undefined) ||
      existingCert?.createdAt ||
      p.updatedAt;
    const issuedAtIso = issuedDate.toISOString();
    const verifierId =
      String(parsedMeta.verifierId || existingCert?.testedBy || govSigner?.id || "GOV-GARUT");

    const digitalSignatureHash =
      String(parsedMeta.digitalSignatureHash || "") ||
      buildDigitalSignatureHash({
        projectId: p.id,
        projectCode: p.projectCode,
        title: p.title,
        ownerUmkmId: p.ownerUmkmId,
        verifierId,
        issuedAtIso,
      });

    const permitRefs = p.labTests
      .filter(
        (l) =>
          ["HALAL_CHECKLIST", "SNI_CHECKLIST", "DISTRIBUTION_PERMIT"].includes(l.recordType) &&
          l.resultStatus === "PASSED"
      )
      .map((l) => l.certificateRef || l.title);

    return {
      certificateNumber:
        existingCert?.certificateRef || buildCertificateNumber(p.projectCode, issuedDate),
      projectId: p.id,
      projectCode: p.projectCode,
      productTitle: p.title,
      sector: p.sector,
      ownerName: p.owner.fullName,
      businessName: p.owner.umkmProfile?.businessName || p.owner.fullName,
      nibNumber: p.owner.umkmProfile?.nibNumber || "-",
      districtRegency: p.owner.umkmProfile?.districtRegency || "Kabupaten Garut, Jawa Barat",
      ideaOriginTitle: p.ideas[0]?.title || p.title,
      collaborators: p.members.map((m) => ({
        name: m.user.fullName,
        roleName: m.user.role.name,
        institution: m.user.stakeholderProfile?.institutionName || "Mitra Ekosistem",
      })),
      issuedAt: issuedAtIso,
      signerName:
        String(parsedMeta.signerName || "") ||
        govSigner?.fullName ||
        "Kepala Dinas Koperasi, UKM & Perindustrian",
      signerInstitution:
        String(parsedMeta.signerInstitution || "") ||
        govSigner?.stakeholderProfile?.institutionName ||
        "Pemerintah Kabupaten Garut",
      digitalSignatureHash,
      permitRefs,
      protectionScope:
        "Surat Pencatatan Karya Inovasi Produk & Perlindungan Desain Kolaboratif Multi-Stakeholder (Pra-HKI Daerah)",
    };
  });

  return NextResponse.json({ certificates });
}
