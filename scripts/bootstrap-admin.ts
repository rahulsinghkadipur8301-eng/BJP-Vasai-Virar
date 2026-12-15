#!/usr/bin/env node
/**
 * Secure One-Time Administrative Bootstrap & Key-Migration CLI / Cloud Run Job
 *
 * Replaces public web-based first-run owner claiming and event organizer claiming in production.
 * Never overwrites existing staff accounts, MFA configurations, or organizer credentials.
 *
 * Modes:
 *   --mode=ops     Create the initial System Owner (only when 0 rows exist in bva_staff_accounts)
 *                  Requires OPS_OWNER_EMAIL, OPS_OWNER_PASSWORD, optional OPS_OWNER_NAME.
 *   --mode=event   Create the initial Event Organizer (only when 0 rows exist in bva_event_organizer_accounts)
 *                  Requires EVENT_ORGANIZER_USERNAME, EVENT_ORGANIZER_PASSWORD, optional EVENT_ORGANIZER_NAME.
 *   --mode=rekey   Re-encrypt existing MFA secrets & encrypted mobile numbers from a legacy derived key
 *                  (LEGACY_OPS_MASTER_SEED) to the dedicated OPS_MASTER_SECRET. Supports --dry-run.
 *   --mode=verify  Read-only production readiness check (DB connectivity, isolated BJP DB guard,
 *                  required secrets, GCS bucket config, and existing admin/member counts).
 */

import 'dotenv/config';
import { count, eq, isNotNull, sql } from 'drizzle-orm';
import {
  assertIsolatedBjpDatabase,
  closePostgresPool,
  db,
  ensureDatabaseReady,
  getDatabaseRuntimeSummary
} from '../src/db/index.ts';
import { ensurePostgresSchemaReady } from '../src/db/ensureSchema.ts';
import {
  bvaEventOrganizerAccounts,
  bvaMemberships,
  bvaStaffAccounts
} from '../src/db/schema.ts';
import {
  hashEventPassword,
  isValidEventUsername,
  normalizeEventUsername,
  validateEventPasswordStrength
} from '../src/server/eventPortalAuth.ts';
import { safeErrorMessage } from '../src/server/logRedactor.ts';
import { resolveMembershipTokenSecret } from '../src/server/membershipSecurity.ts';
import {
  decryptEnvelopeWithKey,
  deriveMasterKeyMaterialFromSeed,
  encryptEnvelopeWithKey,
  encryptMfaSecret,
  generateBase32Secret,
  hashStaffPassword,
  resolveMasterKeyMaterial,
  validateStaffPasswordStrength
} from '../src/server/opsCrypto.ts';
import { getGcsPhotosBucketName } from '../src/server/photoStorage.ts';
import { sanitizeCardText } from '../src/utils/membershipRules.ts';

type BootstrapMode = 'ops' | 'event' | 'rekey' | 'verify';

function parseArgs(argv: string[]): { mode: BootstrapMode; dryRun: boolean } {
  let mode: BootstrapMode = 'verify';
  let dryRun = false;
  for (const arg of argv) {
    if (arg === '--dry-run') dryRun = true;
    else if (arg.startsWith('--mode=')) {
      const raw = arg.slice('--mode='.length).trim().toLowerCase();
      if (raw === 'ops' || raw === 'event' || raw === 'rekey' || raw === 'verify') {
        mode = raw;
      } else {
        throw new Error(`Unsupported --mode="${raw}". Use ops, event, rekey, or verify.`);
      }
    }
  }
  return { mode, dryRun };
}

