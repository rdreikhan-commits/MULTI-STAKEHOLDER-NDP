"use client";

import { jsPDF } from "jspdf";
import type { InnovationCertificateData } from "./certificates";

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function drawDeterministicSeal(doc: jsPDF, x: number, y: number, size: number, hash: string) {
  const cells = 7;
  const cell = size / cells;
  doc.setDrawColor(6, 48, 99);
  doc.setLineWidth(0.3);
  doc.rect(x - 1, y - 1, size + 2, size + 2);

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const isCorner =
        (r < 2 && c < 2) || (r < 2 && c >= cells - 2) || (r >= cells - 2 && c < 2);
      const charCode = hash.charCodeAt((r * cells + c) % Math.max(1, hash.length)) || 65;
      const filled = isCorner || charCode % 2 === 0;
      if (filled) {
        if (r === 3 && c === 3) doc.setFillColor(217, 172, 0);
        else doc.setFillColor(6, 48, 99);
        doc.rect(x + c * cell, y + r * cell, cell * 0.9, cell * 0.9, "F");
      }
    }
  }
}

export async function downloadInnovationCertificatePdf(certificate: InnovationCertificateData) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageW = 297;
  const pageH = 210;
  const logoData = await loadImageAsDataUrl("/uii-logo.png");

  // Background & Clean Formal A4 Double Border
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageW, pageH, "F");

  // Outer Navy Frame (#063063) & Inner Gold Hairline (#D4AF37)
  doc.setDrawColor(6, 48, 99);
  doc.setLineWidth(1.2);
  doc.rect(10, 10, pageW - 20, pageH - 20);

  doc.setDrawColor(217, 172, 0);
  doc.setLineWidth(0.5);
  doc.rect(13, 13, pageW - 26, pageH - 26);

  // Corner decorative accents
  doc.setFillColor(6, 48, 99);
  doc.rect(10, 10, 6, 1.8, "F");
  doc.rect(10, 10, 1.8, 6, "F");
  doc.rect(pageW - 16, 10, 6, 1.8, "F");
  doc.rect(pageW - 11.8, 10, 1.8, 6, "F");
  doc.rect(10, pageH - 11.8, 6, 1.8, "F");
  doc.rect(10, pageH - 16, 1.8, 6, "F");
  doc.rect(pageW - 16, pageH - 11.8, 6, 1.8, "F");
  doc.rect(pageW - 11.8, pageH - 16, 1.8, 6, "F");

  // Header Institution Section
  if (logoData) {
    doc.addImage(logoData, "PNG", 20, 19, 17, 21);
  }

  doc.setTextColor(6, 48, 99);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("PEMERINTAH KABUPATEN GARUT · EKOSISTEM RISET UNIVERSITAS ISLAM INDONESIA", 41, 24);

  doc.setFontSize(12);
  doc.text(certificate.signerInstitution.toUpperCase(), 41, 30);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text("Platform Digital Kolaborasi Multi-Stakeholder NPD UMKM (SIM-NPD)", 41, 35.5);

  // Certificate Number Pill on Top-Right
  doc.setDrawColor(220, 227, 238);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(208, 19, 69, 17, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("NOMOR SERTIFIKAT TTE", 242.5, 24.5, { align: "center" });
  doc.setFont("courier", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(6, 48, 99);
  doc.text(certificate.certificateNumber, 242.5, 31, { align: "center" });

  // Gold divider line under header
  doc.setDrawColor(217, 172, 0);
  doc.setLineWidth(0.7);
  doc.line(20, 44, pageW - 20, 44);

  // Main Certificate Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(180, 130, 0);
  doc.text("DOKUMEN RESMI VALIDASI PELUNCURAN & PENCATATAN INOVASI PRODUK", pageW / 2, 52, {
    align: "center",
  });

  doc.setFont("times", "bold");
  doc.setFontSize(20);
  doc.setTextColor(6, 48, 99);
  doc.text("SERTIFIKAT INOVASI & PELUNCURAN PRODUK", pageW / 2, 61, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(certificate.protectionScope, pageW / 2, 67.5, { align: "center" });

  // Formal Body Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(220, 227, 238);
  doc.setLineWidth(0.4);
  doc.roundedRect(20, 73, pageW - 40, 72, 3, 3, "FD");

  const leftX = 28;
  const rightX = 156;
  let y = 82;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("NAMA PRODUK INOVASI", leftX, y);
  doc.text("KODE PROYEK & SEKTOR", rightX, y);

  y += 5.5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(6, 48, 99);
  const titleLines = doc.splitTextToSize(certificate.productTitle, 118);
  doc.text(titleLines[0] || certificate.productTitle, leftX, y);
  doc.setFont("courier", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`${certificate.projectCode} · ${certificate.sector}`, rightX, y);

  y += 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("PEMILIK USAHA / PENCIPTA UTAMA", leftX, y);
  doc.text("ASAL IDE & TANGGAL PENERBITAN", rightX, y);

  const formattedDate = new Date(certificate.issuedAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  y += 5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`${certificate.businessName} (${certificate.ownerName})`, leftX, y);
  doc.text(
    doc.splitTextToSize(certificate.ideaOriginTitle, 115)[0] || certificate.ideaOriginTitle,
    rightX,
    y
  );

  y += 4.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`NIB: ${certificate.nibNumber} · ${certificate.districtRegency}`, leftX, y);
  doc.text(`Diterbitkan pada ${formattedDate}`, rightX, y);

  // Collaborators & Permits Divider inside Box
  y += 7.5;
  doc.setDrawColor(220, 227, 238);
  doc.line(28, y, pageW - 28, y);

  y += 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("KONTRIBUTOR KOLABORASI PENTAHELIX TERVERIFIKASI", leftX, y);

  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  const collabLine =
    certificate.collaborators.length > 0
      ? certificate.collaborators.map((c) => `${c.name} (${c.institution})`).join("  •  ")
      : "UMKM Pelaksana & Ekosistem Kolaborasi Kab. Garut";
  const collabWrapped = doc.splitTextToSize(collabLine, pageW - 56);
  doc.text(collabWrapped.slice(0, 2), leftX, y);

  y += collabWrapped.length > 1 ? 10 : 6;
  if (certificate.permitRefs.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(21, 128, 61);
    doc.text(
      `Kelayakan & Izin Terverifikasi: ${certificate.permitRefs.join("  ·  ")}`,
      leftX,
      y
    );
  }

  // Footer TTE Verification & Signature Block
  const sigY = 154;
  drawDeterministicSeal(doc, 22, sigY, 22, certificate.digitalSignatureHash);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(6, 48, 99);
  doc.text("DITANDATANGANI SECARA ELEKTRONIK (TTE PEMERINTAH DAERAH)", 48, sigY + 4);

  doc.setFont("courier", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(`SHA-256: ${certificate.digitalSignatureHash}`, 48, sigY + 9);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  const legalLines = doc.splitTextToSize(
    "Dokumen ini merupakan bukti sah peluncuran produk dan pencatatan prioritas karya inovasi kolaboratif pada ekosistem SIM-NPD UMKM Kabupaten Garut sebagai rujukan pengajuan HKI / Hak Cipta resmi.",
    132
  );
  doc.text(legalLines, 48, sigY + 14.5);

  // Signer Column (Right Side)
  const signRightX = pageW - 22;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Garut, ${formattedDate}`, signRightX, sigY + 3, { align: "right" });

  doc.setFillColor(220, 252, 231);
  doc.setDrawColor(134, 239, 172);
  doc.roundedRect(signRightX - 52, sigY + 5.5, 52, 5.5, 2.5, 2.5, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(21, 128, 61);
  doc.text("VERIFIED BY PEMERINTAH [Adm]", signRightX - 26, sigY + 9.2, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(6, 48, 99);
  doc.text(certificate.signerName, signRightX, sigY + 21, { align: "right" });
  doc.setDrawColor(6, 48, 99);
  doc.setLineWidth(0.3);
  doc.line(signRightX - 58, sigY + 22.3, signRightX, sigY + 22.3);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(certificate.signerInstitution, signRightX, sigY + 26.5, { align: "right" });

  doc.save(`Sertifikat-TTE-${certificate.projectCode}.pdf`);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function downloadProjectDocumentPdf(project: any) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageW = 210;
  const margin = 16;
  const contentW = pageW - margin * 2;
  const logoData = await loadImageAsDataUrl("/uii-logo.png");

  let y = 18;
  if (logoData) {
    doc.addImage(logoData, "PNG", margin, y - 2, 14, 17);
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(6, 48, 99);
  doc.text("SIM-NPD UMKM · EKOSISTEM KOLABORASI MULTI-STAKEHOLDER", margin + 17, y + 2);

  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text("DOKUMEN RESMI PENGEMBANGAN PRODUK BARU (NPD)", margin + 17, y + 8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("Program Doktor Rekayasa Industri FTI Universitas Islam Indonesia", margin + 17, y + 13);

  doc.setFont("courier", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(6, 48, 99);
  doc.text(`DOC-${project.projectCode}`, pageW - margin, y + 4, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(`Status: ${project.status} · Tahap ${project.currentStageNo}/7`, pageW - margin, y + 9, {
    align: "right",
  });

  y += 20;
  doc.setDrawColor(6, 48, 99);
  doc.setLineWidth(0.8);
  doc.line(margin, y, pageW - margin, y);
  doc.setDrawColor(217, 172, 0);
  doc.setLineWidth(0.4);
  doc.line(margin, y + 1.2, pageW - margin, y + 1.2);

  y += 9;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(6, 48, 99);
  doc.text("I. IDENTITAS PROYEK & PEMILIK USAHA", margin, y);
  y += 4;

  const umkmName = project.owner?.umkmProfile?.businessName || project.owner?.fullName || "-";
  const nib = project.owner?.umkmProfile?.nibNumber || "-";
  const rows: [string, string][] = [
    ["Kode & Nama Produk", `[${project.projectCode}] ${project.title}`],
    ["UMKM Pemilik Proyek", `${umkmName} (NIB: ${nib})`],
    ["Sektor & Anggaran", `${project.sector} · Rp ${Number(project.initialBudget || 0).toLocaleString("id-ID")}`],
    ["Deskripsi Produk", String(project.description || "-")],
  ];

  for (const [label, val] of rows) {
    const wrapped = doc.splitTextToSize(val, contentW - 48);
    const rowH = Math.max(7.5, wrapped.length * 4.5 + 3);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(220, 227, 238);
    doc.rect(margin, y, 44, rowH, "FD");
    doc.rect(margin + 44, y, contentW - 44, rowH, "D");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(label, margin + 2.5, y + 5);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(wrapped, margin + 46.5, y + 5);
    y += rowH;
  }

  y += 9;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(6, 48, 99);
  doc.text("II. IDEASI, ASESMEN MITRA & SKOR PENYARINGAN", margin, y);
  y += 5;

  const ideas = project.ideas || [];
  if (ideas.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text("Belum ada catatan ide produk.", margin, y);
    y += 8;
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const item of ideas.slice(0, 4) as any[]) {
      if (y > 250) {
        doc.addPage("a4", "portrait");
        y = 20;
      }
      const lineText = `${item.title} (${item.sourceType}) — Skor: ${item.weightedScore ?? "-"}/5 | Stok: ${item.supplyAvailable === true ? "Tersedia" : "Belum"} | Regulasi: ${item.regulationNotes || "-"}`;
      const wrapped = doc.splitTextToSize(lineText, contentW - 5);
      const boxH = wrapped.length * 4.5 + 4;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(220, 227, 238);
      doc.rect(margin, y, contentW, boxH, "FD");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(wrapped, margin + 2.5, y + 4.5);
      y += boxH + 2;
    }
  }

  y += 7;
  if (y > 240) {
    doc.addPage("a4", "portrait");
    y = 20;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(6, 48, 99);
  doc.text("III. REKAM JEJAK KEPUTUSAN STAGE-GATE", margin, y);
  y += 5;

  const history = project.gateHistory || [];
  if (history.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text("Belum ada keputusan Stage-Gate.", margin, y);
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const h of history.slice(0, 10) as any[]) {
      if (y > 268) {
        doc.addPage("a4", "portrait");
        y = 20;
      }
      const line = `Gate ${h.stageNo} (${h.versionNo}) [${h.decision}]: ${h.notes}`;
      const wrapped = doc.splitTextToSize(line, contentW - 4);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 4.5 + 2;
    }
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Dicetak otomatis dalam format A4 dari SIM-NPD UMKM · ${new Date().toLocaleDateString("id-ID")}`,
    margin,
    286
  );

  doc.save(`Dokumen-NPD-${project.projectCode}.pdf`);
}
