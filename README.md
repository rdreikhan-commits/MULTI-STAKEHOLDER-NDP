# SIM-NPD UMKM — Platform Digital Kolaborasi Multi-Stakeholder NPD UMKM (Revisi 5 Stakeholder)

Implementasi sistem web full-stack untuk disertasi **"Pengembangan Model Kolaborasi Multi-Stakeholder dalam Pengembangan Produk Baru pada UKM"** — Encep Jianul Hayat (NIM 23936003), Program Studi Rekayasa Industri Program Doktor, Fakultas Teknologi Industri, Universitas Islam Indonesia (UII), 2025.

---

## Arsitektur 5 Stakeholder Resmi (Tanpa `ROLE_ADMIN` Terpisah)
1. `ROLE_UMKM` — Orchestrator proyek NPD & pemegang izin eksklusif **Stage-Gate 1–7** (`β = 0,334`).
2. `ROLE_AKADEMISI` — Riset tren pasar, kelayakan R&D, perancangan uji konsep, strategi pemasaran & uji mutu lab (`β = 0,230`).
3. `ROLE_KONSUMEN` — Co-creation ide, survei uji konsep, uji pasar & ulasan produk rilis (`β = 0,192`).
4. `ROLE_PEMERINTAH` `[Adm]` — **Super-Actor & Administrator Platform** (`is_platform_admin = TRUE`: verifikasi akun, master data, kebijakan/insentif, event, moderasi forum/ulasan, broadcast, audit log Read-Only) (`β = 0,136`).
5. `ROLE_SUPPLIER` — Katalog material, penawaran harga/MOQ terisolasi (`own`), pengiriman sampel & pasokan komersial (`β = 0,134`).

---

## Menjalankan Aplikasi Secara Lokal (Siap Demo Sidang)

```bash
# 1. Install dependensi
npm install

# 2. Generate Prisma Client & sinkronisasi skema SQLite (dev.db)
npx prisma generate
npx prisma db push

# 3. Isi data seed realistis UMKM Kulit Kab. Garut
npx tsx prisma/seed.ts

# 4. Jalankan server pengembangan / produksi
npm run dev
# atau:
npm run build && npm run start
```

Buka `http://localhost:3000`. Saat `DEMO_MODE="true"` di `.env`, panel **Mode Demo Sidang: Ganti Peran Cepat** aktif di halaman login dan topbar.

---

## Daftar 5 Akun Demo Aktif (+ 1 Akun Uji Verifikasi)
Kata sandi seluruh akun demo: **`Demo1234!`**

| Peran | Email | Keterangan |
| --- | --- | --- |
| **UMKM (Orchestrator)** | `umkm@demo.id` | CV Kulit Sukaregang Mandiri, Kab. Garut (Pemilik `NPD-2027-0001`, `NPD-2027-0002`, `NPD-2026-0018`) |
| **Akademisi** | `akademisi@demo.id` | Dr. Eng. Rina Kusumawati, M.T. (FTI UII) |
| **Konsumen** | `konsumen@demo.id` | Nanda Pratama (Responden Publik) |
| **Pemerintah `[Adm]`** | `pemerintah@demo.id` | Dinas Koperasi, UKM & Perindustrian Kab. Garut |
| **Supplier** | `supplier@demo.id` | PT Samak Kulit Garut Lestari |
| *Supplier Kompetitor* | `supplier2@demo.id` | CV Penyamakan & Aksesoris Priangan (untuk uji isolasi `supplier_quotes`) |
| *UMKM Menunggu Verifikasi* | `umkm.baru@garut.id` | Berstatus `PENDING_VERIFICATION` untuk demo antrean `[Adm]` |

---

## Panduan Deploy ke Vercel (Gratis / Cepat)
1. Buka **Vercel Dashboard** → **Add New Project** → pilih repositori GitHub `rdreikhan-commits/MULTI-STAKEHOLDER-NDP`.
2. Hubungkan database **PostgreSQL** (misalnya **Neon** / **Supabase** / **Vercel Postgres** di tab *Storage*) agar mendapat `DATABASE_URL` bertipe `postgresql://...`.
3. Tambahkan **Environment Variables** berikut di pengaturan proyek Vercel:
   - `DATABASE_URL` = *(string koneksi PostgreSQL `postgresql://...`)*
   - `JWT_SECRET` = *(teks acak panjang)*
   - `FINANCIAL_ENCRYPTION_KEY` = *(64 karakter hex, misal `0123456789abcdef...`)*
   - `RESPONDENT_HASH_SALT` = *(teks acak)*
   - `DEMO_MODE` = `true` *(ubah ke `false` setelah sidang jika untuk publik penuh)*
4. Klik **Deploy**. Skrip `scripts/vercel-build.mjs` otomatis memakai skema PostgreSQL (`prisma/schema.postgresql.prisma`), menyinkronkan 29 tabel (`prisma db push`), dan mengisi data demo awal jika database masih kosong.

---

## Panduan Migrasi ke PostgreSQL 16 (Produksi Mandiri)
1. Siapkan instance PostgreSQL 16 dan buat database serta role `app_user`.
2. Jalankan DDL lengkap 29 tabel (beserta view anonimisasi `v_anonymized_feedback_agg` dan `REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs, stage_gate_history FROM app_user;`):
   ```bash
   psql -U postgres -d sim_npd_umkm -f prisma/postgresql.sql
   ```
3. Ubah `provider = "postgresql"` pada `prisma/schema.prisma` dan arahkan `DATABASE_URL` di `.env` ke string koneksi PostgreSQL 16 Anda.
4. Jalankan `npx prisma generate` lalu `npx tsx prisma/seed.ts`.
