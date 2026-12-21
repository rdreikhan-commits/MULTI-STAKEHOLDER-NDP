# Dokumen 01 — Tata Kelola, Matriks RACI, dan Hak Akses (RBAC)

**Sistem:** Platform Digital Kolaborasi Multi-Stakeholder NPD UMKM (**SIM-NPD UMKM**)  
**Konteks Riset:** Disertasi *"Pengembangan Model Kolaborasi Multi-Stakeholder dalam Pengembangan Produk Baru pada UKM"* — Encep Jianul Hayat (NIM 23936003), Program Studi Rekayasa Industri Program Doktor, Fakultas Teknologi Industri, Universitas Islam Indonesia (UII), 2025.  
**Arsitektur Aktor:** **Revisi 5 Stakeholder Resmi** (fungsi Administrator Sistem dilebur ke `ROLE_PEMERINTAH [Adm]`).

---

## 1. Definisi 5 Aktor Resmi (`roles`)

| Kode Role (`roles.code`) | Nama Resmi | `is_platform_admin` | Fokus Peran Ekosistem & Kewenangan Bisnis |
| :--- | :--- | :---: | :--- |
| `ROLE_UMKM` | **UMKM** | `FALSE` | *Orchestrator* proyek NPD, pengatur kriteria seleksi, pengelola finansial terenkripsi AES-256-GCM, serta pemegang keputusan **Stage-Gate 1–6** dan penutupan proyek. |
| `ROLE_AKADEMISI` | **Akademisi** | `FALSE` | Peneliti/mitra R&D untuk riset tren, penilaian kelayakan ilmiah, perancang uji konsep, strategi pemasaran, uji mutu laboratorium, klasterisasi R&D, dan analitik makro (`agg`). |
| `ROLE_KONSUMEN` | **Konsumen** | `FALSE` | Kontributor *co-creation* ide publik, responden survei uji konsep & uji pasar (mobile-friendly), peserta event, serta pemberi ulasan katalog rilis. |
| `ROLE_PEMERINTAH` | **Pemerintah `[Adm]`** | `TRUE` | *Super-Actor* ekosistem (kebijakan, insentif, tinjauan regulasi, checklist Halal/SNI/Izin Edar, **ACC Peluncuran Tahap 7 & Penerbit TTE**) sekaligus **Administrator Platform** (verifikasi akun, master data, moderasi, audit log). |
| `ROLE_SUPPLIER` | **Pemasok / Supplier** | `FALSE` | Pengelola katalog bahan baku & stok real-time, verifikator stok awal, pengirim penawaran harga/MOQ terisolasi (`own`), pengirim sampel fisik, dan pelaksana kontrak pasokan komersial. |

---

## 2. Matriks RACI Lengkap (7 Tahapan NPD × 5 Stakeholder)

**Keterangan RACI:**
- **R (Responsible):** Pelaksana input/aktivitas teknis pada tahap terkait (ditetapkan otomatis saat diundang ke proyek via `POST /api/projects/[id]/members`).
- **A (Accountable):** Pemegang otoritas keputusan/persetujuan akhir gerbang tahap.
- **C (Consulted):** Pemberi masukan konsultatif, tinjauan regulasi, atau verifikasi kelayakan.
- **I (Informed):** Pihak penerima informasi status secara pasif.

| Tahap NPD | Fokus Aktivitas & Gerbang | UMKM | Akademisi | Konsumen | Pemerintah `[Adm]` | Supplier |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Tahap 1: Ideasi, Riset & Kebijakan Awal** | Pengajuan ide/proposal, riset tren pasar, inovasi material, kebijakan daerah, **Gate 1** | **A / R** | **R** | **R / C** *(publik)* | **A / R** *(kebijakan)* | **R / C** |
| **Tahap 2: Penyaringan Ide (*Screening*)** | Bobot kriteria (100%), skor R&D, verifikasi stok, tinjauan regulasi, **Gate 2** | **A / R** | **R** | **I** | **C** | **R / C** |
| **Tahap 3: Pengembangan Konsep & Uji Konsep** | Dokumen konsep berversi, *co-design* spesifikasi, kuesioner uji konsep, survei konsumen (≥70% minat), **Gate 3** | **A / R** | **R** | **R** | **I** | **R / C** |
| **Tahap 4: Analisis Bisnis & Strategi Pemasaran** | Strategi pemasaran, penawaran harga/MOQ privat, kalkulator HPP/BEP/margin AES-256-GCM, insentif, **Gate 4** | **A / R** | **R** | **C** | **A / R** *(insentif)* | **R** |
| **Tahap 5: Pembuatan Produk / Prototipe** | Resi pengiriman sampel fisik, log *sampling* v1.x, uji mutu lab, checklist Halal/SNI, **Gate 5** | **A / R** | **R** | **I** | **C** | **R** |
| **Tahap 6: Uji Pasar (*Market Testing*)** | Skenario uji pasar terbatas, pasokan *batch* kecil, rating uji coba (≥3,5/5), **Gate 6 (Dual Rollback)** | **A / R** | **R** | **R** | **C** | **R** |
| **Tahap 7: Peluncuran Produk, Event & TTE** | Izin edar, pameran daerah, komitmen pasokan komersial, **ACC Peluncuran & Terbit Sertifikat TTE A4**, katalog rilis | **R** *(ajukan & tutup)* | **C** | **R / C** | **A / R** *(ACC Gate 7 & TTE)* | **R** |

