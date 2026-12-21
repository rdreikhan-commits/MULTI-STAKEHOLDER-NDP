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

  const [inviteUserId, setInviteUserId] = useState("");
  const [inviteRaci, setInviteRaci] = useState("R");

  const [ideaTitle, setIdeaTitle] = useState("");
  const [ideaDesc, setIdeaDesc] = useState("");
  const [ideaSource, setIdeaSource] = useState("COCREATION");
  const [ideaSegment, setIdeaSegment] = useState("");
  const [ideaMaterial, setIdeaMaterial] = useState("");
  const [ideaAttachment, setIdeaAttachment] = useState("");
  const [uploadingField, setUploadingField] = useState<string | null>(null);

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
  const [conceptAttachment, setConceptAttachment] = useState("");
  const [testTitle, setTestTitle] = useState("");
  const [testDesc, setTestDesc] = useState("");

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
                  {activeMeta.name}
                </h3>
              </div>
              <span className="rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-semibold text-[#475569]">
                {activeStage?.status}
              </span>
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
                    <span>Ide, Dokumen & Masukan Awal ({project.ideas?.length || 0})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="no-print inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#1D63ED] hover:bg-[#EFF6FF]"
                  >
                    <Printer className="h-3.5 w-3.5" /> Cetak Dokumen Proyek
                  </button>
                </div>

                {canSubmitIdea && (
                  <div className="grid grid-cols-1 gap-2.5 rounded-xl bg-[#F8FAFC] p-3.5 sm:grid-cols-2">
                    <input
                      value={ideaTitle}
                      onChange={(e) => setIdeaTitle(e.target.value)}
                      placeholder="Judul ide produk..."
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:text-sm"
                    />
                    <select
                      value={ideaSource}
                      onChange={(e) => setIdeaSource(e.target.value)}
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:text-sm"
                    >
                      <option value="COCREATION">Co-Creation Produk</option>
                      <option value="MARKET_TREND">Riset Tren Pasar</option>
                      <option value="MATERIAL_INNOVATION">Inovasi Material</option>
                    </select>
                    <input
                      value={ideaSegment}
                      onChange={(e) => setIdeaSegment(e.target.value)}
                      placeholder="Target konsumen / segmen pasar..."
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={ideaMaterial}
                      onChange={(e) => setIdeaMaterial(e.target.value)}
                      placeholder="Usulan bahan baku / nilai tambah..."
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <textarea
                      value={ideaDesc}
                      onChange={(e) => setIdeaDesc(e.target.value)}
                      placeholder="Uraian lengkap ide produk, masalah yang diselesaikan, dan potensi pasar..."
                      rows={3}
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:col-span-2 sm:text-sm"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] hover:border-[#1D63ED]">
                        <Upload className="h-3.5 w-3.5 text-[#1D63ED]" />
                        <span>
                          {uploadingField === "idea"
                            ? "Mengunggah..."
                            : ideaAttachment
                              ? "Dokumen Terlampir ✔"
                              : "Unggah Dokumen / Sketsa (PDF/Gambar)"}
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
                          const ok = await apiCall(
                            "/api/ideas",
                            "POST",
                            {
                              projectId: project.id,
                              sourceType: ideaSource,
                              title: ideaTitle,
                              description: ideaDesc,
                              targetSegment: ideaSegment,
                              materialRef: ideaMaterial,
                              attachmentUrl: ideaAttachment,
                            },
                            "Ide & lampiran tersimpan ke database proyek."
                          );
                          if (ok) {
                            setIdeaTitle("");
                            setIdeaDesc("");
                            setIdeaSegment("");
                            setIdeaMaterial("");
                            setIdeaAttachment("");
                          }
                        }}
                        className="rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#154BB8] disabled:opacity-50"
                      >
                        Simpan Ide & Dokumen
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(project.ideas || []).map((idea: any) => (
                    <div key={idea.id} className="rounded-xl border border-[#E2E8F0] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0F172A]">{idea.title}</span>
                        <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#1D63ED]">
                          {idea.sourceType} · {idea.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#475569]">{idea.description}</p>
                      {(idea.targetSegment || idea.materialRef) && (
                        <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-[#475569]">
                          {idea.targetSegment && (
                            <span>
                              <strong>Segmen:</strong> {idea.targetSegment}
                            </span>
                          )}
                          {idea.materialRef && (
                            <span>
                              <strong>Bahan/Keunggulan:</strong> {idea.materialRef}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                        <span>Pengusul: {idea.author?.fullName}</span>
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

            {/* STAGE 2: SCREENING */}
            {selectedStageNo === 2 && (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                    <Sliders className="h-4 w-4 text-[#D9AC00]" />
                    <span>Kriteria & Penilaian Kelayakan Bersama</span>
                  </div>
                  <span
                    className={`font-mono-num rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      Math.abs(totalWeight - 100) < 0.01
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-[#FEE2E2] text-[#B91C1C]"
                    }`}
                  >
                    Bobot: {totalWeight}%
                  </span>
                </div>

                {isOwner && !isStageLocked && !isArchived && (
                  <div className="space-y-2 rounded-xl bg-[#F8FAFC] p-3.5">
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
                      className="rounded-lg bg-[#1D63ED] px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      Simpan Kriteria
                    </button>
                  </div>
                )}

                <div className="space-y-3">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(project.ideas || []).map((idea: any) => (
                    <div key={idea.id} className="rounded-xl border border-[#E2E8F0] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm font-bold text-[#0F172A]">{idea.title}</div>
                        <span className="font-mono-num rounded bg-[#FEFCE8] px-2.5 py-0.5 text-xs font-bold text-[#1D63ED]">
                          Skor: {idea.weightedScore ?? "-"} / 5.00
                        </span>
                      </div>
                      <div className="mt-2 grid grid-cols-1 gap-2 text-xs text-[#475569] sm:grid-cols-3">
                        <div>R&D: {idea.rdFeasibilityScore ?? "-"}</div>
                        <div>
                          Stok:{" "}
                          {idea.supplyAvailable === null
                            ? "Belum dicek"
                            : idea.supplyAvailable
                              ? "Tersedia"
                              : "Terbatas"}
                        </div>
                        <div>Regulasi: {idea.regulationNotes || "-"}</div>
                      </div>
                      {!isStageLocked && !isArchived && (
                        <div className="mt-3 flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-2.5">
                          {currentUser.roleCode === "ROLE_AKADEMISI" &&
                            project.screeningCriteria?.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  apiCall(
                                    `/api/projects/${project.id}/screening`,
                                    "PUT",
                                    {
                                      ideaId: idea.id,
                                      scores: project.screeningCriteria.map(
                                        (c: { id: string }) => ({
                                          criterionId: c.id,
                                          score: 4.5,
                                        })
                                      ),
                                    },
                                    "Nilai kelayakan R&D disimpan."
                                  )
                                }
                                className="rounded-lg bg-[#1D63ED] px-3 py-1.5 text-xs font-semibold text-white"
                              >
                                Nilai Kelayakan R&D (4.5/5)
                              </button>
                            )}
                          {currentUser.roleCode === "ROLE_SUPPLIER" && (
                            <button
                              type="button"
                              onClick={() =>
                                apiCall(
                                  "/api/ideas",
                                  "PATCH",
                                  {
                                    ideaId: idea.id,
                                    supplyAvailable: true,
                                    supplyNotes: "Stok material tersedia.",
                                  },
                                  "Ketersediaan stok dikonfirmasi."
                                )
                              }
                              className="rounded-lg border border-[#1D63ED] bg-white px-3 py-1.5 text-xs font-bold text-[#1D63ED] hover:bg-[#EFF6FF]"
                            >
                              Verifikasi Stok
                            </button>
                          )}
                          {currentUser.roleCode === "ROLE_PEMERINTAH" && (
                            <button
                              type="button"
                              onClick={() =>
                                apiCall(
                                  "/api/ideas",
                                  "PATCH",
                                  {
                                    ideaId: idea.id,
                                    regulationNotes: "Sesuai ketentuan SNI & Halal.",
                                  },
                                  "Catatan regulasi disimpan."
                                )
                              }
                              className="rounded-lg border border-[#1D63ED] bg-white px-3 py-1.5 text-xs font-bold text-[#1D63ED] hover:bg-[#EFF6FF]"
                            >
                              Verifikasi Regulasi
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STAGE 3: KONSEP & UJI KONSEP */}
            {selectedStageNo === 3 && (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                  <Layers className="h-4 w-4 text-[#D9AC00]" />
                  <span>Konsep Produk & Hasil Uji Konsumen</span>
                </div>

                {canCreateConcept && (
                  <div className="grid grid-cols-1 gap-2.5 rounded-xl bg-[#F8FAFC] p-3.5 sm:grid-cols-2">
                    <input
                      value={conceptTitle}
                      onChange={(e) => setConceptTitle(e.target.value)}
                      placeholder="Judul Konsep"
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={conceptMatSpecs}
                      onChange={(e) => setConceptMatSpecs(e.target.value)}
                      placeholder="Spesifikasi Material"
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={conceptTechSpecs}
                      onChange={(e) => setConceptTechSpecs(e.target.value)}
                      placeholder="Spesifikasi Teknis"
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <textarea
                      value={conceptSummary}
                      onChange={(e) => setConceptSummary(e.target.value)}
                      placeholder="Ringkasan konsep..."
                      rows={2}
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:col-span-2"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] hover:border-[#1D63ED]">
                        <Upload className="h-3.5 w-3.5 text-[#1D63ED]" />
                        <span>
                          {uploadingField === "concept"
                            ? "Mengunggah..."
                            : conceptAttachment
                              ? "Lampiran Konsep Siap ✔"
                              : "Unggah Sketsa / Dokumen Konsep"}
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
                          const ok = await apiCall(
                            `/api/projects/${project.id}/concepts`,
                            "POST",
                            {
                              title: conceptTitle,
                              conceptSummary,
                              technicalSpecs: conceptTechSpecs,
                              materialSpecs: conceptMatSpecs,
                              attachmentUrl: conceptAttachment,
                            },
                            "Konsep tersimpan."
                          );
                          if (ok) {
                            setConceptTitle("");
                            setConceptSummary("");
                            setConceptAttachment("");
                          }
                        }}
                        className="rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Simpan Konsep
                      </button>
                    </div>
                  </div>
                )}

                {canCreateConceptTest && (
                  <div className="grid grid-cols-1 gap-2 rounded-xl bg-[#F8FAFC] p-3.5 sm:grid-cols-2">
                    <div className="text-xs font-bold text-[#1D63ED] sm:col-span-2">
                      Rancang Survei Uji Konsep (Akademisi)
                    </div>
                    <input
                      value={testTitle}
                      onChange={(e) => setTestTitle(e.target.value)}
                      placeholder="Judul survei uji konsep..."
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      value={testDesc}
                      onChange={(e) => setTestDesc(e.target.value)}
                      placeholder="Tujuan survei..."
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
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
                              description: testDesc,
                              questionnaireSchema: [
                                { id: "q1", label: "Kesesuaian konsep (1-5)", type: "rating" },
                              ],
                            },
                            "Survei uji konsep dipublikasikan ke Konsumen."
                          );
                          if (ok) {
                            setTestTitle("");
                            setTestDesc("");
                          }
                        }}
                        className="rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Publikasikan Survei Uji Konsep
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(project.concepts || []).map((c: any) => (
                    <div key={c.id} className="rounded-xl border border-[#E2E8F0] p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-[#0F172A]">{c.title}</span>
                        <span className="font-mono-num rounded bg-[#EFF6FF] px-2 py-0.5 text-xs font-bold text-[#1D63ED]">
                          {c.versionNo}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#475569]">{c.conceptSummary}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#1D63ED]">
                    <span>Hasil Survei Uji Konsep</span>
                    <span className="font-mono-num">
                      {project.feedbackSummary?.avgConceptRating || 0} / 5.0 (
                      {project.feedbackSummary?.conceptResponses?.length || 0} responden)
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
                        <div className="sm:col-span-2">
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
            const isStage7LaunchGate = selectedStageNo === 7 && project.status !== "LAUNCHED";

            return (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                  <ShieldAlert className="h-4 w-4 text-[#D9AC00]" />
                  <span>
                    {selectedStageNo === 7
                      ? "Persetujuan Peluncuran (Pemerintah)"
                      : `Gerbang Tahap ${selectedStageNo} (UMKM)`}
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
                      <span className={item.ok ? "text-[#0F172A]" : "text-[#64748B]"}>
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

                {isStage7LaunchGate ? (
                  currentUser.roleCode === "ROLE_PEMERINTAH" ? (
                    <div className="mt-3 space-y-2.5">
                      <textarea
                        value={gateNotes}
                        onChange={(e) => setGateNotes(e.target.value)}
                        placeholder="Catatan persetujuan peluncuran..."
                        rows={2}
                        className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        disabled={submitting || !gateNotes || !allChecklistOk}
                        onClick={async () => {
                          const ok = await apiCall(
                            `/api/projects/${project.id}/gate`,
                            "POST",
                            { stageNo: 7, decision: "PASS_GO", notes: gateNotes },
                            "Peluncuran produk disetujui Pemerintah."
                          );
                          if (ok) setGateNotes("");
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D63ED] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#154BB8] disabled:opacity-50"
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
                    <select
                      value={gateDecision}
                      onChange={(e) =>
                        setGateDecision(
                          e.target.value as
                            | "PASS_GO"
                            | "HOLD"
                            | "REVISION_ROLLBACK"
                            | "NO_GO_ARCHIVE"
                            | "CLOSE_PROJECT"
                        )
                      }
                      className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold"
                    >
                      {selectedStageNo < 7 && (
                        <option value="PASS_GO">Lolos → Tahap {selectedStageNo + 1}</option>
                      )}
                      {project.status === "LAUNCHED" && (
                        <option value="CLOSE_PROJECT">Tutup Proyek (Selesai)</option>
                      )}
                      <option value="HOLD">Tunda Sementara</option>
                      <option value="REVISION_ROLLBACK">
                        Revisi / Kembali ke Tahap Sebelumnya
                      </option>
                      <option value="NO_GO_ARCHIVE">Hentikan & Arsipkan</option>
                    </select>

                    {gateDecision === "REVISION_ROLLBACK" && (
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
                      placeholder="Catatan keputusan..."
                      rows={2}
                      className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
                    />

                    <button
                      type="button"
                      disabled={
                        submitting ||
                        !gateNotes ||
                        (gateDecision === "PASS_GO" && !allChecklistOk)
                      }
                      onClick={async () => {
                        const ok = await apiCall(
                          `/api/projects/${project.id}/gate`,
                          "POST",
                          {
                            stageNo: selectedStageNo,
                            decision: gateDecision,
                            rollbackToStage:
                              gateDecision === "REVISION_ROLLBACK" ? rollbackTarget : undefined,
                            notes: gateNotes,
                          },
                          `Keputusan Gate ${selectedStageNo} tersimpan.`
                        );
                        if (ok) setGateNotes("");
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D63ED] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#154BB8] disabled:opacity-50"
                    >
                      {gateDecision === "PASS_GO" && <CheckCircle2 className="h-4 w-4 text-[#F2C200]" />}
                      {gateDecision === "REVISION_ROLLBACK" && <RotateCcw className="h-4 w-4" />}
                      {gateDecision === "HOLD" && <PauseCircle className="h-4 w-4" />}
                      {gateDecision === "NO_GO_ARCHIVE" && <Archive className="h-4 w-4" />}
                      Tetapkan Keputusan
                    </button>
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
            <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
              <Users className="h-4 w-4 text-[#D9AC00]" />
              <span>Tim Mitra</span>
            </div>

            {isOwner && data.availableStakeholders?.length > 0 && !isArchived && (
              <div className="mt-3 space-y-2 rounded-xl bg-[#F8FAFC] p-3">
                <select
                  value={inviteUserId}
                  onChange={(e) => setInviteUserId(e.target.value)}
                  className="w-full rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="">-- Pilih Mitra --</option>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {data.availableStakeholders.map((u: any) => (
                    <option key={u.id} value={u.id}>
                      {u.fullName}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <select
                    value={inviteRaci}
                    onChange={(e) => setInviteRaci(e.target.value)}
                    className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="R">Pelaksana (R)</option>
                    <option value="C">Konsultasi (C)</option>
                    <option value="I">Informasi (I)</option>
                  </select>
                  <button
                    type="button"
                    disabled={!inviteUserId || submitting}
                    onClick={() =>
                      apiCall(
                        `/api/projects/${project.id}/members`,
                        "POST",
                        { userId: inviteUserId, raciCode: inviteRaci },
                        "Undangan terkirim."
                      )
                    }
                    className="flex-1 rounded bg-[#1D63ED] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Undang
                  </button>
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
                    <div className="text-[11px] text-[#64748B]">{m.user?.role?.name}</div>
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
    </div>
  );
}
