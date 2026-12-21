"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Home,
  FolderKanban,
  Lightbulb,
  Users,
  BarChart3,
  Bell,
  Search,
  LogOut,
  Menu,
  X,
  Repeat,
  CheckCircle2,
  AlertCircle,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
} from "lucide-react";
import { OFFICIAL_ROLES, type RoleCode } from "@/lib/constants";
import { ProjectWorkspace } from "./ProjectWorkspace";
import {
  RoleDashboardView,
  PartnerMatchmakingView,
  ProjectsListView,
  IdeasBankView,
  PoliciesIncentivesView,
  MaterialsCatalogView,
  SupplyForumView,
  SurveysView,
  ReleasedCatalogView,
  EventsView,
  AnalyticsAndMceView,
  GovAdminView,
} from "./ModulesViews";

type NavKey =
  | "home"
  | "projects"
  | "ideas_surveys"
  | "partners_catalog"
  | "impact_settings";

interface NavItem {
  key: NavKey;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
}

const CORE_MENU: NavItem[] = [
  { key: "home", label: "Beranda", shortLabel: "Beranda", icon: <Home className="h-4 w-4" /> },
  { key: "projects", label: "Proyek NPD", shortLabel: "Proyek", icon: <FolderKanban className="h-4 w-4" /> },
  { key: "ideas_surveys", label: "Ide & Survei", shortLabel: "Ide", icon: <Lightbulb className="h-4 w-4" /> },
  { key: "partners_catalog", label: "Mitra & Katalog", shortLabel: "Mitra", icon: <Users className="h-4 w-4" /> },
  { key: "impact_settings", label: "Dampak & Akun", shortLabel: "Akun", icon: <BarChart3 className="h-4 w-4" /> },
];

