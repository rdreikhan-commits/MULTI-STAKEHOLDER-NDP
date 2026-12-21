"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  ShieldAlert,
  Lock,
  CheckCircle2,
  RotateCcw,
  PauseCircle,
  Archive,
  Users,
  Lightbulb,
  Sliders,
  Layers,
  DollarSign,
  Truck,
  FlaskConical,
  ShoppingBag,
  Rocket,
  MessageSquare,
  History,
  KeyRound,
  Send,
  Sparkles,
  Activity,
  Award,
  Upload,
  FileText,
  Printer,
  Search,
  Download,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { StageStepper, type StageItem } from "./StageStepper";
import { NPD_STAGES_META, type RoleCode } from "@/lib/constants";
import { InnovationCertificateModal } from "./InnovationCertificateModal";
import type { InnovationCertificateData } from "@/lib/certificates";
import { downloadProjectDocumentPdf } from "@/lib/pdfExport";

interface CurrentUser {
  id: string;
  fullName: string;
  roleCode: RoleCode;
}

interface ProjectWorkspaceProps {
  projectId: string;
  currentUser: CurrentUser;
  onBack: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
}

export function ProjectWorkspace({
  projectId,
  currentUser,
  onBack,
  onNotify,
}: ProjectWorkspaceProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStageNo, setSelectedStageNo] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);

  // Collaboration request state ("Minta Kontribusi Mitra")
  const [collabRole, setCollabRole] = useState("ROLE_AKADEMISI");
  const [collabMessage, setCollabMessage] = useState("");

  const [partnerQuery, setPartnerQuery] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [partnerResults, setPartnerResults] = useState<any[]>([]);
  const [searchingPartners, setSearchingPartners] = useState(false);

  const [ideaTitle, setIdeaTitle] = useState("");
  const [ideaDesc, setIdeaDesc] = useState("");
  const [ideaSource, setIdeaSource] = useState("COCREATION");
  const [ideaSegment, setIdeaSegment] = useState("");
  const [ideaMaterial, setIdeaMaterial] = useState("");
  const [ideaProblem, setIdeaProblem] = useState("");
  const [ideaUvp, setIdeaUvp] = useState("");
  const [ideaTargetPrice, setIdeaTargetPrice] = useState("350000");
  const [ideaCapacity, setIdeaCapacity] = useState("100");
  const [ideaAttachment, setIdeaAttachment] = useState("");
  const [docPreviewOpen, setDocPreviewOpen] = useState(false);
  const [activeCertificate, setActiveCertificate] = useState<InnovationCertificateData | null>(null);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const [rdScoreMap, setRdScoreMap] = useState<Record<string, Record<string, number>>>({});
  const [supNoteMap, setSupNoteMap] = useState<Record<string, string>>({});
  const [govNoteMap, setGovNoteMap] = useState<Record<string, string>>({});

  const [criteriaDraft, setCriteriaDraft] = useState([
    { name: "Kelayakan Teknis & R&D", weightPercent: 30 },
    { name: "Potensi Permintaan Pasar", weightPercent: 35 },
    { name: "Kesiapan Bahan Baku", weightPercent: 20 },
    { name: "Kepatuhan Regulasi & Halal", weightPercent: 15 },
  ]);

  const [conceptTitle, setConceptTitle] = useState("");
  const [conceptSummary, setConceptSummary] = useState("");
  const [conceptTechSpecs, setConceptTechSpecs] = useState("");
  const [conceptMatSpecs, setConceptMatSpecs] = useState("");
  const [conceptVariants, setConceptVariants] = useState("Varian Standar, Varian Premium Eco");
  const [conceptCoDesignNotes, setConceptCoDesignNotes] = useState("");
  const [conceptAttachment, setConceptAttachment] = useState("");
  const [testTitle, setTestTitle] = useState("");
  const [testDesc, setTestDesc] = useState("");
  const [testMethod, setTestMethod] = useState("Survei Kuesioner Terstruktur");
  const [testTargetResp, setTestTargetResp] = useState("30");
  const [testThreshold, setTestThreshold] = useState("70");

  const [hpp, setHpp] = useState("238000");
  const [bepUnits, setBepUnits] = useState("85");
  const [sellingPrice, setSellingPrice] = useState("465000");
  const [marginPercent, setMarginPercent] = useState("48.8");
  const [costRiskNotes, setCostRiskNotes] = useState("");
  const [mktSegment, setMktSegment] = useState("");
  const [mktPositioning, setMktPositioning] = useState("");
  const [mktPriceRec, setMktPriceRec] = useState("");

  const [quoteUnitPrice, setQuoteUnitPrice] = useState("39000");
  const [quoteMoq, setQuoteMoq] = useState("100");
  const [quoteLeadDays, setQuoteLeadDays] = useState("7");
  const [quoteType, setQuoteType] = useState("BUSINESS_ANALYSIS");
  const [quoteNotes, setQuoteNotes] = useState("");

  const [shipTracking, setShipTracking] = useState("");
  const [shipCourier, setShipCourier] = useState("JNE Cargo");
  const [shipQty, setShipQty] = useState("20");

  const [protoTitle, setProtoTitle] = useState("");
  const [protoNotes, setProtoNotes] = useState("");
  const [protoProgress, setProtoProgress] = useState("75");
  const [protoPhoto, setProtoPhoto] = useState("");

  const [labTitle, setLabTitle] = useState("");
  const [labType, setLabType] = useState("LAB_QUALITY_TEST");
  const [labStatus, setLabStatus] = useState("PASSED");
  const [labRec, setLabRec] = useState("");
  const [labAttachment, setLabAttachment] = useState("");

  const [marketTitle, setMarketTitle] = useState("");
  const [marketLoc, setMarketLoc] = useState("Kab. Garut & Bandung");
  const [marketPrice, setMarketPrice] = useState("185000");
  const [marketQuota, setMarketQuota] = useState("50");

  const [gateDecision, setGateDecision] = useState<
    "PASS_GO" | "HOLD" | "REVISION_ROLLBACK" | "NO_GO_ARCHIVE" | "CLOSE_PROJECT"
  >("PASS_GO");
  const [showGateAdvanced, setShowGateAdvanced] = useState(false);
  const [rollbackTarget, setRollbackTarget] = useState<number>(5);
  const [gateNotes, setGateNotes] = useState("");
  const [permitTitle, setPermitTitle] = useState("");
  const [permitType, setPermitType] = useState("DISTRIBUTION_PERMIT");
  const [permitRef, setPermitRef] = useState("");
  const [permitAttachment, setPermitAttachment] = useState("");

  const [forumTitle, setForumTitle] = useState("");
  const [forumContent, setForumContent] = useState("");
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  // Consumer Co-Creation safe vote state
  const [voteChoice, setVoteChoice] = useState("");
  const [voteComment, setVoteComment] = useState("");

  const loadProject = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      const json = await res.json();
      if (!res.ok) {
        onNotify(json.error || "Gagal memuat detail proyek", "error");
        return;
      }
      setData(json);
      setSelectedStageNo(json.project.currentStageNo || 1);
      if (json.project.screeningCriteria?.length > 0) {
        setCriteriaDraft(
          json.project.screeningCriteria.map((c: { name: string; weightPercent: number }) => ({
            name: c.name,
            weightPercent: c.weightPercent,
          }))
        );
      }
      if (json.project.financials?.canViewEncrypted) {
        setHpp(json.project.financials.hpp || "");
        setBepUnits(json.project.financials.bepUnits || "");
        setSellingPrice(json.project.financials.sellingPrice || "");
        setMarginPercent(json.project.financials.marginPercent || "");
        setCostRiskNotes(json.project.financials.costRiskNotes || "");
      }
      if (json.project.financials?.marketingStrategy) {
        setMktSegment(json.project.financials.marketingStrategy.segment || "");
        setMktPositioning(json.project.financials.marketingStrategy.positioning || "");
        setMktPriceRec(json.project.financials.marketingStrategy.recommendedPrice || "");
      }
    } finally {
      setLoading(false);
    }
  }, [projectId, onNotify]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      setSearchingPartners(true);
      try {
        const res = await fetch(
          `/api/partners?limit=12${partnerQuery.trim() ? `&q=${encodeURIComponent(partnerQuery.trim())}` : ""}`
        );
        if (res.ok && !cancelled) {
          setPartnerResults((await res.json()).partners || []);
        }
      } finally {
        if (!cancelled) setSearchingPartners(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [partnerQuery]);

  if (loading || !data) {
    return (
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
        Memuat ruang kolaborasi proyek...
      </div>
    );
  }

  const project = data.project;

  // Safe Consumer Co-Creation Preview View (no internal team, costs, or private discussion)
  if (data.isConsumerCoCreationView) {
    const concepts = project.concepts || [];
    const openTest = (project.conceptTests || [])[0];
    let variants: { name: string; strap?: string; clasp?: string }[] = [];
    if (concepts[0]?.variantsJson) {
      try {
        variants = JSON.parse(concepts[0].variantsJson);
      } catch {
        variants = [];
      }
    }

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <button
            type="button"
            onClick={onBack}
            className="mb-2 text-xs font-semibold text-[#154BB8] hover:underline"
          >
            ← Kembali
          </button>
          <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#1D63ED]">
            Ruang Co-Creation Konsumen
          </span>
          <h2 className="mt-2 text-xl font-bold text-[#0F172A]">{project.title}</h2>
          <p className="mt-1 text-sm text-[#475569]">{project.description}</p>
        </div>

        {concepts[0] && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <h3 className="text-sm font-bold text-[#1D63ED]">
              Konsep Produk ({concepts[0].versionNo}): {concepts[0].title}
            </h3>
            <p className="mt-1 text-xs text-[#475569]">{concepts[0].conceptSummary}</p>

            {variants.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {variants.map((v, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setVoteChoice(v.name)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      voteChoice === v.name
                        ? "border-[#1D63ED] bg-[#EFF6FF]"
                        : "border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#1D63ED]/40"
                    }`}
                  >
                    <div className="text-sm font-bold text-[#1D63ED]">{v.name}</div>
                    {v.strap && (
                      <div className="mt-1 text-xs text-[#475569]">
                        {v.strap} · {v.clasp}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}

            {openTest && (
              <div className="mt-4 space-y-3 border-t border-[#E2E8F0] pt-4">
                <div className="text-xs font-bold text-[#1D63ED]">{openTest.title}</div>
                <textarea
                  value={voteComment}
                  onChange={(e) => setVoteComment(e.target.value)}
                  placeholder="Tulis saran atau pilihan varian Anda..."
                  rows={2}
                  className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const res = await fetch("/api/feedback", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        projectId: project.id,
                        conceptTestId: openTest.id,
                        feedbackType:
                          openTest.testType === "MARKET_TEST"
                            ? "MARKET_RESPONSE"
                            : "CONCEPT_RESPONSE",
                        rating: 5,
                        convertedToBuy: true,
                        answers: { variantChoice: voteChoice },
                        comment: voteComment || `Memilih ${voteChoice || "konsep"}`,
                      }),
                    });
                    if (res.ok) {
                      onNotify("Masukan co-creation Anda tercatat!", "success");
                      setVoteComment("");
                    }
                  }}
                  className="rounded-xl bg-[#1D63ED] px-5 py-2.5 text-xs font-bold text-white"
                >
                  Kirim Suara Co-Creation
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  const isOwner = Boolean(data.isOwner);
  const stages: StageItem[] = project.stages || [];
  const activeStage = stages.find((s) => s.stageNo === selectedStageNo);
  const activeMeta = NPD_STAGES_META.find((m) => m.stageNo === selectedStageNo)!;
  const isStageLocked = activeStage?.status === "LOCKED";
  const isArchived = project.status === "ARCHIVED" || project.status === "CLOSED";

  const myMembership = project.members?.find(
    (m: { userId: string }) => m.userId === currentUser.id
  );

  async function handleFileUpload(
    file: File | undefined,
    fieldKey: string,
    onUrl: (url: string) => void
  ) {
    if (!file) return;
    setUploadingField(fieldKey);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json.error || "Gagal mengunggah berkas.", "error");
        return;
      }
      onUrl(json.url);
      onNotify(`Berkas "${json.fileName}" berhasil diunggah.`, "success");
    } finally {
      setUploadingField(null);
    }
  }

  async function apiCall(url: string, method: string, body: unknown, successMsg: string) {
    setSubmitting(true);
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json.error || "Operasi ditolak", "error");
        return false;
      }
      onNotify(successMsg, "success");
      await loadProject();
      return true;
    } finally {
      setSubmitting(false);
    }
  }

  const totalWeight = criteriaDraft.reduce((s, c) => s + Number(c.weightPercent || 0), 0);

  const stageFeedbackChart = [
    { name: "Uji Konsep", avgRating: project.feedbackSummary?.avgConceptRating || 0 },
    { name: "Uji Pasar", avgRating: project.feedbackSummary?.avgMarketRating || 0 },
  ];

  const canSubmitIdea =
    !isStageLocked &&
    !isArchived &&
    ["ROLE_UMKM", "ROLE_AKADEMISI", "ROLE_SUPPLIER"].includes(currentUser.roleCode);
  const canCreateConcept = !isStageLocked && !isArchived && isOwner;
  const canCreateConceptTest =
    !isStageLocked && !isArchived && currentUser.roleCode === "ROLE_AKADEMISI";
  const canEditMarketing =
    !isStageLocked && !isArchived && currentUser.roleCode === "ROLE_AKADEMISI";
  const canPostInternalForum =
    isOwner || Boolean(myMembership && myMembership.invitationStatus === "ACCEPTED");

  // 5-Actor Collaboration Strip status for current project
  const actorCards = [
    {
      role: "UMKM",
      done: (project.ideas?.length || 0) > 0,
      note: isOwner ? "Pemilik & Pengendali" : project.owner?.fullName,
    },
    {
      role: "Akademisi",
      done:
        (project.ideas || []).some((i: { rdFeasibilityScore: number | null }) => i.rdFeasibilityScore) ||
        (project.labTests || []).some((l: { recordType: string }) => l.recordType === "LAB_QUALITY_TEST"),
      note: "Riset, R&D & Uji Mutu",
    },
    {
      role: "Supplier",
      done: (project.totalQuotesCount || 0) > 0 || (project.sampleShipments?.length || 0) > 0,
      note: `${project.totalQuotesCount || 0} Penawaran · ${project.sampleShipments?.length || 0} Sampel`,
    },
    {
      role: "Konsumen",
      done: (project.feedbackSummary?.totalResponses || 0) > 0,
      note: `${project.feedbackSummary?.totalResponses || 0} Masukan & Survei`,
    },
    {
      role: "Pemerintah",
      done: (project.labTests || []).some(
        (l: { recordType: string; resultStatus: string }) =>
          l.recordType !== "LAB_QUALITY_TEST" && l.resultStatus === "PASSED"
      ),
      note: "Regulasi & ACC Rilis",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header & 5-Actor Collaboration Strip */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="mb-2 text-xs font-semibold text-[#154BB8] hover:underline"
            >
              ← Daftar Proyek
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-num rounded-md bg-[#1D63ED] px-2.5 py-0.5 text-xs font-bold text-white">
                {project.projectCode}
              </span>
              <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#1D63ED]">
                {project.status}
              </span>
              <span className="text-xs text-[#64748B]">{project.sector}</span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-[#0F172A] sm:text-xl">{project.title}</h2>
            <p className="mt-1 max-w-3xl text-xs text-[#475569] sm:text-sm">
              {project.description}
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 sm:text-right">
            <div className="text-[11px] font-medium text-[#64748B]">Pemilik Proyek</div>
            <div className="text-xs font-bold text-[#1D63ED] sm:text-sm">
              {project.owner?.umkmProfile?.businessName || project.owner?.fullName}
            </div>
            <div className="font-mono-num mt-0.5 text-xs text-[#475569]">
              Anggaran: Rp {Number(project.initialBudget || 0).toLocaleString("id-ID")}
            </div>
          </div>
        </div>

        {/* Invitation Banner */}
        {myMembership && myMembership.invitationStatus === "PENDING" && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F2C200] bg-[#FEFCE8] p-3">
            <div className="text-xs font-medium text-[#1D63ED]">
              Anda diundang berkolaborasi sebagai <strong>{myMembership.roleInProject}</strong>.
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  apiCall(
                    `/api/projects/${project.id}/members`,
                    "PATCH",
                    { decision: "ACCEPTED" },
                    "Undangan kolaborasi diterima."
                  )
                }
                className="rounded-lg bg-[#1D63ED] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Terima Undangan
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  apiCall(
                    `/api/projects/${project.id}/members`,
                    "PATCH",
                    { decision: "DECLINED" },
                    "Undangan ditolak."
                  )
                }
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#B91C1C]"
              >
                Tolak
              </button>
            </div>
          </div>
        )}

        {/* 5-Stakeholder Collaboration Overview Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {actorCards.map((ac) => (
            <div
              key={ac.role}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1D63ED]">{ac.role}</span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    ac.done ? "bg-[#15803D]" : "bg-[#CBD5E1]"
                  }`}
                />
              </div>
              <div className="mt-0.5 truncate text-[11px] text-[#64748B]">{ac.note}</div>
            </div>
          ))}
        </div>

        {/* Minta Kontribusi Mitra (Collaboration Handoff Bar for UMKM) */}
        {isOwner && !isArchived && (
          <div className="mt-4 flex flex-col gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1D63ED]">
              <Sparkles className="h-4 w-4 text-[#D9AC00]" />
              <span>Minta Kontribusi Mitra:</span>
            </div>
            <select
              value={collabRole}
              onChange={(e) => setCollabRole(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold"
            >
              <option value="ROLE_AKADEMISI">Akademisi (Riset / Uji Lab)</option>
              <option value="ROLE_SUPPLIER">Supplier (Stok / Sampel / Harga)</option>
              <option value="ROLE_PEMERINTAH">Pemerintah (Regulasi / Izin)</option>
              <option value="ROLE_KONSUMEN">Konsumen (Co-Creation / Survei)</option>
            </select>
            <input
              value={collabMessage}
              onChange={(e) => setCollabMessage(e.target.value)}
              placeholder="Tulis permintaan singkat (mis. Mohon nilai kelayakan ide)..."
              className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs"
            />
            <button
              type="button"
              disabled={!collabMessage || submitting}
              onClick={async () => {
                const ok = await apiCall(
                  `/api/projects/${project.id}/collaborate`,
                  "POST",
                  {
                    targetRole: collabRole,
                    stageNo: selectedStageNo,
                    message: collabMessage,
                  },
                  "Permintaan kolaborasi terkirim ke mitra."
                );
                if (ok) setCollabMessage("");
              }}
              className="rounded-lg bg-[#1D63ED] px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
            >
              Kirim Permintaan
            </button>
          </div>
        )}

        <div className="mt-4">
          <StageStepper
            stages={stages}
            selectedStageNo={selectedStageNo}
            onSelectStage={setSelectedStageNo}
          />
        </div>
      </div>

      {/* End-of-Project Impact Card when LAUNCHED or CLOSED */}
      {(project.status === "LAUNCHED" || project.status === "CLOSED") &&
        project.performanceMetric && (
          <div className="rounded-2xl border border-[#15803D]/30 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#15803D]">
                <Award className="h-4 w-4" />
                <span>Dampak Kolaborasi Ekosistem Terhadap Kinerja Produk</span>
              </div>
              <span className="font-mono-num rounded-full bg-[#DCFCE7] px-3 py-0.5 text-xs font-bold text-[#15803D]">
                Skor Kinerja: {project.performanceMetric.overallNpdScore} / 5.0 · Indeks MCE:{" "}
                {project.performanceMetric.mceAvgIndex}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
              <div className="rounded-xl bg-[#F8FAFC] p-3">
                <div className="text-[#64748B]">Kecepatan Rilis</div>
                <div className="font-mono-num mt-0.5 font-bold text-[#1D63ED]">
                  {project.performanceMetric.timeToMarketDays} hari (
                  {project.performanceMetric.scoreTimeToMarket}/5)
                </div>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] p-3">
                <div className="text-[#64748B]">Efisiensi Biaya</div>
                <div className="font-mono-num mt-0.5 font-bold text-[#1D63ED]">
                  {project.performanceMetric.scoreCostEfficiency} / 5
                </div>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] p-3">
                <div className="text-[#64748B]">Kualitas Produk</div>
                <div className="font-mono-num mt-0.5 font-bold text-[#1D63ED]">
                  {project.performanceMetric.scoreProductQuality} / 5
                </div>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] p-3">
                <div className="text-[#64748B]">Penerimaan Pasar</div>
                <div className="font-mono-num mt-0.5 font-bold text-[#1D63ED]">
                  {project.performanceMetric.scoreMarketAcceptance} / 5
                </div>
              </div>
            </div>
          </div>
        )}

      {/* Main 2-Col Collaboration Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 8 Cols: Active Stage Content */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
              <div>
                <span className="font-mono-num text-xs font-bold text-[#154BB8]">
                  TAHAP {selectedStageNo} · {activeStage?.versionNo || "v1.0"}
                </span>
                <h3 className="text-base font-bold text-[#1D63ED] sm:text-lg">
                  {selectedStageNo === 2
                    ? "Penyaringan Kelayakan Sistem & Asesmen Mitra"
                    : activeMeta.name}
                </h3>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  {selectedStageNo === 1 &&
                    "Input ide & proposal awal (UMKM/Akademisi/Supplier) → Keluaran: Dokumen Inisiasi Resmi."}
                  {selectedStageNo === 2 &&
                    "Validasi objektif: Bobot 100% + Skor Sistem ≥ 3.50/5 + Cek Stok Supplier + Asesmen Regulasi Pemerintah."}
                  {selectedStageNo === 3 &&
                    "Perumusan varian konsep (UMKM), rancangan kuesioner uji (Akademisi), & suara pasar (Konsumen)."}
                  {selectedStageNo === 4 &&
                    "Penawaran material privat (Supplier), strategi pemasaran (Akademisi), & kalkulasi HPP/Margin terenkripsi."}
                  {selectedStageNo === 5 &&
                    "Pengiriman sampel (Supplier), progres prototipe (UMKM), uji lab (Akademisi), & checklist Halal/SNI."}
                  {selectedStageNo === 6 &&
                    "Pelaksanaan uji pasar terbatas & rating nyata Konsumen (syarat ≥ 3.5/5 atau revisi T4/T5)."}
                  {selectedStageNo === 7 &&
                    "Pengajuan berkas izin edar/Halal/SNI (UMKM) & Verifikasi ACC Peluncuran resmi oleh Pemerintah."}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDocPreviewOpen(true)}
                  className="no-print inline-flex items-center gap-1.5 rounded-full border border-[#DCE3EE] bg-[#F8FAFC] px-3 py-1 text-[11px] font-semibold text-[#1D63ED] hover:bg-[#EFF6FF]"
                >
                  <Printer className="h-3.5 w-3.5" /> Dokumen Resmi
                </button>
                <span className="rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-semibold text-[#475569]">
                  {activeStage?.status}
                </span>
              </div>
            </div>

            {isStageLocked && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#F59E0B]/30 bg-[#FEF3C7] p-3 text-xs font-medium text-[#92400E]">
                <Lock className="h-4 w-4 shrink-0" />
                <span>Tahap ini belum dibuka. Selesaikan tahap sebelumnya terlebih dahulu.</span>
              </div>
            )}

            {/* STAGE 1: IDEASI */}
            {selectedStageNo === 1 && (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                    <Lightbulb className="h-4 w-4 text-[#D9AC00]" />
                    <span>Formulir Ideasi, Riset & Inisiasi Produk ({project.ideas?.length || 0})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDocPreviewOpen(true)}
                    className="no-print inline-flex items-center gap-1.5 rounded-full border border-[#1D63ED] bg-[#EFF6FF] px-3.5 py-1.5 text-xs font-bold text-[#1D63ED] hover:bg-[#1D63ED] hover:text-white"
                  >
                    <Printer className="h-3.5 w-3.5" /> Pratinjau & Cetak Dokumen Resmi
                  </button>
                </div>

                {canSubmitIdea && (
                  <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-2">
                    <div className="text-xs font-bold text-[#0F172A] sm:col-span-2">
                      Lengkapi Data Usulan Produk / Riset Awal
                    </div>
                    <input
                      value={ideaTitle}
                      onChange={(e) => setIdeaTitle(e.target.value)}
                      placeholder="Judul ide produk / inovasi..."
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:text-sm"
                    />
                    <select
                      value={ideaSource}
                      onChange={(e) => setIdeaSource(e.target.value)}
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:text-sm"
                    >
                      <option value="COCREATION">Co-Creation Produk</option>
                      <option value="MARKET_TREND">Riset Tren Pasar</option>
                      <option value="MATERIAL_INNOVATION">Inovasi Material</option>
                    </select>
                    <input
                      value={ideaSegment}
                      onChange={(e) => setIdeaSegment(e.target.value)}
                      placeholder="Target segmen konsumen (mis. Komuter urban 22-40 thn)..."
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={ideaMaterial}
                      onChange={(e) => setIdeaMaterial(e.target.value)}
                      placeholder="Usulan bahan baku & pemasok..."
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      value={ideaTargetPrice}
                      onChange={(e) => setIdeaTargetPrice(e.target.value)}
                      placeholder="Estimasi harga jual (Rp)"
                      className="font-mono-num rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      value={ideaCapacity}
                      onChange={(e) => setIdeaCapacity(e.target.value)}
                      placeholder="Target kapasitas awal (unit/bln)"
                      className="font-mono-num rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={ideaProblem}
                      onChange={(e) => setIdeaProblem(e.target.value)}
                      placeholder="Latar belakang masalah / gap pasar yang ingin diselesaikan..."
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <input
                      value={ideaUvp}
                      onChange={(e) => setIdeaUvp(e.target.value)}
                      placeholder="Keunggulan nilai tambah (Unique Value Proposition)..."
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <textarea
                      value={ideaDesc}
                      onChange={(e) => setIdeaDesc(e.target.value)}
                      placeholder="Uraian lengkap konsep awal produk, dimensi/fitur utama, dan potensi kolaborasi..."
                      rows={3}
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:col-span-2 sm:text-sm"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] hover:border-[#1D63ED]">
                        <Upload className="h-3.5 w-3.5 text-[#1D63ED]" />
                        <span>
                          {uploadingField === "idea"
                            ? "Mengunggah..."
                            : ideaAttachment
                              ? "Dokumen Terlampir ✔"
                              : "Unggah Sketsa / Proposal (PDF/Gambar)"}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e.target.files?.[0], "idea", setIdeaAttachment)
                          }
                        />
                      </label>

                      <button
                        type="button"
                        disabled={submitting || !ideaTitle || !ideaDesc}
                        onClick={async () => {
                          const composedDesc = [
                            ideaDesc.trim(),
                            ideaProblem.trim() ? `Masalah Pasar: ${ideaProblem.trim()}` : "",
                            ideaUvp.trim() ? `Nilai Tambah: ${ideaUvp.trim()}` : "",
                            ideaTargetPrice
                              ? `Target Harga: Rp ${Number(ideaTargetPrice).toLocaleString("id-ID")}`
                              : "",
                            ideaCapacity ? `Kapasitas Awal: ${ideaCapacity} unit/bulan` : "",
                          ]
                            .filter(Boolean)
                            .join(" | ");

                          const ok = await apiCall(
                            "/api/ideas",
                            "POST",
                            {
                              projectId: project.id,
                              sourceType: ideaSource,
                              title: ideaTitle,
                              description: composedDesc,
                              targetSegment: ideaSegment,
                              materialRef: ideaMaterial,
                              attachmentUrl: ideaAttachment,
                            },
                            "Ide & dokumen terstruktur tersimpan ke proyek."
                          );
                          if (ok) {
                            setIdeaTitle("");
                            setIdeaDesc("");
                            setIdeaSegment("");
                            setIdeaMaterial("");
                            setIdeaProblem("");
                            setIdeaUvp("");
                            setIdeaAttachment("");
                          }
                        }}
                        className="rounded-full bg-[#1D63ED] px-5 py-2 text-xs font-bold text-white hover:bg-[#154BB8] disabled:opacity-50"
                      >
                        Simpan Ide & Dokumen
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(project.ideas || []).map((idea: any) => (
                    <div key={idea.id} className="rounded-2xl border border-[#E2E8F0] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0F172A]">{idea.title}</span>
                        <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D63ED]">
                          {idea.sourceType} · {idea.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                        {idea.description}
                      </p>
                      {(idea.targetSegment || idea.materialRef) && (
                        <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-[#475569]">
                          {idea.targetSegment && (
                            <span className="rounded-lg bg-[#F8FAFC] px-2.5 py-1">
                              <strong>Segmen:</strong> {idea.targetSegment}
                            </span>
                          )}
                          {idea.materialRef && (
                            <span className="rounded-lg bg-[#F8FAFC] px-2.5 py-1">
                              <strong>Bahan/Keunggulan:</strong> {idea.materialRef}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2 text-[11px] text-[#64748B]">
                        <span>
                          Pengusul: <strong>{idea.author?.fullName}</strong>
                        </span>
                        {idea.attachmentUrl && (
                          <a
                            href={idea.attachmentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#1D63ED] hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" /> Lihat Dokumen Lampiran
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STAGE 2: PENYARINGAN KELAYAKAN SISTEM & ASESMEN MITRA (SCREENING) */}
            {selectedStageNo === 2 && (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                    <Sliders className="h-4 w-4 text-[#D9AC00]" />
                    <span>Penyaringan Sistem (Skor ≥ 3.50) & Asesmen Mitra / Pemerintah</span>
                  </div>
                  <span
                    className={`font-mono-num rounded-full px-3 py-1 text-xs font-bold ${
                      Math.abs(totalWeight - 100) < 0.01
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-[#FEE2E2] text-[#B91C1C]"
                    }`}
                  >
                    Total Bobot: {totalWeight}% (Wajib 100%)
                  </span>
                </div>

                <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF]/60 p-3 text-xs text-[#063063]">
                  <strong>Mekanisme Objektif Tahap 2:</strong> UMKM menetapkan bobot kriteria (100%),
                  lalu sistem menghitung kelayakan secara otomatis dari penilaian independen{" "}
                  <strong>Akademisi</strong>, verifikasi stok <strong>Supplier</strong>, dan asesmen
                  regulasi SNI/Halal oleh <strong>Pemerintah</strong>. Ide baru berstatus{" "}
                  <strong>Siap Lanjut</strong> jika skor terbobot ≥ 3.50/5.00 dan ketiganya lengkap.
                </div>

                {isOwner && !isStageLocked && !isArchived && (
                  <div className="space-y-2 rounded-xl bg-[#F8FAFC] p-3.5">
                    <div className="text-xs font-bold text-[#0F172A]">
                      Bobot Kriteria Penilaian (UMKM)
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {criteriaDraft.map((c, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            value={c.name}
                            onChange={(e) => {
                              const copy = [...criteriaDraft];
                              copy[idx].name = e.target.value;
                              setCriteriaDraft(copy);
                            }}
                            className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="number"
                            value={c.weightPercent}
                            onChange={(e) => {
                              const copy = [...criteriaDraft];
                              copy[idx].weightPercent = Number(e.target.value);
                              setCriteriaDraft(copy);
                            }}
                            className="font-mono-num w-16 rounded-lg border border-[#E2E8F0] bg-white px-2 py-1.5 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() =>
                        apiCall(
                          `/api/projects/${project.id}/screening`,
                          "POST",
                          { criteria: criteriaDraft },
                          "Bobot kriteria tersimpan."
                        )
                      }
                      className="rounded-full bg-[#1D63ED] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Simpan Kriteria (100%)
                    </button>
                  </div>
                )}

                <div className="space-y-3">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(project.ideas || []).map((idea: any) => {
                    const weightReady =
                      Math.abs(totalWeight - 100) < 0.01 &&
                      (project.screeningCriteria?.length || 0) > 0;
                    const hasScore =
                      idea.weightedScore !== null && idea.weightedScore !== undefined;
                    const passThreshold = Number(idea.weightedScore || 0) >= 3.5;
                    const hasStock = idea.supplyAvailable === true;
                    const hasGov = Boolean(idea.regulationNotes);

                    let screeningStatus = {
                      label: "MENUNGGU KRITERIA 100%",
                      cls: "bg-[#F1F5F9] text-[#475569]",
                    };
                    if (weightReady && !hasScore) {
                      screeningStatus = {
                        label: "MENUNGGU ASESMEN R&D AKADEMISI",
                        cls: "bg-[#FEF8D6] text-[#B45309]",
                      };
                    } else if (hasScore && !passThreshold) {
                      screeningStatus = {
                        label: "TIDAK MEMENUHI AMBANG SISTEM (< 3.50)",
                        cls: "bg-[#FEE2E2] text-[#B91C1C]",
                      };
                    } else if (!hasStock) {
                      screeningStatus = {
                        label: "MENUNGGU VERIFIKASI STOK SUPPLIER",
                        cls: "bg-[#FEF8D6] text-[#B45309]",
                      };
                    } else if (!hasGov) {
                      screeningStatus = {
                        label: "MENUNGGU ASESMEN REGULASI PEMERINTAH",
                        cls: "bg-[#EFF6FF] text-[#1D63ED]",
                      };
                    } else if (weightReady && passThreshold && hasStock && hasGov) {
                      screeningStatus = {
                        label: "LOLOS VALIDASI SISTEM & ASESMEN (SIAP TAHAP 3)",
                        cls: "bg-[#DCFCE7] text-[#15803D]",
                      };
                    }

                    const ideaScores = rdScoreMap[idea.id] || {};

                    return (
                      <div key={idea.id} className="rounded-2xl border border-[#E2E8F0] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-bold text-[#0F172A]">{idea.title}</div>
                            <span
                              className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${screeningStatus.cls}`}
                            >
                              Status: {screeningStatus.label}
                            </span>
                          </div>
                          <span className="font-mono-num rounded-xl bg-[#FEFCE8] px-3 py-1 text-xs font-bold text-[#063063]">
                            Skor Sistem: {idea.weightedScore ?? "-"} / 5.00
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
                          <div className="rounded-xl bg-[#F8FAFC] p-2.5">
                            <div className="text-[10px] font-semibold uppercase text-[#64748B]">
                              1. Kelayakan R&D (Akademisi)
                            </div>
                            <div className="font-mono-num mt-0.5 font-bold text-[#0F172A]">
                              {hasScore ? `${idea.weightedScore} / 5.00` : "Belum dinilai"}
                            </div>
                          </div>
                          <div className="rounded-xl bg-[#F8FAFC] p-2.5">
                            <div className="text-[10px] font-semibold uppercase text-[#64748B]">
                              2. Kesiapan Stok (Supplier)
                            </div>
                            <div className="mt-0.5 font-bold text-[#0F172A]">
                              {idea.supplyAvailable === null
                                ? "Menunggu cek Supplier"
                                : idea.supplyAvailable
                                  ? "✔ Tersedia"
                                  : "Terbatas"}
                            </div>
                          </div>
                          <div className="rounded-xl bg-[#F8FAFC] p-2.5">
                            <div className="text-[10px] font-semibold uppercase text-[#64748B]">
                              3. Asesmen Regulasi (Pemerintah)
                            </div>
                            <div className="mt-0.5 font-bold text-[#0F172A]">
                              {idea.regulationNotes || "Menunggu review Pemerintah"}
                            </div>
                          </div>
                        </div>

                        {!isStageLocked && !isArchived && (
                          <div className="mt-3 space-y-2.5 border-t border-[#E2E8F0] pt-3">
                            {currentUser.roleCode === "ROLE_AKADEMISI" &&
                              project.screeningCriteria?.length > 0 && (
                                <div className="space-y-2 rounded-xl bg-[#F8FAFC] p-3 text-xs">
                                  <div className="font-bold text-[#1D63ED]">
                                    Form Penilaian Kelayakan R&D Akademisi (Skala 1–5)
                                  </div>
                                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {project.screeningCriteria.map(
                                      (c: { id: string; name: string; weightPercent: number }) => (
                                        <div
                                          key={c.id}
                                          className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5"
                                        >
                                          <span className="truncate">
                                            {c.name} ({c.weightPercent}%)
                                          </span>
                                          <input
                                            type="number"
                                            min={1}
                                            max={5}
                                            step={0.1}
                                            value={ideaScores[c.id] ?? 4.5}
                                            onChange={(e) =>
                                              setRdScoreMap({
                                                ...rdScoreMap,
                                                [idea.id]: {
                                                  ...ideaScores,
                                                  [c.id]: Number(e.target.value),
                                                },
                                              })
                                            }
                                            className="font-mono-num w-16 rounded border border-[#E2E8F0] px-2 py-1 text-xs font-bold"
                                          />
                                        </div>
                                      )
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() =>
                                      apiCall(
                                        `/api/projects/${project.id}/screening`,
                                        "PUT",
                                        {
                                          ideaId: idea.id,
                                          scores: project.screeningCriteria.map(
                                            (c: { id: string }) => ({
                                              criterionId: c.id,
                                              score: ideaScores[c.id] ?? 4.5,
                                            })
                                          ),
                                        },
                                        "Nilai kelayakan R&D disimpan & skor sistem dihitung otomatis."
                                      )
                                    }
                                    className="rounded-full bg-[#1D63ED] px-4 py-1.5 text-xs font-semibold text-white"
                                  >
                                    Simpan Skor R&D
                                  </button>
                                </div>
                              )}

                            {currentUser.roleCode === "ROLE_SUPPLIER" && (
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  value={supNoteMap[idea.id] || ""}
                                  onChange={(e) =>
                                    setSupNoteMap({ ...supNoteMap, [idea.id]: e.target.value })
                                  }
                                  placeholder="Catatan kesiapan bahan baku & estimasi lead time..."
                                  className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    apiCall(
                                      "/api/ideas",
                                      "PATCH",
                                      {
                                        ideaId: idea.id,
                                        supplyAvailable: true,
                                        supplyNotes:
                                          supNoteMap[idea.id] ||
                                          "Stok bahan baku tersedia & siap dipasok.",
                                      },
                                      "Verifikasi stok Supplier disimpan."
                                    )
                                  }
                                  className="rounded-full bg-[#1D63ED] px-3.5 py-1.5 text-xs font-bold text-white"
                                >
                                  Konfirmasi Stok Tersedia
                                </button>
                              </div>
                            )}

                            {currentUser.roleCode === "ROLE_PEMERINTAH" && (
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  value={govNoteMap[idea.id] || ""}
                                  onChange={(e) =>
                                    setGovNoteMap({ ...govNoteMap, [idea.id]: e.target.value })
                                  }
                                  placeholder="Catatan asesmen regulasi, SNI & Halal..."
                                  className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    apiCall(
                                      "/api/ideas",
                                      "PATCH",
                                      {
                                        ideaId: idea.id,
                                        regulationNotes:
                                          govNoteMap[idea.id] ||
                                          "Memenuhi ketentuan awal SNI & Halal.",
                                      },
                                      "Asesmen regulasi Pemerintah disimpan."
                                    )
                                  }
                                  className="rounded-full bg-[#1D63ED] px-3.5 py-1.5 text-xs font-bold text-white"
                                >
                                  Setujui Asesmen Regulasi
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STAGE 3: PENGEMBANGAN KONSEP & UJI KONSEP TERPERINCI */}
            {selectedStageNo === 3 && (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                  <Layers className="h-4 w-4 text-[#D9AC00]" />
                  <span>Pengembangan Varian Konsep & Uji Konsep Terstruktur</span>
                </div>

                {canCreateConcept && (
                  <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-2">
                    <div className="text-xs font-bold text-[#0F172A] sm:col-span-2">
                      1. Dokumen Konsep & Varian Produk (UMKM)
                    </div>
                    <input
                      value={conceptTitle}
                      onChange={(e) => setConceptTitle(e.target.value)}
                      placeholder="Judul Konsep Produk"
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={conceptVariants}
                      onChange={(e) => setConceptVariants(e.target.value)}
                      placeholder="Varian konsep (pisah koma, mis. Varian Standar, Varian Premium)"
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={conceptMatSpecs}
                      onChange={(e) => setConceptMatSpecs(e.target.value)}
                      placeholder="Spesifikasi Material (kulit, lining, aksesoris)"
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={conceptTechSpecs}
                      onChange={(e) => setConceptTechSpecs(e.target.value)}
                      placeholder="Spesifikasi Teknis & Dimensi (cm, jahitan, fitur)"
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={conceptCoDesignNotes}
                      onChange={(e) => setConceptCoDesignNotes(e.target.value)}
                      placeholder="Catatan co-design dengan Akademisi & Supplier..."
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <textarea
                      value={conceptSummary}
                      onChange={(e) => setConceptSummary(e.target.value)}
                      placeholder="Ringkasan konsep, perbedaan tiap varian, & manfaat utama bagi konsumen..."
                      rows={2}
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] hover:border-[#1D63ED]">
                        <Upload className="h-3.5 w-3.5 text-[#1D63ED]" />
                        <span>
                          {uploadingField === "concept"
                            ? "Mengunggah..."
                            : conceptAttachment
                              ? "Lampiran Konsep Siap ✔"
                              : "Unggah Sketsa / Desain Konsep"}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e.target.files?.[0], "concept", setConceptAttachment)
                          }
                        />
                      </label>
                      <button
                        type="button"
                        disabled={submitting || !conceptTitle}
                        onClick={async () => {
                          const variantObjects = conceptVariants
                            .split(",")
                            .map((v) => v.trim())
                            .filter(Boolean)
                            .map((name) => ({ name }));
                          const ok = await apiCall(
                            `/api/projects/${project.id}/concepts`,
                            "POST",
                            {
                              title: conceptTitle,
                              conceptSummary,
                              technicalSpecs: conceptTechSpecs,
                              materialSpecs: conceptMatSpecs,
                              variants: variantObjects,
                              coDesignNotes: conceptCoDesignNotes,
                              attachmentUrl: conceptAttachment,
                            },
                            "Konsep & varian produk tersimpan."
                          );
                          if (ok) {
                            setConceptTitle("");
                            setConceptSummary("");
                            setConceptCoDesignNotes("");
                            setConceptAttachment("");
                          }
                        }}
                        className="rounded-full bg-[#1D63ED] px-4 py-2 text-xs font-bold text-white"
                      >
                        Simpan Konsep
                      </button>
                    </div>
                  </div>
                )}

                {canCreateConceptTest && (
                  <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#DBEAFE] bg-[#F8FAFC] p-4 sm:grid-cols-2">
                    <div className="text-xs font-bold text-[#1D63ED] sm:col-span-2">
                      2. Rancangan Uji Konsep Terstruktur (Akademisi)
                    </div>
                    <input
                      value={testTitle}
                      onChange={(e) => setTestTitle(e.target.value)}
                      placeholder="Judul Uji Konsep (mis. Uji Preferensi Desain & Harga)"
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <select
                      value={testMethod}
                      onChange={(e) => setTestMethod(e.target.value)}
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    >
                      <option value="Survei Kuesioner Terstruktur">
                        Survei Kuesioner Terstruktur
                      </option>
                      <option value="Uji Preferensi Varian A/B">Uji Preferensi Varian A/B</option>
                      <option value="Focus Group Discussion (FGD)">
                        Focus Group Discussion (FGD)
                      </option>
                    </select>
                    <input
                      type="number"
                      value={testTargetResp}
                      onChange={(e) => setTestTargetResp(e.target.value)}
                      placeholder="Target responden (org)"
                      className="font-mono-num rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      value={testThreshold}
                      onChange={(e) => setTestThreshold(e.target.value)}
                      placeholder="Ambang lolos minat beli (%)"
                      className="font-mono-num rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <textarea
                      value={testDesc}
                      onChange={(e) => setTestDesc(e.target.value)}
                      placeholder="Tujuan uji konsep & aspek yang diukur (daya tarik visual, ergonomi, harga, kesesuaian fungsi)..."
                      rows={2}
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <div className="sm:col-span-2">
                      <button
                        type="button"
                        disabled={submitting || !testTitle}
                        onClick={async () => {
                          const ok = await apiCall(
                            `/api/projects/${project.id}/concepts`,
                            "POST",
                            {
                              action: "CREATE_TEST",
                              title: testTitle,
                              description: `${testDesc || "Evaluasi penerimaan konsep oleh calon konsumen."} | Metode: ${testMethod} | Target: ${testTargetResp} responden | Syarat Lolos: ≥ ${testThreshold}% berminat.`,
                              questionnaireSchema: [
                                {
                                  id: "q1",
                                  label: "Daya tarik desain & estetika produk (1-5)",
                                  type: "rating",
                                },
                                {
                                  id: "q2",
                                  label: "Kesesuaian fungsi & material kulit (1-5)",
                                  type: "rating",
                                },
                                {
                                  id: "q3",
                                  label: "Kesesuaian perkiraan harga jual (1-5)",
                                  type: "rating",
                                },
                                {
                                  id: "q4",
                                  label: "Kesediaan membeli produk jika dirilis (Ya/Tidak)",
                                  type: "boolean",
                                },
                              ],
                            },
                            "Uji konsep terstruktur dipublikasikan ke Konsumen."
                          );
                          if (ok) {
                            setTestTitle("");
                            setTestDesc("");
                          }
                        }}
                        className="rounded-full bg-[#1D63ED] px-4 py-2 text-xs font-bold text-white"
                      >
                        Publikasikan Rancangan Uji Konsep
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(project.concepts || []).map((c: any) => {
                    let vList: { name: string }[] = [];
                    try {
                      vList = JSON.parse(c.variantsJson || "[]");
                    } catch {
                      vList = [];
                    }
                    return (
                      <div key={c.id} className="rounded-2xl border border-[#E2E8F0] p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-[#0F172A]">{c.title}</span>
                          <span className="font-mono-num rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-bold text-[#1D63ED]">
                            {c.versionNo}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#475569]">{c.conceptSummary}</p>
                        {(c.materialSpecs || c.technicalSpecs) && (
                          <div className="mt-2 grid grid-cols-1 gap-2 rounded-xl bg-[#F8FAFC] p-2.5 text-[11px] text-[#475569] sm:grid-cols-2">
                            {c.materialSpecs && (
                              <div>
                                <strong>Material:</strong> {c.materialSpecs}
                              </div>
                            )}
                            {c.technicalSpecs && (
                              <div>
                                <strong>Teknis:</strong> {c.technicalSpecs}
                              </div>
                            )}
                          </div>
                        )}
                        {vList.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {vList.map((v, idx) => (
                              <span
                                key={idx}
                                className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#1D63ED]"
                              >
                                {v.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Detail Skenario Uji Konsep Aktif */}
                {(project.conceptTests || []).filter(
                  (t: { testType: string }) => t.testType === "CONCEPT_TEST"
                ).length > 0 && (
                  <div className="space-y-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                    <div className="text-xs font-bold text-[#1D63ED]">
                      Rincian Uji Konsep yang Berjalan
                    </div>
                    {(project.conceptTests || [])
                      .filter((t: { testType: string }) => t.testType === "CONCEPT_TEST")
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      .map((t: any) => {
                        let qList: { label: string }[] = [];
                        try {
                          qList = JSON.parse(t.questionnaireSchemaJson || "[]");
                        } catch {
                          qList = [];
                        }
                        return (
                          <div key={t.id} className="rounded-xl bg-white p-3 text-xs">
                            <div className="flex items-center justify-between font-bold text-[#0F172A]">
                              <span>{t.title}</span>
                              <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] text-[#15803D]">
                                {t.status}
                              </span>
                            </div>
                            <p className="mt-1 text-[#475569]">{t.description}</p>
                            {qList.length > 0 && (
                              <div className="mt-2 border-t border-[#F1F5F9] pt-2 text-[11px] text-[#64748B]">
                                <strong>Indikator yang Diuji:</strong>{" "}
                                {qList.map((q) => q.label).join(" · ")}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}

                <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#1D63ED]">
                    <span>Hasil Survei Uji Konsep</span>
                    <span className="font-mono-num">
                      Rating: {project.feedbackSummary?.avgConceptRating || 0} / 5.0 ·{" "}
                      {project.feedbackSummary?.conceptResponses?.length || 0} responden
                    </span>
                  </div>
                  <div className="mt-2 h-36 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stageFeedbackChart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="avgRating" name="Skor" fill="#1D63ED" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 4: ANALISIS BISNIS */}
            {selectedStageNo === 4 && (
              <div className="mt-4 space-y-5">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                    <KeyRound className="h-4 w-4 text-[#D9AC00]" />
                    <span>Proyeksi Biaya & Margin (Privat UMKM)</span>
                  </div>

                  {project.financials?.canViewEncrypted || isOwner ? (
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div>
                        <label className="text-[11px] font-semibold text-[#475569]">
                          HPP / Unit (Rp)
                        </label>
                        <input
                          value={hpp}
                          onChange={(e) => setHpp(e.target.value)}
                          className="font-mono-num mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-[#475569]">
                          Harga Jual (Rp)
                        </label>
                        <input
                          value={sellingPrice}
                          onChange={(e) => setSellingPrice(e.target.value)}
                          className="font-mono-num mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-[#475569]">
                          BEP (Unit)
                        </label>
                        <input
                          value={bepUnits}
                          onChange={(e) => setBepUnits(e.target.value)}
                          className="font-mono-num mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-[#475569]">
                          Margin (%)
                        </label>
                        <input
                          value={marginPercent}
                          onChange={(e) => setMarginPercent(e.target.value)}
                          className="font-mono-num mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                      <input
                        value={costRiskNotes}
                        onChange={(e) => setCostRiskNotes(e.target.value)}
                        placeholder="Catatan risiko biaya"
                        className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs sm:col-span-2"
                      />
                      {!isStageLocked && !isArchived && (
                        <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                          <div className="rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-[11px] font-medium text-[#1D63ED]">
                            Estimasi otomatis: Laba/unit{" "}
                            <strong className="font-mono-num">
                              Rp{" "}
                              {Math.max(0, Number(sellingPrice || 0) - Number(hpp || 0)).toLocaleString(
                                "id-ID"
                              )}
                            </strong>{" "}
                            (Margin{" "}
                            <strong className="font-mono-num">
                              {Number(sellingPrice) > 0
                                ? (
                                    ((Number(sellingPrice) - Number(hpp || 0)) /
                                      Number(sellingPrice)) *
                                    100
                                  ).toFixed(1)
                                : "0"}
                              %
                            </strong>
                            ) · Omzet BEP{" "}
                            <strong className="font-mono-num">
                              Rp{" "}
                              {(Number(bepUnits || 0) * Number(sellingPrice || 0)).toLocaleString(
                                "id-ID"
                              )}
                            </strong>
                          </div>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() =>
                              apiCall(
                                `/api/projects/${project.id}/financials`,
                                "PUT",
                                {
                                  hpp,
                                  bepUnits,
                                  sellingPrice,
                                  marginPercent,
                                  costRiskNotes,
                                },
                                "Proyeksi finansial tersimpan."
                              )
                            }
                            className="rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-semibold text-white"
                          >
                            Simpan Proyeksi Finansial
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2 flex items-center gap-2 text-xs text-[#64748B]">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      <span>Data finansial privat dan hanya terlihat oleh pemilik UMKM.</span>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-[#E2E8F0] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                    <DollarSign className="h-4 w-4 text-[#D9AC00]" />
                    <span>Strategi Pemasaran (Akademisi)</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      value={mktSegment}
                      onChange={(e) => setMktSegment(e.target.value)}
                      placeholder="Segmentasi"
                      disabled={!canEditMarketing}
                      className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs disabled:bg-[#F8FAFC]"
                    />
                    <input
                      value={mktPositioning}
                      onChange={(e) => setMktPositioning(e.target.value)}
                      placeholder="Positioning"
                      disabled={!canEditMarketing}
                      className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs disabled:bg-[#F8FAFC]"
                    />
                    <input
                      value={mktPriceRec}
                      onChange={(e) => setMktPriceRec(e.target.value)}
                      placeholder="Rekomendasi harga"
                      disabled={!canEditMarketing}
                      className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs disabled:bg-[#F8FAFC]"
                    />
                  </div>
                  {canEditMarketing && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() =>
                        apiCall(
                          `/api/projects/${project.id}/financials`,
                          "PUT",
                          {
                            marketingStrategy: {
                              segment: mktSegment,
                              positioning: mktPositioning,
                              recommendedPrice: mktPriceRec,
                            },
                          },
                          "Strategi pemasaran disimpan."
                        )
                      }
                      className="mt-2.5 rounded-lg bg-[#1D63ED] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Simpan Strategi
                    </button>
                  )}
                </div>

                {(isOwner || currentUser.roleCode === "ROLE_SUPPLIER") && (
                  <div className="rounded-xl border border-[#E2E8F0] p-4">
                    <div className="text-sm font-bold text-[#1D63ED]">
                      Penawaran Bahan Baku Supplier
                    </div>
                    {currentUser.roleCode === "ROLE_SUPPLIER" &&
                      !isStageLocked &&
                      !isArchived && (
                        <div className="mt-2.5 grid grid-cols-1 gap-2 rounded-lg bg-[#F8FAFC] p-3 sm:grid-cols-4">
                          <input
                            type="number"
                            value={quoteUnitPrice}
                            onChange={(e) => setQuoteUnitPrice(e.target.value)}
                            placeholder="Harga (Rp)"
                            className="font-mono-num rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="number"
                            value={quoteMoq}
                            onChange={(e) => setQuoteMoq(e.target.value)}
                            placeholder="MOQ"
                            className="font-mono-num rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="number"
                            value={quoteLeadDays}
                            onChange={(e) => setQuoteLeadDays(e.target.value)}
                            placeholder="Lead Time (hr)"
                            className="font-mono-num rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                          />
                          <select
                            value={quoteType}
                            onChange={(e) => setQuoteType(e.target.value)}
                            className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                          >
                            <option value="BUSINESS_ANALYSIS">Tahap 4</option>
                            <option value="MARKET_BATCH">Uji Pasar</option>
                            <option value="COMMERCIAL_COMMITMENT">Komersial</option>
                          </select>
                          <input
                            value={quoteNotes}
                            onChange={(e) => setQuoteNotes(e.target.value)}
                            placeholder="Catatan..."
                            className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs sm:col-span-3"
                          />
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() =>
                              apiCall(
                                `/api/projects/${project.id}/quotes`,
                                "POST",
                                {
                                  unitPrice: quoteUnitPrice,
                                  moq: quoteMoq,
                                  leadTimeDays: quoteLeadDays,
                                  quoteType,
                                  notes: quoteNotes,
                                },
                                "Penawaran terkirim."
                              )
                            }
                            className="rounded bg-[#1D63ED] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Kirim
                          </button>
                        </div>
                      )}

                    <div className="mt-3 space-y-2">
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(project.supplierQuotes || []).map((q: any) => (
                        <div
                          key={q.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] p-2.5 text-xs"
                        >
                          <div>
                            <div className="font-bold text-[#0F172A]">
                              {q.supplier?.stakeholderProfile?.institutionName ||
                                q.supplier?.fullName}
                            </div>
                            <div className="font-mono-num text-[#475569]">
                              Rp {Number(q.unitPrice).toLocaleString("id-ID")} · MOQ {q.moq} ·{" "}
                              {q.leadTimeDays} hr
                            </div>
                          </div>
                          <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-bold text-[#1D63ED]">
                            {q.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STAGE 5: PROTOTIPE */}
            {selectedStageNo === 5 && (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-[#E2E8F0] p-3.5">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                      <Truck className="h-4 w-4 text-[#D9AC00]" />
                      <span>Pengiriman Sampel Material</span>
                    </div>
                    {!isStageLocked &&
                      !isArchived &&
                      ["ROLE_UMKM", "ROLE_SUPPLIER"].includes(currentUser.roleCode) && (
                        <div className="mt-2.5 space-y-2 rounded-lg bg-[#F8FAFC] p-2.5">
                          <input
                            value={shipTracking}
                            onChange={(e) => setShipTracking(e.target.value)}
                            placeholder="Nomor Resi"
                            className="w-full rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                          />
                          <div className="flex gap-2">
                            <input
                              value={shipCourier}
                              onChange={(e) => setShipCourier(e.target.value)}
                              className="flex-1 rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                              type="number"
                              value={shipQty}
                              onChange={(e) => setShipQty(e.target.value)}
                              className="font-mono-num w-16 rounded border border-[#E2E8F0] bg-white px-2 py-1.5 text-xs"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              apiCall(
                                `/api/projects/${project.id}/prototypes`,
                                "POST",
                                {
                                  kind: "SHIPMENT",
                                  trackingNumber: shipTracking,
                                  courierName: shipCourier,
                                  quantity: shipQty,
                                },
                                "Resi sampel tercatat."
                              )
                            }
                            className="rounded bg-[#1D63ED] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Catat Pengiriman
                          </button>
                        </div>
                      )}
                    <div className="mt-2.5 space-y-2">
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(project.sampleShipments || []).map((s: any) => (
                        <div key={s.id} className="rounded-lg border border-[#E2E8F0] p-2.5 text-xs">
                          <div className="flex justify-between font-bold">
                            <span className="font-mono-num">{s.trackingNumber}</span>
                            <span className="text-[#154BB8]">{s.status}</span>
                          </div>
                          {isOwner && s.status !== "RECEIVED" && (
                            <button
                              type="button"
                              onClick={() =>
                                apiCall(
                                  `/api/projects/${project.id}/prototypes`,
                                  "PATCH",
                                  { shipmentId: s.id, status: "RECEIVED" },
                                  "Sampel diterima."
                                )
                              }
                              className="mt-1.5 rounded bg-[#1D63ED] px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              Konfirmasi Diterima
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E2E8F0] p-3.5">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                      <Layers className="h-4 w-4 text-[#D9AC00]" />
                      <span>Progres Prototipe</span>
                    </div>
                    {isOwner && !isStageLocked && !isArchived && (
                      <div className="mt-2.5 space-y-2 rounded-lg bg-[#F8FAFC] p-2.5">
                        <input
                          value={protoTitle}
                          onChange={(e) => setProtoTitle(e.target.value)}
                          placeholder="Versi & nama prototipe"
                          className="w-full rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          value={protoNotes}
                          onChange={(e) => setProtoNotes(e.target.value)}
                          placeholder="Catatan pengerjaan"
                          className="w-full rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            value={protoProgress}
                            onChange={(e) => setProtoProgress(e.target.value)}
                            className="font-mono-num w-16 rounded border border-[#E2E8F0] bg-white px-2 py-1 text-xs"
                          />
                          <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#475569]">
                            <Upload className="h-3 w-3 text-[#1D63ED]" />
                            <span>{protoPhoto ? "Foto ✔" : "Foto"}</span>
                            <input
                              type="file"
                              accept=".png,.jpg,.jpeg,.webp"
                              className="hidden"
                              onChange={(e) =>
                                handleFileUpload(e.target.files?.[0], "proto", setProtoPhoto)
                              }
                            />
                          </label>
                          <button
                            type="button"
                            disabled={!protoTitle}
                            onClick={async () => {
                              const ok = await apiCall(
                                `/api/projects/${project.id}/prototypes`,
                                "POST",
                                {
                                  title: protoTitle,
                                  samplingNotes: protoNotes,
                                  progressPercent: protoProgress,
                                  photoUrl: protoPhoto,
                                },
                                "Log prototipe tersimpan."
                              );
                              if (ok) {
                                setProtoTitle("");
                                setProtoNotes("");
                                setProtoPhoto("");
                              }
                            }}
                            className="rounded bg-[#1D63ED] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Tambah
                          </button>
                        </div>
                      </div>
                    )}
                    <div className="mt-2.5 space-y-2">
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(project.prototypes || []).map((p: any) => (
                        <div key={p.id} className="rounded-lg border border-[#E2E8F0] p-2.5 text-xs">
                          <div className="flex justify-between font-bold">
                            <span>{p.title}</span>
                            <span className="font-mono-num text-[#1D63ED]">
                              {p.versionNo} · {p.progressPercent}%
                            </span>
                          </div>
                          <p className="mt-1 text-[#64748B]">{p.samplingNotes}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] p-3.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                    <FlaskConical className="h-4 w-4 text-[#D9AC00]" />
                    <span>Uji Mutu Lab & Sertifikasi Halal/SNI</span>
                  </div>
                  {!isStageLocked &&
                    !isArchived &&
                    ["ROLE_AKADEMISI", "ROLE_PEMERINTAH"].includes(currentUser.roleCode) && (
                      <div className="mt-2.5 grid grid-cols-1 gap-2 rounded-lg bg-[#F8FAFC] p-3 sm:grid-cols-3">
                        <input
                          value={labTitle}
                          onChange={(e) => setLabTitle(e.target.value)}
                          placeholder="Judul uji / checklist"
                          className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                        />
                        <select
                          value={
                            currentUser.roleCode === "ROLE_PEMERINTAH" &&
                            labType === "LAB_QUALITY_TEST"
                              ? "HALAL_CHECKLIST"
                              : labType
                          }
                          onChange={(e) => setLabType(e.target.value)}
                          className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                        >
                          {currentUser.roleCode === "ROLE_AKADEMISI" && (
                            <option value="LAB_QUALITY_TEST">Uji Mutu Lab</option>
                          )}
                          {currentUser.roleCode === "ROLE_PEMERINTAH" && (
                            <>
                              <option value="HALAL_CHECKLIST">Checklist Halal</option>
                              <option value="SNI_CHECKLIST">Checklist SNI</option>
                              <option value="DISTRIBUTION_PERMIT">Izin Edar</option>
                            </>
                          )}
                        </select>
                        <select
                          value={labStatus}
                          onChange={(e) => setLabStatus(e.target.value)}
                          className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="PASSED">LULUS</option>
                          <option value="CONDITIONAL">BERSYARAT</option>
                          <option value="FAILED">TIDAK LULUS</option>
                        </select>
                        <input
                          value={labRec}
                          onChange={(e) => setLabRec(e.target.value)}
                          placeholder="Ringkasan hasil..."
                          className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs sm:col-span-2"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-3">
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569]">
                            <Upload className="h-3.5 w-3.5 text-[#1D63ED]" />
                            <span>{labAttachment ? "Laporan Terlampir ✔" : "Unggah Laporan Lab / Sertifikat"}</span>
                            <input
                              type="file"
                              accept=".pdf,.png,.jpg,.jpeg,.webp"
                              className="hidden"
                              onChange={(e) =>
                                handleFileUpload(e.target.files?.[0], "lab", setLabAttachment)
                              }
                            />
                          </label>
                          <button
                            type="button"
                            disabled={!labTitle}
                            onClick={async () => {
                              const ok = await apiCall(
                                `/api/projects/${project.id}/prototypes`,
                                "POST",
                                {
                                  kind: "LAB_CERT",
                                  recordType:
                                    currentUser.roleCode === "ROLE_PEMERINTAH" &&
                                    labType === "LAB_QUALITY_TEST"
                                      ? "HALAL_CHECKLIST"
                                      : labType,
                                  title: labTitle,
                                  resultStatus: labStatus,
                                  recommendations: labRec,
                                  attachmentUrl: labAttachment,
                                },
                                "Hasil uji tersimpan."
                              );
                              if (ok) {
                                setLabTitle("");
                                setLabRec("");
                                setLabAttachment("");
                              }
                            }}
                            className="rounded bg-[#1D63ED] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Simpan
                          </button>
                        </div>
                      </div>
                    )}
                  <div className="mt-2.5 space-y-2">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(project.labTests || []).map((lt: any) => (
                      <div
                        key={lt.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] p-2.5 text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#0F172A]">{lt.title}</div>
                          <div className="text-[#64748B]">{lt.recommendations}</div>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-semibold ${
                            lt.resultStatus === "PASSED"
                              ? "bg-[#DCFCE7] text-[#15803D]"
                              : "bg-[#FEF3C7] text-[#B45309]"
                          }`}
                        >
                          {lt.resultStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 6: UJI PASAR */}
            {selectedStageNo === 6 && (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                  <ShoppingBag className="h-4 w-4 text-[#D9AC00]" />
                  <span>Hasil Uji Pasar Terbatas</span>
                </div>

                {isOwner && !isStageLocked && !isArchived && (
                  <div className="grid grid-cols-1 gap-2 rounded-xl bg-[#F8FAFC] p-3.5 sm:grid-cols-2">
                    <input
                      value={marketTitle}
                      onChange={(e) => setMarketTitle(e.target.value)}
                      placeholder="Judul uji pasar"
                      className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      value={marketLoc}
                      onChange={(e) => setMarketLoc(e.target.value)}
                      placeholder="Lokasi"
                      className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      value={marketPrice}
                      onChange={(e) => setMarketPrice(e.target.value)}
                      placeholder="Harga uji"
                      className="font-mono-num rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      value={marketQuota}
                      onChange={(e) => setMarketQuota(e.target.value)}
                      placeholder="Kuota unit"
                      className="font-mono-num rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <div className="sm:col-span-2">
                      <button
                        type="button"
                        disabled={!marketTitle}
                        onClick={() =>
                          apiCall(
                            `/api/projects/${project.id}/market-test`,
                            "POST",
                            {
                              title: marketTitle,
                              location: marketLoc,
                              testPrice: marketPrice,
                              unitQuota: marketQuota,
                            },
                            "Uji pasar dipublikasikan ke Konsumen."
                          )
                        }
                        className="rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Publikasikan Uji Pasar
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <div className="text-[11px] text-[#64748B]">Responden</div>
                    <div className="font-mono-num text-lg font-extrabold text-[#1D63ED]">
                      {project.feedbackSummary?.marketResponses?.length || 0}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <div className="text-[11px] text-[#64748B]">Rating</div>
                    <div className="font-mono-num text-lg font-extrabold text-[#1D63ED]">
                      {project.feedbackSummary?.avgMarketRating || 0} / 5
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#DCFCE7]/50 p-3">
                    <div className="text-[11px] text-[#15803D]">Konversi</div>
                    <div className="font-mono-num text-lg font-extrabold text-[#15803D]">
                      {project.feedbackSummary?.marketConversionRate || 0}%
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 7: PELUNCURAN */}
            {selectedStageNo === 7 && (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                  <Rocket className="h-4 w-4 text-[#D9AC00]" />
                  <span>Kelengkapan Izin, Peluncuran & Penutupan</span>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] p-3.5">
                  <div className="text-xs font-bold text-[#1D63ED]">
                    Dokumen Izin & Sertifikasi
                  </div>

                  {isOwner && !isStageLocked && !isArchived && (
                    <div className="mt-2.5 grid grid-cols-1 gap-2 rounded-lg bg-[#F8FAFC] p-3 sm:grid-cols-3">
                      <input
                        value={permitTitle}
                        onChange={(e) => setPermitTitle(e.target.value)}
                        placeholder="Nama dokumen izin"
                        className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs sm:col-span-2"
                      />
                      <select
                        value={permitType}
                        onChange={(e) => setPermitType(e.target.value)}
                        className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="DISTRIBUTION_PERMIT">Izin Edar</option>
                        <option value="HALAL_CHECKLIST">Sertifikat Halal</option>
                        <option value="SNI_CHECKLIST">Sertifikat SNI</option>
                      </select>
                      <input
                        value={permitRef}
                        onChange={(e) => setPermitRef(e.target.value)}
                        placeholder="Nomor registrasi..."
                        className="font-mono-num rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs sm:col-span-2"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-3">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569]">
                          <Upload className="h-3.5 w-3.5 text-[#1D63ED]" />
                          <span>
                            {uploadingField === "permit"
                              ? "Mengunggah..."
                              : permitAttachment
                                ? "Berkas Izin Terlampir ✔"
                                : "Unggah Berkas Izin (PDF/Gambar)"}
                          </span>
                          <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg,.webp"
                            className="hidden"
                            onChange={(e) =>
                              handleFileUpload(e.target.files?.[0], "permit", setPermitAttachment)
                            }
                          />
                        </label>
                        <button
                          type="button"
                          disabled={!permitTitle}
                          onClick={async () => {
                            const ok = await apiCall(
                              `/api/projects/${project.id}/prototypes`,
                              "POST",
                              {
                                kind: "LAB_CERT",
                                stageNo: 7,
                                recordType: permitType,
                                title: permitTitle,
                                certificateRef: permitRef,
                                attachmentUrl: permitAttachment,
                              },
                              "Dokumen izin diajukan ke Pemerintah."
                            );
                            if (ok) {
                              setPermitTitle("");
                              setPermitRef("");
                              setPermitAttachment("");
                            }
                          }}
                          className="rounded bg-[#1D63ED] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Ajukan Izin
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="mt-2.5 space-y-2">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(project.labTests || []).map((lt: any) => (
                      <div
                        key={lt.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] p-2.5 text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#0F172A]">{lt.title}</div>
                          <div className="text-[#64748B]">
                            {lt.recordType} {lt.certificateRef && `· ${lt.certificateRef}`}
                            {lt.attachmentUrl && (
                              <a
                                href={lt.attachmentUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="ml-2 font-semibold text-[#1D63ED] hover:underline"
                              >
                                [Unduh Berkas]
                              </a>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-semibold ${
                              lt.resultStatus === "PASSED"
                                ? "bg-[#DCFCE7] text-[#15803D]"
                                : lt.resultStatus === "FAILED"
                                  ? "bg-[#FEE2E2] text-[#B91C1C]"
                                  : "bg-[#FEF3C7] text-[#92400E]"
                            }`}
                          >
                            {lt.resultStatus}
                          </span>
                          {currentUser.roleCode === "ROLE_PEMERINTAH" &&
                            lt.resultStatus === "PENDING" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    apiCall(
                                      `/api/projects/${project.id}/prototypes`,
                                      "PATCH",
                                      { labId: lt.id, resultStatus: "PASSED" },
                                      "Izin diverifikasi LENGKAP."
                                    )
                                  }
                                  className="rounded bg-[#15803D] px-2.5 py-1 text-[11px] font-bold text-white"
                                >
                                  Lengkap
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    apiCall(
                                      `/api/projects/${project.id}/prototypes`,
                                      "PATCH",
                                      { labId: lt.id, resultStatus: "FAILED" },
                                      "Izin dikembalikan ke UMKM."
                                    )
                                  }
                                  className="rounded bg-[#B91C1C] px-2.5 py-1 text-[11px] font-bold text-white"
                                >
                                  Belum
                                </button>
                              </>
                            )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Diskusi Tim Proyek */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
              <MessageSquare className="h-4 w-4 text-[#D9AC00]" />
              <span>Diskusi Kolaborasi Tim</span>
            </div>

            {canPostInternalForum && (
              <div className="mt-3 flex flex-col gap-2 rounded-xl bg-[#F8FAFC] p-3 sm:flex-row">
                <input
                  value={forumTitle}
                  onChange={(e) => setForumTitle(e.target.value)}
                  placeholder="Topik diskusi..."
                  className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs"
                />
                <input
                  value={forumContent}
                  onChange={(e) => setForumContent(e.target.value)}
                  placeholder="Pesan..."
                  className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  disabled={!forumTitle || !forumContent}
                  onClick={async () => {
                    const ok = await apiCall(
                      "/api/forum",
                      "POST",
                      {
                        projectId: project.id,
                        stageNo: selectedStageNo,
                        threadType: "PROJECT_INTERNAL",
                        title: forumTitle,
                        content: forumContent,
                      },
                      "Topik diskusi dibuat."
                    );
                    if (ok) {
                      setForumTitle("");
                      setForumContent("");
                    }
                  }}
                  className="rounded-lg bg-[#1D63ED] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Kirim
                </button>
              </div>
            )}

            <div className="mt-3 space-y-2.5">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(project.forumThreads || []).map((th: any) => (
                <div key={th.id} className="rounded-xl border border-[#E2E8F0] p-3 text-xs">
                  <div className="font-bold text-[#1D63ED]">{th.title}</div>
                  <div className="mt-1.5 space-y-1">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(th.posts || []).map((p: any) => (
                      <div key={p.id} className="rounded bg-[#F8FAFC] px-2.5 py-1.5">
                        <span className="font-semibold text-[#1D63ED]">{p.author?.fullName}: </span>
                        <span>{p.content}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      value={replyText[th.id] || ""}
                      onChange={(e) => setReplyText({ ...replyText, [th.id]: e.target.value })}
                      placeholder="Balas..."
                      className="flex-1 rounded border border-[#E2E8F0] px-2.5 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!replyText[th.id]) return;
                        const ok = await apiCall(
                          "/api/forum",
                          "POST",
                          { kind: "POST_REPLY", threadId: th.id, content: replyText[th.id] },
                          "Balasan terkirim."
                        );
                        if (ok) setReplyText({ ...replyText, [th.id]: "" });
                      }}
                      className="inline-flex items-center gap-1 rounded bg-[#1D63ED] px-2.5 py-1 text-xs font-semibold text-white"
                    >
                      <Send className="h-3 w-3" /> Balas
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Stage-Gate, Collaboration Activity Feed, Team, History */}
        <div className="space-y-5 lg:col-span-4">
          {(() => {
            const revCountOnGate = (project.gateHistory || []).filter(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (h: any) => h.stageNo === selectedStageNo && h.decision === "REVISION_ROLLBACK"
            ).length;
            const checklist: { label: string; ok: boolean }[] =
              data.gateChecklist?.[selectedStageNo] || [];
            const allChecklistOk = checklist.length > 0 && checklist.every((c) => c.ok);
            const isStageFinished = ["LAUNCHED", "CLOSED", "ARCHIVED"].includes(project.status);
            const isStage7LaunchGate = selectedStageNo === 7 && !isStageFinished;

            const doneCount = checklist.filter((c) => c.ok).length;

            return (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                    <CheckCircle2 className="h-4 w-4 text-[#D9AC00]" />
                    <span>
                      {isStageFinished
                        ? `Status Tahap ${selectedStageNo} (${project.status})`
                        : selectedStageNo === 7
                          ? "Persetujuan Peluncuran (Pemerintah)"
                          : `Kelengkapan Tahap ${selectedStageNo}`}
                    </span>
                  </div>
                  <span className="font-mono-num rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1D63ED]">
                    {doneCount}/{checklist.length}
                  </span>
                </div>

                <div className="mt-2.5 space-y-1.5 rounded-xl bg-[#F8FAFC] p-3 text-xs">
                  {checklist.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span
                        className={`font-bold ${
                          item.ok ? "text-[#15803D]" : "text-[#B45309]"
                        }`}
                      >
                        {item.ok ? "✔" : "○"}
                      </span>
                      <span className={item.ok ? "text-[#0F172A] font-medium" : "text-[#64748B]"}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                {revCountOnGate >= 2 && (
                  <div className="mt-2 rounded-lg border border-[#B91C1C]/30 bg-[#FEE2E2]/60 px-3 py-2 text-[11px] font-semibold text-[#B91C1C]">
                    Batas revisi tercapai ({revCountOnGate}× revisi). Pilih Lanjutkan atau
                    Hentikan proyek.
                  </div>
                )}

                {isStageFinished ? (
                  <div className="mt-3 space-y-2.5">
                    <div className="rounded-xl bg-[#DCFCE7] p-3 text-xs font-semibold text-[#15803D]">
                      {project.status === "CLOSED"
                        ? "✔ Proyek telah dirilis dan selesai (ditutup)."
                        : project.status === "LAUNCHED"
                          ? "✔ Produk telah disetujui Pemerintah dan dirilis ke katalog publik."
                          : "Proyek berstatus arsip (hanya baca)."}
                    </div>
                    {["LAUNCHED", "CLOSED"].includes(project.status) && (
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch(`/api/certificates?projectId=${project.id}`);
                          if (res.ok) {
                            const json = await res.json();
                            if (json.certificates?.[0]) {
                              setActiveCertificate(json.certificates[0]);
                            }
                          }
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-full border border-[#063063]/20 bg-[#FEF8D6] px-4 py-2.5 text-xs font-extrabold text-[#063063] hover:bg-[#F2C200]/40"
                      >
                        <Award className="h-4 w-4 text-[#063063]" />
                        Lihat & Unduh Sertifikat Inovasi TTE (PDF)
                      </button>
                    )}
                  </div>
                ) : isStage7LaunchGate ? (
                  currentUser.roleCode === "ROLE_PEMERINTAH" ? (
                    <div className="mt-3 space-y-2.5">
                      <button
                        type="button"
                        disabled={submitting || !allChecklistOk}
                        onClick={async () => {
                          const ok = await apiCall(
                            `/api/projects/${project.id}/gate`,
                            "POST",
                            {
                              stageNo: 7,
                              decision: "PASS_GO",
                              notes:
                                gateNotes.trim() ||
                                "Izin dan kelengkapan peluncuran disetujui Pemerintah.",
                            },
                            "Peluncuran produk disetujui Pemerintah."
                          );
                          if (ok) setGateNotes("");
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1D63ED] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#154BB8] disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#F2C200]" />
                        ACC Peluncuran Produk
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3 rounded-xl bg-[#FEFCE8] p-3 text-xs text-[#1D63ED]">
                      Menunggu verifikasi izin & ACC peluncuran dari <strong>Pemerintah</strong>.
                    </div>
                  )
                ) : isOwner && currentUser.roleCode === "ROLE_UMKM" ? (
                  <div className="mt-3 space-y-2.5">
                    {selectedStageNo < 7 ? (
                      <button
                        type="button"
                        disabled={submitting || !allChecklistOk}
                        onClick={async () => {
                          const ok = await apiCall(
                            `/api/projects/${project.id}/gate`,
                            "POST",
                            {
                              stageNo: selectedStageNo,
                              decision: "PASS_GO",
                              notes: `Seluruh syarat Tahap ${selectedStageNo} terpenuhi, lanjut ke Tahap ${selectedStageNo + 1}.`,
                            },
                            `Berhasil lanjut ke Tahap ${selectedStageNo + 1}.`
                          );
                          if (ok) setGateNotes("");
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1D63ED] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#154BB8] disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#F2C200]" />
                        <span>Lanjutkan ke Tahap {selectedStageNo + 1}</span>
                      </button>
                    ) : project.status === "LAUNCHED" ? (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={async () => {
                          await apiCall(
                            `/api/projects/${project.id}/gate`,
                            "POST",
                            {
                              stageNo: 7,
                              decision: "CLOSE_PROJECT",
                              notes: "Produk telah dirilis dan proyek diselesaikan.",
                            },
                            "Proyek berhasil ditutup & selesai."
                          );
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#15803D] px-4 py-2.5 text-xs font-extrabold text-white"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Tutup Proyek (Selesai)</span>
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => setShowGateAdvanced((prev) => !prev)}
                      className="w-full text-center text-[11px] font-medium text-[#64748B] hover:text-[#1D63ED]"
                    >
                      {showGateAdvanced ? "Sembunyikan Opsi Lain" : "Opsi Lain (Revisi / Tunda / Arsip)"}
                    </button>

                    {showGateAdvanced && (
                      <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                        <select
                          value={gateDecision === "PASS_GO" ? "REVISION_ROLLBACK" : gateDecision}
                          onChange={(e) =>
                            setGateDecision(
                              e.target.value as
                                | "HOLD"
                                | "REVISION_ROLLBACK"
                                | "NO_GO_ARCHIVE"
                            )
                          }
                          className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold"
                        >
                          <option value="REVISION_ROLLBACK">
                            Revisi / Kembali ke Tahap Sebelumnya
                          </option>
                          <option value="HOLD">Tunda Sementara</option>
                          <option value="NO_GO_ARCHIVE">Hentikan & Arsipkan</option>
                        </select>

                        {(gateDecision === "REVISION_ROLLBACK" || gateDecision === "PASS_GO") && (
                          <select
                            value={rollbackTarget}
                            onChange={(e) => setRollbackTarget(Number(e.target.value))}
                            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                          >
                            {selectedStageNo === 6 ? (
                              <>
                                <option value={5}>Tahap 5 — Perbaikan Prototipe</option>
                                <option value={4}>Tahap 4 — Revisi Harga/Strategi</option>
                              </>
                            ) : (
                              Array.from({ length: selectedStageNo }, (_, i) => i + 1).map((n) => (
                                <option key={n} value={n}>
                                  Tahap {n}
                                </option>
                              ))
                            )}
                          </select>
                        )}

                        <textarea
                          value={gateNotes}
                          onChange={(e) => setGateNotes(e.target.value)}
                          placeholder="Catatan revisi / alasan..."
                          rows={2}
                          className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                        />

                        <button
                          type="button"
                          disabled={submitting || !gateNotes}
                          onClick={async () => {
                            const action = gateDecision === "PASS_GO" ? "REVISION_ROLLBACK" : gateDecision;
                            const ok = await apiCall(
                              `/api/projects/${project.id}/gate`,
                              "POST",
                              {
                                stageNo: selectedStageNo,
                                decision: action,
                                rollbackToStage:
                                  action === "REVISION_ROLLBACK" ? rollbackTarget : undefined,
                                notes: gateNotes,
                              },
                              `Status Tahap ${selectedStageNo} diperbarui.`
                            );
                            if (ok) {
                              setGateNotes("");
                              setShowGateAdvanced(false);
                            }
                          }}
                          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#475569] px-4 py-2 text-xs font-bold text-white hover:bg-[#334155] disabled:opacity-50"
                        >
                          {gateDecision === "HOLD" ? (
                            <PauseCircle className="h-3.5 w-3.5" />
                          ) : gateDecision === "NO_GO_ARCHIVE" ? (
                            <Archive className="h-3.5 w-3.5" />
                          ) : (
                            <RotateCcw className="h-3.5 w-3.5" />
                          )}
                          <span>Simpan Status</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl bg-[#F8FAFC] p-3 text-xs text-[#64748B]">
                    Keputusan gerbang tahap ditetapkan oleh UMKM pemilik proyek.
                  </div>
                )}
              </div>
            );
          })()}

          {/* Live Collaboration Activity Feed */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
              <Activity className="h-4 w-4 text-[#D9AC00]" />
              <span>Aktivitas Kolaborasi</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(data.collaborationFeed || []).slice(0, 6).map((item: any) => (
                <div key={item.id} className="border-l-2 border-[#1D63ED]/30 pl-3 text-xs">
                  <div className="font-semibold text-[#0F172A]">{item.actorName}</div>
                  <div className="text-[#475569]">{item.summary}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                <Users className="h-4 w-4 text-[#D9AC00]" />
                <span>Tim Mitra</span>
              </div>
              <span className="text-[10px] font-semibold text-[#64748B]">RACI Otomatis</span>
            </div>

            {isOwner && !isArchived && (
              <div className="mt-3 space-y-2 rounded-xl bg-[#F8FAFC] p-3">
                <div className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5">
                  <Search className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                  <input
                    value={partnerQuery}
                    onChange={(e) => setPartnerQuery(e.target.value)}
                    placeholder="Cari nama, instansi, atau email mitra..."
                    className="w-full bg-transparent text-xs text-[#0F172A] placeholder-[#94A3B8] outline-none"
                  />
                </div>

                <div className="max-h-48 space-y-1.5 overflow-y-auto">
                  {searchingPartners ? (
                    <div className="py-2 text-center text-[11px] text-[#64748B]">
                      Mencari mitra...
                    </div>
                  ) : partnerResults.length === 0 ? (
                    <div className="py-2 text-center text-[11px] text-[#64748B]">
                      Mitra tidak ditemukan.
                    </div>
                  ) : (
                    partnerResults
                      .filter(
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        (u: any) => !(project.members || []).some((m: any) => m.userId === u.id)
                      )
                      .slice(0, 6)
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      .map((u: any) => {
                        const autoRaciLabel =
                          u.role?.code === "ROLE_PEMERINTAH"
                            ? "Konsultasi (C)"
                            : "Pelaksana (R)";
                        return (
                          <div
                            key={u.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-white p-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="truncate font-semibold text-[#0F172A]">
                                {u.fullName}
                              </div>
                              <div className="truncate text-[10px] text-[#64748B]">
                                {u.stakeholderProfile?.institutionName || u.role?.name} ·{" "}
                                <span className="font-semibold text-[#1D63ED]">
                                  {autoRaciLabel}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() =>
                                apiCall(
                                  `/api/projects/${project.id}/members`,
                                  "POST",
                                  { userId: u.id },
                                  `Undangan otomatis (${autoRaciLabel}) terkirim ke ${u.fullName}.`
                                )
                              }
                              className="shrink-0 rounded-full bg-[#1D63ED] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#154BB8]"
                            >
                              Undang
                            </button>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>
            )}

            <div className="mt-3 space-y-2">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(project.members || []).map((m: any) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#0F172A]">{m.user?.fullName}</div>
                    <div className="text-[11px] text-[#64748B]">
                      {m.user?.role?.name} · RACI: <strong>{m.raciCode}</strong>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1D63ED]">
                    {m.invitationStatus}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
              <History className="h-4 w-4 text-[#D9AC00]" />
              <span>Riwayat Keputusan</span>
            </div>
            <div className="mt-3 space-y-2">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(project.gateHistory || []).map((h: any) => (
                <div
                  key={h.id}
                  className="rounded-lg border-l-2 border-[#1D63ED] bg-[#F8FAFC] p-2.5 text-xs"
                >
                  <div className="flex justify-between font-bold text-[#1D63ED]">
                    <span className="font-mono-num">
                      Gate {h.stageNo} ({h.versionNo})
                    </span>
                    <span>{h.decision}</span>
                  </div>
                  <p className="mt-1 text-[#475569]">{h.notes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Pratinjau & Cetak Dokumen Resmi Proyek NPD (Formatted Paper Sheet) */}
      {docPreviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0B193C]/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="no-print sticky top-0 z-10 flex items-center justify-between border-b border-[#E2E8F0] bg-white px-6 py-4">
              <div className="text-sm font-bold text-[#063063]">
                Pratinjau Dokumen Resmi Proyek NPD
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadProjectDocumentPdf(project)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#063063] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D63ED]"
                >
                  <Download className="h-3.5 w-3.5 text-[#F2C200]" /> Unduh PDF (A4)
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] px-3.5 py-2 text-xs font-bold text-[#475569] hover:bg-[#F8FAFC]"
                >
                  <Printer className="h-3.5 w-3.5" /> Cetak
                </button>
                <button
                  type="button"
                  onClick={() => setDocPreviewOpen(false)}
                  className="rounded-full border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#475569]"
                >
                  Tutup
                </button>
              </div>
            </div>

            <div id="official-npd-doc" className="space-y-5 p-6 text-xs text-[#0F172A] sm:p-8">
              {/* Kop Dokumen Resmi */}
              <div className="flex items-center justify-between border-b-2 border-[#063063] pb-4">
                <div className="flex items-center gap-3">
                  <img src="/uii-logo.png" alt="Logo UII" className="h-12 w-12 object-contain" />
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#063063]">
                      SIM-NPD UMKM · EKOSISTEM KOLABORASI MULTI-STAKEHOLDER
                    </div>
                    <div className="text-base font-extrabold text-[#0F172A]">
                      DOKUMEN PROPOSAL & REKAM JEJAK PENGEMBANGAN PRODUK BARU
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      Program Doktor Rekayasa Industri FTI Universitas Islam Indonesia
                    </div>
                  </div>
                </div>
                <div className="font-mono-num text-right text-[11px]">
                  <div className="font-bold text-[#1D63ED]">DOC-{project.projectCode}</div>
                  <div>Status: {project.status}</div>
                  <div>Tahap: {project.currentStageNo} / 7</div>
                </div>
              </div>

              {/* I. Identitas Proyek */}
              <div>
                <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#063063]">
                  I. Identitas Proyek & Pemilik Usaha
                </h4>
                <table className="w-full border-collapse border border-[#DCE3EE] text-xs">
                  <tbody>
                    <tr>
                      <td className="w-44 border border-[#DCE3EE] bg-[#F8FAFC] px-3 py-2 font-semibold">
                        Kode & Nama Produk
                      </td>
                      <td className="border border-[#DCE3EE] px-3 py-2 font-bold">
                        [{project.projectCode}] {project.title}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-[#DCE3EE] bg-[#F8FAFC] px-3 py-2 font-semibold">
                        UMKM Pemilik Proyek
                      </td>
                      <td className="border border-[#DCE3EE] px-3 py-2">
                        {project.owner?.umkmProfile?.businessName || project.owner?.fullName}
                        {project.owner?.umkmProfile?.nibNumber &&
                          ` (NIB: ${project.owner.umkmProfile.nibNumber})`}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-[#DCE3EE] bg-[#F8FAFC] px-3 py-2 font-semibold">
                        Sektor & Anggaran Awal
                      </td>
                      <td className="font-mono-num border border-[#DCE3EE] px-3 py-2">
                        {project.sector} · Rp {Number(project.initialBudget || 0).toLocaleString("id-ID")}
                      </td>
                    </tr>
                    <tr>
                      <td className="border border-[#DCE3EE] bg-[#F8FAFC] px-3 py-2 font-semibold">
                        Ringkasan Proyek
                      </td>
                      <td className="border border-[#DCE3EE] px-3 py-2">{project.description}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* II. Ideasi & Hasil Penyaringan Kelayakan */}
              <div>
                <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#063063]">
                  II. Data Ideasi, Asesmen Mitra & Skor Penyaringan (Tahap 1–2)
                </h4>
                {(project.ideas || []).length === 0 ? (
                  <p className="italic text-[#64748B]">Belum ada ide tersimpan.</p>
                ) : (
                  <table className="w-full border-collapse border border-[#DCE3EE] text-[11px]">
                    <thead className="bg-[#F8FAFC] text-left">
                      <tr>
                        <th className="border border-[#DCE3EE] px-2.5 py-2">Judul & Uraian Ide</th>
                        <th className="border border-[#DCE3EE] px-2.5 py-2">Segmen & Bahan</th>
                        <th className="border border-[#DCE3EE] px-2.5 py-2">Skor Sistem & Asesmen</th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(project.ideas || []).map((idItem: any) => (
                        <tr key={idItem.id}>
                          <td className="border border-[#DCE3EE] px-2.5 py-2 align-top">
                            <div className="font-bold">{idItem.title}</div>
                            <div className="mt-0.5 text-[#475569]">{idItem.description}</div>
                          </td>
                          <td className="border border-[#DCE3EE] px-2.5 py-2 align-top">
                            <div>Segmen: {idItem.targetSegment || "-"}</div>
                            <div>Bahan: {idItem.materialRef || "-"}</div>
                          </td>
                          <td className="font-mono-num border border-[#DCE3EE] px-2.5 py-2 align-top">
                            <div>Skor: {idItem.weightedScore ?? "-"} / 5.00</div>
                            <div>
                              Stok: {idItem.supplyAvailable ? "Tersedia" : "Belum"}
                            </div>
                            <div>Regulasi: {idItem.regulationNotes || "-"}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* III. Konsep & Hasil Uji */}
              <div>
                <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#063063]">
                  III. Ringkasan Konsep, Uji Konsumen & Uji Mutu (Tahap 3–7)
                </h4>
                <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#DCE3EE] p-3 sm:grid-cols-2">
                  <div>
                    <strong>Jumlah Konsep:</strong> {(project.concepts || []).length} dokumen (
                    {project.concepts?.[0]?.title || "-"})
                  </div>
                  <div>
                    <strong>Skor Uji Konsep Konsumen:</strong>{" "}
                    {project.feedbackSummary?.avgConceptRating || 0}/5 (
                    {project.feedbackSummary?.conceptResponses?.length || 0} responden)
                  </div>
                  <div>
                    <strong>Prototipe & Uji Lab:</strong> {(project.prototypes || []).length} log ·{" "}
                    {(project.labTests || []).length} hasil uji/izin
                  </div>
                  <div>
                    <strong>Skor Uji Pasar:</strong> {project.feedbackSummary?.avgMarketRating || 0}/5 (
                    {project.feedbackSummary?.marketConversionRate || 0}% konversi)
                  </div>
                </div>
              </div>

              {/* IV. Jejak Keputusan Stage-Gate */}
              <div>
                <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#063063]">
                  IV. Rekam Jejak Keputusan Stage-Gate & Tim Kolaborator
                </h4>
                <div className="space-y-1">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(project.gateHistory || []).map((h: any) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between border-b border-[#F1F5F9] py-1 text-[11px]"
                    >
                      <span>
                        <strong>Gate {h.stageNo} ({h.versionNo})</strong> — {h.notes}
                      </span>
                      <span className="font-mono-num font-bold text-[#1D63ED]">{h.decision}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <InnovationCertificateModal
        certificate={activeCertificate}
        onClose={() => setActiveCertificate(null)}
      />
    </div>
  );
}
