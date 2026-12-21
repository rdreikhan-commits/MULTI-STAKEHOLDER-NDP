import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, forbidWithAudit } from "@/lib/rbac";
import { decryptFinancialField } from "@/lib/crypto";
import { logAudit, createNotification } from "@/lib/audit";
import { buildCertificateNumber, buildDigitalSignatureHash } from "@/lib/certificates";

function bumpVersion(current: string): string {
  const match = /^v(\d+)\.(\d+)$/.exec(current);
  if (!match) return "v1.1";
  return `v${Number(match[1])}.${Number(match[2]) + 1}`;
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const path = `/api/projects/${id}/gate`;

  const { session, errorResponse } = await requireAuth(undefined, "POST", path);
  if (errorResponse || !session) return errorResponse!;

  const project = await prisma.npdProject.findUnique({
    where: { id },
    include: {
      stages: { orderBy: { stageNo: "asc" } },
      owner: { include: { umkmProfile: true } },
      members: {
        where: { invitationStatus: "ACCEPTED" },
        include: { user: { include: { role: true, stakeholderProfile: true } } },
      },
      ideas: { where: { deletedAt: null } },
      screeningCriteria: true,
      concepts: true,
      conceptTests: true,
      supplierQuotes: true,
      financials: true,
      prototypes: true,
      labTests: true,
      performanceMetric: true,
    },
  });

  if (!project || project.deletedAt) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }

  const { stageNo, decision, rollbackToStage, notes } = await req.json();
  const targetStageNo = Number(stageNo);

  if (
    !["PASS_GO", "HOLD", "REVISION_ROLLBACK", "NO_GO_ARCHIVE", "CLOSE_PROJECT"].includes(
      decision
    )
  ) {
    return NextResponse.json({ error: "Keputusan Gate tidak valid." }, { status: 400 });
  }
  if (!notes || String(notes).trim().length < 3) {
    return NextResponse.json(
      { error: "Catatan keputusan Stage-Gate wajib diisi." },
      { status: 400 }
    );
  }

  // GUARDRAIL OTORISASI:
  // - Tahap 7 Peluncuran (PASS_GO -> LAUNCHED): ACC wajib oleh PEMERINTAH (M9 RBAC CRUA & BPMN B4)
  // - Tahap 1-6 & Hold/Rollback/Archive/Close: dikunci khusus untuk UMKM pemilik proyek
  const isGovLaunchApproval = targetStageNo === 7 && decision === "PASS_GO";

  if (isGovLaunchApproval) {
    if (session.roleCode !== "ROLE_PEMERINTAH") {
      return forbidWithAudit({
        actorId: session.userId,
        actorRole: session.roleCode,
        action: "LAUNCH_APPROVAL_AUTHORITY_BLOCKED",
        entityType: "STAGE_GATE",
        entityId: id,
        projectId: id,
        httpStatus: 403,
        method: "POST",
        path,
        message:
          "HTTP 403 Forbidden: Persetujuan peluncuran produk (Tahap 7) dan verifikasi izin merupakan kewenangan Pemerintah.",
      });
    }
  } else if (session.roleCode !== "ROLE_UMKM" || project.ownerUmkmId !== session.userId) {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "STAGE_GATE_AUTHORITY_BLOCKED",
      entityType: "STAGE_GATE",
      entityId: id,
      projectId: id,
      httpStatus: 403,
      method: "POST",
      path,
      message:
        "HTTP 403 Forbidden: Persetujuan Stage-Gate 1–6 dikunci khusus untuk ROLE_UMKM pemilik proyek.",
    });
  }

  if (project.status === "ARCHIVED" || project.status === "CLOSED") {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "STAGE_GATE_ARCHIVED_BLOCKED",
      entityType: "STAGE_GATE",
      entityId: id,
      projectId: id,
      httpStatus: 409,
      method: "POST",
      path,
      message: `HTTP 409 Conflict: Proyek berstatus ${project.status} dan tidak dapat diproses lagi.`,
    });
  }

  const currentStage = project.stages.find((s) => s.stageNo === targetStageNo);
  if (!currentStage || currentStage.status === "LOCKED") {
    return forbidWithAudit({
      actorId: session.userId,
      actorRole: session.roleCode,
      action: "STAGE_GATE_LOCKED_VIOLATION",
      entityType: "STAGE_GATE",
      entityId: currentStage?.id ?? null,
      projectId: id,
      httpStatus: 409,
      method: "POST",
      path,
      message: `HTTP 409 Conflict: Gate ${targetStageNo} tidak dapat diproses karena tahap masih LOCKED.`,
    });
  }

  // ============================================================================
  // STRICT ANTI-FAST-TRACK VALIDATION PER GATE (Sesuai BPMN & Logika Keputusan)
  // ============================================================================
  if (decision === "PASS_GO") {
    if (targetStageNo === 1) {
      if (project.ideas.length < 1) {
        return NextResponse.json(
          { error: "Syarat Gate 1 belum terpenuhi: Minimal harus ada 1 ide produk di Tahap 1." },
          { status: 400 }
        );
      }
    } else if (targetStageNo === 2) {
      const totalWeight = project.screeningCriteria.reduce((s, c) => s + c.weightPercent, 0);
      const hasQualifiedIdea = project.ideas.some(
        (i) => (i.weightedScore ?? 0) >= 3.5 && i.supplyAvailable === true && Boolean(i.regulationNotes)
      );
      if (Math.abs(totalWeight - 100) > 0.01) {
        return NextResponse.json(
          { error: "Syarat Gate 2 belum terpenuhi: Kriteria seleksi UMKM harus berjumlah 100%." },
          { status: 400 }
        );
      }
      if (!hasQualifiedIdea) {
        return NextResponse.json(
          {
            error:
              "Syarat Gate 2 belum terpenuhi: Minimal 1 ide wajib memiliki skor Akademisi ≥ 3.50/5, verifikasi stok Supplier, dan tinjauan regulasi Pemerintah.",
          },
          { status: 400 }
        );
      }
    } else if (targetStageNo === 3) {
      const hasConcept = project.concepts.length >= 1;
      const hasConceptTest = project.conceptTests.some((t) => t.testType === "CONCEPT_TEST");
      const conceptResponses = await prisma.feedback.findMany({
        where: { projectId: id, feedbackType: "CONCEPT_RESPONSE", deletedAt: null },
      });
      const interestPct = conceptResponses.length
        ? (conceptResponses.filter((r) => r.convertedToBuy).length / conceptResponses.length) * 100
        : 0;

      if (!hasConcept || !hasConceptTest || conceptResponses.length < 1 || interestPct < 70) {
        return NextResponse.json(
          {
            error:
              "Syarat Gate 3 belum terpenuhi: Wajib ada dokumen konsep, survei uji konsep Akademisi, dan minimal 70% responden Konsumen menyatakan berminat.",
          },
          { status: 400 }
        );
      }
    } else if (targetStageNo === 4) {
      let hasMktStrategy = false;
      let marginVal = 0;
      if (project.financials) {
        try {
          const mkt = JSON.parse(project.financials.marketingStrategyJson || "{}");
          hasMktStrategy = Boolean(mkt.segment && mkt.positioning);
        } catch {
          hasMktStrategy = false;
        }
        marginVal = Number(decryptFinancialField(project.financials.marginPercentEncrypted) || 0);
      }
      if (!hasMktStrategy || project.supplierQuotes.length < 1 || marginVal <= 0) {
        return NextResponse.json(
          {
            error:
              "Syarat Gate 4 belum terpenuhi: Wajib ada strategi pemasaran Akademisi, minimal 1 penawaran Supplier, dan proyeksi margin positif UMKM.",
          },
          { status: 400 }
        );
      }
    } else if (targetStageNo === 5) {
      const hasPrototype = project.prototypes.length >= 1;
      const hasPassedLab = project.labTests.some(
        (l) => l.recordType === "LAB_QUALITY_TEST" && l.resultStatus === "PASSED"
      );
      if (!hasPrototype || !hasPassedLab) {
        return NextResponse.json(
          {
            error:
              "Syarat Gate 5 belum terpenuhi: Wajib ada log prototipe UMKM dan hasil Uji Mutu Lab Akademisi berstatus LULUS (PASSED).",
          },
          { status: 400 }
        );
      }
    } else if (targetStageNo === 6) {
      const hasMarketTest = project.conceptTests.some((t) => t.testType === "MARKET_TEST");
      const marketResponses = await prisma.feedback.findMany({
        where: { projectId: id, feedbackType: "MARKET_RESPONSE", deletedAt: null },
      });
      const avgRating = marketResponses.length
        ? marketResponses.reduce((a, b) => a + (b.rating ?? 0), 0) / marketResponses.length
        : 0;
      if (!hasMarketTest || marketResponses.length < 1 || avgRating < 3.5) {
        return NextResponse.json(
          {
            error:
              "Syarat Gate 6 belum terpenuhi: Wajib ada skenario Uji Pasar dan umpan balik Konsumen dengan rata-rata rating ≥ 3.5 / 5.",
          },
          { status: 400 }
        );
      }
    } else if (targetStageNo === 7) {
      const passedPermit = project.labTests.some(
        (l) =>
          ["HALAL_CHECKLIST", "SNI_CHECKLIST", "DISTRIBUTION_PERMIT"].includes(l.recordType) &&
          l.resultStatus === "PASSED"
      );
      if (!passedPermit) {
        return NextResponse.json(
          {
            error:
              "Syarat Peluncuran (Gate 7) belum terpenuhi: Dokumen izin (Izin Edar/Halal/SNI) harus berstatus PASSED.",
          },
          { status: 400 }
        );
      }
    }
  }

  if (decision === "CLOSE_PROJECT") {
    if (project.status !== "LAUNCHED" || !project.performanceMetric) {
      return NextResponse.json(
        {
          error:
            "Proyek hanya dapat ditutup setelah resmi diluncurkan (LAUNCHED) dan Evaluasi Kinerja NPD diisi.",
        },
        { status: 400 }
      );
    }
  }

  const now = new Date();
  const slaDue = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  let resolvedRollback: number | null = null;

  if (decision === "CLOSE_PROJECT") {
    await prisma.npdProject.update({
      where: { id },
      data: { status: "CLOSED" },
    });
  } else if (decision === "PASS_GO") {
    await prisma.npdStage.update({
      where: { id: currentStage.id },
      data: { status: "COMPLETED", completedAt: now },
    });

    if (targetStageNo < 7) {
      const nextStage = project.stages.find((s) => s.stageNo === targetStageNo + 1);
      if (nextStage) {
        await prisma.npdStage.update({
          where: { id: nextStage.id },
          data: { status: "IN_PROGRESS", slaDueAt: slaDue },
        });
      }
      await prisma.npdProject.update({
        where: { id },
        data: { status: "ACTIVE", currentStageNo: targetStageNo + 1 },
      });
    } else {
      await prisma.npdProject.update({
        where: { id },
        data: { status: "LAUNCHED", currentStageNo: 7 },
      });

      // Auto-issue TTE Launch & Innovation Protection Certificate (Pra-HKI Daerah)
      const certAlready = project.labTests.find((l) => l.recordType === "INNOVATION_CERTIFICATE");
      if (!certAlready) {
        const signer = await prisma.user.findUnique({
          where: { id: session.userId },
          include: { stakeholderProfile: true },
        });
        const issuedAtIso = now.toISOString();
        const certNo = buildCertificateNumber(project.projectCode, now);
        const digitalSignatureHash = buildDigitalSignatureHash({
          projectId: project.id,
          projectCode: project.projectCode,
          title: project.title,
          ownerUmkmId: project.ownerUmkmId,
          verifierId: session.userId,
          issuedAtIso,
        });

        await prisma.labTestCertification.create({
          data: {
            projectId: project.id,
            recordType: "INNOVATION_CERTIFICATE",
            title: `Sertifikat Peluncuran & Pencatatan Inovasi: ${project.title}`,
            testedBy: session.userId,
            resultStatus: "PASSED",
            certificateRef: certNo,
            metricsJson: JSON.stringify({
              certificateNumber: certNo,
              issuedAt: issuedAtIso,
              verifierId: session.userId,
              signerName: signer?.fullName || "Verifikator Pemerintah Daerah",
              signerInstitution:
                signer?.stakeholderProfile?.institutionName ||
                "Dinas Koperasi, UKM & Perindustrian Kab. Garut",
              digitalSignatureHash,
              collaborators: project.members.map((m) => ({
                name: m.user.fullName,
                roleName: m.user.role.name,
                institution: m.user.stakeholderProfile?.institutionName || "Mitra Ekosistem",
              })),
            }),
            recommendations:
              "Sertifikat resmi peluncuran produk & pencatatan prioritas karya inovasi kolaboratif bertanda tangan elektronik Pemerintah Daerah.",
          },
        });

        await createNotification({
          userId: project.ownerUmkmId,
          projectId: id,
          notifType: "VERIFICATION",
          title: `Sertifikat TTE Terbit (${certNo})`,
          message: `Produk "${project.title}" resmi diluncurkan oleh Pemerintah dan memperoleh Sertifikat Inovasi TTE ${certNo}.`,
        });
      }
    }
  } else if (decision === "HOLD") {
    await prisma.npdProject.update({
      where: { id },
      data: { status: "ON_HOLD" },
    });
  } else if (decision === "REVISION_ROLLBACK") {
    const rbStage = rollbackToStage ? Number(rollbackToStage) : Math.max(1, targetStageNo - 1);
    if (rbStage < 1 || rbStage > targetStageNo) {
      return NextResponse.json({ error: "Target tahap rollback tidak valid." }, { status: 400 });
    }
    resolvedRollback = rbStage;

    for (const st of project.stages) {
      if (st.stageNo === rbStage) {
        await prisma.npdStage.update({
          where: { id: st.id },
          data: {
            status: "REVISION",
            versionNo: bumpVersion(st.versionNo),
            slaDueAt: slaDue,
          },
        });
      } else if (st.stageNo > rbStage) {
        await prisma.npdStage.update({
          where: { id: st.id },
          data: { status: "LOCKED" },
        });
      }
    }

    await prisma.npdProject.update({
      where: { id },
      data: { status: "ACTIVE", currentStageNo: rbStage },
    });
  } else if (decision === "NO_GO_ARCHIVE") {
    await prisma.npdProject.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });
  }

  const history = await prisma.stageGateHistory.create({
    data: {
      projectId: id,
      stageNo: targetStageNo,
      versionNo: currentStage.versionNo,
      decision,
      rollbackToStage: resolvedRollback,
      decidedBy: session.userId,
      notes: String(notes).trim(),
    },
  });

  for (const m of project.members) {
    await createNotification({
      userId: m.userId,
      projectId: id,
      notifType: "GATE_DECISION",
      title: `Keputusan Gate ${targetStageNo}: ${decision} (${project.projectCode})`,
      message: `${notes}${resolvedRollback ? ` — Rollback ke Tahap ${resolvedRollback}` : ""}`,
    });
  }

  await logAudit({
    actorId: session.userId,
    actorRole: session.roleCode,
    action: isGovLaunchApproval
      ? "GOVERNMENT_LAUNCH_APPROVED"
      : `STAGE_GATE_DECISION_${decision}`,
    entityType: "STAGE_GATE",
    entityId: history.id,
    projectId: id,
    httpStatus: 200,
    method: "POST",
    path,
    details: { stageNo: targetStageNo, decision, rollbackToStage: resolvedRollback },
  });

  return NextResponse.json({ history });
}
