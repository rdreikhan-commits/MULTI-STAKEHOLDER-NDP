import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, assertProjectStageEditable } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

// M7.1-M7.4: Sample Shipments (MF-02), Prototype Sampling, Lab Quality Tests & Halal/SNI Checklists (MF-03)
export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const path = `/api/projects/${id}/prototypes`;
  const { session, errorResponse } = await requireAuth(
    ["ROLE_UMKM", "ROLE_SUPPLIER", "ROLE_AKADEMISI", "ROLE_PEMERINTAH"],
    "POST",
    path
  );
  if (errorResponse || !session) return errorResponse!;

  const body = await req.json();

  // Stage 7 (Pra-peluncuran) also allows UMKM to submit permit docs & Pemerintah to verify permits
  const isPermitInStage7 =
    body.kind === "LAB_CERT" &&
    ["HALAL_CHECKLIST", "SNI_CHECKLIST", "DISTRIBUTION_PERMIT"].includes(String(body.recordType || ""));

  const stageCheck = await assertProjectStageEditable({
    projectId: id,
    stageNo: isPermitInStage7 && body.stageNo === 7 ? 7 : 5,
    actorId: session.userId,
    actorRole: session.roleCode,
    method: "POST",
    path,
  });
  if (stageCheck.errorResponse) return stageCheck.errorResponse;

  if (body.kind === "SHIPMENT") {
    if (!["ROLE_UMKM", "ROLE_SUPPLIER"].includes(session.roleCode)) {
      return NextResponse.json(
        { error: "Hanya UMKM atau Supplier yang dapat mencatat pengiriman sampel." },
        { status: 403 }
      );
    }
    const shipment = await prisma.sampleShipment.create({
      data: {
        projectId: id,
        supplierId: body.supplierId || session.userId,
        materialId: body.materialId || null,
        trackingNumber: String(body.trackingNumber || `GRT-${Date.now().toString().slice(-6)}`),
        courierName: String(body.courierName || "JNE Cargo"),
        quantity: Number(body.quantity || 10),
        unit: String(body.unit || "sqft"),
        status: session.roleCode === "ROLE_SUPPLIER" ? "SHIPPED" : "REQUESTED",
        requestedBy: session.userId,
        shippedAt: session.roleCode === "ROLE_SUPPLIER" ? new Date() : null,
        notes: body.notes || null,
      },
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "SAMPLE_SHIPMENT_RECORDED",
      entityType: "SAMPLE_SHIPMENT",
      entityId: shipment.id,
      projectId: id,
      httpStatus: 201,
      method: "POST",
      path,
    });
    return NextResponse.json({ shipment }, { status: 201 });
  }

  if (body.kind === "LAB_CERT") {
    const isCertRecord = ["HALAL_CHECKLIST", "SNI_CHECKLIST", "DISTRIBUTION_PERMIT"].includes(
      String(body.recordType || "")
    );
    if (isCertRecord && !["ROLE_PEMERINTAH", "ROLE_UMKM"].includes(session.roleCode)) {
      return NextResponse.json(
        { error: "Dokumen/verifikasi izin hanya dapat diproses oleh UMKM atau Pemerintah." },
        { status: 403 }
      );
    }
    const resolvedResultStatus =
      isCertRecord && session.roleCode === "ROLE_UMKM"
        ? "PENDING"
        : String(body.resultStatus || "PASSED");
    if (!isCertRecord && session.roleCode !== "ROLE_AKADEMISI") {
      return NextResponse.json(
        { error: "Uji mutu laboratorium hanya dapat diisi oleh Akademisi." },
        { status: 403 }
      );
    }
    const lab = await prisma.labTestCertification.create({
      data: {
        projectId: id,
        prototypeId: body.prototypeId || null,
        recordType: String(body.recordType || "LAB_QUALITY_TEST"),
        title: String(body.title),
        testedBy: session.userId,
        resultStatus: resolvedResultStatus,
        metricsJson:
          typeof body.metricsJson === "string"
            ? body.metricsJson
            : JSON.stringify(body.metrics || {}),
        recommendations: body.recommendations || null,
        certificateRef: body.certificateRef || null,
        attachmentUrl: body.attachmentUrl || null,
      },
    });

    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "LAB_OR_CERTIFICATION_RECORDED",
      entityType: "LAB_TEST_CERTIFICATION",
      entityId: lab.id,
      projectId: id,
      httpStatus: 201,
      method: "POST",
      path,
      details: { recordType: lab.recordType, resultStatus: lab.resultStatus },
    });
    return NextResponse.json({ lab }, { status: 201 });
  }

  if (session.roleCode !== "ROLE_UMKM") {
    return NextResponse.json(
      { error: "Log sampling prototipe hanya dikelola oleh UMKM pemilik proyek." },
      { status: 403 }
    );
  }

  const count = await prisma.prototype.count({ where: { projectId: id } });
  const proto = await prisma.prototype.create({
    data: {
      projectId: id,
      versionNo: body.versionNo || `v1.${count}`,
      title: String(body.title),
      samplingNotes: String(body.samplingNotes || ""),
      photoUrl: body.photoUrl || null,
      progressPercent: Number(body.progressPercent || 50),
      status: String(body.status || "SAMPLING"),
      createdBy: session.userId,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: "PROTOTYPE_SAMPLING_CREATED",
    entityType: "PROTOTYPE",
    entityId: proto.id,
    projectId: id,
    httpStatus: 201,
    method: "POST",
    path,
  });

  return NextResponse.json({ prototype: proto }, { status: 201 });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const path = `/api/projects/${id}/prototypes`;
  const { session, errorResponse } = await requireAuth(
    ["ROLE_UMKM", "ROLE_SUPPLIER", "ROLE_PEMERINTAH"],
    "PATCH",
    path
  );
  if (errorResponse || !session) return errorResponse!;

  const { shipmentId, status, labId, resultStatus, recommendations } = await req.json();

  if (labId && session.roleCode === "ROLE_PEMERINTAH") {
    const updatedLab = await prisma.labTestCertification.update({
      where: { id: labId },
      data: {
        resultStatus: String(resultStatus || "PASSED"),
        recommendations: recommendations || null,
        testedBy: session.userId,
      },
    });
    await logAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: `PERMIT_VERIFICATION_${updatedLab.resultStatus}`,
      entityType: "LAB_TEST_CERTIFICATION",
      entityId: labId,
      projectId: id,
      httpStatus: 200,
      method: "PATCH",
      path,
    });
    return NextResponse.json({ lab: updatedLab });
  }

  if (!shipmentId || !["REQUESTED", "SHIPPED", "RECEIVED"].includes(status)) {
    return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });
  }

  const updated = await prisma.sampleShipment.update({
    where: { id: shipmentId },
    data: {
      status,
      shippedAt: status === "SHIPPED" ? new Date() : undefined,
      receivedAt: status === "RECEIVED" ? new Date() : undefined,
    },
  });

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: `SAMPLE_SHIPMENT_${status}`,
    entityType: "SAMPLE_SHIPMENT",
    entityId: shipmentId,
    projectId: id,
    httpStatus: 200,
    method: "PATCH",
    path,
  });

  return NextResponse.json({ shipment: updated });
}