async function runOpsBootstrap(): Promise<void> {
  const email = (process.env.OPS_OWNER_EMAIL || '').trim().toLowerCase();
  const password = process.env.OPS_OWNER_PASSWORD || '';
  const fullName = sanitizeCardText(process.env.OPS_OWNER_NAME || 'System Owner') || 'System Owner';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('OPS_OWNER_EMAIL must be a valid official email address.');
  }
  const pwCheck = validateStaffPasswordStrength(password);
  if (!pwCheck.valid) {
    throw new Error(`OPS_OWNER_PASSWORD rejected: ${pwCheck.reason}`);
  }

  // Validate production encryption key before inserting
  resolveMasterKeyMaterial();

  const created = await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext('bva_ops_claim_owner'))`);
    const [existing] = await tx.select({ total: count() }).from(bvaStaffAccounts);
    if (Number(existing?.total ?? 0) > 0) {
      return null;
    }

    const mfaSecret = generateBase32Secret();
    const mfaSecretEnc = encryptMfaSecret(mfaSecret);
    const passwordHash = hashStaffPassword(password);

    const [owner] = await tx
      .insert(bvaStaffAccounts)
      .values({
        email,
        fullName,
        role: 'system_owner',
        passwordHash,
        mfaSecretEnc,
        mfaEnabled: false,
        status: 'active'
      })
      .returning({ id: bvaStaffAccounts.id, email: bvaStaffAccounts.email, role: bvaStaffAccounts.role });

    return owner;
  });

  if (!created) {
    console.log(
      '[bootstrap-admin] Staff accounts already exist in bva_staff_accounts. Skipping creation (existing accounts & MFA preserved).'
    );
    return;
  }

  console.log(
    `[bootstrap-admin] Initial System Owner created successfully: email=${created.email}, role=${created.role}.`
  );
  console.log(
    '[bootstrap-admin] Mandatory TOTP MFA enrollment will complete on first sign-in at /ops. Remove OPS_OWNER_PASSWORD from job env after execution.'
  );
}

async function runEventBootstrap(): Promise<void> {
  const username = normalizeEventUsername(process.env.EVENT_ORGANIZER_USERNAME);
  const password = process.env.EVENT_ORGANIZER_PASSWORD || '';
  const displayName =
    (process.env.EVENT_ORGANIZER_NAME || 'BJP Vasai Virar Event Organizer').trim().slice(0, 80);

  if (!isValidEventUsername(username)) {
    throw new Error('EVENT_ORGANIZER_USERNAME must be 3-48 characters (letters, numbers, ., _, -, @).');
  }
  const pwCheck = validateEventPasswordStrength(password);
  if (!pwCheck.valid) {
    throw new Error(`EVENT_ORGANIZER_PASSWORD rejected: ${pwCheck.reason}`);
  }

  const created = await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext('bva_event_org_bootstrap'))`);
    const [existing] = await tx.select({ total: count() }).from(bvaEventOrganizerAccounts);
    if (Number(existing?.total ?? 0) > 0) {
      return null;
    }
    const { hash, salt } = hashEventPassword(password);
    const [acc] = await tx
      .insert(bvaEventOrganizerAccounts)
      .values({
        username,
        displayName,
        passwordHash: hash,
        passwordSalt: salt,
        credentialVersion: 1,
        status: 'active'
      })
      .returning({ id: bvaEventOrganizerAccounts.id, username: bvaEventOrganizerAccounts.username });
    return acc;
  });

  if (!created) {
    console.log(
      '[bootstrap-admin] Event organizer account already exists. Skipping creation (existing credentials preserved).'
    );
    return;
  }

  console.log(
    `[bootstrap-admin] Initial Event Organizer created successfully: username=${created.username}.`
  );
}

