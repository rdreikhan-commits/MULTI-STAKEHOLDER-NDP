# Dokumen 05 — Sitemap Aplikasi & Wireframe Layar Utama (Desktop & Mobile)

**Desain Visual:** Putih bersih (`#FFFFFF`) & kanvas abu lembut (`#F4F7FC`), Biru Cobalt/UII (`#1D63ED` / `#063063`), aksen Emas UII (`#F2C200` / `#D9AC00`), tipografi `Plus Jakarta Sans` & `JetBrains Mono`.

---

## 1. Sitemap Aplikasi per 5 Peran (5 Menu Inti + Dropdown Terpadu)

Navigasi di seluruh perangkat menggunakan **5 Menu Inti** (`CORE_MENU`) pada sidebar desktop (dapat diciutkan) dan bilah navigasi bawah mobile:

1. **Beranda** (`home`) — Ringkasan tugas kolaborasi harian sesuai peran, daftar proyek cepat, dan akses pintas.
2. **Proyek NPD** (`projects`) — Daftar proyek bergambar & Ruang Kolaborasi 7 Tahapan + Stepper.
   - *UMKM:* Buat proyek baru, undang mitra via pencarian, atur bobot/HPP AES-256-GCM, putuskan Gate 1–6 & tutup proyek.
   - *Akademisi:* Hanya proyek yang mengundangnya (`asg`) — input skor R&D, survei uji konsep, strategi pasar, uji mutu lab.
   - *Supplier:* Hanya proyek yang mengundangnya (`asg`) — verifikasi stok, penawaran harga terisolasi (`own`), resi sampel, komitmen batch.
   - *Pemerintah `[Adm]`:* Tinjau seluruh proyek aktif — catatan regulasi, checklist Halal/SNI, & **ACC Peluncuran Gate 7**.
   - *Konsumen:* **Diblokir dari ruang proyek internal aktif** (hanya dapat membuka survei publik dan Katalog Produk Rilis).
3. **Ide & Survei** (`ideas_surveys` — Dropdown)
   - *Bank Ide & Co-Creation* (`ideas`) — Kirim ide (4 peran selain Pemerintah); UMKM dapat mengonversi ide langsung menjadi Proyek NPD.
   - *Survei & Uji Produk* (`surveys`) — Portal survei uji konsep & uji pasar *mobile-friendly* (terkunci 1× per tes per akun).
4. **Mitra & Katalog** (`partners_catalog` — Dropdown)
   - *Direktori Mitra* (`partners`) — Pencarian Akademisi, Pemasok, dan Pemerintah terverifikasi.
   - *Material* (`materials`) — Katalog bahan baku; Supplier dapat update stok real-time & lihat kontrak aktif; UMKM dapat mengajukan pesanan/kontrak material langsung ke proyek.
   - *Produk Rilis* (`catalog`) — Katalog publik `LAUNCHED`/`CLOSED`, ulasan Konsumen, moderasi Pemerintah, dan tombol **Sertifikat Inovasi TTE (PDF A4)**.
   - *Event* (`events`) — Pameran daerah & registrasi kode tiket peserta.
   - *Forum* (`forum`) — Forum terbuka spesifikasi bahan baku (`SUPPLY_PUBLIC`).
   - *Kebijakan & Insentif* (`policies`) — Program daerah & pengajuan insentif UMKM.
5. **Dampak & Akun** (`impact_settings` — Dropdown + Pintasan Avatar Kanan Atas)
   - *Evaluasi & Dampak* (`analytics`) — Evaluasi 4 dimensi Kinerja NPD (UMKM), Survei MCE (5 aktor), Dashboard Makro & Klaster R&D + Model `H1–H6` + Unduh CSV SmartPLS (Akademisi & Pemerintah).
   - *Profil & Notifikasi* (`profile`) — Edit profil lengkap per peran (`NIB`, `NIDN`, `NIP`, `SIUP`, sektor, keahlian) & riwayat notifikasi.
   - *Tata Kelola Platform `[Adm]`* (`admin` — Khusus `ROLE_PEMERINTAH`) — Verifikasi Akun, **Verifikasi Izin & TTE**, Peran & Master Data, Broadcast, & Audit Log Read-Only.

---

## 2. Wireframe Layar Kunci (Low-Fidelity Layout Blueprint)

