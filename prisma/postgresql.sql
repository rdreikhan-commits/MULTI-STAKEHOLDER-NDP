-- ============================================================================
-- SIM-NPD UMKM (Revisi 5 Stakeholder) - PostgreSQL 16 Production DDL
-- 29 Tabel Relasional, 4 Domain, 3NF
-- Disertasi Encep Jianul Hayat (NIM 23936003) - UII 2025
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- DOMAIN 1: AKUN, PERAN & PROFIL (5 TABEL)
-- ============================================================================

CREATE TABLE roles (
    id SMALLSERIAL PRIMARY KEY,
    code VARCHAR(32) NOT NULL UNIQUE CHECK (code IN (
        'ROLE_UMKM', 'ROLE_AKADEMISI', 'ROLE_KONSUMEN', 'ROLE_PEMERINTAH', 'ROLE_SUPPLIER'
    )),
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    is_platform_admin BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id SMALLINT NOT NULL REFERENCES roles(id),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(200) NOT NULL,
    phone VARCHAR(32),
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING_VERIFICATION' CHECK (status IN (
        'PENDING_VERIFICATION', 'ACTIVE', 'REJECTED', 'SUSPENDED'
    )),
    rejection_reason TEXT,
    otp_code VARCHAR(12),
    otp_verified_at TIMESTAMPTZ,
    failed_login_attempts SMALLINT NOT NULL DEFAULT 0,
    locked_until TIMESTAMPTZ,
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE umkm_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(200) NOT NULL,
    nib_number VARCHAR(64) NOT NULL,
    business_scale VARCHAR(32) NOT NULL CHECK (business_scale IN ('MIKRO', 'KECIL', 'MENENGAH')),
    sector VARCHAR(100) NOT NULL,
    has_npd_experience BOOLEAN NOT NULL DEFAULT FALSE,
    district_regency VARCHAR(120) NOT NULL,
    address TEXT NOT NULL,
    legal_doc_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE stakeholder_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    institution_name VARCHAR(200) NOT NULL,
    identifier_type VARCHAR(32) NOT NULL,
    identifier_number VARCHAR(64) NOT NULL,
    expertise_or_category VARCHAR(150) NOT NULL,
    district_regency VARCHAR(120) NOT NULL,
    supporting_doc_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE master_data (
    id SERIAL PRIMARY KEY,
    category VARCHAR(48) NOT NULL,
    code VARCHAR(64) NOT NULL,
    label VARCHAR(150) NOT NULL,
    value_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order SMALLINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    UNIQUE (category, code)
);

-- ============================================================================
-- DOMAIN 2: PROYEK, STAGE-GATE, IDEASI & SCREENING (7 TABEL)
-- ============================================================================

CREATE TABLE npd_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_code VARCHAR(32) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    sector VARCHAR(100) NOT NULL,
    owner_umkm_id UUID NOT NULL REFERENCES users(id),
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT' CHECK (status IN (
        'DRAFT', 'ACTIVE', 'ON_HOLD', 'ARCHIVED', 'LAUNCHED', 'CLOSED'
    )),
    current_stage_no SMALLINT NOT NULL DEFAULT 1 CHECK (current_stage_no BETWEEN 1 AND 7),
    target_release_date TIMESTAMPTZ,
    initial_budget NUMERIC(15, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE project_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES npd_projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_in_project VARCHAR(64) NOT NULL,
    raci_code VARCHAR(4) NOT NULL DEFAULT 'R' CHECK (raci_code IN ('R', 'A', 'C', 'I')),
    invitation_status VARCHAR(24) NOT NULL DEFAULT 'PENDING' CHECK (invitation_status IN (
        'PENDING', 'ACCEPTED', 'DECLINED'
    )),
    invited_by UUID NOT NULL REFERENCES users(id),
    responded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (project_id, user_id)
);

CREATE TABLE npd_stages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES npd_projects(id) ON DELETE CASCADE,
    stage_no SMALLINT NOT NULL CHECK (stage_no BETWEEN 1 AND 7),
    stage_name VARCHAR(120) NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'LOCKED' CHECK (status IN (
        'LOCKED', 'IN_PROGRESS', 'COMPLETED', 'REVISION'
    )),
    version_no VARCHAR(16) NOT NULL DEFAULT 'v1.0',
    sla_due_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (project_id, stage_no)
);

