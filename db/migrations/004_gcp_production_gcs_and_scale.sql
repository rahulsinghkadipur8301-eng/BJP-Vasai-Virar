-- ============================================================================
-- Migration 004: Google Cloud Production Readiness (Private GCS Photos,
-- Shared Rate Limiting, and 100,000+ Record Scale Indexes)
--
-- Strictly additive, idempotent, zero-data-loss PostgreSQL migration.
-- Preserves all existing bva_* tables, membership records, admin accounts,
-- MFA configurations, referral codes, and legacy Base64 member photographs.
-- Safe on BOTH an existing PostgreSQL database AND a fresh database where
-- migration 000/002/003 have already been applied.
-- Requires NO SUPERUSER, NO CREATE EXTENSION, and NO administrative roles.
-- ============================================================================

BEGIN;

-- 1. Private Google Cloud Storage metadata columns on bva_member_photos
--    Existing rows retain their original Base64 payloads and default to 'postgres_base64'.
--    New GCS-stored photos store metadata/reference only and leave data_base64 NULL.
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

ALTER TABLE bva_member_photos
  ADD COLUMN IF NOT EXISTS storage_provider TEXT NOT NULL DEFAULT 'postgres_base64',
  ADD COLUMN IF NOT EXISTS gcs_bucket TEXT,
  ADD COLUMN IF NOT EXISTS gcs_object_path TEXT,
  ADD COLUMN IF NOT EXISTS width INTEGER,
  ADD COLUMN IF NOT EXISTS height INTEGER,
  ADD COLUMN IF NOT EXISTS migrated_at TIMESTAMPTZ;

ALTER TABLE bva_member_photos
  ALTER COLUMN data_base64 DROP NOT NULL;

CREATE INDEX IF NOT EXISTS idx_bva_member_photos_provider
  ON bva_member_photos (storage_provider);

-- 2. Shared PostgreSQL-backed rate limiting table for multi-instance Cloud Run
CREATE TABLE IF NOT EXISTS bva_rate_limit_buckets (
  bucket_key TEXT PRIMARY KEY,
  window_start TIMESTAMPTZ NOT NULL,
  hit_count INTEGER NOT NULL DEFAULT 1,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bva_rate_limit_expires
  ON bva_rate_limit_buckets (expires_at);

-- 3. 100,000+ record scalability composite indexes on bva_memberships & operational tables
--    Guarded with to_regclass checks so this migration stays safe even if executed standalone.
DO $$
BEGIN
  IF to_regclass('public.bva_memberships') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS idx_bva_memberships_status_issued
      ON bva_memberships (record_status, issued_at DESC);
    CREATE INDEX IF NOT EXISTS idx_bva_memberships_jurisdiction_ward_status
      ON bva_memberships (ward_jurisdiction, residential_ward_number, record_status);
    CREATE INDEX IF NOT EXISTS idx_bva_memberships_constituency_status
      ON bva_memberships (assembly_constituency, record_status);
    CREATE INDEX IF NOT EXISTS idx_bva_memberships_pin_status
      ON bva_memberships (pin_code, record_status);
    CREATE INDEX IF NOT EXISTS idx_bva_memberships_photo_object_key
      ON bva_memberships (photo_object_key);
  END IF;

  IF to_regclass('public.bva_staff_sessions') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS idx_bva_staff_sess_active_exp
      ON bva_staff_sessions (expires_at)
      WHERE revoked_at IS NULL;
  END IF;
END $$;

COMMIT;