> **Penetapan RACI Otomatis Sistem (`/api/projects/[id]/members`):** Saat UMKM mengundang kolaborator ke proyek, kode RACI dasar ditetapkan otomatis oleh server: `ROLE_UMKM → A`, `ROLE_AKADEMISI → R`, `ROLE_SUPPLIER → R`, `ROLE_PEMERINTAH → C`, `ROLE_KONSUMEN → C`.

---

## 3. Matriks Hak Akses (RBAC) per Modul (M1–M11 & Fitur Terbaru)

**Notasi Hak Akses:**  
`C` = Create · `R` = Read · `U` = Update · `D` = Soft Delete / Moderasi · `A` = Approve / ACC / Putuskan Gate · `own` = Terisolasi milik sendiri · `asg` = Proyek yang diikuti · `agg` = Data teragregasi anonim · `ro` = Read-Only permanen.

| Kode | Modul / Sub-Sistem | UMKM | Akademisi | Konsumen | Pemerintah `[Adm]` | Supplier |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **M1** | Akun, Profil Edit (`/api/auth/profile`), & Verifikasi Akun | `RU (own)` | `RU (own)` | `CRU (own)` | **`CRUA [Adm]`** | `RU (own)` |
| **M2** | Manajemen Proyek, Tim Mitra (`members`) & Stage-Gate 1–6 | **`CRUA (own)`** | `R (asg)` | `—` *(blokir aktif)* | `R` | `R (asg)` |
| **M3** | Bank Ide, Riset Tren, Kebijakan Daerah & Proposal Resmi A4 | `CRU` | `CRU` | `CR (pub)` | `CR (kebijakan)` | `CRU` |
| **M4** | Kriteria Bobot (100%), Skor R&D, Cek Stok & Regulasi | `CUA (own)` | `CRU (skor R&D)` | `—` | `CU (regulasi)` | `CU (stok)` |
| **M5** | Konsep Berversi, *Co-Design* & Survei Uji Konsep | `CRUA (own)` | `CRU (tes)` | `CR (survei)` | `R` | `CU (spek)` |
| **M6** | Strategi Pasar, Penawaran Supplier & HPP/BEP AES-256-GCM | **`CRUA (own, dec)`** | `CU (strategi)` | `—` | `A (insentif), X (HPP)` | `CRU (own)` |
| **M7** | Sampel Material, Prototipe, Uji Mutu Lab & Checklist Izin | `CRUA (proto)` | `CRU (lab)` | `—` | `CUA (izin lintas proyek)` | `CRU (sampel)` |
| **M8** | Uji Pasar Terbatas, Rating Konsumen & Dual Rollback Gate 6 | `CRUA (own)` | `R (agg)` | `CR (uji coba)` | `R (agg)` | `CR (batch)` |
| **M9** | **ACC Peluncuran Gate 7, Sertifikat TTE A4**, Event & Katalog Rilis | `RU (ajukan, TTE)` | `R (TTE)` | `CR (tiket, ulas)` | **`CRUA (ACC & TTE)`** | `CRU (pasokan)` |
| **M10** | Forum Pasokan Terbuka, Diskusi Internal & Broadcast | `CRU` | `CRU` | `R (event)` | **`CRUD [Adm]`** | `CRU` |
| **M11** | Kinerja NPD, MCE, Klaster R&D, CSV SmartPLS & Audit Log | `CR (evaluasi), R` | `CR (MCE), R (agg, CSV)` | `CR (MCE)` | `R (agg, CSV), R (ro Audit)` | `CR (MCE)` |
| **M12** | Katalog Material Real-Time & Kontrak Pasokan | `CR (pesan ke proyek)` | `R` | `—` | `R` | **`CRU (own stok)`** |

---

## 4. Guardrails Keamanan RBAC Sisi Server

1. **Stage-Gate Anti-Fast-Track & Role Lock:**
   - Gate 1–6 hanya boleh diputuskan oleh `ROLE_UMKM` pemilik proyek (HTTP `403` untuk aktor lain).
   - Gate 7 `PASS_GO` (ACC Peluncuran & Terbit Sertifikat TTE) dikunci khusus untuk `ROLE_PEMERINTAH` (HTTP `403` bila UMKM mencoba meng-ACC sendiri).
   - Mengisi atau memajukan tahap berstatus `LOCKED`, `ARCHIVED`, atau `CLOSED` ditolak dengan **HTTP `409 Conflict`**.
   - Setiap penolakan `403`/`409` dicatat otomatis ke tabel `audit_logs`.
2. **Enkripsi Finansial UMKM (`AES-256-GCM`):** Kolom `hpp_encrypted`, `bep_units_encrypted`, `selling_price_encrypted`, `margin_percent_encrypted`, dan `cost_risk_notes_encrypted` pada `project_financials` hanya didekripsi oleh API untuk `ROLE_UMKM` pemilik proyek.
3. **Isolasi Data Kompetitif (`own`):** Endpoint `GET /api/projects/[id]/quotes` dan `GET /api/supplier/contracts` memfilter `supplier_id === session.userId` untuk `ROLE_SUPPLIER`.
4. **Anonimisasi (`agg` & Salted Hash):** Seluruh respons survei uji konsep, uji pasar, dan MCE disimpan dengan `respondent_hash` SHA-256 bergaram dan disajikan ke Analitik tanpa PII responden.
5. **Audit Log & History Immutability:** Tabel `audit_logs` dan `stage_gate_history` bersifat *append-only* (tanpa endpoint `PUT`/`PATCH`/`DELETE` serta diperkuat `REVOKE UPDATE, DELETE, TRUNCATE` pada skrip SQL PostgreSQL).
