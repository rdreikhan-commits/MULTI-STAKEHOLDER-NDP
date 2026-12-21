# Dokumen 02 — Alur Proses, System Flow, BPMN, dan Use Case

**Sistem:** SIM-NPD UMKM (Revisi 5 Stakeholder Resmi)

---

## 1. End-to-End System Flowchart (Alur Program Utama)

```mermaid
flowchart TD
    Start(["Mulai / Buka Aplikasi"]) --> AuthCheck{"Sudah Login JWT?"}
    AuthCheck -- "Belum" --> LoginReg["Masuk / Daftar 5 Peran atau Demo 1-Klik"]
    LoginReg --> RoleReg{"Peran Baru = Konsumen?"}
    RoleReg -- "Ya" --> AutoActive["Status ACTIVE Langsung Aktif"]
    RoleReg -- "Tidak (UMKM/Akad/Sup/Pem)" --> PendingGov["Status PENDING_VERIFICATION"]
    PendingGov --> GovVerify["Pemerintah [Adm] Verifikasi Akun"]
    GovVerify -- "Setujui" --> AutoActive
    GovVerify -- "Tolak + Alasan" --> Rejected(["Status REJECTED"])

    AuthCheck -- "Ya" --> RoleDash["Beranda Tugas Kolaborasi Per Peran"]
    AutoActive --> RoleDash

    RoleDash --> T1["Tahap 1: Ideasi, Riset Tren, Material & Kebijakan"]
    T1 --> G1{"Gate 1 (UMKM Owner): Minimal 1 Ide?"}
    G1 -- "PASS_GO" --> T2["Tahap 2: Screening (Bobot 100%, Skor R&D, Stok, Regulasi)"]
    G1 -- "NO_GO" --> Archived(["Proyek ARCHIVED (Read-Only)"])

    T2 --> G2{"Gate 2 (UMKM Owner): Weighted Score >= 3.50 & Semua Terisi?"}
    G2 -- "REVISION" --> T1
    G2 -- "PASS_GO" --> T3["Tahap 3: Dokumen Konsep, Co-Design & Uji Konsep Konsumen"]

    T3 --> G3{"Gate 3 (UMKM Owner): Minat Konsumen >= 70%?"}
    G3 -- "REVISION (v2.0)" --> T3
    G3 -- "PASS_GO" --> T4["Tahap 4: Strategi Pasar, Penawaran Supplier & HPP AES-256-GCM"]

    T4 --> G4{"Gate 4 (UMKM Owner): Strategi, Quote & Margin > 0?"}
    G4 -- "REVISION" --> T3
    G4 -- "PASS_GO" --> T5["Tahap 5: Sampel Material, Prototipe, Uji Lab & Izin Halal/SNI"]

    T5 --> G5{"Gate 5 (UMKM Owner): Prototipe & Lab PASSED?"}
    G5 -- "REVISION (v1.x)" --> T5
    G5 -- "PASS_GO" --> T6["Tahap 6: Uji Pasar Terbatas & Rating Konsumen"]

    T6 --> G6{"Gate 6 (UMKM Owner): Rating >= 3.5/5? (Dual Rollback)"}
    G6 -- "Revisi Fisik" --> T5
    G6 -- "Revisi Harga/Bisnis" --> T4
    G6 -- "PASS_GO" --> T7["Tahap 7: Kelengkapan Izin Edar, Event & Komitmen Pasokan"]

    T7 --> G7{"ACC Gate 7 (KHUSUS PEMERINTAH): Izin Edar PASSED?"}
    G7 -- "Tolak / Perbaiki" --> Archived
    G7 -- "ACC PELUNCURAN" --> Launched["Status LAUNCHED + Auto-Terbit Sertifikat TTE A4"]

    Launched --> Eval["M11: Evaluasi 4 Dimensi NPD (UMKM) & Survei MCE (5 Aktor)"]
    Eval --> CloseProj["UMKM Tutup Proyek (CLOSE_PROJECT)"]
    CloseProj --> Done(["Proyek CLOSED + Dataset SmartPLS Siap"])
```

---

## 2. Alur Lintas Aktor (Gaya BPMN 2.0 / Cross-Functional Swimlane)

Diagram berikut memetakan serah-terima tugas antar **5 Stakeholder + Sistem (RBAC & Audit Engine)** dari tahap awal hingga sertifikasi TTE:

