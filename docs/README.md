# Paket Dokumentasi Teknis & Arsitektur Sistem — SIM-NPD UMKM

Dokumentasi lengkap **Platform Digital Kolaborasi Multi-Stakeholder NPD UMKM (Revisi 5 Stakeholder)** yang diselaraskan 100% dengan implementasi aplikasi aktual (`Next.js App Router`, `Prisma ORM`, `PostgreSQL 16` / `SQLite`) dan disertasi *"Pengembangan Model Kolaborasi Multi-Stakeholder dalam Pengembangan Produk Baru pada UKM"* (Encep Jianul Hayat, Program Doktor Rekayasa Industri UII, 2025).

## Daftar Isi Dokumen

1. **[01_Tata_Kelola_RACI_dan_RBAC.md](file:///d:/2026/KAMPUS/DESERTASI/SISTEM/docs/01_Tata_Kelola_RACI_dan_RBAC.md)**  
   Definisi tepat **5 aktor resmi** (`UMKM`, `Akademisi`, `Konsumen`, `Pemerintah [Adm]`, `Supplier`), **Matriks RACI Lengkap** (7 tahap NPD × 5 peran), **Matriks Hak Akses (RBAC)** modul M1–M12, dan aturan keamanan server (Stage-Gate Locking, AES-256-GCM, isolasi `own`, anonimisasi `agg`).
2. **[02_Alur_Sistem_Flowchart_BPMN_UseCase.md](file:///d:/2026/KAMPUS/DESERTASI/SISTEM/docs/02_Alur_Sistem_Flowchart_BPMN_UseCase.md)**  
   Diagram Mermaid **End-to-End Flowchart**, **Diagram Swimlane Lintas Aktor (BPMN 2.0)**, **Use Case Diagram 5 Stakeholder**, dan logika *Dual Rollback* Gate 6 serta ACC Pemerintah Gate 7.
3. **[03_Arsitektur_Modul_dan_IPO.md](file:///d:/2026/KAMPUS/DESERTASI/SISTEM/docs/03_Arsitektur_Modul_dan_IPO.md)**  
   Daftar 11 modul fungsional, pemetaan 34 endpoint API aktual, dan tabel lengkap **Input – Proses – Output (IPO)** dari registrasi hingga ekspor SmartPLS & penerbitan Sertifikat TTE A4.
4. **[04_Perancangan_Database_ERD_dan_Kamus_Data.md](file:///d:/2026/KAMPUS/DESERTASI/SISTEM/docs/04_Perancangan_Database_ERD_dan_Kamus_Data.md)**  
   **Diagram ERD 4 Domain** dan **Kamus Data 29 Tabel Relasional (3NF)** yang disarikan langsung dari `prisma/schema.prisma`.
5. **[05_Sitemap_dan_Wireframe_UIUX.md](file:///d:/2026/KAMPUS/DESERTASI/SISTEM/docs/05_Sitemap_dan_Wireframe_UIUX.md)**  
   Peta navigasi (**5 Menu Inti & Dropdown** per peran) serta *Wireframe Blueprint* desktop, mobile, ruang kerja 7 tahap, dan Sertifikat Inovasi A4 ber-TTE.
