"use client";

import React, { useState } from "react";
import { ShieldCheck, Save, Bell, CheckCircle2, UserCheck } from "lucide-react";

type NotifyFn = (msg: string, type?: "success" | "error") => void;

export function ProfileView({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  user,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  notifications,
  onProfileSaved,
  onNotify,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  user: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  notifications: any[];
  onProfileSaved: () => Promise<void> | void;
  onNotify: NotifyFn;
}) {
  const isUmkm = user?.role?.code === "ROLE_UMKM";
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");

  // UMKM fields
  const [businessName, setBusinessName] = useState(user?.umkmProfile?.businessName || "");
  const [nibNumber, setNibNumber] = useState(user?.umkmProfile?.nibNumber || "");
  const [businessScale, setBusinessScale] = useState(user?.umkmProfile?.businessScale || "MIKRO");
  const [sector, setSector] = useState(user?.umkmProfile?.sector || "Kerajinan Kulit & Fesyen");
  const [hasNpdExperience, setHasNpdExperience] = useState(
    Boolean(user?.umkmProfile?.hasNpdExperience)
  );
  const [address, setAddress] = useState(user?.umkmProfile?.address || "");
  const [districtRegency, setDistrictRegency] = useState(
    user?.umkmProfile?.districtRegency ||
      user?.stakeholderProfile?.districtRegency ||
      "Kabupaten Garut, Jawa Barat"
  );

  // Other stakeholder fields
  const [institutionName, setInstitutionName] = useState(
    user?.stakeholderProfile?.institutionName || ""
  );
  const [identifierType, setIdentifierType] = useState(
    user?.stakeholderProfile?.identifierType || "NIDN"
  );
  const [identifierNumber, setIdentifierNumber] = useState(
    user?.stakeholderProfile?.identifierNumber || ""
  );
  const [expertiseOrCategory, setExpertiseOrCategory] = useState(
    user?.stakeholderProfile?.expertiseOrCategory || ""
  );
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          districtRegency,
          ...(isUmkm
            ? { businessName, nibNumber, businessScale, sector, hasNpdExperience, address }
            : { institutionName, identifierType, identifierNumber, expertiseOrCategory }),
        }),
      });
      const json = await res.json();
      if (!res.ok) return onNotify(json.error || "Gagal menyimpan profil.", "error");
      await onProfileSaved();
      onNotify("Profil akun berhasil diperbarui.", "success");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1D63ED] text-sm font-bold text-white">
              {String(user?.fullName || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Profil & Identitas Stakeholder</h2>
              <p className="text-xs text-[#64748B]">
                {user?.role?.name} · {user?.email}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold text-[#15803D]">
            <UserCheck className="h-3.5 w-3.5" /> {user?.status || "ACTIVE"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
          <div>
            <label className="font-semibold text-[#475569]">Nama Lengkap</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 focus:border-[#1D63ED] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="font-semibold text-[#475569]">Nomor Telepon / WhatsApp</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="font-mono-num mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 focus:border-[#1D63ED] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="font-semibold text-[#475569]">Kabupaten / Kota</label>
            <input
              value={districtRegency}
              onChange={(e) => setDistrictRegency(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 focus:border-[#1D63ED] focus:bg-white focus:outline-none"
            />
          </div>

          {isUmkm ? (
            <>
              <div>
                <label className="font-semibold text-[#475569]">Nama Usaha UMKM</label>
                <input
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-[#475569]">Nomor NIB</label>
                <input
                  value={nibNumber}
                  onChange={(e) => setNibNumber(e.target.value)}
                  className="font-mono-num mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-[#475569]">Skala Usaha</label>
                <select
                  value={businessScale}
                  onChange={(e) => setBusinessScale(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2"
                >
                  <option value="MIKRO">Usaha Mikro</option>
                  <option value="KECIL">Usaha Kecil</option>
                  <option value="MENENGAH">Usaha Menengah</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-[#475569]">Sektor Produk</label>
                <input
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-[#475569]">Alamat Workshop / Sentra</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
              </div>
              <label className="col-span-1 flex items-center gap-2 rounded-xl bg-[#F8FAFC] px-3 py-2.5 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={hasNpdExperience}
                  onChange={(e) => setHasNpdExperience(e.target.checked)}
                />
                <span className="font-medium text-[#0F172A]">
                  Memiliki pengalaman pengembangan produk baru (NPD) sebelumnya
                </span>
              </label>
            </>
          ) : (
            <>
              <div>
                <label className="font-semibold text-[#475569]">Institusi / Lembaga / Usaha</label>
                <input
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-[#475569]">Jenis Identitas</label>
                <select
                  value={identifierType}
                  onChange={(e) => setIdentifierType(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2"
                >
                  <option value="NIDN">NIDN (Akademisi)</option>
                  <option value="NIP">NIP (Pemerintah)</option>
                  <option value="SIUP">SIUP / NIB Pemasok</option>
                  <option value="KTP">NIK / KTP (Konsumen)</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-[#475569]">Nomor Identitas</label>
                <input
                  value={identifierNumber}
                  onChange={(e) => setIdentifierNumber(e.target.value)}
                  className="font-mono-num mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold text-[#475569]">Bidang Keahlian / Kategori</label>
                <input
                  value={expertiseOrCategory}
                  onChange={(e) => setExpertiseOrCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 focus:border-[#1D63ED] focus:bg-white focus:outline-none"
                />
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1D63ED]" /> Perubahan tercatat otomatis di Audit Log
          </span>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1D63ED] px-5 py-2 text-xs font-bold text-white hover:bg-[#154BB8] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
        <div className="flex items-center gap-2 border-b border-[#F1F5F9] pb-3">
          <Bell className="h-4 w-4 text-[#1D63ED]" />
          <h3 className="text-sm font-bold text-[#0F172A]">Notifikasi Terbaru</h3>
        </div>
        <div className="mt-3 max-h-[420px] space-y-2 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="rounded-xl bg-[#F8FAFC] p-4 text-center text-xs text-[#64748B]">
              Belum ada notifikasi.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-xl border p-3 text-xs ${
                  n.isRead ? "border-[#E2E8F0] bg-[#F8FAFC]" : "border-[#DBEAFE] bg-[#EFF6FF]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1D63ED]">{n.title}</span>
                  {n.isRead && <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />}
                </div>
                <p className="mt-1 text-[#475569]">{n.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
