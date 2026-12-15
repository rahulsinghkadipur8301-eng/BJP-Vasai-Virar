-- ============================================================================
-- Migration 000: Complete Additive PostgreSQL Baseline Schema
-- BJP Vasai Virar Palghar Portal (Preserving bva_* table identifiers inside an
-- isolated BJP PostgreSQL database).
--
-- Properties:
--   - Strictly additive & idempotent (CREATE TABLE IF NOT EXISTS / CREATE INDEX IF NOT EXISTS)
--   - Safe on BOTH a brand-new empty Cloud SQL PostgreSQL database AND an existing DB
--   - Zero DROP, zero TRUNCATE, zero destructive mutations
--   - Requires NO SUPERUSER, NO CREATE EXTENSION, NO CREATEROLE, and NO ALTER DATABASE
-- ============================================================================

BEGIN;

-- 1. Core platform tables
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  actor_uid TEXT,
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_slug TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_records (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL,
  module_type TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_mr TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  summary_mr TEXT NOT NULL,
  summary_hi TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_mr TEXT NOT NULL,
  body_hi TEXT NOT NULL,
  event_date TEXT NOT NULL,
  decade TEXT NOT NULL,
  region TEXT NOT NULL,
  category TEXT NOT NULL,
  attribution_type TEXT NOT NULL,
  responsible_org TEXT NOT NULL,
  verification_state TEXT NOT NULL,
  workflow_status TEXT NOT NULL,
  translation_status TEXT NOT NULL,
  source_title TEXT NOT NULL,
  source_url TEXT NOT NULL,
  source_publisher TEXT NOT NULL,
  media_path TEXT NOT NULL,
  media_creator TEXT NOT NULL,
  media_attribution TEXT NOT NULL,
  media_permission TEXT NOT NULL,
  is_sample_staging BOOLEAN NOT NULL,
  created_by_uid TEXT,
  approved_by_uid TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  published_at TIMESTAMP
);