async function runRekeyMigration(dryRun: boolean): Promise<void> {
  const legacySeed = (process.env.LEGACY_OPS_MASTER_SEED || '').trim();
  const targetSecret = (process.env.OPS_MASTER_SECRET || '').trim();
  if (legacySeed.length < 12) {
    throw new Error('LEGACY_OPS_MASTER_SEED is required (minimum 12 chars) for --mode=rekey.');
  }
  if (targetSecret.length < 32) {
    throw new Error('OPS_MASTER_SECRET must be set to at least 32 random chars for --mode=rekey.');
  }

  const oldKey = deriveMasterKeyMaterialFromSeed(legacySeed);
  const newKey = deriveMasterKeyMaterialFromSeed(targetSecret);

  const staffRows = await db
    .select({
      id: bvaStaffAccounts.id,
      email: bvaStaffAccounts.email,
      mfaSecretEnc: bvaStaffAccounts.mfaSecretEnc
    })
    .from(bvaStaffAccounts);

  let staffRekeyed = 0;
  let staffAlreadyNew = 0;
  let staffFailed = 0;

  for (const row of staffRows) {
    try {
      decryptEnvelopeWithKey(row.mfaSecretEnc, 'gcm1', newKey);
      staffAlreadyNew += 1;
      continue;
    } catch {
      // Try legacy key
    }
    try {
      const plainSecret = decryptEnvelopeWithKey(row.mfaSecretEnc, 'gcm1', oldKey);
      if (!dryRun) {
        const reEncrypted = encryptEnvelopeWithKey(plainSecret, 'gcm1', newKey);
        await db
          .update(bvaStaffAccounts)
          .set({ mfaSecretEnc: reEncrypted, updatedAt: new Date() })
          .where(eq(bvaStaffAccounts.id, row.id));
      }
      staffRekeyed += 1;
    } catch {
      staffFailed += 1;
      console.error(`[bootstrap-admin:rekey] Unable to decrypt MFA secret for staff id=${row.id}`);
    }
  }

  const memberRows = await db
    .select({
      id: bvaMemberships.id,
      mobileNumberEncrypted: bvaMemberships.mobileNumberEncrypted
    })
    .from(bvaMemberships)
    .where(isNotNull(bvaMemberships.mobileNumberEncrypted));

  let mobileRekeyed = 0;
  let mobileAlreadyNew = 0;
  let mobileFailed = 0;

  for (const row of memberRows) {
    if (!row.mobileNumberEncrypted) continue;
    try {
      decryptEnvelopeWithKey(row.mobileNumberEncrypted, 'mob1', newKey);
      mobileAlreadyNew += 1;
      continue;
    } catch {
      // Try legacy key
    }
    try {
      const plainMobile = decryptEnvelopeWithKey(row.mobileNumberEncrypted, 'mob1', oldKey);
      if (!dryRun) {
        const reEncrypted = encryptEnvelopeWithKey(plainMobile, 'mob1', newKey);
        await db
          .update(bvaMemberships)
          .set({ mobileNumberEncrypted: reEncrypted })
          .where(eq(bvaMemberships.id, row.id));
      }
      mobileRekeyed += 1;
    } catch {
      mobileFailed += 1;
    }
  }

  console.log(
    `[bootstrap-admin:rekey] Completed (dryRun=${dryRun}): staff(rekeyed=${staffRekeyed}, alreadyCurrent=${staffAlreadyNew}, failed=${staffFailed}), memberMobiles(rekeyed=${mobileRekeyed}, alreadyCurrent=${mobileAlreadyNew}, failed=${mobileFailed}).`
  );
  if (staffFailed > 0 || mobileFailed > 0) {
    process.exitCode = 1;
  }
}

async function runVerify(): Promise<void> {
  assertIsolatedBjpDatabase();
  const summary = getDatabaseRuntimeSummary();
  resolveMasterKeyMaterial();
  resolveMembershipTokenSecret();

  const [[staffCount], [orgCount], [memberCount]] = await Promise.all([
    db.select({ total: count() }).from(bvaStaffAccounts),
    db.select({ total: count() }).from(bvaEventOrganizerAccounts),
    db.select({ total: count() }).from(bvaMemberships)
  ]);

  console.log(
    JSON.stringify(
      {
        ok: true,
        database: summary,
        gcsPhotosBucketConfigured: Boolean(getGcsPhotosBucketName()),
        counts: {
          staffAccounts: Number(staffCount?.total ?? 0),
          eventOrganizerAccounts: Number(orgCount?.total ?? 0),
          memberships: Number(memberCount?.total ?? 0)
        }
      },
      null,
      2
    )
  );
}

async function main() {
  const { mode, dryRun } = parseArgs(process.argv.slice(2));
  assertIsolatedBjpDatabase();
  const ready = await ensureDatabaseReady();
  if (!ready) {
    throw new Error('PostgreSQL database is unavailable.');
  }
  await ensurePostgresSchemaReady();

  if (mode === 'ops') await runOpsBootstrap();
  else if (mode === 'event') await runEventBootstrap();
  else if (mode === 'rekey') await runRekeyMigration(dryRun);
  else await runVerify();
}

main()
  .catch((err) => {
    console.error('[bootstrap-admin] Fatal:', safeErrorMessage(err));
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePostgresPool();
  });
