# Dokumen 04 — Perancangan Basis Data (ERD 29 Tabel & Kamus Data)

**Basis Data:** PostgreSQL 16 (Produksi/Neon) & SQLite (Simulasi Lokal), dikelola melalui [schema.prisma](file:///d:/2026/KAMPUS/DESERTASI/SISTEM/prisma/schema.prisma), [schema.postgresql.prisma](file:///d:/2026/KAMPUS/DESERTASI/SISTEM/prisma/schema.postgresql.prisma), dan DDL [postgresql.sql](file:///d:/2026/KAMPUS/DESERTASI/SISTEM/prisma/postgresql.sql).  
**Total Entitas:** **29 Tabel Relasional (3NF)** dibagi ke dalam **4 Domain**.

---

## 1. Diagram ERD per Domain

### Domain 1 — Akun, Peran & Profil (5 Tabel)
```mermaid
erDiagram
    roles ||--o{ users : "has"
    users ||--o| umkm_profiles : "owns"
    users ||--o| stakeholder_profiles : "owns"
    users ||--o{ users : "verified_by"
    master_data {
        int id PK
        string category
        string code
    }
```

### Domain 2 — Proyek, Stage-Gate, Ideasi & Screening (7 Tabel)
```mermaid
erDiagram
    users ||--o{ npd_projects : "owns_umkm"
    npd_projects ||--o{ project_members : "has_team"
    users ||--o{ project_members : "member_or_inviter"
    npd_projects ||--o{ npd_stages : "has_7_stages"
    npd_projects ||--o{ stage_gate_history : "logs_immutable"
    npd_projects ||--o{ ideas : "collects"
    npd_projects ||--o{ screening_criteria : "defines"
    ideas ||--o{ idea_evaluations : "evaluated_in"
    screening_criteria ||--o{ idea_evaluations : "scored_on"
```

### Domain 3 — Konsep, Bisnis, Pasokan & Prototipe (8 Tabel)
```mermaid
erDiagram
    npd_projects ||--o{ product_concepts : "has"
    product_concepts ||--o{ concept_tests : "tested_via"
    npd_projects ||--o{ concept_tests : "runs"
    raw_materials ||--o{ supplier_quotes : "quoted_for"
    npd_projects ||--o{ supplier_quotes : "receives"
    npd_projects ||--|| project_financials : "encrypts_aes256"
    npd_projects ||--o{ sample_shipments : "ships"
    raw_materials ||--o{ sample_shipments : "referenced_in"
    npd_projects ||--o{ prototypes : "builds"
    npd_projects ||--o{ lab_tests_certifications : "verifies_and_tte"
    prototypes ||--o{ lab_tests_certifications : "tested_in"
```

### Domain 4 — Event, Umpan Balik, Forum, Evaluasi & Audit (9 Tabel)
```mermaid
erDiagram
    users ||--o{ policy_announcements : "publishes"
    npd_projects ||--o{ events : "launches_at"
    events ||--o{ event_registrations : "registers"
    npd_projects ||--o{ feedback : "receives_anonymized"
    concept_tests ||--o{ feedback : "collects_responses"
    npd_projects ||--|| npd_performance_metrics : "evaluates"
    npd_projects ||--o{ forum_threads : "discusses"
    forum_threads ||--o{ forum_posts : "contains"
    npd_projects ||--o{ notifications : "notifies"
    audit_logs {
        string id PK
        string actor_role
        string action
        int http_status
    }
```

---

## 2. Kamus Data Ringkas (29 Tabel Lengkap)

### Domain 1: Akun, Peran & Profil (5 Tabel)

| No | Tabel | Kunci & Relasi Utama | Kolom Inti & Keterangan Tipe |
| :---: | :--- | :--- | :--- |
| 1 | `roles` | **PK** `id (Int)` · **UK** `code` | `code` (tepat 5: `ROLE_UMKM`, `ROLE_AKADEMISI`, `ROLE_KONSUMEN`, `ROLE_PEMERINTAH`, `ROLE_SUPPLIER`), `name`, `description`, `is_platform_admin` (`TRUE` hanya Pemerintah), `created_at` |
| 2 | `users` | **PK** `id (UUID)` · **FK** `role_id → roles.id`, `verified_by → users.id` · **UK** `email` | `email`, `password_hash`, `full_name`, `phone`, `status` (`PENDING_VERIFICATION`/`ACTIVE`/`REJECTED`/`SUSPENDED`), `rejection_reason`, `otp_code`, `otp_verified_at`, `failed_login_attempts`, `locked_until`, `verified_at`, `created_at`, `updated_at`, `deleted_at` |
| 3 | `umkm_profiles` | **PK** `id (UUID)` · **FK/UK** `user_id → users.id` | `business_name`, `nib_number`, `business_scale` (`MIKRO`/`KECIL`/`MENENGAH`), `sector`, `has_npd_experience` (Bool), `district_regency`, `address`, `legal_doc_url`, timestamps |
| 4 | `stakeholder_profiles` | **PK** `id (UUID)` · **FK/UK** `user_id → users.id` | `institution_name`, `identifier_type` (`NIDN`/`NIP`/`SIUP`/`KTP`), `identifier_number`, `expertise_or_category`, `district_regency`, `supporting_doc_url`, timestamps |
| 5 | `master_data` | **PK** `id (Int)` · **UK** `(category, code)` | `category` (`SECTOR`/`REGULATION`/`UNIT`/`WEIGHT_DEFAULT`/`MCE_ITEM`), `code`, `label`, `value_json`, `is_active`, `sort_order`, `deleted_at` |

### Domain 2: Proyek, Stage-Gate, Ideasi & Screening (7 Tabel)

| No | Tabel | Kunci & Relasi Utama | Kolom Inti & Keterangan Tipe |
| :---: | :--- | :--- | :--- |
| 6 | `npd_projects` | **PK** `id (UUID)` · **FK** `owner_umkm_id → users.id` · **UK** `project_code` | `project_code`, `title`, `description`, `sector`, `status` (`DRAFT`/`ACTIVE`/`ON_HOLD`/`ARCHIVED`/`LAUNCHED`/`CLOSED`), `current_stage_no` (1–7), `target_release_date`, `initial_budget` (Float), `deleted_at` |
| 7 | `project_members` | **PK** `id (UUID)` · **FK** `project_id`, `user_id`, `invited_by` · **UK** `(project_id, user_id)` | `role_in_project`, `raci_code` (`R`/`A`/`C`/`I`), `invitation_status` (`PENDING`/`ACCEPTED`/`DECLINED`), `responded_at`, `created_at` |
| 8 | `npd_stages` | **PK** `id (UUID)` · **FK** `project_id → npd_projects.id` · **UK** `(project_id, stage_no)` | `stage_no` (1..7), `stage_name`, `status` (`LOCKED`/`IN_PROGRESS`/`COMPLETED`/`REVISION`), `version_no` (`v1.0`..), `sla_due_at`, `completed_at` |
| 9 | `stage_gate_history` | **PK** `id (UUID)` · **FK** `project_id`, `decided_by → users.id` | *(Append-only/Immutable)* `stage_no`, `version_no`, `decision` (`PASS_GO`/`HOLD`/`REVISION_ROLLBACK`/`NO_GO_ARCHIVE`/`CLOSE_PROJECT`), `rollback_to_stage`, `notes`, `decided_at` |
| 10 | `ideas` | **PK** `id (UUID)` · **FK** `project_id` (nullable), `author_id → users.id` | `source_type` (`MARKET_TREND`/`COCREATION`/`MATERIAL_INNOVATION`/`POLICY_ALIGNED`), `title`, `description`, `target_segment`, `material_ref`, `attachment_url`, `rd_feasibility_score`, `rd_notes`, `supply_available`, `supply_notes`, `regulation_notes`, `risk_flag`, `weighted_score`, `status`, `deleted_at` |
| 11 | `screening_criteria` | **PK** `id (UUID)` · **FK** `project_id`, `created_by → users.id` | `name`, `description`, `weight_percent` (total per proyek = 100%), timestamps |
| 12 | `idea_evaluations` | **PK** `id (UUID)` · **FK** `idea_id`, `criterion_id`, `evaluator_id` · **UK** `(idea_id, criterion_id, evaluator_id)` | `score` (Float 1..5), `notes`, timestamps |

### Domain 3: Konsep, Bisnis, Pasokan & Prototipe (8 Tabel)

| No | Tabel | Kunci & Relasi Utama | Kolom Inti & Keterangan Tipe |
| :---: | :--- | :--- | :--- |
| 13 | `product_concepts` | **PK** `id (UUID)` · **FK** `project_id`, `author_id → users.id` | `version_no`, `title`, `concept_summary`, `variants_json`, `technical_specs`, `material_specs`, `co_design_notes`, `attachment_url` |
| 14 | `concept_tests` | **PK** `id (UUID)` · **FK** `project_id`, `concept_id` (nullable), `created_by` | `test_type` (`CONCEPT_TEST`/`MARKET_TEST`), `title`, `description`, `questionnaire_schema_json`, `location`, `test_price`, `unit_quota`, `is_public`, `status` (`OPEN`/`CLOSED`) |
| 15 | `raw_materials` | **PK** `id (UUID)` · **FK** `supplier_id → users.id` · **UK** `material_code` | `name`, `category`, `specifications`, `unit`, `min_order_qty`, `unit_price_est`, `lead_time_days`, `stock_status` (`AVAILABLE`/`LIMITED`/`OUT_OF_STOCK`), `is_eco_certified`, `deleted_at` |
| 16 | `supplier_quotes` | **PK** `id (UUID)` · **FK** `project_id`, `supplier_id`, `material_id` (nullable) | `quote_type` (`BUSINESS_ANALYSIS`/`MARKET_BATCH`/`COMMERCIAL_COMMITMENT`), `unit_price`, `moq`, `lead_time_days`, `monthly_capacity`, `quality_guarantee`, `delivery_schedule`, `notes`, `status` |
| 17 | `project_financials` | **PK** `id (UUID)` · **FK/UK** `project_id` · **FK** `updated_by` | `hpp_encrypted`, `bep_units_encrypted`, `selling_price_encrypted`, `margin_percent_encrypted`, `cost_risk_notes_encrypted` (**AES-256-GCM**), `marketing_strategy_json` |
| 18 | `sample_shipments` | **PK** `id (UUID)` · **FK** `project_id`, `supplier_id`, `requested_by`, `material_id` | `tracking_number`, `courier_name`, `quantity`, `unit`, `status` (`REQUESTED`/`SHIPPED`/`RECEIVED`), `shipped_at`, `received_at`, `notes` |
| 19 | `prototypes` | **PK** `id (UUID)` · **FK** `project_id`, `created_by → users.id` | `version_no`, `title`, `sampling_notes`, `photo_url`, `progress_percent`, `status` (`SAMPLING`/`TESTING`/`APPROVED`/`NEEDS_ITERATION`) |
| 20 | `lab_tests_certifications` | **PK** `id (UUID)` · **FK** `project_id`, `prototype_id` (nullable), `tested_by` | `record_type` (`LAB_QUALITY_TEST`/`HALAL_CHECKLIST`/`SNI_CHECKLIST`/`DISTRIBUTION_PERMIT`/`INNOVATION_CERTIFICATE`), `title`, `result_status`, `metrics_json`, `recommendations`, `certificate_ref`, `attachment_url` |

### Domain 4: Event, Umpan Balik, Forum, Evaluasi & Audit (9 Tabel)

| No | Tabel | Kunci & Relasi Utama | Kolom Inti & Keterangan Tipe |
| :---: | :--- | :--- | :--- |
| 21 | `policy_announcements` | **PK** `id (UUID)` · **FK** `author_id → users.id` | `category` (`POLICY`/`INCENTIVE`/`BROADCAST`/`REGULATION`), `title`, `content`, `sector`, `incentive_quota`, `applications_json`, `deadline_at`, `is_pinned`, `status`, `deleted_at` |
| 22 | `events` | **PK** `id (UUID)` · **FK** `project_id` (nullable), `organizer_id` | `title`, `description`, `location`, `event_date`, `quota`, `status` (`UPCOMING`/`ONGOING`/`COMPLETED`), `deleted_at` |
| 23 | `event_registrations` | **PK** `id (UUID)` · **FK** `event_id`, `user_id` · **UK** `ticket_code`, `(event_id, user_id)` | `ticket_code`, `attendance_status` (`REGISTERED`/`ATTENDED`/`CANCELLED`), `registered_at` |
| 24 | `feedback` | **PK** `id (UUID)` · **FK** `project_id`, `concept_test_id`, `moderated_by` | `feedback_type` (`CONCEPT_RESPONSE`/`MARKET_RESPONSE`/`POST_LAUNCH_REVIEW`/`MCE_SURVEY`), `respondent_hash` (Salted SHA-256), `respondent_role`, `rating`, `converted_to_buy`, `answers_json`, `comment`, `moderated_status`, `moderation_reason`, `deleted_at` |
| 25 | `npd_performance_metrics` | **PK** `id (UUID)` · **FK/UK** `project_id` · **FK** `evaluated_by` | `time_to_market_days`, `score_time_to_market`, `score_cost_efficiency`, `score_product_quality`, `score_market_acceptance`, `overall_npd_score` (rata-rata otomatis 4 dimensi), `mce_avg_index`, `summary_notes` |
| 26 | `forum_threads` | **PK** `id (UUID)` · **FK** `project_id` (nullable), `author_id` | `stage_no`, `thread_type` (`SUPPLY_PUBLIC`/`PROJECT_INTERNAL`), `title`, `is_pinned`, `status`, `deleted_at` |
| 27 | `forum_posts` | **PK** `id (UUID)` · **FK** `thread_id`, `author_id`, `moderated_by` | `content`, `moderation_reason`, `deleted_at` |
| 28 | `notifications` | **PK** `id (UUID)` · **FK** `user_id`, `project_id` (nullable) | `notif_type` (`SLA_ALERT`/`INVITATION`/`GATE_DECISION`/`VERIFICATION`/`BROADCAST`/`FORUM`), `title`, `message`, `is_read`, `email_simulated`, `created_at` |
| 29 | `audit_logs` | **PK** `id (UUID)` *(Tanpa `updated_at` & `deleted_at`)* | *(Immutable)* `actor_id`, `actor_role`, `action`, `entity_type`, `entity_id`, `project_id`, `http_status` (`200`/`201`/`403`/`409`), `method`, `path`, `details_json`, `ip_address`, `created_at` |