-- 2. Member Photographs (Private GCS metadata + backward-compatible nullable Base64)
CREATE TABLE IF NOT EXISTS bva_member_photos (
  object_key TEXT PRIMARY KEY,
  mime_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL,
  sha256 TEXT NOT NULL,
  data_base64 TEXT,
  storage_provider TEXT NOT NULL DEFAULT 'postgres_base64',
  gcs_bucket TEXT,
  gcs_object_path TEXT,
  width INTEGER,
  height INTEGER,
  migrated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Verified Wards, Jurisdictions & Localities
CREATE TABLE IF NOT EXISTS bva_wards (
  ward_id TEXT PRIMARY KEY,
  jurisdiction TEXT NOT NULL DEFAULT 'VVCMC',
  ward_number INTEGER NOT NULL,
  ward_name_en TEXT NOT NULL,
  ward_name_mr TEXT NOT NULL,
  ward_name_hi TEXT NOT NULL,
  assembly_constituency TEXT NOT NULL DEFAULT '',
  boundary_version TEXT NOT NULL DEFAULT 'VVCMC-2026-v1',
  effective_date TEXT NOT NULL DEFAULT '2026-01-17',
  source_document TEXT NOT NULL DEFAULT 'VVCMC Official Ward Delimitation & Jan 2026 Gazette',
  verification_status TEXT NOT NULL DEFAULT 'verified',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_bva_wards_jurisdiction_num ON bva_wards (jurisdiction, ward_number);

CREATE TABLE IF NOT EXISTS bva_municipal_jurisdictions (
  jurisdiction_id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_mr TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  district TEXT NOT NULL DEFAULT 'Palghar',
  state TEXT NOT NULL DEFAULT 'Maharashtra',
  active_boundary_version TEXT NOT NULL DEFAULT 'VVCMC-2026-v1',
  source_document TEXT NOT NULL DEFAULT 'VVCMC Official Ward Delimitation & Jan 2026 Gazette',
  verification_status TEXT NOT NULL DEFAULT 'verified',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bva_towns_stations (
  town_id TEXT PRIMARY KEY,
  jurisdiction_id TEXT NOT NULL REFERENCES bva_municipal_jurisdictions(jurisdiction_id) ON DELETE RESTRICT,
  name_en TEXT NOT NULL,
  name_mr TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  card_display_label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 10,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bva_localities (
  locality_id TEXT PRIMARY KEY,
  jurisdiction_id TEXT NOT NULL REFERENCES bva_municipal_jurisdictions(jurisdiction_id) ON DELETE RESTRICT,
  town_id TEXT NOT NULL REFERENCES bva_towns_stations(town_id) ON DELETE RESTRICT,
  name_en TEXT NOT NULL,
  name_mr TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  pin_codes_csv TEXT NOT NULL DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'verified',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bva_locality_aliases (
  id SERIAL PRIMARY KEY,
  locality_id TEXT NOT NULL REFERENCES bva_localities(locality_id) ON DELETE CASCADE,
  alias_text TEXT NOT NULL,
  normalized_alias TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_bva_loc_alias_unique ON bva_locality_aliases (locality_id, normalized_alias);

CREATE TABLE IF NOT EXISTS bva_ward_locality_relations (
  id SERIAL PRIMARY KEY,
  ward_id TEXT NOT NULL REFERENCES bva_wards(ward_id) ON DELETE CASCADE,
  locality_id TEXT NOT NULL REFERENCES bva_localities(locality_id) ON DELETE CASCADE,
  boundary_version TEXT NOT NULL DEFAULT 'VVCMC-2026-v1',
  match_type TEXT NOT NULL DEFAULT 'primary',
  note_en TEXT NOT NULL DEFAULT 'Your selected locality appears within this ward''s mapped area.'
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_bva_ward_loc_pair ON bva_ward_locality_relations (ward_id, locality_id, boundary_version);

-- 4. Representatives & Referral Ownership
CREATE TABLE IF NOT EXISTS bva_representatives (
  rep_id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  role_type TEXT NOT NULL DEFAULT 'ELECTED_NAGARSEVAK',
  office_title TEXT NOT NULL,
  jurisdiction TEXT NOT NULL DEFAULT 'VVCMC',
  assigned_ward_id TEXT NOT NULL,
  assigned_ward_number INTEGER NOT NULL,
  term_start TEXT NOT NULL,
  term_end TEXT,
  referral_code TEXT NOT NULL UNIQUE,
  referral_code_status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bva_named_referral_owners (
  named_owner_id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  role_category TEXT NOT NULL,
  jurisdiction_id TEXT,
  assigned_ward_id TEXT,
  assigned_ward_number INTEGER,
  active_referral_code TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'active',
  valid_from TEXT NOT NULL,
  expires_at TEXT,
  internal_notes TEXT NOT NULL DEFAULT '',
  authorized_by_staff_email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bva_referral_codes (
  code TEXT PRIMARY KEY,
  code_format TEXT NOT NULL,
  owner_type TEXT NOT NULL,
  owner_ref_id TEXT NOT NULL,
  owner_display_name TEXT NOT NULL DEFAULT '',
  jurisdiction_id TEXT,
  assigned_ward_id TEXT,
  assigned_ward_number INTEGER,
  status TEXT NOT NULL DEFAULT 'active',
  valid_from TEXT NOT NULL,
  expires_at TEXT,
  replaced_by_code TEXT,
  created_by_staff_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Core Membership Registry
CREATE TABLE IF NOT EXISTS bva_memberships (
  id BIGSERIAL PRIMARY KEY,
  membership_code TEXT NOT NULL UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  mobile_number_hash TEXT NOT NULL,
  mobile_last4 TEXT NOT NULL,
  mobile_number_encrypted TEXT,
  date_of_birth TEXT NOT NULL,
  blood_group TEXT,
  station_town TEXT NOT NULL DEFAULT '',
  assembly_constituency TEXT NOT NULL DEFAULT '',
  locality_id TEXT,
  locality TEXT NOT NULL,
  pin_code TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL,
  card_language TEXT NOT NULL DEFAULT 'mr',
  photo_object_key TEXT NOT NULL REFERENCES bva_member_photos(object_key) ON DELETE RESTRICT,
  record_status TEXT NOT NULL DEFAULT 'active',
  consent_voluntary BOOLEAN NOT NULL DEFAULT TRUE,
  consent_public_card BOOLEAN NOT NULL DEFAULT TRUE,
  owner_firebase_uid TEXT,
  created_ip_hash TEXT,
  residential_ward_id TEXT,
  residential_ward_number INTEGER,
  ward_jurisdiction TEXT NOT NULL DEFAULT 'VVCMC',
  ward_boundary_version TEXT NOT NULL DEFAULT 'VVCMC-2026-v1',
  ward_verification_status TEXT NOT NULL DEFAULT 'unconfirmed',
  primary_enrollment_source TEXT NOT NULL DEFAULT 'DIRECT',
  referrer_member_code TEXT,
  referrer_representative_id TEXT,
  referrer_representative_ward INTEGER,
  referrer_named_owner_id TEXT,
  referral_code_used TEXT,
  qr_token_version INTEGER NOT NULL DEFAULT 1,
  qr_status TEXT NOT NULL DEFAULT 'active',
  gender TEXT,
  gender_self_describe TEXT,
  mother_tongue TEXT,
  mother_tongue_other TEXT,
  card_version INTEGER NOT NULL DEFAULT 1,
  card_status TEXT NOT NULL DEFAULT 'issued',
  card_generated_at TIMESTAMPTZ,
  record_version INTEGER NOT NULL DEFAULT 1,
  correction_status TEXT NOT NULL DEFAULT 'none',
  last_edited_by_staff_email TEXT,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Additive safety for pre-v7 legacy bva_memberships tables that already existed before 000
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS mobile_number_encrypted TEXT;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS blood_group TEXT;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS locality_id TEXT;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS consent_voluntary BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS consent_public_card BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS owner_firebase_uid TEXT;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS created_ip_hash TEXT;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS ward_boundary_version TEXT NOT NULL DEFAULT 'VVCMC-2026-v1';
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS ward_verification_status TEXT NOT NULL DEFAULT 'unconfirmed';
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS primary_enrollment_source TEXT NOT NULL DEFAULT 'DIRECT';
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS referrer_member_code TEXT;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS referrer_representative_id TEXT;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS referrer_representative_ward INTEGER;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS referrer_named_owner_id TEXT;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS referral_code_used TEXT;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS qr_token_version INTEGER NOT NULL DEFAULT 1;
ALTER TABLE bva_memberships ADD COLUMN IF NOT EXISTS qr_status TEXT NOT NULL DEFAULT 'active';

CREATE INDEX IF NOT EXISTS idx_bva_memberships_mobile_last4_status ON bva_memberships (mobile_last4, record_status, issued_at);
CREATE INDEX IF NOT EXISTS idx_bva_memberships_blood_group ON bva_memberships (blood_group);

-- 6. Operations Centre, RBAC, Sessions & Audit Tables
CREATE TABLE IF NOT EXISTS bva_ward_corrections (
  id BIGSERIAL PRIMARY KEY,
  membership_code TEXT NOT NULL,
  previous_ward_id TEXT,
  previous_ward_number INTEGER,
  new_ward_id TEXT NOT NULL,
  new_ward_number INTEGER NOT NULL,
  boundary_version TEXT NOT NULL,
  reason TEXT NOT NULL,
  staff_email TEXT NOT NULL,
  staff_role TEXT NOT NULL,
  corrected_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bva_referral_records (
  id BIGSERIAL PRIMARY KEY,
  new_membership_code TEXT NOT NULL UNIQUE,
  referral_type TEXT NOT NULL,
  referral_code_used TEXT NOT NULL,
  referring_member_code TEXT,
  referring_rep_id TEXT,
  referring_rep_ward_number INTEGER,
  referring_named_owner_id TEXT,
  applicant_confirmed BOOLEAN NOT NULL DEFAULT TRUE,
  attribution_status TEXT NOT NULL DEFAULT 'active',
  correction_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bva_duplicate_cases (
  id BIGSERIAL PRIMARY KEY,
  case_number TEXT NOT NULL UNIQUE,
  flag_type TEXT NOT NULL,
  primary_membership_code TEXT NOT NULL,
  related_membership_code TEXT,
  summary TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  decision_note TEXT,
  resolved_by_staff_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS bva_support_cases (
  id BIGSERIAL PRIMARY KEY,
  case_number TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  membership_code_ref TEXT,
  assigned_staff_email TEXT,
  summary TEXT NOT NULL,
  resolution_notes TEXT,
  created_by_staff_email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bva_staff_accounts (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  mfa_secret_enc TEXT NOT NULL,
  mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'active',
  failed_login_count INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bva_staff_sessions (
  session_id TEXT PRIMARY KEY,
  staff_account_id INTEGER NOT NULL REFERENCES bva_staff_accounts(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  mfa_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ip_hash TEXT,
  user_agent TEXT NOT NULL DEFAULT '',
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bva_ops_audit_logs (
  id BIGSERIAL PRIMARY KEY,
  staff_email TEXT NOT NULL,
  staff_role TEXT NOT NULL,
  action_type TEXT NOT NULL,
  target_ref TEXT NOT NULL,
  outcome TEXT NOT NULL,
  reason_or_case TEXT NOT NULL DEFAULT '',
  metadata_json TEXT NOT NULL DEFAULT '{}',
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bva_ops_telemetry_events (
  id BIGSERIAL PRIMARY KEY,
  endpoint TEXT NOT NULL,
  status_code INTEGER NOT NULL,
  error_code TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMIT;