```mermaid
sequenceDiagram
    autonumber
    actor U as UMKM (Orchestrator)
    actor A as Akademisi (R&D)
    actor S as Supplier (Pemasok)
    actor K as Konsumen (Pasar)
    actor P as Pemerintah [Adm]
    participant SYS as Sistem SIM-NPD (RBAC/Crypto/TTE)

    Note over U,SYS: TAHAP 1-2: Inisiasi Proyek, Ideasi & Penyaringan
    U->>SYS: Buat Proyek NPD & Undang Mitra (RACI Otomatis)
    A->>SYS: Input Riset Tren & Nilai Kelayakan R&D (1-5)
    S->>SYS: Verifikasi Ketersediaan Stok & Lead Time Material
    P->>SYS: Beri Catatan Regulasi Awal (SNI/Halal)
    U->>SYS: Tetapkan Bobot 100% -> Putuskan Gate 1 & Gate 2 (PASS_GO)
    SYS-->>U: Validasi Syarat + Catat stage_gate_history & audit_logs

    Note over U,SYS: TAHAP 3-4: Pengembangan Konsep, Uji Konsep & Bisnis
    U->>SYS: Susun Konsep Produk Berversi (v1.0)
    A->>SYS: Rancang Kuesioner Uji Konsep Publik
    K->>SYS: Isi Survei Uji Konsep (Anonim SHA-256)
    U->>SYS: Putuskan Gate 3 (Minat >= 70%)
    A->>SYS: Susun Strategi Segmentasi & Positioning
    S->>SYS: Kirim Penawaran Harga/MOQ (Terisolasi own)
    U->>SYS: Hitung HPP/BEP/Margin -> Enkripsi AES-256-GCM & Putuskan Gate 4

    Note over U,SYS: TAHAP 5-6: Prototipe, Uji Lab, Izin & Uji Pasar
    U->>SYS: Ajukan Permintaan Sampel / Pesan Material dari Katalog
    S->>SYS: Kirim Resi Sampel (SHIPPED) & Konfirmasi Batch Uji Pasar
    U->>SYS: Catat Log Sampling Prototipe (v1.0)
    A->>SYS: Input Hasil Uji Mutu Lab (PASSED)
    P->>SYS: Verifikasi Checklist Halal / SNI (Konsol Pemerintah)
    U->>SYS: Putuskan Gate 5 & Buka Skenario Uji Pasar
    K->>SYS: Kirim Rating & Ulasan Uji Nyata (Terkunci 1x per tes)
    U->>SYS: Putuskan Gate 6 (Dual Rollback T5/T4 atau Lanjut T7)

    Note over U,SYS: TAHAP 7 & EVALUASI M11: Peluncuran & Sertifikat TTE A4
    U->>SYS: Unggah Berkas Izin Edar Pra-Peluncuran
    P->>SYS: Verifikasi Izin & Klik "ACC Peluncuran Produk" (Gate 7)
    SYS->>SYS: Terbitkan Otomatis Sertifikat Inovasi TTE + Hash SHA-256
    SYS-->>U: Notifikasi Terbit CERT-HKI + Unduh PDF A4
    K->>SYS: Daftar Tiket Event & Tulis Ulasan Katalog Rilis
    U->>SYS: Isi Evaluasi 4 Dimensi Kinerja NPD & Tutup Proyek
    A->>SYS: Unduh CSV Pilot Test & Lihat Klaster R&D / Model H1-H6
```

---

## 3. Use Case Diagram (Tepat 5 Stakeholder Resmi)

Sesuai arsitektur **Revisi 5 Stakeholder**, platform memiliki **tepat 5 aktor** (fungsi Admin Sistem terintegrasi di aktor Pemerintah `[Adm]`):

```mermaid
flowchart LR
    subgraph Actors["5 Aktor Ekosistem"]
        U["UMKM (Orchestrator)"]
        A["Akademisi (R&D)"]
        K["Konsumen (Publik)"]
        P["Pemerintah [Adm] (Super-Actor & Admin)"]
        S["Supplier (Pemasok)"]
    end

    subgraph System["Platform Digital SIM-NPD UMKM"]
        UC1(["Kelola Profil & Autentikasi JWT"])
        UC2(["Buat Proyek NPD, Undang Mitra & Kelola Ide"])
        UC3(["Screening Terbobot 100% & Keputusan Gate 1-6"])
        UC4(["Uji Konsep, Survei Uji Pasar & Ulasan Rilis"])
        UC5(["Kalkulator HPP/BEP Enkripsi AES-256-GCM"])
        UC6(["Katalog Material Real-Time, Sampel & Kontrak"])
        UC7(["Uji Mutu Lab, Klaster R&D & Ekspor SmartPLS CSV"])
        UC8(["Verifikasi Akun, Izin Halal/SNI & Moderasi Forum"])
        UC9(["ACC Peluncuran Gate 7 & Terbit Sertifikat TTE A4"])
        UC10(["Evaluasi Kinerja NPD & Survei MCE"])
    end

    U --> UC1
    U --> UC2
    U --> UC3
    U --> UC5
    U --> UC10

    A --> UC1
    A --> UC2
    A --> UC4
    A --> UC7
    A --> UC10

    K --> UC1
    K --> UC4
    K --> UC10

    P --> UC1
    P --> UC8
    P --> UC9
    P --> UC10

    S --> UC1
    S --> UC6
    S --> UC10
```

---

## 4. Aturan Transisi Kritis (Anti-Fast-Track & Dual Rollback)

1. **Batas Revisi Maksimal 2×:** Apabila proyek mengalami `REVISION_ROLLBACK` lebih dari 2 kali pada gerbang yang sama, antarmuka menampilkan peringatan keras agar UMKM memilih *Lanjutkan* atau *Hentikan Proyek (`NO_GO_ARCHIVE`)*.
2. **Dual Rollback Gate 6:** Jika uji pasar gagal atau rating `< 3.5`, UMKM dapat mengembalikan alur ke **Tahap 5** (perbaikan fisik/prototipe) **atau Tahap 4** (revisi strategi harga/bisnis), yang otomatis menaikkan versi (`v1.0 → v1.1`) dan mengunci ulang tahapan sesudahnya.
3. **Penguncian ACC Peluncuran:** Hanya `ROLE_PEMERINTAH` yang dapat mengubah status proyek menjadi `LAUNCHED` melalui Gate 7 setelah minimal 1 dokumen izin berstatus `PASSED`.