export function AppShell({ demoMode }: { demoMode: boolean }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [user, setUser] = useState<any>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [authTab, setAuthTab] = useState<"login" | "register">("login");

  const [loginEmail, setLoginEmail] = useState("umkm@demo.id");
  const [loginPass, setLoginPass] = useState("Demo1234!");
  const [regRole, setRegRole] = useState<RoleCode>("ROLE_UMKM");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regOrg, setRegOrg] = useState("");
  const [regDocNo, setRegDocNo] = useState("");

  const [activeNav, setActiveNav] = useState<NavKey>("home");
  const [ideasSubTab, setIdeasSubTab] = useState<"ideas" | "surveys">("ideas");
  const [partnersSubTab, setPartnersSubTab] = useState<
    "partners" | "materials" | "catalog" | "events" | "forum" | "policies"
  >("partners");
  const [impactSubTab, setImpactSubTab] = useState<"analytics" | "profile" | "admin">("analytics");

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [openCreateCounter, setOpenCreateCounter] = useState(0);
  const [prefillIdea, setPrefillIdea] = useState<{
    id: string;
    title: string;
    description: string;
  } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openSidebarGroup, setOpenSidebarGroup] = useState<string | null>("partners_catalog");
  const [openHeaderDropdown, setOpenHeaderDropdown] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [notifications, setNotifications] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [summaryStats, setSummaryStats] = useState<any>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const notify = useCallback((msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadSession = useCallback(async () => {
    setLoadingAuth(true);
    try {
      const res = await fetch("/api/auth/login");
      const json = await res.json();
      setUser(json.user || null);
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    const [r1, r2] = await Promise.all([fetch("/api/notifications"), fetch("/api/analytics")]);
    if (r1.ok) setNotifications((await r1.json()).notifications || []);
    if (r2.ok) setSummaryStats((await r2.json()).macroSummary || null);
  }, [user]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (user) loadNotifications();
  }, [user, loadNotifications]);

  async function handleDemoSwitch(email: string) {
    const res = await fetch("/api/auth/demo-switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || "Gagal ganti peran", "error");
      return;
    }
    await loadSession();
    setSelectedProjectId(null);
    setActiveNav("home");
    notify(`Masuk sebagai ${json.user.roleCode}`, "success");
  }

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FC]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1D63ED] border-t-transparent" />
      </div>
    );
  }

  // ============================================================================
  // MODERN COBALT BLUE & WHITE LOGIN SCREEN
  // ============================================================================
  if (!user) {
    return (
      <div className="grid min-h-screen grid-cols-1 bg-[#F4F7FC] lg:grid-cols-12">
        <div className="flex flex-col justify-between bg-gradient-to-br from-[#1D63ED] via-[#154BB8] to-[#0B193C] p-6 text-white sm:p-10 lg:col-span-6 lg:p-12">
          <div>
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 p-1.5 backdrop-blur-sm">
                <img
                  src="/uii-logo.svg"
                  alt="Logo Universitas Islam Indonesia"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#F2C200]">
                  Universitas Islam Indonesia
                </div>
                <div className="text-xs font-medium text-white/90">
                  Program Doktor Rekayasa Industri · FTI UII
                </div>
                <div className="mt-1 inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                  SIM-NPD UMKM
                </div>
              </div>
            </div>
            <h1 className="mt-6 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
              Platform Kolaborasi Produk Baru UMKM
            </h1>
            <p className="mt-3 max-w-md text-sm font-normal leading-relaxed text-white/80">
              Ruang kerja terpadu untuk UMKM, Akademisi, Pemasok, Konsumen, dan Pemerintah
              mengembangkan produk bersama.
            </p>
          </div>

          {demoMode && (
            <div className="mt-8 hidden rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md lg:block">
              <div className="text-xs font-semibold text-white/90">
                Shortcut Demo 5 Peran (1 Klik Masuk · Sandi: Demo1234!)
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {OFFICIAL_ROLES.map((r) => (
                  <button
                    key={r.code}
                    type="button"
                    onClick={() => handleDemoSwitch(r.demoEmail)}
                    className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-left transition hover:bg-white hover:text-[#1D63ED]"
                  >
                    <div className="text-xs font-semibold">{r.shortLabel}</div>
                    <div className="font-mono-num truncate text-[10px] opacity-75">
                      {r.demoEmail}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center p-6 lg:col-span-6 lg:p-12">
          <div className="w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-4 flex items-center gap-3 rounded-2xl bg-[#F8FAFC] px-3.5 py-2.5">
              <img
                src="/uii-logo.svg"
                alt="Logo UII"
                className="h-9 w-9 shrink-0 object-contain"
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-[#063063]">
                  Universitas Islam Indonesia
                </div>
                <div className="truncate text-[11px] text-[#64748B]">
                  SIM-NPD UMKM · Kolaborasi 5 Stakeholder
                </div>
              </div>
            </div>

            <div className="flex gap-2 border-b border-[#E2E8F0] pb-3">
              {[
                { id: "login", label: "Masuk" },
                { id: "register", label: "Daftar" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAuthTab(t.id as "login" | "register")}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    authTab === t.id
                      ? "bg-[#1D63ED] text-white"
                      : "text-[#64748B] hover:bg-[#F1F5F9]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {toast && (
              <div
                className={`mt-4 rounded-xl px-3 py-2 text-xs font-medium ${
                  toast.type === "error"
                    ? "bg-[#FEE2E2] text-[#B91C1C]"
                    : "bg-[#DCFCE7] text-[#15803D]"
                }`}
              >
                {toast.msg}
              </div>
            )}

            {authTab === "login" && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/auth/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: loginEmail, password: loginPass }),
                  });
                  const json = await res.json();
                  if (!res.ok) return notify(json.error, "error");
                  await loadSession();
                  notify("Berhasil masuk.", "success");
                }}
                className="mt-5 space-y-4"
              >
                <h2 className="text-lg font-semibold text-[#0F172A]">Masuk ke Akun</h2>
                <div>
                  <label className="text-xs font-medium text-[#64748B]">Email</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none focus:border-[#1D63ED] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#64748B]">Kata Sandi</label>
                  <input
                    type="password"
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none focus:border-[#1D63ED] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#1D63ED] py-3 text-sm font-semibold text-white transition hover:bg-[#154BB8]"
                >
                  Masuk
                </button>

                {demoMode && (
                  <div className="border-t border-[#E2E8F0] pt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[#475569]">
                        Shortcut Demo (1 Klik Masuk)
                      </span>
                      <span className="font-mono-num text-[10px] text-[#94A3B8]">
                        Demo1234!
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {OFFICIAL_ROLES.map((r) => (
                        <button
                          key={r.code}
                          type="button"
                          onClick={() => handleDemoSwitch(r.demoEmail)}
                          className="rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1.5 text-[11px] font-semibold text-[#1D63ED] transition hover:bg-[#1D63ED] hover:text-white"
                        >
                          {r.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </form>
            )}

            {authTab === "register" && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      roleCode: regRole,
                      fullName: regName,
                      email: regEmail,
                      password: regPass,
                      businessName: regOrg,
                      institutionName: regOrg,
                      nibNumber: regDocNo,
                      identifierNumber: regDocNo,
                    }),
                  });
                  const json = await res.json();
                  if (!res.ok) return notify(json.error, "error");
                  notify(json.message, "success");
                  setLoginEmail(regEmail);
                  setAuthTab("login");
                }}
                className="mt-5 space-y-3"
              >
                <h2 className="text-lg font-semibold text-[#0F172A]">Daftar Akun Baru</h2>
                <select
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as RoleCode)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium"
                >
                  {OFFICIAL_ROLES.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.shortLabel}
                    </option>
                  ))}
                </select>
                <input
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
                />
                <input
                  required
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
                />
                <input
                  required
                  type="password"
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  placeholder="Kata sandi"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
                />
                <input
                  value={regOrg}
                  onChange={(e) => setRegOrg(e.target.value)}
                  placeholder="Nama Usaha / Institusi"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
                />
                <input
                  value={regDocNo}
                  onChange={(e) => setRegDocNo(e.target.value)}
                  placeholder="Nomor NIB / NIDN / NIP / SIUP / KTP"
                  className="font-mono-num w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#1D63ED] py-2.5 text-xs font-semibold text-white"
                >
                  Daftar
                </button>
              </form>
            )}


          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // AUTHENTICATED SHELL: GOOGLE DRIVE DESKTOP + VAULTA MOBILE
  // ============================================================================
  const roleCode = user.role.code as RoleCode;
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const userInitial = String(user.fullName || "U").charAt(0).toUpperCase();

  const currentUserObj = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    roleCode,
    isPlatformAdmin: Boolean(user.role.isPlatformAdmin),
  };

  function navigateTo(key: string) {
    setSelectedProjectId(null);
    if (key === "admin") {
      setActiveNav("impact_settings");
      setImpactSubTab("admin");
    } else if (key === "profile") {
      setActiveNav("impact_settings");
      setImpactSubTab("profile");
    } else if (key === "surveys") {
      setActiveNav("ideas_surveys");
      setIdeasSubTab("surveys");
    } else if (key === "catalog") {
      setActiveNav("partners_catalog");
      setPartnersSubTab("catalog");
    } else if (key === "materials") {
      setActiveNav("partners_catalog");
      setPartnersSubTab("materials");
    } else if (key === "events") {
      setActiveNav("partners_catalog");
      setPartnersSubTab("events");
    } else if (key === "forum") {
      setActiveNav("partners_catalog");
      setPartnersSubTab("forum");
    } else {
      setActiveNav(key as NavKey);
    }
    setMobileMenuOpen(false);
  }

  const totalP = summaryStats?.totalProjects || 3;
  const activeP = summaryStats?.activeProjects || 2;
  const launchedP = summaryStats?.launchedProjects || 1;
  const pctP = totalP ? Math.round(((activeP + launchedP) / totalP) * 100) : 0;

  return (
    <div className="min-h-screen bg-white pb-20 lg:pb-0">
      {/* Clean White Top Header (Google Drive style on Desktop) */}
      <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E2E8F0]/70 bg-white px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-xl p-2 text-[#475569] hover:bg-[#F1F5F9] lg:hidden"
            title="Buka Menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="hidden rounded-xl p-2 text-[#475569] transition hover:bg-[#F1F5F9] hover:text-[#1D63ED] lg:inline-flex"
            title={sidebarOpen ? "Sembunyikan Sidebar Kiri" : "Tampilkan Sidebar Kiri"}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-5 w-5" />
            ) : (
              <PanelLeftOpen className="h-5 w-5" />
            )}
          </button>

          <div className="flex items-center gap-2.5 lg:w-52">
            <img
              src="/uii-logo.svg"
              alt="Logo UII"
              className="h-8 w-8 shrink-0 object-contain"
            />
            <div className="leading-tight">
              <div className="text-sm font-bold tracking-tight text-[#1E293B]">
                SIM-NPD
              </div>
              <div className="text-[10px] font-medium text-[#64748B]">
                UII Yogyakarta
              </div>
            </div>
          </div>

          {/* Centered Pill Search Bar */}
          <div className="hidden items-center gap-2 rounded-full bg-[#F1F5F9] px-4 py-2 md:flex md:w-80">
            <Search className="h-4 w-4 text-[#94A3B8]" />
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeNav !== "projects") setActiveNav("projects");
              }}
              placeholder="Cari proyek atau mitra..."
              className="w-full bg-transparent text-xs text-[#0F172A] placeholder-[#94A3B8] outline-none"
            />
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {demoMode && (
            <div className="flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5">
              <Repeat className="h-3.5 w-3.5 text-[#1D63ED]" />
              <select
                value={user.email}
                onChange={(e) => handleDemoSwitch(e.target.value)}
                className="max-w-[115px] bg-transparent text-xs font-medium text-[#1E293B] outline-none sm:max-w-none"
              >
                {OFFICIAL_ROLES.map((r) => (
                  <option key={r.code} value={r.demoEmail}>
                    {r.shortLabel}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative rounded-full p-2 text-[#475569] transition hover:bg-[#F1F5F9]"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="font-mono-num absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#1D63ED] text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-xl sm:w-80">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                  <span className="text-xs font-semibold text-[#0F172A]">Notifikasi</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/notifications", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ notificationId: "ALL" }),
                      });
                      loadNotifications();
                    }}
                    className="text-[11px] font-medium text-[#1D63ED]"
                  >
                    Tandai Dibaca
                  </button>
                </div>
                <div className="mt-2 max-h-60 space-y-2 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-xl p-2.5 text-xs ${
                        n.isRead ? "bg-[#F8FAFC]" : "bg-[#EFF6FF]"
                      }`}
                    >
                      <div className="font-semibold text-[#0F172A]">{n.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#64748B]">{n.message}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="hidden items-center gap-2 pl-1 sm:flex">
            <span className="text-xs font-medium text-[#475569]">
              {String(user.fullName).split(" ")[0]}
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1D63ED] text-xs font-bold text-white">
              {userInitial}
            </div>
          </div>

          <button
            type="button"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              setUser(null);
              setSelectedProjectId(null);
            }}
            className="rounded-full p-2 text-[#64748B] transition hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
            title="Keluar"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        {/* Google Drive-Style Curved Cobalt Blue Sidebar (Hideable on Desktop & Mobile) */}
        <aside
          className={`no-print fixed inset-y-0 left-0 z-40 flex w-60 flex-col justify-between bg-[#1D63ED] px-4 py-6 text-white transition-all duration-200 lg:static lg:rounded-tr-[28px] ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          } ${sidebarOpen ? "lg:translate-x-0" : "lg:hidden"}`}
        >
          <div>
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-white/80">
                Menu Navigasi
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white lg:hidden"
                title="Tutup Menu"
              >
                <X className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="hidden rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white lg:inline-flex"
                title="Sembunyikan Sidebar"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </div>

            {/* White Pill Primary Action Button (Exact Google Drive Reference) */}
            <button
              type="button"
              onClick={() => {
                if (roleCode === "ROLE_UMKM") {
                  setPrefillIdea(null);
                  setOpenCreateCounter((c) => c + 1);
                  navigateTo("projects");
                } else if (roleCode === "ROLE_KONSUMEN") {
                  navigateTo("surveys");
                } else {
                  navigateTo("projects");
                }
              }}
              className="mb-6 flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#1D63ED] shadow-sm transition hover:bg-[#F8FAFC]"
            >
              <Plus className="h-4 w-4" />
              <span>
                {roleCode === "ROLE_UMKM"
                  ? "Proyek NPD Baru"
                  : roleCode === "ROLE_KONSUMEN"
                    ? "Ikut Co-Creation"
                    : "Buka Proyek"}
              </span>
            </button>

            <nav className="space-y-1.5">
              {CORE_MENU.map((item) => {
                const isActive = activeNav === item.key && !selectedProjectId;
                const subItems: { id: string; label: string; navKey: NavKey; onPick: () => void }[] =
                  item.key === "ideas_surveys"
                    ? [
                        {
                          id: "ideas",
                          label: "Bank Ide & Co-Creation",
                          navKey: "ideas_surveys",
                          onPick: () => setIdeasSubTab("ideas"),
                        },
                        {
                          id: "surveys",
                          label: "Survei & Uji Produk",
                          navKey: "ideas_surveys",
                          onPick: () => setIdeasSubTab("surveys"),
                        },
                      ]
                    : item.key === "partners_catalog"
                      ? [
                          { id: "partners", label: "Direktori Mitra", navKey: "partners_catalog", onPick: () => setPartnersSubTab("partners") },
                          { id: "materials", label: "Material", navKey: "partners_catalog", onPick: () => setPartnersSubTab("materials") },
                          { id: "catalog", label: "Produk Rilis", navKey: "partners_catalog", onPick: () => setPartnersSubTab("catalog") },
                          { id: "events", label: "Event", navKey: "partners_catalog", onPick: () => setPartnersSubTab("events") },
                          { id: "forum", label: "Forum", navKey: "partners_catalog", onPick: () => setPartnersSubTab("forum") },
                          { id: "policies", label: "Kebijakan & Insentif", navKey: "partners_catalog", onPick: () => setPartnersSubTab("policies") },
                        ]
                      : item.key === "impact_settings"
                        ? [
                            { id: "analytics", label: "Evaluasi & Dampak", navKey: "impact_settings", onPick: () => setImpactSubTab("analytics") },
                            { id: "profile", label: "Profil & Notifikasi", navKey: "impact_settings", onPick: () => setImpactSubTab("profile") },
                            ...(roleCode === "ROLE_PEMERINTAH"
                              ? [{ id: "admin", label: "Tata Kelola Platform", navKey: "impact_settings" as NavKey, onPick: () => setImpactSubTab("admin") }]
                              : []),
                          ]
                        : [];

                if (subItems.length > 0) {
                  const isOpen = openSidebarGroup === item.key;
                  const activeSub =
                    item.key === "ideas_surveys"
                      ? ideasSubTab
                      : item.key === "partners_catalog"
                        ? partnersSubTab
                        : impactSubTab;
                  return (
                    <div key={item.key} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenSidebarGroup((prev) => (prev === item.key ? null : item.key));
                          navigateTo(item.key);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition ${
                          isActive
                            ? "bg-white/20 font-semibold text-white"
                            : "text-white/80 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          {item.icon}
                          <span>{item.label}</span>
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="ml-4 space-y-0.5 border-l border-white/20 pl-3">
                          {subItems.map((sub) => (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                setSelectedProjectId(null);
                                setActiveNav(sub.navKey);
                                sub.onPick();
                                setMobileMenuOpen(false);
                              }}
                              className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-[11px] transition ${
                                isActive && activeSub === sub.id
                                  ? "bg-white font-semibold text-[#1D63ED]"
                                  : "text-white/75 hover:bg-white/10 hover:text-white"
                              }`}
                            >
                              {sub.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => navigateTo(item.key)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition ${
                      isActive
                        ? "bg-white/20 font-semibold text-white"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Progress Widget (matching Storage Details in Image 1) */}
          <div className="mt-6 rounded-2xl bg-white/10 p-3.5 text-xs">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
              RINGKASAN EKOSISTEM
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span>Proyek Aktif & Rilis</span>
              <span className="font-mono-num font-semibold">
                {activeP + launchedP}/{totalP}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-white"
                style={{ width: `${pctP}%` }}
              />
            </div>
          </div>
        </aside>

        {toast && (
          <div className="no-print fixed bottom-20 right-4 z-50 flex max-w-sm items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-xl lg:bottom-5">
            {toast.type === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#B91C1C]" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
            )}
            <span className="text-xs font-medium text-[#0F172A]">{toast.msg}</span>
          </div>
        )}

        {/* Main Workspace Canvas (expands cleanly when sidebar is hidden) */}
        <main
          className={`mx-auto w-full flex-1 bg-white p-4 sm:p-6 lg:px-8 ${
            sidebarOpen ? "max-w-6xl" : "max-w-7xl"
          }`}
        >
          {selectedProjectId ? (
            <ProjectWorkspace
              projectId={selectedProjectId}
              currentUser={currentUserObj}
              onBack={() => setSelectedProjectId(null)}
              onNotify={notify}
            />
          ) : (
            <>
              {activeNav === "home" && (
                <RoleDashboardView
                  currentUser={currentUserObj}
                  unreadNotifs={unreadCount}
                  onSelectProject={setSelectedProjectId}
                  onNavigate={navigateTo}
                />
              )}

              {activeNav === "projects" && (
                <ProjectsListView
                  currentUser={currentUserObj}
                  searchQuery={searchQuery}
                  openCreateCounter={openCreateCounter}
                  prefillIdea={prefillIdea}
                  onClearPrefill={() => setPrefillIdea(null)}
                  onSelectProject={setSelectedProjectId}
                  onNotify={notify}
                />
              )}

              {activeNav === "ideas_surveys" && (() => {
                const ideaTabs = [
                  { id: "ideas", label: "Bank Ide & Co-Creation" },
                  { id: "surveys", label: "Survei & Uji Produk" },
                ] as const;
                const activeIdeaLabel =
                  ideaTabs.find((t) => t.id === ideasSubTab)?.label || "Bank Ide & Co-Creation";
                const ddOpen = openHeaderDropdown === "ideas_surveys";

                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenHeaderDropdown(ddOpen ? null : "ideas_surveys")
                          }
                          className="inline-flex items-center gap-2 rounded-full border border-[#DCE3EE] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0F172A] shadow-xs transition hover:border-[#1D63ED] hover:bg-white"
                        >
                          <span className="text-[#64748B]">Ide & Survei:</span>
                          <span className="font-bold text-[#1D63ED]">{activeIdeaLabel}</span>
                          <ChevronDown
                            className={`h-4 w-4 text-[#1D63ED] transition-transform ${
                              ddOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {ddOpen && (
                          <div className="absolute left-0 z-30 mt-2 w-60 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl">
                            {ideaTabs.map((t) => (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => {
                                  setIdeasSubTab(t.id);
                                  setOpenHeaderDropdown(null);
                                }}
                                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-xs font-medium transition ${
                                  ideasSubTab === t.id
                                    ? "bg-[#EFF6FF] font-bold text-[#1D63ED]"
                                    : "text-[#334155] hover:bg-[#F8FAFC]"
                                }`}
                              >
                                <span>{t.label}</span>
                                {ideasSubTab === t.id && (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1D63ED]" />
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    {ideasSubTab === "ideas" ? (
                      <IdeasBankView
                        currentUser={currentUserObj}
                        onNotify={notify}
                        onSelectProject={setSelectedProjectId}
                        onConvertIdeaToProject={(idea) => {
                          setPrefillIdea(idea);
                          setOpenCreateCounter((c) => c + 1);
                          navigateTo("projects");
                        }}
                      />
                    ) : (
                      <SurveysView
                        onNotify={notify}
                        onSelectProject={setSelectedProjectId}
                      />
                    )}
                  </div>
                );
              })()}

              {activeNav === "partners_catalog" && (() => {
                const partnerTabs = [
                  { id: "partners", label: "Direktori Mitra" },
                  { id: "materials", label: "Material" },
                  { id: "catalog", label: "Produk Rilis" },
                  { id: "events", label: "Event" },
                  { id: "forum", label: "Forum" },
                  { id: "policies", label: "Kebijakan & Insentif" },
                ] as const;
                const activePartnerLabel =
                  partnerTabs.find((t) => t.id === partnersSubTab)?.label || "Direktori Mitra";
                const ddOpen = openHeaderDropdown === "partners_catalog";

                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenHeaderDropdown(ddOpen ? null : "partners_catalog")
                          }
                          className="inline-flex items-center gap-2 rounded-full border border-[#DCE3EE] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0F172A] shadow-xs transition hover:border-[#1D63ED] hover:bg-white"
                        >
                          <span className="text-[#64748B]">Mitra & Katalog:</span>
                          <span className="font-bold text-[#1D63ED]">{activePartnerLabel}</span>
                          <ChevronDown
                            className={`h-4 w-4 text-[#1D63ED] transition-transform ${
                              ddOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {ddOpen && (
                          <div className="absolute left-0 z-30 mt-2 w-56 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl">
                            {partnerTabs.map((t) => (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => {
                                  setPartnersSubTab(t.id);
                                  setOpenHeaderDropdown(null);
                                }}
                                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-xs font-medium transition ${
                                  partnersSubTab === t.id
                                    ? "bg-[#EFF6FF] font-bold text-[#1D63ED]"
                                    : "text-[#334155] hover:bg-[#F8FAFC]"
                                }`}
                              >
                                <span>{t.label}</span>
                                {partnersSubTab === t.id && (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1D63ED]" />
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {partnersSubTab === "partners" && (
                      <PartnerMatchmakingView currentUser={currentUserObj} onNotify={notify} />
                    )}
                    {partnersSubTab === "materials" && (
                      <MaterialsCatalogView currentUser={currentUserObj} onNotify={notify} />
                    )}
                    {partnersSubTab === "catalog" && (
                      <ReleasedCatalogView currentUser={currentUserObj} onNotify={notify} />
                    )}
                    {partnersSubTab === "events" && (
                      <EventsView currentUser={currentUserObj} onNotify={notify} />
                    )}
                    {partnersSubTab === "forum" && (
                      <SupplyForumView currentUser={currentUserObj} onNotify={notify} />
                    )}
                    {partnersSubTab === "policies" && (
                      <PoliciesIncentivesView currentUser={currentUserObj} onNotify={notify} />
                    )}
                  </div>
                );
              })()}

              {activeNav === "impact_settings" && (() => {
                const impactTabs: { id: "analytics" | "profile" | "admin"; label: string }[] = [
                  { id: "analytics", label: "Evaluasi & Dampak" },
                  { id: "profile", label: "Profil & Notifikasi" },
                  ...(roleCode === "ROLE_PEMERINTAH"
                    ? [{ id: "admin" as const, label: "Tata Kelola Platform" }]
                    : []),
                ];
                const activeImpactLabel =
                  impactTabs.find((t) => t.id === impactSubTab)?.label || "Evaluasi & Dampak";
                const ddOpen = openHeaderDropdown === "impact_settings";

                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenHeaderDropdown(ddOpen ? null : "impact_settings")
                          }
                          className="inline-flex items-center gap-2 rounded-full border border-[#DCE3EE] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0F172A] shadow-xs transition hover:border-[#1D63ED] hover:bg-white"
                        >
                          <span className="text-[#64748B]">Dampak & Akun:</span>
                          <span className="font-bold text-[#1D63ED]">{activeImpactLabel}</span>
                          <ChevronDown
                            className={`h-4 w-4 text-[#1D63ED] transition-transform ${
                              ddOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {ddOpen && (
                          <div className="absolute left-0 z-30 mt-2 w-60 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl">
                            {impactTabs.map((t) => (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => {
                                  setImpactSubTab(t.id);
                                  setOpenHeaderDropdown(null);
                                }}
                                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-xs font-medium transition ${
                                  impactSubTab === t.id
                                    ? "bg-[#EFF6FF] font-bold text-[#1D63ED]"
                                    : "text-[#334155] hover:bg-[#F8FAFC]"
                                }`}
                              >
                                <span>{t.label}</span>
                                {impactSubTab === t.id && (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1D63ED]" />
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {impactSubTab === "analytics" && (
                      <AnalyticsAndMceView currentUser={currentUserObj} onNotify={notify} />
                    )}
                    {impactSubTab === "admin" && roleCode === "ROLE_PEMERINTAH" && (
                      <GovAdminView initialSection="verify" onNotify={notify} />
                    )}
                    {impactSubTab === "profile" && (
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                          <h2 className="text-base font-semibold text-[#0F172A]">Profil Akun</h2>
                          <div className="mt-3 space-y-2 text-xs">
                            <div>
                              <strong>Nama:</strong> {user.fullName}
                            </div>
                            <div>
                              <strong>Email:</strong> {user.email}
                            </div>
                            <div>
                              <strong>Peran:</strong> {user.role.name}
                            </div>
                            {user.umkmProfile && (
                              <div className="mt-2 rounded-xl bg-white p-3">
                                <div>Usaha: {user.umkmProfile.businessName}</div>
                                <div>NIB: {user.umkmProfile.nibNumber}</div>
                              </div>
                            )}
                            {user.stakeholderProfile && (
                              <div className="mt-2 rounded-xl bg-white p-3">
                                <div>Institusi: {user.stakeholderProfile.institutionName}</div>
                                <div>
                                  {user.stakeholderProfile.identifierType}:{" "}
                                  {user.stakeholderProfile.identifierNumber}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                          <h2 className="text-base font-semibold text-[#0F172A]">Notifikasi</h2>
                          <div className="mt-3 space-y-2">
                            {notifications.map((n) => (
                              <div key={n.id} className="rounded-xl bg-white p-3 text-xs">
                                <div className="font-semibold text-[#1D63ED]">{n.title}</div>
                                <p className="mt-0.5 text-[#475569]">{n.message}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </>
          )}
        </main>
      </div>

      {/* Vaulta-Style Sleek Mobile Bottom Navigation Bar */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[#E2E8F0] bg-white/95 px-2 py-2 backdrop-blur-md lg:hidden">
        {CORE_MENU.map((item) => {
          const isActive = activeNav === item.key && !selectedProjectId;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => navigateTo(item.key)}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-medium transition ${
                isActive ? "text-[#1D63ED] font-semibold" : "text-[#64748B]"
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
