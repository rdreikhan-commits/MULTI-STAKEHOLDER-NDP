"use client";

import React, { useState } from "react";
import { X, Download, Printer, ShieldCheck, Award } from "lucide-react";
import type { InnovationCertificateData } from "@/lib/certificates";
import { downloadInnovationCertificatePdf } from "@/lib/pdfExport";

export function InnovationCertificateModal({
  certificate,
  onClose,
}: {
  certificate: InnovationCertificateData | null;
  onClose: () => void;
}) {
  const [downloading, setDownloading] = useState(false);

  if (!certificate) return null;

  const formattedDate = new Date(certificate.issuedAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  async function handleDownloadPdf() {
    if (!certificate) return;
    setDownloading(true);
    try {
      await downloadInnovationCertificatePdf(certificate);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B193C]/70 p-3 backdrop-blur-xs sm:p-6">
      <div className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-[#F4F7FC] p-4 shadow-2xl sm:p-6">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DCE3EE] bg-white px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#063063] sm:text-sm">
            <Award className="h-5 w-5 text-[#D9AC00]" />
            <span>Sertifikat Resmi A4 · Peluncuran & Pencatatan Inovasi (TTE Daerah)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#063063] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#1D63ED] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5 text-[#F2C200]" />
              {downloading ? "Menyiapkan PDF A4..." : "Unduh PDF (A4)"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE3EE] bg-white px-3.5 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
              title="Cetak lewat Browser"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cetak</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#F1F5F9] p-2 text-[#475569] hover:bg-[#E2E8F0]"
              title="Tutup"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Clean Formal & Aesthetic A4 Landscape Certificate Sheet */}
        <div className="mx-auto w-full max-w-[960px] rounded-xl bg-white p-2 shadow-lg">
          <div
            id="official-certificate-doc"
            className="relative flex flex-col justify-between rounded-lg border-[3px] border-[#063063] bg-white p-6 text-[#0F172A] sm:min-h-[600px] sm:p-10"
          >
            {/* Inner Gold Hairline Frame */}
            <div className="pointer-events-none absolute inset-2 rounded border border-[#D9AC00]/80" />

            <div className="relative z-10">
              {/* Formal Kop / Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D9AC00] pb-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src="/uii-logo.png"
                    alt="Logo Universitas Islam Indonesia"
                    className="h-14 w-12 shrink-0 object-contain"
                  />
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#063063]">
                      Pemerintah Kabupaten Garut · Ekosistem Riset UII
                    </div>
                    <div className="mt-0.5 text-sm font-extrabold tracking-tight text-[#063063] sm:text-base">
                      {certificate.signerInstitution}
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      Platform Kolaborasi Multi-Stakeholder Pengembangan Produk Baru (SIM-NPD)
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-[#DCE3EE] bg-[#F8FAFC] px-4 py-2 text-right">
                  <div className="text-[9px] font-bold uppercase tracking-widest text-[#64748B]">
                    Nomor Sertifikat TTE
                  </div>
                  <div className="font-mono-num mt-0.5 text-xs font-extrabold text-[#063063] sm:text-sm">
                    {certificate.certificateNumber}
                  </div>
                </div>
              </div>

              {/* Centered Formal Title */}
              <div className="mt-6 text-center">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B45309]">
                  Dokumen Validasi Peluncuran & Pencatatan Inovasi
                </div>
                <h1 className="mt-1.5 font-serif text-2xl font-bold tracking-wide text-[#063063] sm:text-3xl">
                  SERTIFIKAT INOVASI & PELUNCURAN PRODUK
                </h1>
                <p className="mx-auto mt-1.5 max-w-2xl text-xs text-[#475569]">
                  {certificate.protectionScope}
                </p>
              </div>

              {/* Structured Metadata Grid */}
              <div className="mt-6 rounded-2xl border border-[#DCE3EE] bg-[#F8FAFC]/80 p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                      Nama Produk Inovasi
                    </div>
                    <div className="mt-0.5 text-base font-extrabold text-[#063063]">
                      {certificate.productTitle}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                      Kode Proyek & Sektor
                    </div>
                    <div className="font-mono-num mt-0.5 text-sm font-bold text-[#0F172A]">
                      {certificate.projectCode} · {certificate.sector}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                      Pemilik Usaha / Pencipta Utama
                    </div>
                    <div className="mt-0.5 font-bold text-[#0F172A]">
                      {certificate.businessName} ({certificate.ownerName})
                    </div>
                    <div className="font-mono-num mt-0.5 text-[11px] text-[#475569]">
                      NIB: {certificate.nibNumber} · {certificate.districtRegency}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                      Asal Ide & Tanggal Penerbitan
                    </div>
                    <div className="mt-0.5 font-semibold text-[#0F172A]">
                      {certificate.ideaOriginTitle}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#475569]">
                      Diterbitkan pada {formattedDate}
                    </div>
                  </div>
                </div>

                {certificate.collaborators.length > 0 && (
                  <div className="mt-4 border-t border-[#DCE3EE] pt-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                      Kontributor Kolaborasi Pentahelix Terverifikasi
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {certificate.collaborators.map((c, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg border border-[#DCE3EE] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0F172A]"
                        >
                          <strong>{c.name}</strong> · {c.institution}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {certificate.permitRefs.length > 0 && (
                  <div className="mt-3 border-t border-[#DCE3EE] pt-3 text-[11px] font-medium text-[#15803D]">
                    Kelayakan & Izin Terverifikasi: {certificate.permitRefs.join(" · ")}
                  </div>
                )}
              </div>
            </div>

            {/* Clean Formal TTE Signature Footer */}
            <div className="relative z-10 mt-6 flex flex-col justify-between gap-4 border-t border-[#DCE3EE] pt-5 sm:flex-row sm:items-end">
              <div className="flex items-center gap-3.5">
                <svg
                  viewBox="0 0 64 64"
                  className="h-16 w-16 shrink-0 rounded-lg border border-[#063063]/25 bg-[#F8FAFC] p-1.5"
                  aria-label="Segel Verifikasi TTE"
                >
                  <rect x="4" y="4" width="16" height="16" fill="#063063" />
                  <rect x="44" y="4" width="16" height="16" fill="#063063" />
                  <rect x="4" y="44" width="16" height="16" fill="#063063" />
                  <rect x="26" y="10" width="12" height="12" fill="#D9AC00" />
                  <rect x="10" y="26" width="12" height="12" fill="#063063" />
                  <rect x="26" y="26" width="12" height="12" fill="#D9AC00" />
                  <rect x="42" y="26" width="12" height="12" fill="#063063" />
                  <rect x="26" y="44" width="12" height="12" fill="#063063" />
                  <rect x="44" y="44" width="16" height="16" fill="#063063" />
                </svg>
                <div className="max-w-md text-[10px] leading-relaxed text-[#475569]">
                  <div className="font-bold text-[#063063]">
                    Ditandatangani Secara Elektronik (TTE Pemerintah Daerah)
                  </div>
                  <div className="font-mono-num mt-0.5 break-all text-[9px] text-[#64748B]">
                    SHA-256: {certificate.digitalSignatureHash}
                  </div>
                  <div className="mt-0.5">
                    Dokumen resmi A4 ini tercatat pada ekosistem SIM-NPD UMKM Kab. Garut sebagai
                    bukti kelayakan peluncuran & prioritas karya inovasi kolaboratif.
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-left sm:text-right">
                <div className="text-[11px] text-[#64748B]">Garut, {formattedDate}</div>
                <div className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#15803D]/30 bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-bold text-[#15803D]">
                  <ShieldCheck className="h-3 w-3" /> VERIFIED BY PEMERINTAH [Adm]
                </div>
                <div className="mt-4 inline-block border-b border-[#063063] pb-0.5 text-xs font-extrabold text-[#063063]">
                  {certificate.signerName}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-[#475569]">
                  {certificate.signerInstitution}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
