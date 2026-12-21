import crypto from "crypto";

export interface InnovationCertificateData {
  certificateNumber: string;
  projectId: string;
  projectCode: string;
  productTitle: string;
  sector: string;
  ownerName: string;
  businessName: string;
  nibNumber: string;
  districtRegency: string;
  ideaOriginTitle: string;
  collaborators: { name: string; roleName: string; institution: string }[];
  issuedAt: string;
  signerName: string;
  signerInstitution: string;
  digitalSignatureHash: string;
  permitRefs: string[];
  protectionScope: string;
}

export function buildDigitalSignatureHash(input: {
  projectId: string;
  projectCode: string;
  title: string;
  ownerUmkmId: string;
  verifierId: string;
  issuedAtIso: string;
}): string {
  const payload = [
    input.projectId,
    input.projectCode,
    input.title,
    input.ownerUmkmId,
    input.verifierId,
    input.issuedAtIso,
    process.env.JWT_SECRET || "SIM-NPD-UII-GARUT-TTE",
  ].join("|");
  return crypto.createHash("sha256").update(payload).digest("hex").toUpperCase();
}

export function buildCertificateNumber(projectCode: string, date: Date): string {
  const year = date.getUTCFullYear();
  return `CERT-HKI-${projectCode}-${year}`;
}
