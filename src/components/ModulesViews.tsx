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

interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  roleCode: RoleCode;
  isPlatformAdmin: boolean;
}

type NotifyFn = (msg: string, type?: "success" | "error") => void;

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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">
          Direktori Mitra Kolaborasi
        </h2>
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
              className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                roleFilter === f.id
                  ? "bg-[#1D63ED] text-white"
                  : "border border-[#E2E8F0] bg-white text-[#475569]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {currentUser.roleCode === "ROLE_UMKM" && myProjects.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white p-3 text-xs">
          <span className="font-bold text-[#1D63ED]">Undang ke proyek:</span>
          <select
            value={targetProjectId}
            onChange={(e) => setTargetProjectId(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] px-3 py-1.5"
          >
            {myProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.projectCode} — {p.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {partners.map((pt) => (
          <div key={pt.id} className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 text-xs">
            <div>
              <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1D63ED]">
                {pt.role.name}
              </span>
              <div className="mt-2 text-sm font-bold text-[#0F172A]">{pt.fullName}</div>
              <div className="mt-0.5 font-medium text-[#154BB8]">
                {pt.stakeholderProfile?.institutionName}
              </div>
              <p className="mt-1 text-[#64748B]">
                {pt.stakeholderProfile?.expertiseOrCategory}
              </p>
              {pt.rawMaterials?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {pt.rawMaterials.map((m: { id: string; name: string }) => (
                    <span key={m.id} className="rounded bg-[#F8FAFC] px-2 py-0.5 text-[10px] text-[#475569]">
                      {m.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {currentUser.roleCode === "ROLE_UMKM" && targetProjectId && (
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch(`/api/projects/${targetProjectId}/members`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ userId: pt.id, raciCode: "R" }),
                  });
                  const json = await res.json();
                  if (!res.ok) return onNotify(json.error, "error");
                  onNotify(`Undangan dikirim ke ${pt.fullName}.`, "success");
                }}
                className="mt-3 w-full rounded-xl bg-[#1D63ED] py-2 font-bold text-white hover:bg-[#154BB8]"
              >
                Ajak Kolaborasi
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 1. PROJECTS LIST & CREATE PROJECT
// ============================================================================
export function ProjectsListView({
  currentUser,
  searchQuery = "",
  onSelectProject,
  onNotify,
}: {
  currentUser: CurrentUser;
  searchQuery?: string;
  onSelectProject: (id: string) => void;
  onNotify: NotifyFn;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [projects, setProjects] = useState<any[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [sector, setSector] = useState("Kerajinan Kulit & Fesyen");
  const [budget, setBudget] = useState("35000000");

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
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D63ED] px-4 py-2 text-xs font-bold text-white hover:bg-[#154BB8]"
          >
            <Plus className="h-4 w-4 text-[#F2C200]" /> Proyek Baru
          </button>
        )}
      </div>

      {showCreate && currentUser.roleCode === "ROLE_UMKM" && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nama produk baru..."
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
            />
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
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
              className="font-mono-num rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
            />
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Deskripsi singkat produk..."
              rows={2}
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm sm:col-span-2"
            />
          </div>
          <div className="mt-3">
            <button
              type="button"
              onClick={async () => {
                const res = await fetch("/api/projects", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ title, description: desc, sector, initialBudget: budget }),
                });
                const json = await res.json();
                if (!res.ok) return onNotify(json.error, "error");
                onNotify(`Proyek ${json.project.projectCode} dibuat.`, "success");
                setShowCreate(false);
                setTitle("");
                setDesc("");
                load();
              }}
              className="rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-semibold text-white"
            >
              Simpan Proyek
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <div
            key={p.id}
            onClick={() => onSelectProject(p.id)}
            className="cursor-pointer rounded-2xl border border-[#E2E8F0] bg-white p-4 transition hover:border-[#1D63ED]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-num rounded bg-[#1D63ED] px-2 py-0.5 text-[11px] font-bold text-white">
                {p.projectCode}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  p.status === "LAUNCHED"
                    ? "bg-[#DCFCE7] text-[#15803D]"
                    : p.status === "ARCHIVED"
                      ? "bg-[#FEE2E2] text-[#B91C1C]"
                      : "bg-[#EFF6FF] text-[#1D63ED]"
                }`}
              >
                {p.status} · T{p.currentStageNo}/7
              </span>
            </div>
            <h3 className="mt-2.5 text-sm font-bold text-[#0F172A] sm:text-base">{p.title}</h3>
            <p className="mt-1 line-clamp-2 text-xs text-[#64748B]">{p.description}</p>
            <div className="mt-3 flex items-center justify-between border-t border-[#E2E8F0] pt-2.5 text-[11px] text-[#64748B]">
              <span>{p.owner?.umkmProfile?.businessName || p.owner?.fullName}</span>
              <span className="font-bold text-[#1D63ED]">Buka →</span>
            </div>
          </div>
        ))}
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
}: {
  currentUser: CurrentUser;
  onNotify: NotifyFn;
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
      <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">
        Bank Ide, Co-Creation & Riset Tren
      </h2>

      {canCreateIdea && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              value={ideaTitle}
              onChange={(e) => setIdeaTitle(e.target.value)}
              placeholder="Judul ide produk atau riset tren..."
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs sm:col-span-2"
            />
            <select
              value={ideaSource}
              onChange={(e) => setIdeaSource(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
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
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs sm:col-span-3"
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
              onNotify("Ide tersimpan.", "success");
              setIdeaTitle("");
              setIdeaDesc("");
              load();
            }}
            className="mt-2.5 rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            Kirim Ide
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {ideas.map((i) => (
          <div key={i.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-[#0F172A]">
                <Lightbulb className="h-4 w-4 shrink-0 text-[#D9AC00]" />
                <span>{i.title}</span>
              </div>
              <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1D63ED]">
                {i.sourceType}
              </span>
            </div>
            <p className="mt-1.5 text-[#475569]">{i.description}</p>
            <div className="mt-2 text-[11px] text-[#64748B]">Oleh: {i.author?.fullName}</div>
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
  const [matName, setMatName] = useState("");
  const [matCat, setMatCat] = useState("Kulit Jadi");
  const [matSpec, setMatSpec] = useState("");
  const [matUnit, setMatUnit] = useState("sqft");
  const [matPrice, setMatPrice] = useState("40000");

  const load = useCallback(async () => {
    const mine = currentUser.roleCode === "ROLE_SUPPLIER" ? "?mine=true" : "";
    const res = await fetch(`/api/materials${mine}`);
    if (res.ok) setMaterials((await res.json()).materials || []);
  }, [currentUser.roleCode]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">
        {currentUser.roleCode === "ROLE_SUPPLIER" ? "Katalog Material Saya" : "Katalog Bahan Baku"}
      </h2>

      {currentUser.roleCode === "ROLE_SUPPLIER" && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <input
              value={matName}
              onChange={(e) => setMatName(e.target.value)}
              placeholder="Nama material..."
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs sm:col-span-2"
            />
            <input
              value={matUnit}
              onChange={(e) => setMatUnit(e.target.value)}
              placeholder="Satuan (sqft/pcs)"
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
            <input
              type="number"
              value={matPrice}
              onChange={(e) => setMatPrice(e.target.value)}
              placeholder="Harga estimasi"
              className="font-mono-num rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            />
            <input
              value={matSpec}
              onChange={(e) => setMatSpec(e.target.value)}
              placeholder="Spesifikasi singkat..."
              className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs sm:col-span-3"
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
              className="rounded-lg bg-[#1D63ED] px-4 py-2 text-xs font-bold text-white"
            >
              Tambah Material
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {materials.map((m) => (
          <div key={m.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono-num font-bold text-[#1D63ED]">{m.materialCode}</span>
              <span className="rounded bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#15803D]">
                {m.stockStatus}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
              <Package className="h-4 w-4 text-[#D9AC00]" />
              <span>{m.name}</span>
            </div>
            <p className="mt-1 text-[#475569]">{m.specifications}</p>
            <div className="font-mono-num mt-2.5 flex justify-between border-t border-[#E2E8F0] pt-2 font-semibold text-[#1D63ED]">
              <span>
                Rp {Number(m.unitPriceEst).toLocaleString("id-ID")} / {m.unit}
              </span>
              <span>MOQ {m.minOrderQty}</span>
            </div>
          </div>
        ))}
      </div>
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
  const [ratingMap, setRatingMap] = useState<Record<string, number>>({});
  const [buyMap, setBuyMap] = useState<Record<string, boolean>>({});
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/feedback").then(async (res) => {
      if (res.ok) setOpenTests((await res.json()).openTests || []);
    });
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-[#1D63ED] sm:text-xl">
        Survei Uji Konsep & Uji Pasar
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {openTests.map((t) => (
          <div key={t.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-num text-xs font-bold text-[#1D63ED]">
                {t.project?.projectCode}
              </span>
              <div className="flex items-center gap-2">
                {onSelectProject && (
                  <button
                    type="button"
                    onClick={() => onSelectProject(t.projectId)}
                    className="rounded bg-[#1D63ED] px-2.5 py-0.5 text-[10px] font-bold text-white"
                  >
                    Buka Co-Creation
                  </button>
                )}
                <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1D63ED]">
                  {t.testType === "MARKET_TEST" ? "Uji Pasar" : "Uji Konsep"}
                </span>
              </div>
            </div>
            <h3 className="mt-2 text-sm font-bold text-[#0F172A]">{t.title}</h3>
            <p className="mt-1 text-xs text-[#475569]">{t.description}</p>
            <div className="mt-3 space-y-2.5 border-t border-[#E2E8F0] pt-3 text-xs">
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
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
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
                  onNotify("Respons survei tersimpan.", "success");
                  setCommentMap({ ...commentMap, [t.id]: "" });
                }}
                className="w-full rounded-xl bg-[#1D63ED] py-2.5 text-xs font-bold text-white"
              >
                Kirim Survei
              </button>
            </div>
          </div>
        ))}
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
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const [r1, r2] = await Promise.all([fetch("/api/feedback"), fetch("/api/projects")]);
    if (r1.ok) {
      setReviews(
        ((await r1.json()).feedbacks || []).filter(
          (f: { feedbackType: string }) => f.feedbackType === "POST_LAUNCH_REVIEW"
        )
      );
    }
    if (r2.ok) {
      setLaunchedProjects(
        ((await r2.json()).projects || []).filter((p: { status: string }) => p.status === "LAUNCHED")
      );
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
          <div key={p.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
              Dirilis · {p.projectCode}
            </span>
            <h3 className="mt-2 text-base font-bold text-[#0F172A]">{p.title}</h3>
            <p className="mt-1 text-xs text-[#475569]">{p.description}</p>
            {currentUser.roleCode === "ROLE_KONSUMEN" && (
              <div className="mt-3 flex gap-2 border-t border-[#E2E8F0] pt-3">
                <input
                  value={commentMap[p.id] || ""}
                  onChange={(e) => setCommentMap({ ...commentMap, [p.id]: e.target.value })}
                  placeholder="Tulis ulasan..."
                  className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs"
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
                  className="rounded-lg bg-[#1D63ED] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Kirim
                </button>
              </div>
            )}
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
  const [mceScores, setMceScores] = useState<Record<string, number>>({
    coordination: 5,
    communication: 5,
    trust: 4,
    knowledge_sharing: 5,
    satisfaction: 5,
  });

  const load = useCallback(async () => {
    const [r1, r2] = await Promise.all([fetch("/api/analytics"), fetch("/api/projects")]);
    if (r1.ok) setAnalytics(await r1.json());
    if (r2.ok) {
      const pList = (await r2.json()).projects || [];
      setProjects(pList);
      if (pList[0]) {
        setEvalProjectId((prev) => prev || pList[0].id);
        setMceProjectId((prev) => prev || pList[0].id);
      }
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

  const { macroSummary, projectMetrics, empiricalReference } = analytics;
  const radarData = [
    { dim: "Kecepatan", score: macroSummary.avgDimensions.timeToMarket },
    { dim: "Biaya", score: macroSummary.avgDimensions.costEfficiency },
    { dim: "Kualitas", score: macroSummary.avgDimensions.productQuality },
    { dim: "Pasar", score: macroSummary.avgDimensions.marketAcceptance },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {canViewMacro && (
            <button
              type="button"
              onClick={() => setTab("macro")}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                tab === "macro" ? "bg-[#1D63ED] text-white" : "bg-white text-[#475569] border border-[#E2E8F0]"
              }`}
            >
              Ringkasan Ekosistem
            </button>
          )}
          {canEditNpdPerf && (
            <button
              type="button"
              onClick={() => setTab("eval")}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                tab === "eval" ? "bg-[#1D63ED] text-white" : "bg-white text-[#475569] border border-[#E2E8F0]"
              }`}
            >
              Evaluasi Kinerja Proyek
            </button>
          )}
          <button
            type="button"
            onClick={() => setTab("mce")}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
              tab === "mce" ? "bg-[#1D63ED] text-white" : "bg-white text-[#475569] border border-[#E2E8F0]"
            }`}
          >
            Survei Kolaborasi (MCE)
          </button>
          {canViewMacro && (
            <button
              type="button"
              onClick={() => setTab("model")}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                tab === "model" ? "bg-[#1D63ED] text-white" : "bg-white text-[#475569] border border-[#E2E8F0]"
              }`}
            >
              Referensi Model Riset
            </button>
          )}
        </div>

        {(canViewMacro || canEditNpdPerf) && (
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-bold text-[#1D63ED]"
          >
            <Printer className="h-4 w-4" /> Cetak PDF
          </button>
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
      {tab === "mce" && (
        <div className="max-w-2xl rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[#1D63ED]">Survei Pengalaman Kolaborasi (MCE)</h3>
          <div className="mt-3 space-y-2.5 text-xs">
            <select
              value={mceProjectId}
              onChange={(e) => setMceProjectId(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.projectCode} — {p.title}
                </option>
              ))}
            </select>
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
                      onClick={() => setMceScores({ ...mceScores, [item.key]: n })}
                      className={`h-8 w-8 rounded-lg font-bold ${
                        mceScores[item.key] === n
                          ? "bg-[#1D63ED] text-white"
                          : "border border-[#E2E8F0] bg-white text-[#64748B]"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={async () => {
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
                onNotify("Survei MCE tersimpan.", "success");
                load();
              }}
              className="w-full rounded-xl bg-[#1D63ED] py-2.5 font-bold text-white"
            >
              Kirim Survei
            </button>
          </div>
        </div>
      )}

      {/* TAB: MODEL RISET PLS-SEM & DEMATEL (KHUSUS AKADEMISI & PEMERINTAH) */}
      {tab === "model" && canViewMacro && (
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
  initialSection?: "verify" | "master" | "broadcast" | "audit";
  onNotify: NotifyFn;
}) {
  const [section, setSection] = useState(initialSection || "verify");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [users, setUsers] = useState<any[]>([]);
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
    const [r1, r2, r3] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/admin/master-data"),
      fetch(`/api/admin/audit-logs?statusFilter=${statusFilter}`),
    ]);
    if (r1.ok) setUsers((await r1.json()).users || []);
    if (r2.ok) setMasterItems((await r2.json()).items || []);
    if (r3.ok) {
      const lJson = await r3.json();
      setLogs(lJson.logs || []);
      setAlertCount(lJson.alertCount || 0);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const pendingUsers = users.filter((u) => u.status === "PENDING_VERIFICATION");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "verify", label: `Verifikasi (${pendingUsers.length})` },
          { id: "master", label: "Peran & Master Data" },
          { id: "broadcast", label: "Broadcast" },
          { id: "audit", label: `Audit Log (${alertCount} Alert)` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id as "verify" | "master" | "broadcast" | "audit")}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
              section === tab.id
                ? "bg-[#1D63ED] text-white"
                : "border border-[#E2E8F0] bg-white text-[#1D63ED]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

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
    </div>
  );
}

export { FolderKanban };