-- APPEND-ONLY TABLE (NO updated_at / deleted_at)
CREATE TABLE stage_gate_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES npd_projects(id) ON DELETE CASCADE,
    stage_no SMALLINT NOT NULL CHECK (stage_no BETWEEN 1 AND 7),
    version_no VARCHAR(16) NOT NULL,
    decision VARCHAR(32) NOT NULL CHECK (decision IN (
        'PASS_GO', 'HOLD', 'REVISION_ROLLBACK', 'NO_GO_ARCHIVE'
    )),
    rollback_to_stage SMALLINT,
    decided_by UUID NOT NULL REFERENCES users(id),
    notes TEXT NOT NULL,
    decided_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ideas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES npd_projects(id) ON DELETE SET NULL,
    author_id UUID NOT NULL REFERENCES users(id),
    source_type VARCHAR(40) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    target_segment VARCHAR(150),
    material_ref VARCHAR(150),
    attachment_url TEXT,
    rd_feasibility_score NUMERIC(4, 2),
    rd_notes TEXT,
    supply_available BOOLEAN,
    supply_notes TEXT,
    regulation_notes TEXT,
    risk_flag VARCHAR(32) NOT NULL DEFAULT 'NONE',
    weighted_score NUMERIC(5, 2),
    status VARCHAR(24) NOT NULL DEFAULT 'SUBMITTED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE screening_criteria (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES npd_projects(id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    description TEXT,
    weight_percent NUMERIC(5, 2) NOT NULL CHECK (weight_percent >= 0 AND weight_percent <= 100),
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE idea_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idea_id UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
    criterion_id UUID NOT NULL REFERENCES screening_criteria(id) ON DELETE CASCADE,
    evaluator_id UUID NOT NULL REFERENCES users(id),
    score NUMERIC(4, 2) NOT NULL CHECK (score BETWEEN 1 AND 5),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (idea_id, criterion_id, evaluator_id)
);

-- ============================================================================
-- DOMAIN 3: KONSEP, BISNIS, PASOKAN & PROTOTIPE (8 TABEL)
-- ============================================================================

CREATE TABLE product_concepts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES npd_projects(id) ON DELETE CASCADE,
    version_no VARCHAR(16) NOT NULL,
    title VARCHAR(255) NOT NULL,
    concept_summary TEXT NOT NULL,
    variants_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    technical_specs TEXT NOT NULL,
    material_specs TEXT NOT NULL,
    author_id UUID NOT NULL REFERENCES users(id),
    co_design_notes TEXT,
    attachment_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE concept_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES npd_projects(id) ON DELETE CASCADE,
    concept_id UUID REFERENCES product_concepts(id) ON DELETE SET NULL,
    test_type VARCHAR(24) NOT NULL CHECK (test_type IN ('CONCEPT_TEST', 'MARKET_TEST')),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    questionnaire_schema_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    location VARCHAR(200),
    test_price NUMERIC(14, 2),
    unit_quota INTEGER,
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(16) NOT NULL DEFAULT 'OPEN',
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE raw_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier_id UUID NOT NULL REFERENCES users(id),
    material_code VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(100) NOT NULL,
    specifications TEXT NOT NULL,
    unit VARCHAR(32) NOT NULL,
    min_order_qty INTEGER NOT NULL,
    unit_price_est NUMERIC(14, 2) NOT NULL,
    lead_time_days SMALLINT NOT NULL,
    stock_status VARCHAR(24) NOT NULL DEFAULT 'AVAILABLE',
    is_eco_certified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE supplier_quotes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES npd_projects(id) ON DELETE CASCADE,
    supplier_id UUID NOT NULL REFERENCES users(id),
    material_id UUID REFERENCES raw_materials(id) ON DELETE SET NULL,
    quote_type VARCHAR(32) NOT NULL DEFAULT 'BUSINESS_ANALYSIS',
    unit_price NUMERIC(14, 2) NOT NULL,
    moq INTEGER NOT NULL,
    lead_time_days SMALLINT NOT NULL,
    monthly_capacity INTEGER,
    quality_guarantee TEXT,
    delivery_schedule TEXT,
    notes TEXT,
    status VARCHAR(24) NOT NULL DEFAULT 'SUBMITTED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AES-256-GCM ENCRYPTED UMKM FINANCIAL PROJECTION
CREATE TABLE project_financials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL UNIQUE REFERENCES npd_projects(id) ON DELETE CASCADE,
    hpp_encrypted TEXT NOT NULL,
    bep_units_encrypted TEXT NOT NULL,
    selling_price_encrypted TEXT NOT NULL,
    margin_percent_encrypted TEXT NOT NULL,
    cost_risk_notes_encrypted TEXT NOT NULL,
    marketing_strategy_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sample_shipments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES npd_projects(id) ON DELETE CASCADE,
    supplier_id UUID NOT NULL REFERENCES users(id),
    material_id UUID REFERENCES raw_materials(id) ON DELETE SET NULL,
    tracking_number VARCHAR(64) NOT NULL,
    courier_name VARCHAR(80) NOT NULL,
    quantity INTEGER NOT NULL,
    unit VARCHAR(32) NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'REQUESTED',
    requested_by UUID NOT NULL REFERENCES users(id),
    shipped_at TIMESTAMPTZ,
    received_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE prototypes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES npd_projects(id) ON DELETE CASCADE,
    version_no VARCHAR(16) NOT NULL,
    title VARCHAR(255) NOT NULL,
    sampling_notes TEXT NOT NULL,
    photo_url TEXT,
    progress_percent SMALLINT NOT NULL DEFAULT 0,
    status VARCHAR(24) NOT NULL DEFAULT 'SAMPLING',
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lab_tests_certifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES npd_projects(id) ON DELETE CASCADE,
    prototype_id UUID REFERENCES prototypes(id) ON DELETE SET NULL,
    record_type VARCHAR(32) NOT NULL,
    title VARCHAR(255) NOT NULL,
    tested_by UUID NOT NULL REFERENCES users(id),
    result_status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
    metrics_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    recommendations TEXT,
    certificate_ref VARCHAR(120),
    attachment_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- DOMAIN 4: EVENT, UMPAN BALIK, FORUM, EVALUASI & AUDIT (9 TABEL)
