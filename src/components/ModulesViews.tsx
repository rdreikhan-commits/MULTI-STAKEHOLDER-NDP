"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Lightbulb,
  Package,
  MessageSquare,
  Calendar,
  Award,
  BarChart3,
  ShieldCheck,
  FileText,
  Megaphone,
  Printer,
  AlertOctagon,
  Trash2,
  CheckCircle2,
  XCircle,
  Ticket,
  Star,
  ArrowRight,
  FolderKanban,
  Lock,
  MapPin,
  Mail,
  Phone,
  LayoutGrid,
  List,
  Eye,
  X,
  Clock,
  Leaf,
  ChevronDown,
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
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { MCE_ITEMS, OFFICIAL_ROLES, type RoleCode } from "@/lib/constants";
import { InnovationCertificateModal } from "./InnovationCertificateModal";
import type { InnovationCertificateData } from "@/lib/certificates";

interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  roleCode: RoleCode;
  isPlatformAdmin: boolean;
}

function DropdownNav<T extends string>({
  prefix,
  value,
  options,
  onChange,
}: {
  prefix: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const currentLabel = options.find((o) => o.id === value)?.label || options[0]?.label || "";
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-full border border-[#DCE3EE] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0F172A] shadow-xs transition hover:border-[#1D63ED] hover:bg-white"
      >
        <span className="text-[#64748B]">{prefix}:</span>
        <span className="font-bold text-[#1D63ED]">{currentLabel}</span>
        <ChevronDown
          className={`h-4 w-4 text-[#1D63ED] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="absolute left-0 z-30 mt-2 w-60 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl">
          {options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onChange(opt.id);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-xs font-medium transition ${
                value === opt.id
                  ? "bg-[#EFF6FF] font-bold text-[#1D63ED]"
                  : "text-[#334155] hover:bg-[#F8FAFC]"
              }`}
            >
              <span>{opt.label}</span>
              {value === opt.id && <CheckCircle2 className="h-3.5 w-3.5 text-[#1D63ED]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type NotifyFn = (msg: string, type?: "success" | "error") => void;

function getVisualAsset(text: string, fallback: "material" | "product" = "product") {
  const q = (text || "").toLowerCase();
  if (q.includes("jaket") || q.includes("jacket") || q.includes("touring")) {
    return "/images/prod-jaket.jpg";
  }
  if (q.includes("dompet") || q.includes("wallet") || q.includes("rfid")) {
    return "/images/prod-dompet.jpg";
  }
  if (q.includes("tas") || q.includes("selempang") || q.includes("bag")) {
    return "/images/prod-tas.jpg";
  }
  if (
    fallback === "material" ||
    q.includes("kulit") ||
    q.includes("samak") ||
    q.includes("benang") ||
    q.includes("kancing") ||
    q.includes("aksesoris")
  ) {
    return "/images/mat-kulit.jpg";
  }
  return "/images/prod-tas.jpg";
}

function getPartnerTheme(roleCode?: string) {
  if (roleCode === "ROLE_AKADEMISI") {
    return {
      banner: "from-[#1D63ED] to-[#154BB8]",
      avatarBg: "bg-[#EFF6FF] text-[#1D63ED]",
      badge: "bg-[#EFF6FF] text-[#1D63ED]",
      shortRole: "Akademisi",
    };
  }
  if (roleCode === "ROLE_SUPPLIER") {
    return {
      banner: "from-[#0B4A96] to-[#063063]",
      avatarBg: "bg-[#DCFCE7] text-[#15803D]",
      badge: "bg-[#DCFCE7] text-[#15803D]",
      shortRole: "Pemasok",
    };
  }
  return {
    banner: "from-[#063063] to-[#0B193C]",
    avatarBg: "bg-[#FEF8D6] text-[#063063]",
    badge: "bg-[#FEF8D6] text-[#063063]",
    shortRole: "Pemerintah [Adm]",
  };
}

function getInitials(name?: string) {
  const parts = String(name || "M").trim().split(/\s+/);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "M";
}

// ============================================================================
// 0. CLEAN ACTION-ORIENTED ROLE DASHBOARD (HOME)
// ============================================================================
export function RoleDashboardView({
  currentUser,
  unreadNotifs,
  onSelectProject,
  onNavigate,
}: {
  currentUser: CurrentUser;
  unreadNotifs: number;
  onSelectProject: (id: string) => void;
  onNavigate: (key: string) => void;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [projects, setProjects] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [summary, setSummary] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/projects"),
      fetch("/api/analytics"),
      fetch("/api/dashboard"),
    ]).then(async ([r1, r2, r3]) => {
      if (r1.ok) setProjects((await r1.json()).projects || []);
      if (r2.ok) setSummary((await r2.json()).macroSummary || null);
      if (r3.ok) setTasks((await r3.json()).tasks || []);
    });
  }, []);

  const activeProjects = projects.filter((p) => p.status === "ACTIVE");
  const launchedProjects = projects.filter((p) => p.status === "LAUNCHED");

  const quickActions: { label: string; nav: string }[] =
    currentUser.roleCode === "ROLE_UMKM"
      ? [
          { label: "Proyek NPD", nav: "projects" },
          { label: "Cari Mitra", nav: "partners_catalog" },
          { label: "Evaluasi Dampak", nav: "impact_settings" },
        ]
      : currentUser.roleCode === "ROLE_PEMERINTAH"
        ? [
            { label: "Verifikasi & Admin", nav: "impact_settings" },
            { label: "Kebijakan & Event", nav: "partners_catalog" },
            { label: "Proyek NPD", nav: "projects" },
          ]
        : currentUser.roleCode === "ROLE_AKADEMISI"
          ? [
              { label: "Proyek Dampingan", nav: "projects" },
              { label: "Ide & Survei", nav: "ideas_surveys" },
              { label: "Dashboard Makro", nav: "impact_settings" },
            ]
          : currentUser.roleCode === "ROLE_SUPPLIER"
            ? [
                { label: "Katalog Material", nav: "partners_catalog" },
                { label: "Proyek & Penawaran", nav: "projects" },
                { label: "Survei Kolaborasi", nav: "impact_settings" },
              ]
            : [
                { label: "Co-Creation & Survei", nav: "ideas_surveys" },
                { label: "Produk Rilis & Event", nav: "partners_catalog" },
                { label: "Survei Kolaborasi", nav: "impact_settings" },
              ];

  return (
    <div className="space-y-6">
      {/* ==================== MOBILE VIEW (VAULTA STYLE) ==================== */}
      <div className="space-y-5 sm:hidden">
        <div className="rounded-3xl bg-gradient-to-br from-[#1D63ED] via-[#1241A8] to-[#0B193C] p-5 text-white shadow-md">
          <div className="text-xs font-medium text-white/80">
            {OFFICIAL_ROLES.find((r) => r.code === currentUser.roleCode)?.shortLabel}
          </div>
          <div className="mt-0.5 text-lg font-semibold">Halo, {currentUser.fullName}!</div>

          <div className="mt-4 flex items-baseline justify-between">
            <div>
              <div className="text-[11px] text-white/75">Proyek Aktif</div>
              <div className="font-mono-num text-3xl font-bold">{activeProjects.length}</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-white/75">Tugas Hari Ini</div>
              <div className="font-mono-num text-xl font-semibold">{tasks.length}</div>
            </div>
          </div>

          {/* Horizontal Swipeable Glassmorphic Project Cards */}
          <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
            {projects.slice(0, 4).map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  if (currentUser.roleCode !== "ROLE_KONSUMEN") onSelectProject(p.id);
                  else onNavigate("catalog");
                }}
                className="min-w-[190px] rounded-2xl border border-white/20 bg-white/15 p-3.5 backdrop-blur-md"
              >
                <div className="font-mono-num text-[10px] font-semibold text-white/80">
                  {p.projectCode}
                </div>
                <div className="mt-1 line-clamp-1 text-xs font-semibold text-white">{p.title}</div>
                <div className="mt-2.5 text-[11px] text-white/85">
                  Tahap {p.currentStageNo}/7 · {p.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Circular Quick Actions Grid */}
        <div>
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Aksi Cepat
          </div>
          <div className="grid grid-cols-4 gap-2">
            {quickActions.map((qa) => (
              <button
                key={qa.label}
                type="button"
                onClick={() => onNavigate(qa.nav)}
                className="flex flex-col items-center gap-1.5 rounded-2xl bg-[#F4F7FC] p-2.5 text-center"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1D63ED] text-white">
                  <ArrowRight className="h-4 w-4" />
                </span>
                <span className="line-clamp-1 text-[10px] font-medium text-[#1E293B]">
                  {qa.label}
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => onNavigate("profile")}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-[#F4F7FC] p-2.5 text-center"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D63ED]">
                <FolderKanban className="h-4 w-4" />
              </span>
              <span className="text-[10px] font-medium text-[#1E293B]">
                Notif ({unreadNotifs})
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ==================== DESKTOP VIEW (GOOGLE DRIVE STYLE) ==================== */}
      <div className="hidden space-y-6 sm:block">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-[#1E293B]">
              Beranda Kolaborasi — {currentUser.fullName}
            </h1>
            <div className="mt-0.5 text-xs text-[#64748B]">
              {OFFICIAL_ROLES.find((r) => r.code === currentUser.roleCode)?.shortLabel} ·{" "}
              {tasks.length} tugas aktif · {launchedProjects.length} produk dirilis
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {quickActions.map((qa) => (
              <button
                key={qa.label}
                type="button"
                onClick={() => onNavigate(qa.nav)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F9] px-3.5 py-2 text-xs font-medium text-[#1E293B] transition hover:bg-[#EFF6FF] hover:text-[#1D63ED]"
              >
                <span>{qa.label}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>

        {/* QUICK ACCESS Folder-Style Cards (Image 1) */}
        <div>
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            AKSES CEPAT PROYEK
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {projects.slice(0, 4).map((p, idx) => {
              const isFeatured = idx === 0;
              const clickable = currentUser.roleCode !== "ROLE_KONSUMEN";
              const avatars = ["UM", "AK", "SP", "KS", "PM"];
              return (
                <div
                  key={p.id}
                  onClick={() => {
                    if (clickable) onSelectProject(p.id);
                    else onNavigate("catalog");
                  }}
                  className={`cursor-pointer rounded-2xl p-4 transition hover:-translate-y-0.5 ${
                    isFeatured
                      ? "bg-[#1D63ED] text-white shadow-md"
                      : "border border-[#E2E8F0] bg-[#F4F7FC] text-[#1E293B] hover:border-[#1D63ED]/40 hover:bg-[#EFF6FF]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div
                        className={`text-[10px] font-semibold uppercase tracking-wider ${
                          isFeatured ? "text-white/75" : "text-[#64748B]"
                        }`}
                      >
                        KOLABORATOR
                      </div>
                      <div className="mt-2 flex -space-x-2">
                        {avatars.map((av, aIdx) => (
                          <span
                            key={av}
                            className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-[10px] font-bold ${
                              isFeatured
                                ? "border-[#1D63ED] bg-white text-[#1D63ED]"
                                : aIdx % 2 === 0
                                  ? "border-white bg-[#1D63ED] text-white"
                                  : "border-white bg-[#E2E8F0] text-[#334155]"
                            }`}
                          >
                            {av}
                          </span>
                        ))}
                      </div>
                    </div>
                    <img
                      src={getVisualAsset(p.title, "product")}
                      alt={p.title}
                      className="h-11 w-11 shrink-0 rounded-xl border-2 border-white/80 object-cover shadow-xs"
                    />
                  </div>
                  <div
                    className={`mt-4 text-[10px] font-semibold uppercase tracking-wider ${
                      isFeatured ? "text-white/75" : "text-[#64748B]"
                    }`}
                  >
                    {p.projectCode} · TAHAP {p.currentStageNo}/7
                  </div>
                  <div
                    className={`mt-0.5 line-clamp-1 text-sm font-semibold ${
                      isFeatured ? "text-white" : "text-[#1D63ED]"
                    }`}
                  >
                    {p.title}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ==================== TUGAS KOLABORASI & DAFTAR PROYEK ==================== */}
      <div className="space-y-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          TUGAS KOLABORASI HARI INI
        </div>

        {tasks.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs text-[#64748B]">
            Belum ada tugas mendesak saat ini.
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
            <div className="divide-y divide-[#F1F5F9]">
              {tasks.slice(0, 6).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    if (t.projectId) onSelectProject(t.projectId);
                    else onNavigate(t.nav);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#EFF6FF]/60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        t.priority === "high" ? "bg-[#1D63ED]" : "bg-[#94A3B8]"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#0F172A]">
                        {t.title}
                      </div>
                      <div className="truncate text-[11px] text-[#64748B]">{t.subtitle}</div>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-[#1D63ED]">Buka →</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Desktop Clean Table of All Projects (Image 1 "ALL FILES" style) */}
      <div className="hidden sm:block">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            SEMUA PROYEK ({projects.length})
          </div>
          <div className="font-mono-num text-xs text-[#64748B]">
            Rata-rata Kinerja: {summary?.avgDimensions?.overallNpdScore ?? 0}/5
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#F1F5F9] text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">
                <th className="px-4 py-3">Proyek</th>
                <th className="px-4 py-3">Pemilik UMKM</th>
                <th className="px-4 py-3">Tahap</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {projects.map((p) => {
                const clickable = currentUser.roleCode !== "ROLE_KONSUMEN";
                return (
                  <tr
                    key={p.id}
                    onClick={() => {
                      if (clickable) onSelectProject(p.id);
                      else onNavigate("catalog");
                    }}
                    className="cursor-pointer transition hover:bg-[#EFF6FF]/60"
                  >
                    <td className="px-4 py-3 font-medium text-[#0F172A]">
                      <span className="font-mono-num mr-2 text-[11px] font-semibold text-[#1D63ED]">
                        {p.projectCode}
                      </span>
                      {p.title}
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">
                      {p.owner?.umkmProfile?.businessName || p.owner?.fullName}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-[#475569]">
                      Tahap {p.currentStageNo}/7
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          p.status === "LAUNCHED"
                            ? "bg-[#DCFCE7] text-[#15803D]"
                            : "bg-[#EFF6FF] text-[#1D63ED]"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-[#1D63ED]">Buka</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 0B. DIREKTORI PENCARIAN MITRA (PARTNER MATCHMAKING)
// ============================================================================
export function PartnerMatchmakingView({
  currentUser,
  onNotify,
}: {
  currentUser: CurrentUser;
  onNotify: NotifyFn;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [partners, setPartners] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [myProjects, setMyProjects] = useState<any[]>([]);
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [targetProjectId, setTargetProjectId] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedPartner, setSelectedPartner] = useState<any | null>(null);

  useEffect(() => {
    const q = roleFilter === "ALL" ? "" : `?role=${roleFilter}`;
    fetch(`/api/partners${q}`).then(async (res) => {
      if (res.ok) setPartners((await res.json()).partners || []);
    });
  }, [roleFilter]);

  useEffect(() => {
    if (currentUser.roleCode === "ROLE_UMKM") {
      fetch("/api/projects").then(async (res) => {
        if (res.ok) {
          const list = (await res.json()).projects || [];
          setMyProjects(list);
          if (list[0]) setTargetProjectId(list[0].id);
        }
      });
    }
  }, [currentUser.roleCode]);

  async function invitePartner(partner: { id: string; fullName: string }) {
    if (!targetProjectId) return;
    const res = await fetch(`/api/projects/${targetProjectId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: partner.id, raciCode: "R" }),
    });
    const json = await res.json();
    if (!res.ok) return onNotify(json.error, "error");
    onNotify(`Undangan dikirim ke ${partner.fullName}.`, "success");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">
            Direktori Mitra Kolaborasi
          </h2>
          <p className="text-xs text-[#64748B]">
            Profil terverifikasi Akademisi, Pemasok bahan baku, dan Pemerintah Daerah.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "ALL", label: "Semua" },
            { id: "ROLE_AKADEMISI", label: "Akademisi" },
            { id: "ROLE_SUPPLIER", label: "Supplier" },
            { id: "ROLE_PEMERINTAH", label: "Pemerintah" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setRoleFilter(f.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                roleFilter === f.id
                  ? "bg-[#1D63ED] text-white shadow-xs"
                  : "border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {currentUser.roleCode === "ROLE_UMKM" && myProjects.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
          <span className="font-bold text-[#1D63ED]">Undang ke proyek:</span>
          <select
            value={targetProjectId}
            onChange={(e) => setTargetProjectId(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 font-medium"
          >
            {myProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.projectCode} — {p.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {partners.map((pt) => {
          const theme = getPartnerTheme(pt.role?.code);
          const initials = getInitials(pt.fullName);
          return (
            <div
              key={pt.id}
              className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-[#1D63ED]"
            >
              <div>
                {/* Gradient Banner & Verified Badge */}
                <div className={`relative h-16 bg-gradient-to-r ${theme.banner} px-4 pt-3`}>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#063063]">
                      {theme.shortRole}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                      <ShieldCheck className="h-3 w-3 text-[#F2C200]" /> Terverifikasi
                    </span>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  {/* Overlapping Circular Avatar */}
                  <div className="-mt-7 flex items-end justify-between">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-white text-base font-extrabold shadow-sm ${theme.avatarBg}`}
                    >
                      {initials}
                    </div>
                    <span className="font-mono-num rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[10px] font-semibold text-[#475569]">
                      {pt._count?.projectMemberships || 0} proyek aktif
                    </span>
                  </div>

                  <h3 className="mt-3 text-sm font-bold text-[#0F172A]">{pt.fullName}</h3>
                  <div className="mt-0.5 text-xs font-semibold text-[#1D63ED]">
                    {pt.stakeholderProfile?.institutionName || pt.role?.name}
                  </div>
                  {pt.stakeholderProfile?.districtRegency && (
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-[#64748B]">
                      <MapPin className="h-3 w-3 shrink-0 text-[#94A3B8]" />
                      <span>{pt.stakeholderProfile.districtRegency}</span>
                    </div>
                  )}

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                    {pt.stakeholderProfile?.expertiseOrCategory || "Mitra ekosistem kolaborasi NPD UMKM"}
                  </p>

                  {pt.rawMaterials?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {pt.rawMaterials.slice(0, 3).map((m: { id: string; name: string }) => (
                        <span
                          key={m.id}
                          className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-medium text-[#1D63ED]"
                        >
                          <Package className="h-2.5 w-2.5" /> {m.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 border-t border-[#F1F5F9] bg-[#F8FAFC] px-4 py-3">
                <button
                  type="button"
                  onClick={() => setSelectedPartner(pt)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-white py-2 text-xs font-semibold text-[#0F172A] transition hover:border-[#1D63ED] hover:text-[#1D63ED]"
                >
                  <Eye className="h-3.5 w-3.5" /> Lihat Profil
                </button>
                {currentUser.roleCode === "ROLE_UMKM" && targetProjectId && (
                  <button
                    type="button"
                    onClick={() => invitePartner(pt)}
                    className="flex-1 rounded-xl bg-[#1D63ED] py-2 text-xs font-bold text-white transition hover:bg-[#154BB8]"
                  >
                    Ajak Kolaborasi
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Detail Profil Mitra */}
      {selectedPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B193C]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div
              className={`relative bg-gradient-to-r ${getPartnerTheme(selectedPartner.role?.code).banner} px-6 py-5 text-white`}
            >
              <button
                type="button"
                onClick={() => setSelectedPartner(null)}
                className="absolute right-4 top-4 rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-lg font-extrabold text-[#1D63ED]">
                  {getInitials(selectedPartner.fullName)}
                </div>
                <div>
                  <span className="rounded-full bg-[#F2C200] px-2.5 py-0.5 text-[10px] font-bold text-[#063063]">
                    {selectedPartner.role?.name}
                  </span>
                  <h3 className="mt-1 text-base font-bold">{selectedPartner.fullName}</h3>
                  <p className="text-xs text-white/85">
                    {selectedPartner.stakeholderProfile?.institutionName}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 p-6 text-xs">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#F8FAFC] p-3">
                  <div className="text-[10px] font-semibold uppercase text-[#64748B]">Wilayah</div>
                  <div className="mt-1 flex items-center gap-1.5 font-semibold text-[#0F172A]">
                    <MapPin className="h-3.5 w-3.5 text-[#1D63ED]" />
                    <span>{selectedPartner.stakeholderProfile?.districtRegency || "Indonesia"}</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F8FAFC] p-3">
                  <div className="text-[10px] font-semibold uppercase text-[#64748B]">
                    Identitas Legal ({selectedPartner.stakeholderProfile?.identifierType || "ID"})
                  </div>
                  <div className="font-mono-num mt-1 font-semibold text-[#0F172A]">
                    {selectedPartner.stakeholderProfile?.identifierNumber || "Terverifikasi"}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F8FAFC] p-3">
                  <div className="text-[10px] font-semibold uppercase text-[#64748B]">Email</div>
                  <div className="mt-1 flex items-center gap-1.5 truncate font-medium text-[#0F172A]">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-[#1D63ED]" />
                    <span className="truncate">{selectedPartner.email}</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F8FAFC] p-3">
                  <div className="text-[10px] font-semibold uppercase text-[#64748B]">Kontak</div>
                  <div className="font-mono-num mt-1 flex items-center gap-1.5 font-medium text-[#0F172A]">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-[#1D63ED]" />
                    <span>{selectedPartner.phone || "Tersedia untuk proyek aktif"}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] p-3.5">
                <div className="text-[10px] font-semibold uppercase text-[#64748B]">
                  Bidang Keahlian & Kapabilitas
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#0F172A]">
                  {selectedPartner.stakeholderProfile?.expertiseOrCategory || "-"}
                </p>
              </div>

              {selectedPartner.rawMaterials?.length > 0 && (
                <div>
                  <div className="mb-2 text-[10px] font-semibold uppercase text-[#64748B]">
                    Pasokan Material ({selectedPartner.rawMaterials.length})
                  </div>
                  <div className="max-h-36 space-y-1.5 overflow-y-auto">
                    {selectedPartner.rawMaterials.map(
                      (m: {
                        id: string;
                        name: string;
                        unitPriceEst: number;
                        unit: string;
                        minOrderQty: number;
                      }) => (
                        <div
                          key={m.id}
                          className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3 py-2"
                        >
                          <span className="font-semibold text-[#0F172A]">{m.name}</span>
                          <span className="font-mono-num font-bold text-[#1D63ED]">
                            Rp {Number(m.unitPriceEst || 0).toLocaleString("id-ID")} / {m.unit}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedPartner(null)}
                  className="rounded-full border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#475569]"
                >
                  Tutup
                </button>
                {currentUser.roleCode === "ROLE_UMKM" && targetProjectId && (
                  <button
                    type="button"
                    onClick={async () => {
                      await invitePartner(selectedPartner);
                      setSelectedPartner(null);
                    }}
                    className="rounded-full bg-[#1D63ED] px-5 py-2 text-xs font-bold text-white"
                  >
                    Ajak Kolaborasi ke Proyek
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 1. PROJECTS LIST & CREATE PROJECT
// ============================================================================
export function ProjectsListView({
  currentUser,
  searchQuery = "",
  openCreateCounter = 0,
  prefillIdea = null,
  onClearPrefill,
  onSelectProject,
  onNotify,
}: {
  currentUser: CurrentUser;
  searchQuery?: string;
  openCreateCounter?: number;
  prefillIdea?: { id: string; title: string; description: string } | null;
  onClearPrefill?: () => void;
  onSelectProject: (id: string) => void;
  onNotify: NotifyFn;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [projects, setProjects] = useState<any[]>([]);
  const [showCreate, setShowCreate] = useState(openCreateCounter > 0 || Boolean(prefillIdea));
  const [title, setTitle] = useState(prefillIdea?.title || "");
  const [desc, setDesc] = useState(prefillIdea?.description || "");
  const [sector, setSector] = useState("Kerajinan Kulit & Fesyen");
  const [budget, setBudget] = useState("35000000");

  useEffect(() => {
    if (openCreateCounter > 0) {
      setShowCreate(true);
    }
  }, [openCreateCounter]);

  useEffect(() => {
    if (prefillIdea) {
      setShowCreate(true);
      setTitle(prefillIdea.title);
      setDesc(prefillIdea.description);
    }
  }, [prefillIdea]);

  const load = useCallback(async () => {
    const res = await fetch("/api/projects");
    const json = await res.json();
    if (res.ok) setProjects(json.projects || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = projects.filter(
    (p) =>
      !searchQuery ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.projectCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">
          {currentUser.roleCode === "ROLE_UMKM" ? "Proyek NPD Saya" : "Daftar Proyek NPD"}
        </h2>
        {currentUser.roleCode === "ROLE_UMKM" && (
          <button
            type="button"
            onClick={() => setShowCreate(!showCreate)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1D63ED] px-4 py-2 text-xs font-bold text-white hover:bg-[#154BB8]"
          >
            <Plus className="h-4 w-4 text-[#F2C200]" /> {showCreate ? "Tutup Form" : "Proyek Baru"}
          </button>
        )}
      </div>

      {showCreate && currentUser.roleCode === "ROLE_UMKM" && (
        <div className="rounded-3xl border border-[#DBEAFE] bg-[#F8FAFC] p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">Buat Proyek NPD Baru (Mulai Tahap 1)</h3>
              {prefillIdea && (
                <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-0.5 text-[11px] font-semibold text-[#1D63ED]">
                  <Lightbulb className="h-3 w-3 text-[#D9AC00]" />
                  Dari Ide Bank Ide: {prefillIdea.title}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setShowCreate(false);
                onClearPrefill?.();
              }}
              className="text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
            >
              Batal
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nama produk baru..."
              className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm"
            />
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="Kerajinan Kulit & Fesyen">Kerajinan Kulit & Fesyen</option>
              <option value="Alas Kaki & Sepatu Kulit">Alas Kaki & Sepatu Kulit</option>
              <option value="Kriya & Aksesoris Kreatif">Kriya & Aksesoris Kreatif</option>
            </select>
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Anggaran awal (Rp)"
              className="font-mono-num rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm"
            />
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Deskripsi singkat produk..."
              rows={2}
              className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm sm:col-span-2"
            />
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={async () => {
                const res = await fetch("/api/projects", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    title,
                    description: desc,
                    sector,
                    initialBudget: budget,
                    sourceIdeaId: prefillIdea?.id,
                  }),
                });
                const json = await res.json();
                if (!res.ok) return onNotify(json.error, "error");
                onNotify(`Proyek ${json.project.projectCode} dibuat.`, "success");
                setShowCreate(false);
                setTitle("");
                setDesc("");
                onClearPrefill?.();
                load();
                onSelectProject(json.project.id);
              }}
              className="rounded-full bg-[#1D63ED] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#154BB8]"
            >
              Simpan & Buka Proyek
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => {
          const ownerLabel = p.owner?.umkmProfile?.businessName || p.owner?.fullName || "UMKM";
          const pctStage = Math.round(((p.currentStageNo || 1) / 7) * 100);
          return (
            <div
              key={p.id}
              onClick={() => onSelectProject(p.id)}
              className="group cursor-pointer overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-[#1D63ED]"
            >
              <div className="relative h-44 w-full overflow-hidden bg-[#F8FAFC]">
                <img
                  src={getVisualAsset(p.title, "product")}
                  alt={p.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="font-mono-num absolute left-3 top-3 rounded-full bg-[#1D63ED] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
                  {p.projectCode}
                </span>
                <span
                  className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs ${
                    p.status === "LAUNCHED"
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : p.status === "ARCHIVED"
                        ? "bg-[#FEE2E2] text-[#B91C1C]"
                        : "bg-white/95 text-[#1D63ED]"
                  }`}
                >
                  {p.status} · T{p.currentStageNo}/7
                </span>
              </div>

              <div className="p-4">
                <h3 className="line-clamp-1 text-sm font-bold text-[#0F172A] sm:text-base">
                  {p.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#64748B]">{p.description}</p>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-[10px] font-semibold text-[#64748B]">
                    <span>Progres Tahap</span>
                    <span className="font-mono-num text-[#1D63ED]">{p.currentStageNo}/7</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className="h-full rounded-full bg-[#1D63ED]"
                      style={{ width: `${pctStage}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#F1F5F9] pt-2.5 text-[11px] text-[#64748B]">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[10px] font-bold text-[#1D63ED]">
                      {getInitials(ownerLabel)}
                    </span>
                    <span className="truncate font-medium">{ownerLabel}</span>
                  </div>
                  <span className="shrink-0 font-bold text-[#1D63ED]">Buka →</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 2. BANK IDE & RISET TREN (M3) - Pemerintah Read-Only
// ============================================================================
export function IdeasBankView({
  currentUser,
  onNotify,
  onSelectProject,
  onConvertIdeaToProject,
}: {
  currentUser: CurrentUser;
  onNotify: NotifyFn;
  onSelectProject?: (id: string) => void;
  onConvertIdeaToProject?: (idea: { id: string; title: string; description: string }) => void;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [ideas, setIdeas] = useState<any[]>([]);
  const [ideaTitle, setIdeaTitle] = useState("");
  const [ideaDesc, setIdeaDesc] = useState("");
  const [ideaSource, setIdeaSource] = useState("COCREATION");

  const load = useCallback(async () => {
    const res = await fetch("/api/ideas");
    if (res.ok) setIdeas((await res.json()).ideas || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const canCreateIdea = currentUser.roleCode !== "ROLE_PEMERINTAH";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">
            Bank Ide, Co-Creation & Riset Tren
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Alur: <strong>1. Set Ide / Riset</strong> → <strong>2. Dipilih UMKM jadi Proyek NPD (Tahap 1)</strong> →{" "}
            <strong>3. Screening & Survei Konsumen</strong>.
          </p>
        </div>
      </div>

      {canCreateIdea && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              value={ideaTitle}
              onChange={(e) => setIdeaTitle(e.target.value)}
              placeholder="Judul ide produk atau riset tren..."
              className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs sm:col-span-2"
            />
            <select
              value={ideaSource}
              onChange={(e) => setIdeaSource(e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
            >
              <option value="COCREATION">Co-Creation</option>
              <option value="MARKET_TREND">Riset Tren Pasar</option>
              <option value="MATERIAL_INNOVATION">Inovasi Material</option>
            </select>
            <textarea
              value={ideaDesc}
              onChange={(e) => setIdeaDesc(e.target.value)}
              placeholder="Deskripsi singkat..."
              rows={2}
              className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs sm:col-span-3"
            />
          </div>
          <button
            type="button"
            disabled={!ideaTitle}
            onClick={async () => {
              const res = await fetch("/api/ideas", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  title: ideaTitle,
                  description: ideaDesc,
                  sourceType: ideaSource,
                }),
              });
              const json = await res.json();
              if (!res.ok) return onNotify(json.error, "error");
              onNotify("Ide tersimpan ke Bank Ide dan siap dijadikan Proyek NPD.", "success");
              setIdeaTitle("");
              setIdeaDesc("");
              load();
            }}
            className="mt-2.5 rounded-full bg-[#1D63ED] px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            Kirim Ide
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {ideas.map((i) => (
          <div
            key={i.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 text-xs shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-[#0F172A]">
                  <Lightbulb className="h-4 w-4 shrink-0 text-[#D9AC00]" />
                  <span>{i.title}</span>
                </div>
                <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-bold text-[#1D63ED]">
                  {i.sourceType}
                </span>
              </div>
              <p className="mt-1.5 text-[#475569]">{i.description}</p>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5">
              <span className="text-[11px] text-[#64748B]">
                Oleh: <strong>{i.author?.fullName}</strong>
              </span>
              {i.project ? (
                <button
                  type="button"
                  onClick={() => onSelectProject?.(i.project.id)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold text-[#15803D] hover:bg-[#BBF7D0]"
                >
                  Terhubung: {i.project.projectCode} <ArrowRight className="h-3 w-3" />
                </button>
              ) : (
                currentUser.roleCode === "ROLE_UMKM" &&
                onConvertIdeaToProject && (
                  <button
                    type="button"
                    onClick={() =>
                      onConvertIdeaToProject({
                        id: i.id,
                        title: i.title,
                        description: i.description,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-[#1D63ED] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#154BB8]"
                  >
                    Jadikan Proyek NPD <ArrowRight className="h-3 w-3" />
                  </button>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 3. KEBIJAKAN & INSENTIF (M3.4 & M6.4)
// ============================================================================
export function PoliciesIncentivesView({
  currentUser,
  onNotify,
}: {
  currentUser: CurrentUser;
  onNotify: NotifyFn;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [policies, setPolicies] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [projects, setProjects] = useState<any[]>([]);

  const [polTitle, setPolTitle] = useState("");
  const [polContent, setPolContent] = useState("");
  const [polCat, setPolCat] = useState("POLICY");
  const [polQuota, setPolQuota] = useState("");

  const [applyPolicyId, setApplyPolicyId] = useState("");
  const [applyProjectId, setApplyProjectId] = useState("");
  const [applyAmount, setApplyAmount] = useState("10000000");
  const [applySummary, setApplySummary] = useState("");

  const load = useCallback(async () => {
    const [r1, r2] = await Promise.all([fetch("/api/policies"), fetch("/api/projects")]);
    if (r1.ok) setPolicies((await r1.json()).policies || []);
    if (r2.ok) setProjects((await r2.json()).projects || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">
        Kebijakan Daerah & Program Insentif
      </h2>

      {currentUser.roleCode === "ROLE_PEMERINTAH" && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              value={polTitle}
              onChange={(e) => setPolTitle(e.target.value)}
              placeholder="Judul kebijakan atau program insentif..."
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs sm:col-span-2"
            />
            <select
              value={polCat}
              onChange={(e) => setPolCat(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            >
              <option value="POLICY">Kebijakan Daerah</option>
              <option value="INCENTIVE">Program Insentif</option>
              <option value="REGULATION">Regulasi SNI/Halal</option>
            </select>
            <input
              value={polQuota}
              onChange={(e) => setPolQuota(e.target.value)}
              placeholder="Kuota (opsional)"
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
            <input
              value={polContent}
              onChange={(e) => setPolContent(e.target.value)}
              placeholder="Ketentuan singkat..."
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs sm:col-span-2"
            />
          </div>
          <button
            type="button"
            disabled={!polTitle}
            onClick={async () => {
              const res = await fetch("/api/policies", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  category: polCat,
                  title: polTitle,
                  content: polContent,
                  incentiveQuota: polQuota,
                }),
              });
              const json = await res.json();
              if (!res.ok) return onNotify(json.error, "error");
              onNotify("Program diterbitkan.", "success");
              setPolTitle("");
              setPolContent("");
              load();
            }}
            className="mt-2.5 rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-bold text-white"
          >
            Terbitkan
          </button>
        </div>
      )}

      <div className="space-y-3">
        {policies.map((p) => {
          let apps: {
            id: string;
            projectCode: string;
            umkmName: string;
            amountRequested: number;
            proposalSummary: string;
            status: string;
          }[] = [];
          try {
            apps = JSON.parse(p.applicationsJson || "[]");
          } catch {
            apps = [];
          }
          return (
            <div key={p.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-[#1D63ED]">
                  <Award className="h-4 w-4 text-[#D9AC00]" />
                  <span>{p.title}</span>
                </div>
                <span className="rounded bg-[#FEF8D6] px-2 py-0.5 text-[10px] font-bold text-[#1D63ED]">
                  {p.category}
                </span>
              </div>
              <p className="mt-1.5 text-[#475569]">{p.content}</p>
              {p.incentiveQuota && (
                <div className="mt-1 font-semibold text-[#154BB8]">Kuota: {p.incentiveQuota}</div>
              )}

              {p.category === "INCENTIVE" && currentUser.roleCode === "ROLE_UMKM" && (
                <div className="mt-3 border-t border-[#E2E8F0] pt-3">
                  {applyPolicyId === p.id ? (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <select
                        value={applyProjectId}
                        onChange={(e) => setApplyProjectId(e.target.value)}
                        className="rounded border border-[#E2E8F0] px-2 py-1.5 text-xs"
                      >
                        <option value="">-- Pilih Proyek --</option>
                        {projects.map((pr) => (
                          <option key={pr.id} value={pr.id}>
                            {pr.projectCode} — {pr.title}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={applyAmount}
                        onChange={(e) => setApplyAmount(e.target.value)}
                        className="font-mono-num rounded border border-[#E2E8F0] px-2 py-1.5 text-xs"
                      />
                      <input
                        value={applySummary}
                        onChange={(e) => setApplySummary(e.target.value)}
                        placeholder="Keperluan dana..."
                        className="rounded border border-[#E2E8F0] px-2 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch("/api/policies", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              action: "APPLY",
                              policyId: p.id,
                              projectId: applyProjectId,
                              amountRequested: applyAmount,
                              proposalSummary: applySummary,
                            }),
                          });
                          const json = await res.json();
                          if (!res.ok) return onNotify(json.error, "error");
                          onNotify("Pengajuan terkirim.", "success");
                          setApplyPolicyId("");
                          load();
                        }}
                        className="rounded bg-[#1D63ED] px-3 py-1.5 font-bold text-white"
                      >
                        Kirim Pengajuan
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setApplyPolicyId(p.id)}
                      className="rounded-lg bg-[#EFF6FF] px-3 py-1.5 font-bold text-[#1D63ED]"
                    >
                      Ajukan Insentif
                    </button>
                  )}
                </div>
              )}

              {apps.length > 0 && (
                <div className="mt-3 space-y-1.5 border-t border-[#E2E8F0] pt-2.5">
                  {apps.map((a) => (
                    <div
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F8FAFC] p-2.5"
                    >
                      <div>
                        <span className="font-mono-num font-bold">{a.projectCode}</span> ·{" "}
                        {a.umkmName} (Rp {Number(a.amountRequested).toLocaleString("id-ID")})
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1D63ED]">
                          {a.status}
                        </span>
                        {currentUser.roleCode === "ROLE_PEMERINTAH" && a.status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch("/api/policies", {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    action: "REVIEW",
                                    policyId: p.id,
                                    applicationId: a.id,
                                    status: "APPROVED",
                                  }),
                                });
                                onNotify("Disetujui.", "success");
                                load();
                              }}
                              className="rounded bg-[#15803D] px-2 py-0.5 text-[10px] font-bold text-white"
                            >
                              Setujui
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch("/api/policies", {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    action: "REVIEW",
                                    policyId: p.id,
                                    applicationId: a.id,
                                    status: "REJECTED",
                                  }),
                                });
                                onNotify("Ditolak.", "success");
                                load();
                              }}
                              className="rounded bg-[#B91C1C] px-2 py-0.5 text-[10px] font-bold text-white"
                            >
                              Tolak
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 4. KATALOG MATERIAL SUPPLIER (M3.3)
// ============================================================================
export function MaterialsCatalogView({
  currentUser,
  onNotify,
}: {
  currentUser: CurrentUser;
  onNotify: NotifyFn;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [materials, setMaterials] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [contracts, setContracts] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [catFilter, setCatFilter] = useState("ALL");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedMat, setSelectedMat] = useState<any | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [umkmProjects, setUmkmProjects] = useState<any[]>([]);
  const [orderProjectId, setOrderProjectId] = useState("");
  const [orderQty, setOrderQty] = useState("100");
  const [ordering, setOrdering] = useState(false);
  const [matName, setMatName] = useState("");
  const [matCat, setMatCat] = useState("Kulit Jadi");
  const [matSpec, setMatSpec] = useState("");
  const [matUnit, setMatUnit] = useState("sqft");
  const [matPrice, setMatPrice] = useState("40000");

  const load = useCallback(async () => {
    const mine = currentUser.roleCode === "ROLE_SUPPLIER" ? "?mine=true" : "";
    const reqs: Promise<Response>[] = [fetch(`/api/materials${mine}`)];
    if (currentUser.roleCode === "ROLE_SUPPLIER") {
      reqs.push(fetch("/api/supplier/contracts"));
    } else if (currentUser.roleCode === "ROLE_UMKM") {
      reqs.push(fetch("/api/projects"));
    }
    const [rMat, rExtra] = await Promise.all(reqs);
    if (rMat.ok) setMaterials((await rMat.json()).materials || []);
    if (currentUser.roleCode === "ROLE_SUPPLIER" && rExtra?.ok) {
      setContracts((await rExtra.json()).contracts || []);
    }
    if (currentUser.roleCode === "ROLE_UMKM" && rExtra?.ok) {
      const pList = ((await rExtra.json()).projects || []).filter(
        (p: { status: string }) => p.status === "ACTIVE"
      );
      setUmkmProjects(pList);
      if (pList[0]) setOrderProjectId((prev) => prev || pList[0].id);
    }
  }, [currentUser.roleCode]);

  useEffect(() => {
    load();
  }, [load]);

  const categories = Array.from(new Set(materials.map((m) => m.category).filter(Boolean)));
  const filtered = materials.filter((m) => catFilter === "ALL" || m.category === catFilter);
  const quickAccess = filtered.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Header Bar matching Reference */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">
            {currentUser.roleCode === "ROLE_SUPPLIER" ? "Katalog Material Saya" : "Katalog Bahan Baku"}
          </h2>
          <p className="text-xs text-[#64748B]">
            Material terverifikasi beserta profil pemasok, MOQ, estimasi harga, dan spesifikasi teknis.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#F1F5F9] p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`rounded-lg p-1.5 transition ${
                viewMode === "grid" ? "bg-white text-[#1D63ED] shadow-xs" : "text-[#64748B]"
              }`}
              title="Tampilan Grid"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`rounded-lg p-1.5 transition ${
                viewMode === "list" ? "bg-white text-[#1D63ED] shadow-xs" : "text-[#64748B]"
              }`}
              title="Tampilan Daftar"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {currentUser.roleCode === "ROLE_SUPPLIER" && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <input
              value={matName}
              onChange={(e) => setMatName(e.target.value)}
              placeholder="Nama material..."
              className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:col-span-2"
            />
            <input
              value={matUnit}
              onChange={(e) => setMatUnit(e.target.value)}
              placeholder="Satuan (sqft/pcs)"
              className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
            />
            <input
              type="number"
              value={matPrice}
              onChange={(e) => setMatPrice(e.target.value)}
              placeholder="Harga estimasi"
              className="font-mono-num rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs"
            />
            <input
              value={matSpec}
              onChange={(e) => setMatSpec(e.target.value)}
              placeholder="Spesifikasi singkat..."
              className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:col-span-3"
            />
            <button
              type="button"
              onClick={async () => {
                const res = await fetch("/api/materials", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    name: matName,
                    category: matCat,
                    unit: matUnit,
                    unitPriceEst: matPrice,
                    specifications: matSpec,
                  }),
                });
                const json = await res.json();
                if (!res.ok) return onNotify(json.error, "error");
                onNotify("Material ditambahkan.", "success");
                setMatName("");
                setMatSpec("");
                setMatCat("Kulit Jadi");
                load();
              }}
              className="rounded-full bg-[#1D63ED] px-4 py-2 text-xs font-bold text-white"
            >
              Tambah Material
            </button>
          </div>
        </div>
      )}

      {/* QUICK ACCESS FOLDER CARDS (Google Drive Reference Style) */}
      {quickAccess.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
              AKSES CEPAT MATERIAL UNGGULAN
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCatFilter("ALL")}
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  catFilter === "ALL" ? "bg-[#1D63ED] text-white" : "bg-[#F1F5F9] text-[#64748B]"
                }`}
              >
                Semua ({materials.length})
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatFilter(c)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                    catFilter === c ? "bg-[#1D63ED] text-white" : "bg-[#F1F5F9] text-[#64748B]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quickAccess.map((m, idx) => {
              const isPrimary = idx === 0;
              const supName = m.supplier?.stakeholderProfile?.institutionName || m.supplier?.fullName || "Pemasok";
              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedMat(m)}
                  className={`relative cursor-pointer rounded-2xl p-4 transition hover:-translate-y-0.5 ${
                    isPrimary
                      ? "bg-[#1D63ED] text-white shadow-md"
                      : "bg-[#F4F7FC] text-[#0F172A] hover:bg-[#EFF6FF]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <img
                        src={getVisualAsset(`${m.name} ${m.category}`, "material")}
                        alt={m.name}
                        className="h-9 w-9 rounded-full border-2 border-white object-cover shadow-xs"
                      />
                      <div
                        className={`flex h-7 w-7 -ml-3 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold ${
                          isPrimary ? "bg-[#063063] text-[#F2C200]" : "bg-[#1D63ED] text-white"
                        }`}
                      >
                        {getInitials(supName)}
                      </div>
                    </div>
                    {m.isEcoCertified && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isPrimary ? "bg-white/20 text-white" : "bg-[#DCFCE7] text-[#15803D]"
                        }`}
                      >
                        <Leaf className="h-2.5 w-2.5" /> Eco
                      </span>
                    )}
                  </div>
                  <div className={`mt-3 text-[10px] font-semibold uppercase tracking-wide ${isPrimary ? "text-white/75" : "text-[#64748B]"}`}>
                    {m.category}
                  </div>
                  <div className={`mt-0.5 line-clamp-1 text-sm font-bold ${isPrimary ? "text-white" : "text-[#1D63ED]"}`}>
                    {m.name}
                  </div>
                  <div className={`font-mono-num mt-2 text-xs font-semibold ${isPrimary ? "text-[#F2C200]" : "text-[#0F172A]"}`}>
                    Rp {Number(m.unitPriceEst).toLocaleString("id-ID")} / {m.unit}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ALL MATERIALS: GRID CARDS WITH PHOTOS OR CLEAN GOOGLE DRIVE TABLE */}
      <div>
        <div className="mb-3 text-[11px] font-bold uppercase tracking-wider text-[#475569]">
          SEMUA BAHAN BAKU ({filtered.length})
        </div>

        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((m) => {
              const supName =
                m.supplier?.stakeholderProfile?.institutionName || m.supplier?.fullName || "Pemasok Terdaftar";
              return (
                <div
                  key={m.id}
                  className="group overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-xs transition hover:border-[#1D63ED]"
                >
                  <div className="relative h-40 w-full overflow-hidden bg-[#F8FAFC]">
                    <img
                      src={getVisualAsset(`${m.name} ${m.category}`, "material")}
                      alt={m.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="font-mono-num absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#1D63ED] shadow-xs">
                      {m.materialCode}
                    </span>
                    <span className="absolute right-3 top-3 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-bold text-[#15803D]">
                      {m.stockStatus}
                    </span>
                  </div>
                  <div className="p-4 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1D63ED] text-[10px] font-bold text-white">
                        {getInitials(supName)}
                      </div>
                      <span className="truncate text-[11px] font-medium text-[#64748B]">{supName}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-[#0F172A]">{m.name}</h3>
                    <p className="mt-1 line-clamp-2 text-[#475569]">{m.specifications}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-[#F1F5F9] pt-3">
                      <div className="font-mono-num">
                        <div className="text-sm font-extrabold text-[#1D63ED]">
                          Rp {Number(m.unitPriceEst).toLocaleString("id-ID")}
                          <span className="text-[10px] font-normal text-[#64748B]"> / {m.unit}</span>
                        </div>
                        <div className="text-[10px] text-[#64748B]">
                          MOQ {m.minOrderQty} · Lead {m.leadTimeDays || 7} hari
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedMat(m)}
                        className="rounded-full bg-[#EFF6FF] px-3 py-1.5 text-[11px] font-bold text-[#1D63ED] hover:bg-[#1D63ED] hover:text-white"
                      >
                        Detail
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Material</th>
                  <th className="px-4 py-3">Pemasok</th>
                  <th className="px-4 py-3">Status & Lead Time</th>
                  <th className="px-4 py-3">Harga Estimasi / MOQ</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filtered.map((m) => {
                  const supName =
                    m.supplier?.stakeholderProfile?.institutionName || m.supplier?.fullName || "Pemasok";
                  return (
                    <tr key={m.id} className="transition hover:bg-[#F4F7FC]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={getVisualAsset(`${m.name} ${m.category}`, "material")}
                            alt={m.name}
                            className="h-10 w-10 shrink-0 rounded-xl object-cover"
                          />
                          <div>
                            <div className="font-bold text-[#0F172A]">{m.name}</div>
                            <div className="font-mono-num text-[10px] text-[#64748B]">
                              {m.materialCode} · {m.category}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1D63ED] text-[10px] font-bold text-white">
                            {getInitials(supName)}
                          </div>
                          <span className="font-medium text-[#334155]">{supName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#15803D]">
                          {m.stockStatus}
                        </span>
                        <span className="ml-2 inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                          <Clock className="h-3 w-3" /> {m.leadTimeDays || 7} hari
                        </span>
                      </td>
                      <td className="font-mono-num px-4 py-3 font-semibold text-[#1D63ED]">
                        Rp {Number(m.unitPriceEst).toLocaleString("id-ID")} / {m.unit}
                        <div className="text-[10px] font-normal text-[#64748B]">MOQ {m.minOrderQty}</div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedMat(m)}
                          className="rounded-full border border-[#DCE3EE] bg-white px-3 py-1 text-[11px] font-semibold text-[#1D63ED] hover:bg-[#EFF6FF]"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Detail Material */}
      {selectedMat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B193C]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="relative h-48 bg-[#F8FAFC]">
              <img
                src={getVisualAsset(`${selectedMat.name} ${selectedMat.category}`, "material")}
                alt={selectedMat.name}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedMat(null)}
                className="absolute right-3 top-3 rounded-full bg-white/90 p-1.5 text-[#0F172A] shadow-sm"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 p-5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono-num rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-bold text-[#1D63ED]">
                  {selectedMat.materialCode}
                </span>
                <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-bold text-[#15803D]">
                  {selectedMat.stockStatus}
                </span>
              </div>
              <h3 className="text-base font-bold text-[#0F172A]">{selectedMat.name}</h3>
              <p className="leading-relaxed text-[#475569]">{selectedMat.specifications}</p>
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#F8FAFC] p-3">
                <div>
                  <div className="text-[10px] text-[#64748B]">Harga Estimasi</div>
                  <div className="font-mono-num font-bold text-[#1D63ED]">
                    Rp {Number(selectedMat.unitPriceEst).toLocaleString("id-ID")} / {selectedMat.unit}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#64748B]">MOQ & Lead Time</div>
                  <div className="font-mono-num font-bold text-[#0F172A]">
                    {selectedMat.minOrderQty} {selectedMat.unit} · {selectedMat.leadTimeDays || 7} hari
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-[#E2E8F0] p-3">
                <div className="text-[10px] text-[#64748B]">Pemasok</div>
                <div className="font-bold text-[#0F172A]">
                  {selectedMat.supplier?.stakeholderProfile?.institutionName || selectedMat.supplier?.fullName}
                </div>
                <div className="text-[11px] text-[#64748B]">
                  {selectedMat.supplier?.stakeholderProfile?.districtRegency || "Kab. Garut"}
                </div>
              </div>
              {currentUser.roleCode === "ROLE_UMKM" && umkmProjects.length > 0 && (
                <div className="space-y-2 rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF] p-3">
                  <div className="text-[11px] font-bold text-[#1D63ED]">
                    Ajukan Pesanan / Kontrak Pasokan ke Proyek NPD
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <select
                      value={orderProjectId}
                      onChange={(e) => setOrderProjectId(e.target.value)}
                      className="rounded-lg border border-[#DCE3EE] bg-white px-2.5 py-1.5 text-xs sm:col-span-2"
                    >
                      {umkmProjects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.projectCode} — {p.title}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={orderQty}
                      onChange={(e) => setOrderQty(e.target.value)}
                      placeholder={`Qty (${selectedMat.unit})`}
                      className="font-mono-num rounded-lg border border-[#DCE3EE] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={ordering || !orderProjectId}
                    onClick={async () => {
                      setOrdering(true);
                      try {
                        await fetch(`/api/projects/${orderProjectId}/members`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ userId: selectedMat.supplierId }),
                        });
                        const res = await fetch(`/api/projects/${orderProjectId}/collaborate`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            targetRole: "ROLE_SUPPLIER",
                            message: `Permintaan pesanan & kontrak pasokan material "${selectedMat.name}" (${selectedMat.materialCode}) sebanyak ${orderQty} ${selectedMat.unit}. Mohon kirim penawaran/komitmen di Tahap 4/7.`,
                          }),
                        });
                        const json = await res.json();
                        if (!res.ok) return onNotify(json.error || "Gagal ajukan pesanan.", "error");
                        onNotify(
                          `Permintaan pasokan "${selectedMat.name}" dikirim & Pemasok diundang ke proyek.`,
                          "success"
                        );
                        setSelectedMat(null);
                      } finally {
                        setOrdering(false);
                      }
                    }}
                    className="w-full rounded-full bg-[#1D63ED] py-2 text-[11px] font-bold text-white hover:bg-[#154BB8] disabled:opacity-60"
                  >
                    {ordering ? "Mengirim Pengajuan..." : "Ajukan Kontrak & Pesan Material"}
                  </button>
                </div>
              )}
              {currentUser.roleCode === "ROLE_SUPPLIER" && selectedMat.supplierId === currentUser.id && (
                <div className="space-y-2 rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF] p-3">
                  <div className="text-[11px] font-bold text-[#1D63ED]">
                    Perbarui Status Stok Real-Time
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(["AVAILABLE", "LIMITED", "OUT_OF_STOCK"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={async () => {
                          const res = await fetch("/api/materials", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ materialId: selectedMat.id, stockStatus: st }),
                          });
                          if (!res.ok) return onNotify("Gagal ubah status stok.", "error");
                          onNotify(`Stok material diperbarui: ${st}`, "success");
                          setSelectedMat({ ...selectedMat, stockStatus: st });
                          load();
                        }}
                        className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                          selectedMat.stockStatus === st
                            ? "bg-[#1D63ED] text-white"
                            : "bg-white text-[#475569]"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => setSelectedMat(null)}
                className="w-full rounded-full bg-[#1D63ED] py-2.5 text-xs font-bold text-white"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Supplier Contracts & Supply Commitments Real-Time */}
      {currentUser.roleCode === "ROLE_SUPPLIER" && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
              <Package className="h-4 w-4 text-[#D9AC00]" />
              <span>Kontrak & Komitmen Pasokan Aktif</span>
            </div>
            <span className="font-mono-num rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1D63ED]">
              {contracts.length} Penawaran
            </span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {contracts.length === 0 ? (
              <div className="rounded-xl bg-[#F8FAFC] p-4 text-xs text-[#64748B] md:col-span-2">
                Belum ada komitmen pasokan proyek. Kirim penawaran pada Tahap 4 / Tahap 7 proyek.
              </div>
            ) : (
              contracts.map((c) => (
                <div key={c.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num font-bold text-[#1D63ED]">
                      {c.project?.projectCode} · {c.quoteType}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        c.status === "ACCEPTED"
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-[#FEF8D6] text-[#B45309]"
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <div className="mt-1 font-semibold text-[#0F172A]">{c.project?.title}</div>
                  <div className="font-mono-num mt-1 text-[11px] text-[#475569]">
                    Rp {Number(c.unitPrice).toLocaleString("id-ID")} · MOQ {c.moq} · Lead {c.leadTimeDays} hr
                    {c.monthlyCapacity ? ` · Kapasitas ${c.monthlyCapacity}/bln` : ""}
                  </div>
                  {c.deliverySchedule && (
                    <div className="mt-1 text-[11px] text-[#64748B]">Jadwal: {c.deliverySchedule}</div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. FORUM PASOKAN TERBUKA (M10.1 & M10.4)
// ============================================================================
export function SupplyForumView({
  currentUser,
  onNotify,
}: {
  currentUser: CurrentUser;
  onNotify: NotifyFn;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [threads, setThreads] = useState<any[]>([]);
  const [thTitle, setThTitle] = useState("");
  const [thContent, setThContent] = useState("");
  const [modReason, setModReason] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const res = await fetch("/api/forum?threadType=SUPPLY_PUBLIC");
    if (res.ok) setThreads((await res.json()).threads || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">Forum Pasokan & Material</h2>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={thTitle}
            onChange={(e) => setThTitle(e.target.value)}
            placeholder="Judul topik diskusi..."
            className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
          />
          <input
            value={thContent}
            onChange={(e) => setThContent(e.target.value)}
            placeholder="Tulis pesan..."
            className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
          />
          <button
            type="button"
            onClick={async () => {
              const res = await fetch("/api/forum", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  threadType: "SUPPLY_PUBLIC",
                  title: thTitle,
                  content: thContent,
                }),
              });
              const json = await res.json();
              if (!res.ok) return onNotify(json.error, "error");
              onNotify("Diskusi dibuat.", "success");
              setThTitle("");
              setThContent("");
              load();
            }}
            className="rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-bold text-white"
          >
            Buat Topik
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {threads.map((th) => (
          <div key={th.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#1D63ED]">
              <MessageSquare className="h-4 w-4 text-[#D9AC00]" />
              <span>{th.title}</span>
            </div>
            <div className="mt-2.5 space-y-2">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(th.posts || []).map((p: any) => (
                <div
                  key={p.id}
                  className={`rounded-xl p-3 ${
                    p.deletedAt ? "bg-[#FEE2E2]/40" : "bg-[#F8FAFC]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#1D63ED]">{p.author?.fullName}</span>
                    {p.deletedAt && (
                      <span className="text-[10px] font-bold text-[#B91C1C]">
                        Dimoderasi: {p.moderationReason}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[#0F172A]">{p.content}</p>
                  {currentUser.roleCode === "ROLE_PEMERINTAH" && !p.deletedAt && (
                    <div className="mt-2 flex gap-2">
                      <input
                        value={modReason[p.id] || ""}
                        onChange={(e) => setModReason({ ...modReason, [p.id]: e.target.value })}
                        placeholder="Alasan moderasi..."
                        className="flex-1 rounded border border-[#E2E8F0] bg-white px-2 py-1 text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch("/api/forum", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ postId: p.id, reason: modReason[p.id] }),
                          });
                          const json = await res.json();
                          if (!res.ok) return onNotify(json.error, "error");
                          onNotify("Komentar dimoderasi.", "success");
                          load();
                        }}
                        className="inline-flex items-center gap-1 rounded bg-[#B91C1C] px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        <Trash2 className="h-3 w-3" /> Hapus
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 6. SURVEI UJI KONSEP & PASAR + KATALOG PRODUK RILIS (TERPISAH RAPI)
// ============================================================================
export function SurveysView({
  onNotify,
  onSelectProject,
}: {
  onNotify: NotifyFn;
  onSelectProject?: (id: string) => void;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [openTests, setOpenTests] = useState<any[]>([]);
  const [submittedIds, setSubmittedIds] = useState<string[]>([]);
  const [ratingMap, setRatingMap] = useState<Record<string, number>>({});
  const [buyMap, setBuyMap] = useState<Record<string, boolean>>({});
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});

  const loadSurveys = useCallback(async () => {
    const res = await fetch("/api/feedback");
    if (res.ok) {
      const json = await res.json();
      setOpenTests(json.openTests || []);
      setSubmittedIds(json.mySubmittedConceptTestIds || []);
    }
  }, []);

  useEffect(() => {
    loadSurveys();
  }, [loadSurveys]);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">
        Survei Uji Konsep & Uji Pasar
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {openTests.map((t) => {
          const isLocked = submittedIds.includes(t.id);
          return (
            <div key={t.id} className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-xs">
              <div className="relative h-36 bg-[#F8FAFC]">
                <img
                  src={getVisualAsset(t.project?.title || t.title, "product")}
                  alt={t.title}
                  className="h-full w-full object-cover"
                />
                <span className="font-mono-num absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#1D63ED]">
                  {t.project?.projectCode}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-[#1D63ED] px-2.5 py-0.5 text-[10px] font-bold text-white">
                  {t.testType === "MARKET_TEST" ? "Uji Pasar" : "Uji Konsep"}
                </span>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0F172A]">{t.title}</h3>
                  {onSelectProject && (
                    <button
                      type="button"
                      onClick={() => onSelectProject(t.projectId)}
                      className="shrink-0 rounded-full bg-[#EFF6FF] px-3 py-1 text-[10px] font-bold text-[#1D63ED]"
                    >
                      Buka Co-Creation
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#475569]">{t.description}</p>

                <div className="mt-3 space-y-2.5 border-t border-[#F1F5F9] pt-3 text-xs">
                  {isLocked ? (
                    <div className="flex items-center gap-2 rounded-2xl bg-[#DCFCE7] px-3.5 py-3 text-xs font-semibold text-[#15803D]">
                      <Lock className="h-4 w-4 shrink-0" />
                      <span>Survei ini sudah Anda kirim dan terkunci.</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold">Nilai:</span>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setRatingMap({ ...ratingMap, [t.id]: n })}
                            className={`h-8 w-8 rounded-lg font-bold ${
                              (ratingMap[t.id] || 5) === n
                                ? "bg-[#1D63ED] text-white"
                                : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={buyMap[t.id] ?? true}
                          onChange={(e) => setBuyMap({ ...buyMap, [t.id]: e.target.checked })}
                        />
                        <span>Berminat membeli produk ini</span>
                      </label>
                      <textarea
                        value={commentMap[t.id] || ""}
                        onChange={(e) => setCommentMap({ ...commentMap, [t.id]: e.target.value })}
                        placeholder="Saran perbaikan..."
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
                              projectId: t.projectId,
                              conceptTestId: t.id,
                              feedbackType:
                                t.testType === "MARKET_TEST" ? "MARKET_RESPONSE" : "CONCEPT_RESPONSE",
                              rating: ratingMap[t.id] || 5,
                              convertedToBuy: buyMap[t.id] ?? true,
                              comment: commentMap[t.id] || "",
                            }),
                          });
                          const json = await res.json();
                          if (!res.ok) return onNotify(json.error, "error");
                          onNotify("Respons survei tersimpan & terkunci.", "success");
                          setSubmittedIds((prev) => [...prev, t.id]);
                          setCommentMap({ ...commentMap, [t.id]: "" });
                        }}
                        className="w-full rounded-full bg-[#1D63ED] py-2.5 text-xs font-bold text-white hover:bg-[#154BB8]"
                      >
                        Kirim Survei
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ReleasedCatalogView({
  currentUser,
  onNotify,
}: {
  currentUser: CurrentUser;
  onNotify: NotifyFn;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [launchedProjects, setLaunchedProjects] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [reviews, setReviews] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<InnovationCertificateData[]>([]);
  const [activeCertificate, setActiveCertificate] = useState<InnovationCertificateData | null>(null);
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const [r1, r2, r3] = await Promise.all([
      fetch("/api/feedback"),
      fetch("/api/projects"),
      fetch("/api/certificates"),
    ]);
    if (r1.ok) {
      setReviews(
        ((await r1.json()).feedbacks || []).filter(
          (f: { feedbackType: string }) => f.feedbackType === "POST_LAUNCH_REVIEW"
        )
      );
    }
    if (r2.ok) {
      setLaunchedProjects(
        ((await r2.json()).projects || []).filter((p: { status: string }) =>
          ["LAUNCHED", "CLOSED"].includes(p.status)
        )
      );
    }
    if (r3.ok) {
      setCertificates((await r3.json()).certificates || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">Katalog Produk Rilis</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {launchedProjects.map((p) => (
          <div key={p.id} className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-xs">
            <div className="relative h-48 bg-[#F8FAFC]">
              <img
                src={getVisualAsset(p.title, "product")}
                alt={p.title}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-3 top-3 rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold text-[#15803D]">
                Dirilis · {p.projectCode}
              </span>
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1D63ED] text-[10px] font-bold text-white">
                  {getInitials(p.owner?.umkmProfile?.businessName || p.owner?.fullName)}
                </div>
                <span className="font-medium">
                  {p.owner?.umkmProfile?.businessName || p.owner?.fullName}
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold text-[#0F172A]">{p.title}</h3>
              <p className="mt-1 text-xs text-[#475569]">{p.description}</p>
              {(() => {
                const cert = certificates.find((c) => c.projectId === p.id);
                if (!cert) return null;
                return (
                  <button
                    type="button"
                    onClick={() => setActiveCertificate(cert)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#063063]/20 bg-[#FEF8D6] px-3 py-1.5 text-[11px] font-bold text-[#063063] hover:bg-[#F2C200]/40"
                  >
                    <Award className="h-3.5 w-3.5" /> Sertifikat Inovasi TTE · {cert.certificateNumber}
                  </button>
                );
              })()}
              {currentUser.roleCode === "ROLE_KONSUMEN" && (
                <div className="mt-3 flex gap-2 border-t border-[#E2E8F0] pt-3">
                  <input
                    value={commentMap[p.id] || ""}
                    onChange={(e) => setCommentMap({ ...commentMap, [p.id]: e.target.value })}
                    placeholder="Tulis ulasan..."
                    className="flex-1 rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch("/api/feedback", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          projectId: p.id,
                          feedbackType: "POST_LAUNCH_REVIEW",
                          rating: 5,
                          comment: commentMap[p.id],
                        }),
                      });
                      if (!res.ok) return onNotify("Gagal kirim ulasan", "error");
                      onNotify("Ulasan tersimpan.", "success");
                      setCommentMap({ ...commentMap, [p.id]: "" });
                      load();
                    }}
                    className="rounded-full bg-[#1D63ED] px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    Kirim
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white p-3 text-xs"
          >
            <div>
              <span className="font-bold text-[#1D63ED]">{r.project?.title}</span> ·{" "}
              <span className="inline-flex items-center gap-0.5 font-bold text-[#D9AC00]">
                <Star className="h-3.5 w-3.5 fill-[#F2C200]" /> {r.rating}
              </span>
              <p className="text-[#475569]">{r.comment}</p>
            </div>
            {currentUser.roleCode === "ROLE_PEMERINTAH" && (
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch("/api/feedback", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      feedbackId: r.id,
                      reason: "Moderasi ulasan oleh Pemerintah",
                    }),
                  });
                  if (res.ok) {
                    onNotify("Ulasan dimoderasi.", "success");
                    load();
                  }
                }}
                className="rounded bg-[#B91C1C] px-2.5 py-1 text-[11px] font-bold text-white"
              >
                Moderasi
              </button>
            )}
          </div>
        ))}
      </div>

      <InnovationCertificateModal
        certificate={activeCertificate}
        onClose={() => setActiveCertificate(null)}
      />
    </div>
  );
}

// ============================================================================
// 7. EVENT PELUNCURAN & TIKET (M9.2 - M9.3)
// ============================================================================
export function EventsView({
  currentUser,
  onNotify,
}: {
  currentUser: CurrentUser;
  onNotify: NotifyFn;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [events, setEvents] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState("2027-02-15");
  const [quota, setQuota] = useState("100");
  const [desc, setDesc] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/events");
    if (res.ok) setEvents((await res.json()).events || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">Event Peluncuran & Pameran</h2>

      {currentUser.roleCode === "ROLE_PEMERINTAH" && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nama event"
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs sm:col-span-2"
            />
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Lokasi"
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
            <input
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Deskripsi singkat..."
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs sm:col-span-3"
            />
            <button
              type="button"
              onClick={async () => {
                const res = await fetch("/api/events", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ title, location, eventDate, quota, description: desc }),
                });
                const json = await res.json();
                if (!res.ok) return onNotify(json.error, "error");
                onNotify("Event dibuat.", "success");
                setTitle("");
                setLocation("");
                setDesc("");
                load();
              }}
              className="rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-bold text-white"
            >
              Buat Event
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {events.map((ev) => (
          <div key={ev.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#154BB8]">
                <Calendar className="h-4 w-4 text-[#D9AC00]" />
                {new Date(ev.eventDate).toLocaleDateString("id-ID")}
              </span>
              <span className="font-mono-num rounded bg-[#F1F5F9] px-2 py-0.5 font-bold text-[#1D63ED]">
                {ev.registrations?.length || 0} / {ev.quota}
              </span>
            </div>
            <h3 className="mt-2 text-base font-bold text-[#0F172A]">{ev.title}</h3>
            <p className="mt-1 text-xs text-[#475569]">{ev.description}</p>
            <div className="mt-1.5 text-xs text-[#64748B]">{ev.location}</div>

            <div className="mt-3 border-t border-[#E2E8F0] pt-3">
              {ev.myRegistration ? (
                <div className="inline-flex items-center gap-2 rounded-lg bg-[#FEF8D6] px-3 py-1.5 text-xs font-bold text-[#1D63ED]">
                  <Ticket className="h-4 w-4" />
                  <span className="font-mono-num">{ev.myRegistration.ticketCode}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await fetch("/api/events", {
                      method: "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ eventId: ev.id }),
                    });
                    const json = await res.json();
                    if (!res.ok) return onNotify(json.error, "error");
                    onNotify(`Tiket Anda: ${json.registration.ticketCode}`, "success");
                    load();
                  }}
                  className="rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-semibold text-white"
                >
                  Daftar Event
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 8. EVALUASI KINERJA, SURVEI MCE & DASHBOARD MAKRO (STRICT PER-ROLE ACCESS)
// ============================================================================
export function AnalyticsAndMceView({
  currentUser,
  onNotify,
}: {
  currentUser: CurrentUser;
  onNotify: NotifyFn;
}) {
  const canViewMacro = ["ROLE_PEMERINTAH", "ROLE_AKADEMISI"].includes(currentUser.roleCode);
  const canEditNpdPerf = currentUser.roleCode === "ROLE_UMKM";

  const [tab, setTab] = useState<"macro" | "eval" | "mce" | "model">(
    canViewMacro ? "macro" : canEditNpdPerf ? "eval" : "mce"
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [analytics, setAnalytics] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [projects, setProjects] = useState<any[]>([]);

  const [evalProjectId, setEvalProjectId] = useState("");
  const [ttmDays, setTtmDays] = useState("115");
  const [sTtm, setSTtm] = useState("4.5");
  const [sCost, setSCost] = useState("4.2");
  const [sQual, setSQual] = useState("4.8");
  const [sMkt, setSMkt] = useState("4.6");
  const [evalNotes, setEvalNotes] = useState("");

  const [mceProjectId, setMceProjectId] = useState("");
  const [submittedMceProjectIds, setSubmittedMceProjectIds] = useState<string[]>([]);
  const [savedMceMap, setSavedMceMap] = useState<Record<string, Record<string, number>>>({});
  const [submittingMce, setSubmittingMce] = useState(false);
  const [mceScores, setMceScores] = useState<Record<string, number>>({
    coordination: 5,
    communication: 5,
    trust: 4,
    knowledge_sharing: 5,
    satisfaction: 5,
  });

  const load = useCallback(async () => {
    const [r1, r2, r3] = await Promise.all([
      fetch("/api/analytics"),
      fetch("/api/projects"),
      fetch("/api/feedback?feedbackType=MCE_SURVEY"),
    ]);
    if (r1.ok) setAnalytics(await r1.json());
    if (r2.ok) {
      const pList = (await r2.json()).projects || [];
      setProjects(pList);
      if (pList[0]) {
        setEvalProjectId((prev) => prev || pList[0].id);
        setMceProjectId((prev) => prev || pList[0].id);
      }
    }
    if (r3.ok) {
      const fbJson = await r3.json();
      setSubmittedMceProjectIds(fbJson.mySubmittedMceProjectIds || []);
      const map: Record<string, Record<string, number>> = {};
      for (const item of fbJson.myMceResponses || []) {
        try {
          map[item.projectId] = JSON.parse(item.answersJson || "{}");
        } catch {
          // ignore malformed
        }
      }
      setSavedMceMap(map);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (!analytics) {
    return (
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
        Memuat data analitik...
      </div>
    );
  }

  const { macroSummary, projectMetrics, empiricalReference, innovationClusters, pilotDataset, modelStructure } = analytics;
  const radarData = [
    { dim: "Kecepatan", score: macroSummary.avgDimensions.timeToMarket },
    { dim: "Biaya", score: macroSummary.avgDimensions.costEfficiency },
    { dim: "Kualitas", score: macroSummary.avgDimensions.productQuality },
    { dim: "Pasar", score: macroSummary.avgDimensions.marketAcceptance },
  ];

  const analitikTabs: { id: "macro" | "eval" | "mce" | "model"; label: string }[] = [
    ...(canViewMacro ? [{ id: "macro" as const, label: "Ringkasan Ekosistem" }] : []),
    ...(canEditNpdPerf ? [{ id: "eval" as const, label: "Evaluasi Kinerja Proyek" }] : []),
    { id: "mce", label: "Survei Kolaborasi (MCE)" },
    ...(canViewMacro ? [{ id: "model" as const, label: "Referensi Model Riset" }] : []),
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DropdownNav
          prefix="Menu Analitik"
          value={tab}
          options={analitikTabs}
          onChange={setTab}
        />

        {(canViewMacro || canEditNpdPerf) && (
          <div className="no-print flex flex-wrap items-center gap-2">
            {canViewMacro && Array.isArray(pilotDataset) && pilotDataset.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const header = [
                    "projectCode",
                    "title",
                    "sector",
                    "status",
                    "currentStageNo",
                    "ideaCount",
                    "timeToMarketDays",
                    "scoreTimeToMarket",
                    "scoreCostEfficiency",
                    "scoreProductQuality",
                    "scoreMarketAcceptance",
                    "overallNpdScore",
                    "mceAvgIndex",
                    "hasInnovationCert",
                  ];
                  const rows = pilotDataset.map((r: Record<string, unknown>) =>
                    header.map((k) => `"${String(r[k] ?? "").replace(/"/g, '""')}"`).join(",")
                  );
                  const csv = [header.join(","), ...rows].join("\n");
                  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "sim-npd-pilot-test-dataset.csv";
                  a.click();
                  URL.revokeObjectURL(url);
                  onNotify("Dataset Pilot Test & Triangulasi berhasil diunduh (CSV).", "success");
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1D63ED] px-4 py-2 text-xs font-bold text-white hover:bg-[#154BB8]"
              >
                <Download className="h-4 w-4" /> Unduh CSV Pilot Test
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-bold text-[#1D63ED] hover:bg-[#F8FAFC]"
            >
              <Printer className="h-4 w-4" /> Cetak PDF
            </button>
          </div>
        )}
      </div>

      {/* TAB: MACRO ECOSYSTEM (PEMERINTAH & AKADEMISI) */}
      {tab === "macro" && canViewMacro && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
              <div className="text-xs text-[#64748B]">Total Proyek</div>
              <div className="font-mono-num mt-1 text-2xl font-extrabold text-[#1D63ED]">
                {macroSummary.totalProjects}
              </div>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
              <div className="text-xs text-[#64748B]">Skor Kinerja NPD</div>
              <div className="font-mono-num mt-1 text-2xl font-extrabold text-[#1D63ED]">
                {macroSummary.avgDimensions.overallNpdScore} / 5
              </div>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
              <div className="text-xs text-[#64748B]">Indeks MCE</div>
              <div className="font-mono-num mt-1 text-2xl font-extrabold text-[#15803D]">
                {macroSummary.mceDimensions.avgIndex} / 5
              </div>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
              <div className="text-xs text-[#64748B]">Responden MCE</div>
              <div className="font-mono-num mt-1 text-2xl font-extrabold text-[#154BB8]">
                {macroSummary.mceDimensions.respondentCount}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
                <BarChart3 className="h-4 w-4 text-[#D9AC00]" />
                <span>Proyek per Tahapan</span>
              </div>
              <div className="mt-3 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={macroSummary.stageCounts}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="completedCount" name="Selesai" fill="#1D63ED" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="activeCount" name="Berjalan" fill="#F2C200" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
              <div className="text-sm font-bold text-[#1D63ED]">4 Dimensi Kinerja NPD</div>
              <div className="mt-3 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#E2E8F0" />
                    <PolarAngleAxis dataKey="dim" tick={{ fontSize: 11 }} />
                    <PolarRadiusAxis domain={[0, 5]} tick={{ fontSize: 10 }} />
                    <Radar dataKey="score" stroke="#1D63ED" fill="#F2C200" fillOpacity={0.55} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: EVALUASI KINERJA PROYEK (KHUSUS UMKM) */}
      {tab === "eval" && canEditNpdPerf && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <h3 className="text-sm font-bold text-[#1D63ED]">Input Kinerja Proyek NPD</h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
              <select
                value={evalProjectId}
                onChange={(e) => setEvalProjectId(e.target.value)}
                className="col-span-2 rounded-lg border border-[#E2E8F0] px-3 py-2"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.projectCode} — {p.title}
                  </option>
                ))}
              </select>
              <div>
                <label className="text-[#64748B]">Durasi (Hari)</label>
                <input
                  type="number"
                  value={ttmDays}
                  onChange={(e) => setTtmDays(e.target.value)}
                  className="font-mono-num mt-1 w-full rounded border border-[#E2E8F0] px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-[#64748B]">Kecepatan (1–5)</label>
                <input
                  type="number"
                  step="0.1"
                  max="5"
                  min="1"
                  value={sTtm}
                  onChange={(e) => setSTtm(e.target.value)}
                  className="font-mono-num mt-1 w-full rounded border border-[#E2E8F0] px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-[#64748B]">Efisiensi Biaya (1–5)</label>
                <input
                  type="number"
                  step="0.1"
                  max="5"
                  min="1"
                  value={sCost}
                  onChange={(e) => setSCost(e.target.value)}
                  className="font-mono-num mt-1 w-full rounded border border-[#E2E8F0] px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-[#64748B]">Kualitas (1–5)</label>
                <input
                  type="number"
                  step="0.1"
                  max="5"
                  min="1"
                  value={sQual}
                  onChange={(e) => setSQual(e.target.value)}
                  className="font-mono-num mt-1 w-full rounded border border-[#E2E8F0] px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-[#64748B]">Penerimaan Pasar (1–5)</label>
                <input
                  type="number"
                  step="0.1"
                  max="5"
                  min="1"
                  value={sMkt}
                  onChange={(e) => setSMkt(e.target.value)}
                  className="font-mono-num mt-1 w-full rounded border border-[#E2E8F0] px-2.5 py-1.5"
                />
              </div>
              <input
                value={evalNotes}
                onChange={(e) => setEvalNotes(e.target.value)}
                placeholder="Catatan singkat..."
                className="col-span-2 rounded border border-[#E2E8F0] px-2.5 py-1.5"
              />
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch("/api/analytics", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      projectId: evalProjectId,
                      timeToMarketDays: ttmDays,
                      scoreTimeToMarket: sTtm,
                      scoreCostEfficiency: sCost,
                      scoreProductQuality: sQual,
                      scoreMarketAcceptance: sMkt,
                      summaryNotes: evalNotes,
                    }),
                  });
                  const json = await res.json();
                  if (!res.ok) return onNotify(json.error, "error");
                  onNotify("Evaluasi kinerja tersimpan.", "success");
                  load();
                }}
                className="col-span-2 rounded-xl bg-[#1D63ED] py-2.5 font-bold text-white"
              >
                Simpan Evaluasi
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <h3 className="text-sm font-bold text-[#1D63ED]">Rekap Skor Proyek</h3>
            <div className="mt-3 space-y-2 text-xs">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {projectMetrics.map((m: any) => (
                <div key={m.id} className="rounded-xl border border-[#E2E8F0] p-3">
                  <div className="flex justify-between font-bold text-[#1D63ED]">
                    <span>{m.project?.projectCode}</span>
                    <span className="font-mono-num">{m.overallNpdScore} / 5.0</span>
                  </div>
                  <div className="mt-1 text-[#475569]">{m.project?.title}</div>
                  <div className="font-mono-num mt-1 text-[11px] text-[#64748B]">
                    Durasi: {m.timeToMarketDays} hari · Indeks MCE: {m.mceAvgIndex}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: SURVEI MCE (5 STAKEHOLDER) */}
      {tab === "mce" && (() => {
        const isMceLocked = Boolean(mceProjectId && submittedMceProjectIds.includes(mceProjectId));
        const displayedScores = isMceLocked && savedMceMap[mceProjectId] ? savedMceMap[mceProjectId] : mceScores;
        const hasOtherUnlocked = projects.some((p) => !submittedMceProjectIds.includes(p.id));
        return (
          <div className="max-w-2xl rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1D63ED]">Survei Pengalaman Kolaborasi (MCE)</h3>
              {isMceLocked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold text-[#15803D]">
                  <Lock className="h-3 w-3" /> Sudah Terkirim & Terkunci
                </span>
              )}
            </div>

            <div className="mt-3 space-y-2.5 text-xs">
              <select
                value={mceProjectId}
                onChange={(e) => setMceProjectId(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-medium"
              >
                {projects.map((p) => {
                  const locked = submittedMceProjectIds.includes(p.id);
                  return (
                    <option key={p.id} value={p.id}>
                      {p.projectCode} — {p.title} {locked ? "(✓ Sudah Diisi / Terkunci)" : "(Belum Diisi)"}
                    </option>
                  );
                })}
              </select>

              {isMceLocked && (
                <div className="rounded-xl bg-[#EFF6FF] p-3 text-xs text-[#1D63ED]">
                  Anda sudah mengirimkan survei MCE untuk proyek ini sehingga tidak dapat dikirim ulang.{" "}
                  {hasOtherUnlocked
                    ? "Silakan pilih proyek lain pada daftar di atas untuk mengisi survei proyek lainnya."
                    : "Seluruh proyek Anda pada survei ini telah terisi."}
                </div>
              )}

              {MCE_ITEMS.map((item) => (
                <div
                  key={item.key}
                  className="flex flex-col justify-between gap-2 rounded-xl bg-[#F8FAFC] p-3 sm:flex-row sm:items-center"
                >
                  <span className="text-xs font-medium text-[#0F172A]">{item.label}</span>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        disabled={isMceLocked}
                        onClick={() => setMceScores({ ...mceScores, [item.key]: n })}
                        className={`h-8 w-8 rounded-lg font-bold transition ${
                          displayedScores[item.key] === n
                            ? isMceLocked
                              ? "bg-[#15803D] text-white"
                              : "bg-[#1D63ED] text-white"
                            : "border border-[#E2E8F0] bg-white text-[#64748B] disabled:opacity-50"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              {isMceLocked ? (
                <button
                  type="button"
                  disabled
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#DCFCE7] py-2.5 font-bold text-[#15803D]"
                >
                  <Lock className="h-3.5 w-3.5" /> Survei Terkunci (Tersimpan Permanen)
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submittingMce || !mceProjectId}
                  onClick={async () => {
                    setSubmittingMce(true);
                    try {
                      const res = await fetch("/api/feedback", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          projectId: mceProjectId,
                          feedbackType: "MCE_SURVEY",
                          rating: 5,
                          answers: mceScores,
                        }),
                      });
                      const json = await res.json();
                      if (!res.ok) return onNotify(json.error, "error");
                      onNotify("Survei MCE tersimpan & terkunci untuk proyek ini.", "success");
                      await load();
                    } finally {
                      setSubmittingMce(false);
                    }
                  }}
                  className="w-full rounded-full bg-[#1D63ED] py-2.5 font-bold text-white hover:bg-[#154BB8] disabled:opacity-60"
                >
                  {submittingMce ? "Menyimpan..." : "Kirim Survei"}
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* TAB: MODEL RISET PLS-SEM, KLASTER R&D & H1-H6 (KHUSUS AKADEMISI & PEMERINTAH) */}
      {tab === "model" && canViewMacro && (
        <div className="space-y-4">
          {/* Klasterisasi Inovasi & R&D */}
          {Array.isArray(innovationClusters) && innovationClusters.length > 0 && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
              <h3 className="text-sm font-bold text-[#1D63ED]">
                Klasterisasi Inovasi & Analisis R&D Ekosistem
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {innovationClusters.map((c: any) => (
                  <div
                    key={c.sourceType}
                    className="rounded-2xl border border-[#DCE3EE] bg-[#F8FAFC] p-3.5 text-xs"
                  >
                    <div className="font-mono-num text-[10px] font-bold uppercase text-[#1D63ED]">
                      {c.sourceType}
                    </div>
                    <div className="font-mono-num mt-1 text-xl font-extrabold text-[#0F172A]">
                      {c.totalIdeas} Ide
                    </div>
                    <div className="mt-1 text-[11px] text-[#475569]">
                      Lolos: <strong>{c.approvedIdeas}</strong> · R&D:{" "}
                      <strong className="font-mono-num">{c.avgRdScore}/5</strong> · Skor:{" "}
                      <strong className="font-mono-num">{c.avgWeightedScore}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Model Teoritis H1-H6 & Indikator Tabel 2-4 Disertasi */}
          {modelStructure && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
              <h3 className="text-sm font-bold text-[#1D63ED]">
                Model Teoritis Disertasi (H1–H6) & Indikator Operasional
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#1D63ED]">
                      <th className="p-2.5">Jalur / Kode</th>
                      <th className="p-2.5">Variabel / Konstruk</th>
                      <th className="p-2.5">Indikator Operasional (Tabel 2–4)</th>
                      <th className="p-2.5">Realisasi Fitur di SIM-NPD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {modelStructure.hypotheses.map((h: any) => (
                      <tr key={h.code} className="border-b border-[#E2E8F0]/60">
                        <td className="font-mono-num p-2.5 font-bold text-[#1D63ED]">
                          {h.code} ({h.tableCode})
                        </td>
                        <td className="p-2.5 font-semibold text-[#0F172A]">{h.construct}</td>
                        <td className="p-2.5 text-[#475569]">{h.indicators.join(", ")}</td>
                        <td className="p-2.5 text-[#0F172A]">{h.platformFeature}</td>
                      </tr>
                    ))}
                    <tr className="border-b border-[#E2E8F0]/60 bg-[#EFF6FF]/40">
                      <td className="font-mono-num p-2.5 font-bold text-[#1D63ED]">
                        Mediasi ({modelStructure.mediation.code})
                      </td>
                      <td className="p-2.5 font-semibold text-[#0F172A]">
                        {modelStructure.mediation.construct}
                      </td>
                      <td className="p-2.5 text-[#475569]">
                        {modelStructure.mediation.indicators.join(", ")}
                      </td>
                      <td className="p-2.5 text-[#0F172A]">
                        Ruang Kolaborasi 5 Aktor, Stage-Gate 1–7, Survei MCE
                      </td>
                    </tr>
                    <tr className="bg-[#DCFCE7]/30">
                      <td className="font-mono-num p-2.5 font-bold text-[#15803D]">
                        {modelStructure.dependent.code}
                      </td>
                      <td className="p-2.5 font-semibold text-[#0F172A]">
                        {modelStructure.dependent.construct}
                      </td>
                      <td className="p-2.5 text-[#475569]">
                        {modelStructure.dependent.indicators.join(", ")}
                      </td>
                      <td className="p-2.5 text-[#0F172A]">
                        Evaluasi 4 Dimensi NPD, Sertifikat TTE Peluncuran, Rekap SmartPLS
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
            <h3 className="text-sm font-bold text-[#1D63ED]">
              Referensi Model Empiris (PLS-SEM & DEMATEL)
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#1D63ED]">
                    <th className="p-2.5">Aktor</th>
                    <th className="p-2.5">β Langsung</th>
                    <th className="p-2.5">t (p)</th>
                    <th className="p-2.5">DEMATEL (D+R / D−R)</th>
                    <th className="p-2.5">Kelompok</th>
                  </tr>
                </thead>
                <tbody>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {empiricalReference.stakeholders.map((s: any) => (
                    <tr key={s.code} className="border-b border-[#E2E8F0]/60">
                      <td className="p-2.5 font-bold text-[#0F172A]">
                        {s.code} · {s.role}
                      </td>
                      <td className="font-mono-num p-2.5">{s.betaDirect.toFixed(3)}</td>
                      <td className="font-mono-num p-2.5">
                        {s.tStat.toFixed(3)} ({s.pValue})
                      </td>
                      <td className="font-mono-num p-2.5">
                        {s.dematelDPlusR.toFixed(3)} /{" "}
                        {s.dematelDMinusR > 0
                          ? `+${s.dematelDMinusR.toFixed(3)}`
                          : s.dematelDMinusR.toFixed(3)}
                      </td>
                      <td className="p-2.5">{s.dematelGroup}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 rounded-xl bg-[#FEF8D6] p-3 text-xs text-[#1D63ED]">
              {empiricalReference.methodologicalNote}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 9. KONSOL PEMERINTAH [Adm]
// ============================================================================
export function GovAdminView({
  initialSection,
  onNotify,
}: {
  initialSection?: "verify" | "certs" | "master" | "broadcast" | "audit";
  onNotify: NotifyFn;
}) {
  const [section, setSection] = useState(initialSection || "verify");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [users, setUsers] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [certRecords, setCertRecords] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<InnovationCertificateData[]>([]);
  const [activeCertificate, setActiveCertificate] = useState<InnovationCertificateData | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [masterItems, setMasterItems] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [logs, setLogs] = useState<any[]>([]);
  const [alertCount, setAlertCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({});

  const [mdCat, setMdCat] = useState("SECTOR");
  const [mdCode, setMdCode] = useState("");
  const [mdLabel, setMdLabel] = useState("");

  const [bcTitle, setBcTitle] = useState("");
  const [bcContent, setBcContent] = useState("");

  useEffect(() => {
    if (initialSection) setSection(initialSection);
  }, [initialSection]);

  const load = useCallback(async () => {
    const [r1, r2, r3, r4, r5] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/admin/master-data"),
      fetch(`/api/admin/audit-logs?statusFilter=${statusFilter}`),
      fetch("/api/admin/certifications"),
      fetch("/api/certificates"),
    ]);
    if (r1.ok) setUsers((await r1.json()).users || []);
    if (r2.ok) setMasterItems((await r2.json()).items || []);
    if (r3.ok) {
      const lJson = await r3.json();
      setLogs(lJson.logs || []);
      setAlertCount(lJson.alertCount || 0);
    }
    if (r4.ok) setCertRecords((await r4.json()).records || []);
    if (r5.ok) setCertificates((await r5.json()).certificates || []);
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const pendingUsers = users.filter((u) => u.status === "PENDING_VERIFICATION");
  const pendingCerts = certRecords.filter(
    (c) => c.recordType !== "INNOVATION_CERTIFICATE" && c.resultStatus === "PENDING"
  );

  const govTabs: { id: "verify" | "certs" | "master" | "broadcast" | "audit"; label: string }[] = [
    { id: "verify", label: `Verifikasi Akun (${pendingUsers.length})` },
    { id: "certs", label: `Verifikasi Izin & TTE (${pendingCerts.length})` },
    { id: "master", label: "Peran & Master Data" },
    { id: "broadcast", label: "Broadcast" },
    { id: "audit", label: `Audit Log (${alertCount} Alert)` },
  ];

  return (
    <div className="space-y-4">
      <DropdownNav
        prefix="Tata Kelola [Adm]"
        value={section}
        options={govTabs}
        onChange={setSection}
      />

      {section === "certs" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
              <ShieldCheck className="h-4 w-4 text-[#D9AC00]" />
              <span>Verifikasi Regulasi Halal / SNI / Izin Edar Lintas Proyek</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {certRecords.filter((c) => c.recordType !== "INNOVATION_CERTIFICATE").length === 0 ? (
                <div className="rounded-xl bg-[#F8FAFC] p-4 text-xs text-[#64748B]">
                  Belum ada pengajuan sertifikasi regulasi.
                </div>
              ) : (
                certRecords
                  .filter((c) => c.recordType !== "INNOVATION_CERTIFICATE")
                  .map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-[#E2E8F0] p-3.5 text-xs sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-num font-bold text-[#1D63ED]">
                            {c.project?.projectCode}
                          </span>
                          <span className="font-bold text-[#0F172A]">{c.title}</span>
                          <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1D63ED]">
                            {c.recordType}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              c.resultStatus === "PASSED"
                                ? "bg-[#DCFCE7] text-[#15803D]"
                                : c.resultStatus === "FAILED"
                                  ? "bg-[#FEE2E2] text-[#B91C1C]"
                                  : "bg-[#FEF8D6] text-[#B45309]"
                            }`}
                          >
                            {c.resultStatus}
                          </span>
                        </div>
                        <div className="mt-1 text-[#64748B]">
                          {c.project?.owner?.umkmProfile?.businessName || c.project?.owner?.fullName}
                          {c.certificateRef ? ` · Ref: ${c.certificateRef}` : ""}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch("/api/admin/certifications", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ recordId: c.id, resultStatus: "PASSED" }),
                            });
                            if (res.ok) {
                              onNotify("Dokumen izin disetujui (PASSED).", "success");
                              load();
                            }
                          }}
                          className="rounded-lg bg-[#15803D] px-3 py-1.5 text-[11px] font-bold text-white"
                        >
                          Setujui (PASSED)
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch("/api/admin/certifications", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ recordId: c.id, resultStatus: "FAILED" }),
                            });
                            if (res.ok) {
                              onNotify("Dokumen izin ditandai perlu revisi.", "success");
                              load();
                            }
                          }}
                          className="rounded-lg bg-[#B91C1C] px-3 py-1.5 text-[11px] font-bold text-white"
                        >
                          Tolak
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
              <Award className="h-4 w-4 text-[#D9AC00]" />
              <span>Sertifikat Peluncuran & Inovasi Ber-TTE Daerah Terbit ({certificates.length})</span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {certificates.map((cert) => (
                <div
                  key={cert.certificateNumber}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#DCE3EE] bg-[#F8FAFC] p-3 text-xs"
                >
                  <div>
                    <div className="font-mono-num font-bold text-[#063063]">
                      {cert.certificateNumber}
                    </div>
                    <div className="font-semibold text-[#0F172A]">{cert.productTitle}</div>
                    <div className="text-[11px] text-[#64748B]">{cert.businessName}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveCertificate(cert)}
                    className="shrink-0 rounded-full bg-[#1D63ED] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#154BB8]"
                  >
                    Lihat TTE (PDF)
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === "verify" && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[#1D63ED]">Verifikasi Legalitas Akun</h3>
          <div className="mt-3 space-y-2.5">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-[#E2E8F0] p-3.5 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#0F172A]">{u.fullName}</span>
                    <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1D63ED]">
                      {u.roleCode}
                    </span>
                    <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-bold">
                      {u.status}
                    </span>
                  </div>
                  <div className="mt-1 text-[#64748B]">
                    {u.email}
                    {u.umkmProfile && ` · NIB ${u.umkmProfile.nibNumber}`}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {u.status === "PENDING_VERIFICATION" && (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch("/api/admin/users", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ userId: u.id, action: "APPROVE" }),
                          });
                          if (res.ok) {
                            onNotify(`${u.email} disetujui.`, "success");
                            load();
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#15803D] px-3 py-1.5 font-bold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Setujui
                      </button>
                      <input
                        value={rejectReason[u.id] || ""}
                        onChange={(e) =>
                          setRejectReason({ ...rejectReason, [u.id]: e.target.value })
                        }
                        placeholder="Alasan tolak..."
                        className="rounded border border-[#E2E8F0] px-2 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch("/api/admin/users", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              userId: u.id,
                              action: "REJECT",
                              reason: rejectReason[u.id],
                            }),
                          });
                          const json = await res.json();
                          if (!res.ok) return onNotify(json.error, "error");
                          onNotify(`${u.email} ditolak.`, "success");
                          load();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#B91C1C] px-3 py-1.5 font-bold text-white"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Tolak
                      </button>
                    </>
                  )}
                  {u.status === "ACTIVE" && !u.isPlatformAdmin && (
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/users", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ userId: u.id, action: "SUSPEND" }),
                        });
                        onNotify(`${u.email} disuspend.`, "success");
                        load();
                      }}
                      className="rounded border border-[#B91C1C] px-2.5 py-1 text-[11px] font-bold text-[#B91C1C]"
                    >
                      Suspend
                    </button>
                  )}
                  {u.status === "SUSPENDED" && (
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/users", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ userId: u.id, action: "ACTIVATE" }),
                        });
                        onNotify(`${u.email} diaktifkan.`, "success");
                        load();
                      }}
                      className="rounded bg-[#1D63ED] px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      Aktifkan
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === "master" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
              <ShieldCheck className="h-4 w-4 text-[#D9AC00]" />
              <span>5 Peran Stakeholder</span>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              {OFFICIAL_ROLES.map((r) => (
                <div key={r.code} className="rounded-xl border border-[#E2E8F0] p-3">
                  <div className="font-bold text-[#1D63ED]">{r.name}</div>
                  <div className="font-mono-num text-[11px] text-[#64748B]">{r.code}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <div className="text-sm font-bold text-[#1D63ED]">Master Data</div>
            <div className="mt-3 flex flex-wrap gap-2">
              <select
                value={mdCat}
                onChange={(e) => setMdCat(e.target.value)}
                className="rounded border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
              >
                <option value="SECTOR">SECTOR</option>
                <option value="REGULATION">REGULATION</option>
                <option value="UNIT">UNIT</option>
              </select>
              <input
                value={mdCode}
                onChange={(e) => setMdCode(e.target.value)}
                placeholder="Kode"
                className="w-24 rounded border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
              />
              <input
                value={mdLabel}
                onChange={(e) => setMdLabel(e.target.value)}
                placeholder="Label"
                className="flex-1 rounded border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch("/api/admin/master-data", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ category: mdCat, code: mdCode, label: mdLabel }),
                  });
                  if (!res.ok) return onNotify("Gagal tambah", "error");
                  onNotify("Ditambahkan.", "success");
                  setMdCode("");
                  setMdLabel("");
                  load();
                }}
                className="rounded bg-[#1D63ED] px-3 py-1.5 text-xs font-bold text-white"
              >
                Tambah
              </button>
            </div>
            <div className="mt-3 max-h-72 space-y-1.5 overflow-y-auto text-xs">
              {masterItems.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2"
                >
                  <span>
                    <strong className="text-[#1D63ED]">{m.category}</strong> · {m.label}
                  </span>
                  <span className="font-mono-num text-[11px] text-[#64748B]">{m.code}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === "broadcast" && (
        <div className="max-w-2xl rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
            <Megaphone className="h-4 w-4 text-[#D9AC00]" />
            <span>Kirim Pengumuman Massal</span>
          </div>
          <div className="mt-3 space-y-3">
            <input
              value={bcTitle}
              onChange={(e) => setBcTitle(e.target.value)}
              placeholder="Judul pengumuman..."
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
            <textarea
              value={bcContent}
              onChange={(e) => setBcContent(e.target.value)}
              placeholder="Isi pesan..."
              rows={3}
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                const res = await fetch("/api/policies", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    category: "BROADCAST",
                    title: bcTitle,
                    content: bcContent,
                    isPinned: true,
                  }),
                });
                if (!res.ok) return onNotify("Gagal kirim", "error");
                onNotify("Broadcast terkirim.", "success");
                setBcTitle("");
                setBcContent("");
              }}
              className="rounded-xl bg-[#1D63ED] px-4 py-2 text-xs font-bold text-white"
            >
              Kirim Broadcast
            </button>
          </div>
        </div>
      )}

      {section === "audit" && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1D63ED]">
              <FileText className="h-4 w-4" />
              <span>Log Aktivitas & Keamanan (Read-Only)</span>
            </div>
            <div className="flex gap-1.5">
              {[
                { val: "ALL", label: "Semua" },
                { val: "ALERT", label: `Alert 403/409 (${alertCount})` },
                { val: "200", label: "Sukses" },
              ].map((f) => (
                <button
                  key={f.val}
                  type="button"
                  onClick={() => setStatusFilter(f.val)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    statusFilter === f.val
                      ? "bg-[#1D63ED] text-white"
                      : "border border-[#E2E8F0] bg-white text-[#475569]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#1D63ED]">
                  <th className="p-2">Waktu</th>
                  <th className="p-2">Peran</th>
                  <th className="p-2">Aksi</th>
                  <th className="p-2">HTTP</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => {
                  const isAlert = l.httpStatus === 403 || l.httpStatus === 409;
                  return (
                    <tr
                      key={l.id}
                      className={`border-b border-[#E2E8F0]/60 ${
                        isAlert ? "bg-[#FEE2E2]/40" : ""
                      }`}
                    >
                      <td className="font-mono-num p-2 text-[11px] text-[#64748B]">
                        {new Date(l.createdAt).toLocaleString("id-ID")}
                      </td>
                      <td className="p-2 font-semibold">{l.actorRole || "SYSTEM"}</td>
                      <td className="font-mono-num p-2 font-bold text-[#1D63ED]">
                        {isAlert && (
                          <AlertOctagon className="mr-1 inline h-3.5 w-3.5 text-[#B91C1C]" />
                        )}
                        {l.action}
                      </td>
                      <td className="font-mono-num p-2">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            isAlert
                              ? "bg-[#B91C1C] text-white"
                              : "bg-[#DCFCE7] text-[#15803D]"
                          }`}
                        >
                          {l.httpStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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

export { FolderKanban };