### Wireframe A — Dashboard Utama Desktop (UMKM Orchestrator)
```text
+-------------------------------------------------------------------------+
| [=] [UII SIM-NPD]     (o Cari proyek atau mitra... )     [Bell] [H. H]  |
+------------------+------------------------------------------------------+
| MENU NAVIGASI [<]|  HALO, SENTRA KULIT SUKAREGANG                        |
| (+ Proyek NPD)   |  Tugas Kolaborasi Hari Ini · Proyek Aktif             |
|                  |                                                      |
| > Beranda        |  +-------------------+ +-------------------+         |
| > Proyek NPD     |  | [Foto Tas Kulit]  | | [Foto Dompet]     |         |
| v Ide & Survei   |  | NPD-2027-0001     | | NPD-2027-0002     |         |
|   - Bank Ide     |  | Tahap 4/7 (Bisnis)| | Tahap 6/7 (Uji)   |         |
|   - Survei       |  +-------------------+ +-------------------+         |
| > Mitra & Katalog|                                                      |
| > Dampak & Akun  |  +------------------------------------------------+  |
|                  |  | DAFTAR TUGAS PRIORITAS                         |  |
| [Ringkasan 3/3]  |  | [Gate 4] Finalisasi HPP & BEP    -> Buka       |  |
+------------------+------------------------------------------------------+
```

### Wireframe B — Workspace Proyek NPD & Stepper 7 Tahapan
```text
+-------------------------------------------------------------------------+
| <- Daftar Proyek | [NPD-2027-0002] [ACTIVE]                             |
| Dompet Kulit RFID Minimalis Garut                 [Pemilik: CV Kulit]   |
+-------------------------------------------------------------------------+
| Strip Kolaborasi 5 Aktor: [UMKM] [Akademisi] [Supplier] [Konsumen] [Pem]|
| Stepper Horizontal: (1 ✔) -> (2 ✔) -> (3 ✔) -> (4 ✔) -> (5 ✔) -> [6 ●] -> (7 🔒) |
+---------------------------------------+---------------------------------+
| AREA KERJA TAHAP AKTIF (Kiri 7 Kolom) | PANEL KEPUTUSAN & TIM (Kanan)   |
|  Tahap 6 · v1.0                       |  Kelengkapan Tahap 6      [2/2] |
|  [Dokumen Resmi (PDF A4)]             |  ✔ Skenario uji pasar dibuka    |
|  - Form Skenario Uji Pasar (UMKM)     |  ✔ Rating Konsumen >= 3.5/5     |
|  - Grafik Rasio Konversi (Agg)        |  [ Lanjutkan ke Tahap 7 ]       |
|  - Rekap Komitmen Batch Supplier      |                                 |
|                                       |  Tim Mitra (Cari Nama/Email...) |
|  Diskusi Internal Tim                 |  [Ketik nama...] -> Auto RACI   |
+---------------------------------------+---------------------------------+
```

### Wireframe C — Portal Survei Konsumen (Mobile-First View)
```text
+-------------------------------+
|  SIM-NPD  ·  Survei Publik    |
+-------------------------------+
|  [Terkunci / Aktif]           |
|  Uji Coba Dompet Kulit RFID   |
|  Lokasi: Garut & Bandung      |
|  ---------------------------  |
|  Rating Produk: [1][2][3][4][5]|
|  Minat Beli: (o) Ya  ( ) Tidak|
|  Ulasan: [                  ] |
|  [   Kirim Survei (1x)     ]  |
+-------------------------------+
| [Home] [Proyek] [Ide] [Mitra] |
+-------------------------------+
```

### Wireframe D — Sertifikat Resmi Peluncuran & Inovasi Ber-TTE (Format PDF A4 Landscape)
```text
+===========================================================================+
| [Logo UII]  PEMERINTAH KAB. GARUT · DINAS KOPERASI, UKM & PERINDUSTRIAN   |
|             Platform Kolaborasi Multi-Stakeholder (SIM-NPD)  [CERT-HKI..] |
| ------------------------------------------------------------------------- |
|             SERTIFIKAT INOVASI & PELUNCURAN PRODUK                        |
|      Surat Pencatatan Karya Inovasi & Perlindungan Desain Kolaboratif     |
|  +---------------------------------------------------------------------+  |
|  | Nama Produk: Jaket Kulit Touring Ringan     Kode: NPD-2026-0018     |  |
|  | Pemilik Usaha: CV Kulit Sukaregang (NIB)    Tanggal: 15 Nov 2026    |  |
|  | Kontributor Pentahelix: [Akademisi UII] [Pemasok Garut]             |  |
|  +---------------------------------------------------------------------+  |
|  [QR TTE] Ditandatangani Elektronik         VERIFIED BY PEMERINTAH [Adm]  |
|  SHA-256: 9F4E8A1C...                       Kepala Dinas Perindustrian    |
+===========================================================================+
```