-- ============================================================================

CREATE TABLE policy_announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL REFERENCES users(id),
    category VARCHAR(32) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    sector VARCHAR(100),
    incentive_quota VARCHAR(100),
    applications_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    deadline_at TIMESTAMPTZ,
    is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(24) NOT NULL DEFAULT 'PUBLISHED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES npd_projects(id) ON DELETE SET NULL,
    organizer_id UUID NOT NULL REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    event_date TIMESTAMPTZ NOT NULL,
    quota INTEGER NOT NULL DEFAULT 100,
    status VARCHAR(24) NOT NULL DEFAULT 'UPCOMING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ticket_code VARCHAR(40) NOT NULL UNIQUE,
    attendance_status VARCHAR(24) NOT NULL DEFAULT 'REGISTERED',
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (event_id, user_id)
);

CREATE TABLE feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES npd_projects(id) ON DELETE CASCADE,
    concept_test_id UUID REFERENCES concept_tests(id) ON DELETE SET NULL,
    feedback_type VARCHAR(32) NOT NULL,
    respondent_hash VARCHAR(64) NOT NULL,
    respondent_role VARCHAR(32) NOT NULL,
    rating SMALLINT CHECK (rating BETWEEN 1 AND 5),
    converted_to_buy BOOLEAN,
    answers_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    comment TEXT,
    moderated_status VARCHAR(24) NOT NULL DEFAULT 'VISIBLE',
    moderation_reason TEXT,
    moderated_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE npd_performance_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL UNIQUE REFERENCES npd_projects(id) ON DELETE CASCADE,
    evaluated_by UUID NOT NULL REFERENCES users(id),
    time_to_market_days INTEGER NOT NULL,
    score_time_to_market NUMERIC(3, 2) NOT NULL,
    score_cost_efficiency NUMERIC(3, 2) NOT NULL,
    score_product_quality NUMERIC(3, 2) NOT NULL,
    score_market_acceptance NUMERIC(3, 2) NOT NULL,
    overall_npd_score NUMERIC(4, 2) GENERATED ALWAYS AS (
        ROUND((score_time_to_market + score_cost_efficiency + score_product_quality + score_market_acceptance) / 4.0, 2)
    ) STORED,
    mce_avg_index NUMERIC(4, 2) NOT NULL DEFAULT 0,
    summary_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE forum_threads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES npd_projects(id) ON DELETE CASCADE,
    stage_no SMALLINT,
    thread_type VARCHAR(32) NOT NULL,
    title VARCHAR(255) NOT NULL,
    author_id UUID NOT NULL REFERENCES users(id),
    is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(24) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE forum_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id UUID NOT NULL REFERENCES forum_threads(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    moderation_reason TEXT,
    moderated_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id UUID REFERENCES npd_projects(id) ON DELETE SET NULL,
    notif_type VARCHAR(32) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    email_simulated BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- IMMUTABLE AUDIT LOG (NO updated_at, NO deleted_at)
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID,
    actor_role VARCHAR(32),
    action VARCHAR(120) NOT NULL,
    entity_type VARCHAR(64) NOT NULL,
    entity_id VARCHAR(64),
    project_id UUID,
    http_status SMALLINT NOT NULL DEFAULT 200,
    method VARCHAR(12) NOT NULL DEFAULT 'POST',
    path TEXT NOT NULL DEFAULT '/',
    details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address VARCHAR(64) NOT NULL DEFAULT '127.0.0.1',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ANONYMIZED VIEW FOR AGGREGATION ENDPOINTS (`agg`)
-- ============================================================================
CREATE VIEW v_anonymized_feedback_agg AS
SELECT
    project_id,
    concept_test_id,
    feedback_type,
    respondent_role,
    COUNT(*) AS response_count,
    ROUND(AVG(rating)::numeric, 2) AS avg_rating,
    SUM(CASE WHEN converted_to_buy = TRUE THEN 1 ELSE 0 END) AS conversion_count
FROM feedback
WHERE deleted_at IS NULL AND moderated_status = 'VISIBLE'
GROUP BY project_id, concept_test_id, feedback_type, respondent_role;

-- ============================================================================
-- IMMUTABILITY ENFORCEMENT FOR PRODUCTION APP USER
-- ============================================================================
-- Pastikan role aplikasi `app_user` telah dibuat di PostgreSQL 16 sebelum menjalankan GRANT/REVOKE berikut:
-- CREATE ROLE app_user WITH LOGIN PASSWORD 'change_me_in_prod';
REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs, stage_gate_history FROM app_user;
