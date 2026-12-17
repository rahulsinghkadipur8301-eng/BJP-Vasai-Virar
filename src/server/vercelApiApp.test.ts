import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import { eq } from 'drizzle-orm';
import { PNG } from 'pngjs';
import { POSTGRES_SCHEMA_COMPAT_STATEMENTS } from '../db/ensureSchema.ts';
import { closePostgresPool, db, resolveDatabaseUrlFromEnv } from '../db/index.ts';
import {
  bvaCardIssuances,
  bvaMemberPhotos,
  bvaMemberships,
  bvaOpsAuditLogs,
  bvaReferralCodes,
  bvaStaffAccounts,
  bvaStaffSessions
} from '../db/schema.ts';
import { parseRouteFromLocation } from '../utils/dossierRules.ts';
import { generateTotpCode } from './opsCrypto.ts';
import { buildOpsBootstrapStatusPayload } from './opsRouter.ts';
import { createVercelApiApp, resolveVercelApiMode } from './vercelApiApp.ts';

function makeTestPortraitDataUrl(): string {
  const png = new PNG({ width: 64, height: 64 });
  for (let i = 0; i < png.data.length; i += 4) {
    png.data[i] = 240;
    png.data[i + 1] = 120;
    png.data[i + 2] = 40;
    png.data[i + 3] = 255;
  }
  return `data:image/png;base64,${PNG.sync.write(png).toString('base64')}`;
}

test('resolveVercelApiMode defaults to direct_postgres when CLOUD_RUN_API_URL is unset', () => {
  assert.equal(resolveVercelApiMode({}), 'direct_postgres');
  assert.equal(resolveVercelApiMode({ CLOUD_RUN_API_URL: '   ' }), 'direct_postgres');
  assert.equal(
    resolveVercelApiMode({ CLOUD_RUN_API_URL: 'https://bva-unified-api.a.run.app' }),
    'cloud_run_proxy'
  );
});

test('resolveDatabaseUrlFromEnv preserves strict Cloud SQL mode off-Vercel while allowing Vercel Neon/Postgres fallback', () => {
  // Non-Vercel with BVA_DB_MODE=cloudsql strictly blocks DATABASE_URL fallback
  assert.equal(
    resolveDatabaseUrlFromEnv({
      BVA_DB_MODE: 'cloudsql',
      DATABASE_URL: 'postgresql://u:p@ep-test.neon.tech/neondb'
    }),
    null
  );

  // On Vercel without Cloud SQL credentials, a stale BVA_DB_MODE=cloudsql must not break Vercel Neon/Postgres
  assert.equal(
    resolveDatabaseUrlFromEnv({
      VERCEL: '1',
      BVA_DB_MODE: 'cloudsql',
      DATABASE_URL: 'postgresql://u:p@ep-test.neon.tech/neondb'
    }),
    'postgresql://u:p@ep-test.neon.tech/neondb'
  );

  // Supports POSTGRES_URL and NEON_DATABASE_URL aliases
  assert.equal(
    resolveDatabaseUrlFromEnv({
      VERCEL: '1',
      POSTGRES_URL: 'postgresql://u:p@ep-vercel.neon.tech/neondb'
    }),
    'postgresql://u:p@ep-vercel.neon.tech/neondb'
  );
});

test('buildOpsBootstrapStatusPayload never prompts for owner claim when database is unavailable and accurately flags Vercel ephemeral storage', () => {
  // Database unreachable must NEVER falsely say needsOwnerClaim: true
  const dbDown = buildOpsBootstrapStatusPayload({
    dbReady: false,
    totalStaff: 0,
    externalDb: true,
    databaseProvider: 'postgres_url',
    isVercelRuntime: true
  });
  assert.equal(dbDown.dbReady, false);
  assert.equal(dbDown.needsOwnerClaim, false);
  assert.equal(dbDown.errorCode, 'DATABASE_UNAVAILABLE');

  // Vercel without external Postgres flags ephemeral_serverless + persistent: false
  const vercelTemp = buildOpsBootstrapStatusPayload({
    dbReady: true,
    totalStaff: 0,
    externalDb: false,
    databaseProvider: 'embedded_pglite',
    isVercelRuntime: true
  });
  assert.equal(vercelTemp.dbReady, true);
  assert.equal(vercelTemp.needsOwnerClaim, true);
  assert.equal(vercelTemp.persistent, false);
  assert.equal(vercelTemp.storageMode, 'ephemeral_serverless');

  // Vercel with managed Postgres + existing admin account shows normal login
  const vercelCloudExisting = buildOpsBootstrapStatusPayload({
    dbReady: true,
    totalStaff: 2,
    externalDb: true,
    databaseProvider: 'postgres_url',
    isVercelRuntime: true
  });
  assert.equal(vercelCloudExisting.dbReady, true);
  assert.equal(vercelCloudExisting.needsOwnerClaim, false);
  assert.equal(vercelCloudExisting.persistent, true);
  assert.equal(vercelCloudExisting.storageMode, 'persistent_cloud');
});

test('All common admin panel URLs resolve cleanly to Operations Centre', () => {
  for (const path of [
    '/admin',
    '/admin-panel',
    '/adminpanel',
    '/admin-login',
    '/ops',
    '/ops-center',
    '/ops-centre',
    '/operations',
    '/staff',
    '/dashboard'
  ]) {
    const parsed = parseRouteFromLocation(path, '');
    assert.equal(parsed.route, 'ops', `Expected ${path} to resolve to ops`);
  }
  assert.deepEqual(parseRouteFromLocation('/admin/records', ''), {
    route: 'ops',
    subTab: 'records'
  });
});

test('POSTGRES_SCHEMA_COMPAT_STATEMENTS ensures mobile_number_encrypted and all required BVA 7.0 & Event Portal tables', () => {
  const joined = POSTGRES_SCHEMA_COMPAT_STATEMENTS.join('\n');
  assert.match(joined, /ADD COLUMN IF NOT EXISTS mobile_number_encrypted TEXT/);
  assert.match(joined, /ADD COLUMN IF NOT EXISTS card_version INTEGER/);
  assert.match(joined, /ADD COLUMN IF NOT EXISTS qr_status TEXT/);
  assert.match(joined, /ADD COLUMN IF NOT EXISTS gender TEXT/);
  assert.match(joined, /ADD COLUMN IF NOT EXISTS mother_tongue TEXT/);
  assert.match(joined, /CREATE TABLE IF NOT EXISTS bva_memberships/);
  assert.match(joined, /CREATE TABLE IF NOT EXISTS bva_card_issuances/);
  assert.match(joined, /CREATE TABLE IF NOT EXISTS bva_qr_verifications/);
  assert.match(joined, /CREATE TABLE IF NOT EXISTS bva_staff_accounts/);
  assert.match(joined, /CREATE TABLE IF NOT EXISTS bva_staff_sessions/);
  assert.match(joined, /CREATE TABLE IF NOT EXISTS bva_events/);
  assert.match(joined, /CREATE TABLE IF NOT EXISTS bva_event_organizer_accounts/);
  assert.match(joined, /CREATE TABLE IF NOT EXISTS bva_event_checkin_requests/);
});

test('createVercelApiApp serves direct BVA API on Vercel without CLOUD_RUN_API_URL and completes full admin auth + member query flow', async () => {
  const app = createVercelApiApp({
    env: {
      PUBLIC_SITE_ORIGIN: 'https://bahujan-vikas-aghadi.vercel.app'
    }
  });
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as { port: number }).port;

  const testEmail = 'vercel-test-owner@bjpvasaivirar.in';
  let createdTestOwner = false;
  let createdMembershipCode: string | null = null;
  let createdPhotoObjectKey: string | null = null;

  try {
    const healthRes = await fetch(`http://127.0.0.1:${port}/api/memberships/health`, {
      headers: {
        'X-Forwarded-Host': 'bahujan-vikas-aghadi.vercel.app',
        'X-Forwarded-Proto': 'https'
      }
    });
    assert.equal(healthRes.headers.get('x-bva-backend-route'), 'vercel-direct-postgres');
    const healthBody = (await healthRes.json()) as {
      code?: string;
      publicOriginConfigured?: boolean;
    };
    assert.notEqual(healthBody.code, 'CLOUD_RUN_BACKEND_NOT_CONFIGURED');
    assert.equal(healthBody.publicOriginConfigured, true);

    const wardsRes = await fetch(`http://127.0.0.1:${port}/api/memberships/wards`);
    assert.equal(wardsRes.status, 200);
    const wardsBody = (await wardsRes.json()) as { wards?: unknown[] };
    assert.ok(Array.isArray(wardsBody.wards) && wardsBody.wards.length === 29);

    const locationsRes = await fetch(`http://127.0.0.1:${port}/api/memberships/locations`);
    assert.equal(locationsRes.status, 200);
    const locationsBody = (await locationsRes.json()) as {
      jurisdictions?: unknown[];
      towns?: unknown[];
      wards?: unknown[];
      localities?: unknown[];
      wardLocalityRelations?: unknown[];
    };
    assert.ok(Array.isArray(locationsBody.jurisdictions) && locationsBody.jurisdictions.length === 3);
    assert.ok(Array.isArray(locationsBody.towns) && locationsBody.towns.length >= 18);
    assert.ok(Array.isArray(locationsBody.wards) && locationsBody.wards.length === 29);
    assert.ok(Array.isArray(locationsBody.localities) && locationsBody.localities.length > 50);
    assert.ok(Array.isArray(locationsBody.wardLocalityRelations) && locationsBody.wardLocalityRelations.length > 50);

    const suggestRes = await fetch(`http://127.0.0.1:${port}/api/memberships/suggest-wards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stationTown: 'NALASOPARA',
        localityText: 'Oswal Nagari',
        pinCode: '401209'
      })
    });
    assert.equal(suggestRes.status, 200);
    const suggestBody = (await suggestRes.json()) as {
      suggestions?: Array<{ wardNumber?: number; wardId?: string; matchType?: string }>;
    };
    assert.ok(Array.isArray(suggestBody.suggestions) && suggestBody.suggestions.length >= 1);
    assert.equal(suggestBody.suggestions[0]?.wardNumber, 19);
    assert.equal(suggestBody.suggestions[0]?.wardId, 'VVCMC-W19');
    assert.equal(suggestBody.suggestions[0]?.matchType, 'primary');

    const sysHealthRes = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(sysHealthRes.status, 200);
    const sysHealthBody = (await sysHealthRes.json()) as {
      ok: boolean;
      database: { connected: boolean; configured: boolean; schemaReady: boolean; provider: string };
    };
    assert.equal(sysHealthBody.ok, true);
    assert.equal(sysHealthBody.database.connected, true);
    assert.equal(sysHealthBody.database.configured, true);
    assert.equal(sysHealthBody.database.schemaReady, true);

    const opsBootstrapRes = await fetch(`http://127.0.0.1:${port}/api/ops/bootstrap-status`);
    assert.equal(opsBootstrapRes.status, 200);
    const opsBootstrapBody = (await opsBootstrapRes.json()) as {
      needsOwnerClaim?: boolean;
      dbReady?: boolean;
      persistent?: boolean;
      storageMode?: string;
      demoMode?: boolean;
    };
    assert.equal(opsBootstrapBody.dbReady, true);
    assert.equal(typeof opsBootstrapBody.persistent, 'boolean');
    assert.ok(opsBootstrapBody.storageMode);
    assert.equal(opsBootstrapBody.demoMode, undefined);

    // If database currently has 0 staff, verify full member registration + admin claim -> MFA -> overview -> member directory lifecycle
    if (opsBootstrapBody.needsOwnerClaim) {
      const createMemberRes = await fetch(`http://127.0.0.1:${port}/api/memberships`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': `vercel-e2e-${Date.now()}`
        },
        body: JSON.stringify({
          fullName: 'Ramesh Patil',
          mobileNumber: '9820123456',
          dateOfBirth: '1992-05-15',
          bloodGroup: 'O+',
          gender: 'male',
          motherTongue: 'marathi',
          stationTown: 'NALASOPARA',
          assemblyConstituency: 'AC-132-NALASOPARA',
          locality: 'Oswal Nagari',
          pinCode: '401209',
          address: 'B-204 Shanti Vihar, Oswal Nagari, Nalasopara East',
          cardLanguage: 'en',
          residentialWardId: 'VVCMC-W19',
          residentialWardNumber: 19,
          wardJurisdiction: 'VVCMC',
          wardConfirmedByApplicant: true,
          consentVoluntary: true,
          consentPublicCard: true,
          photoDataUrl: makeTestPortraitDataUrl()
        })
      });
      assert.equal(createMemberRes.status, 201);
      const createdMemberBody = (await createMemberRes.json()) as {
        record: { membershipCode: string; photoDataUrl: string };
      };
      createdMembershipCode = createdMemberBody.record.membershipCode;
      assert.ok(createdMembershipCode);

      const claimRes = await fetch(`http://127.0.0.1:${port}/api/ops/auth/claim-owner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testEmail,
          fullName: 'Test System Owner',
          password: 'TestStrongPassword123'
        })
      });
      assert.equal(claimRes.status, 201);
      createdTestOwner = true;
      const claimBody = (await claimRes.json()) as {
        sessionToken: string;
        totpSecret: string;
      };
      assert.ok(claimBody.sessionToken.startsWith('bva_ops_'));
      assert.ok(claimBody.totpSecret.length >= 16);

      const mfaCode = generateTotpCode(claimBody.totpSecret);
      const verifyRes = await fetch(`http://127.0.0.1:${port}/api/ops/auth/verify-mfa`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${claimBody.sessionToken}`
        },
        body: JSON.stringify({ code: mfaCode })
      });
      assert.equal(verifyRes.status, 200);

      const bootstrapAfterRes = await fetch(`http://127.0.0.1:${port}/api/ops/bootstrap-status`);
      const bootstrapAfter = (await bootstrapAfterRes.json()) as { needsOwnerClaim: boolean; dbReady: boolean };
      assert.equal(bootstrapAfter.dbReady, true);
      assert.equal(bootstrapAfter.needsOwnerClaim, false);

      const overviewRes = await fetch(`http://127.0.0.1:${port}/api/ops/overview`, {
        headers: { Authorization: `Bearer ${claimBody.sessionToken}` }
      });
      assert.equal(overviewRes.status, 200);
      const overviewBody = (await overviewRes.json()) as { metrics: { totalIssued: number } };
      assert.ok(overviewBody.metrics.totalIssued >= 1);

      const membersRes = await fetch(`http://127.0.0.1:${port}/api/ops/v7/members/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${claimBody.sessionToken}`
        },
        body: JSON.stringify({ page: 1, pageSize: 25, search: createdMembershipCode })
      });
      assert.equal(membersRes.status, 200);
      const membersBody = (await membersRes.json()) as {
        items: Array<{ membershipCode: string; fullName: string; mobileNumber: string | null; photoUrl: string }>;
        total: number;
        databasePersistent: boolean;
      };
      assert.equal(membersBody.total, 1);
      assert.equal(membersBody.items[0]?.membershipCode, createdMembershipCode);
      assert.equal(membersBody.items[0]?.fullName, 'Ramesh Patil');
      assert.equal(membersBody.items[0]?.mobileNumber, '9820123456');
      assert.equal(typeof membersBody.databasePersistent, 'boolean');

      // Verify member portrait loads cleanly via the API URL returned to the Admin Panel
      const photoRes = await fetch(`http://127.0.0.1:${port}${membersBody.items[0].photoUrl}`);
      assert.equal(photoRes.status, 200);
      const photoKeyMatch = /\/photos\/([^/?]+)/.exec(membersBody.items[0].photoUrl);
      if (photoKeyMatch) createdPhotoObjectKey = decodeURIComponent(photoKeyMatch[1]);
    }

    const eventStatusRes = await fetch(`http://127.0.0.1:${port}/api/event-portal/auth/status`);
    assert.equal(eventStatusRes.status, 200);
    const eventStatusBody = (await eventStatusRes.json()) as {
      authenticated?: boolean;
      needsSetup?: boolean;
      demoMode?: boolean;
    };
    assert.equal(eventStatusBody.authenticated, false);
    assert.equal(eventStatusBody.demoMode, undefined);
  } finally {
    if (createdMembershipCode) {
      await db.delete(bvaCardIssuances).where(eq(bvaCardIssuances.membershipCode, createdMembershipCode));
      await db.delete(bvaReferralCodes).where(eq(bvaReferralCodes.code, createdMembershipCode));
      await db.delete(bvaMemberships).where(eq(bvaMemberships.membershipCode, createdMembershipCode));
    }
    if (createdPhotoObjectKey) {
      await db.delete(bvaMemberPhotos).where(eq(bvaMemberPhotos.objectKey, createdPhotoObjectKey));
    }
    if (createdTestOwner) {
      const staffRows = await db
        .select({ id: bvaStaffAccounts.id })
        .from(bvaStaffAccounts)
        .where(eq(bvaStaffAccounts.email, testEmail));
      for (const s of staffRows) {
        await db.delete(bvaStaffSessions).where(eq(bvaStaffSessions.staffAccountId, s.id));
        await db.delete(bvaStaffAccounts).where(eq(bvaStaffAccounts.id, s.id));
      }
      await db.delete(bvaOpsAuditLogs).where(eq(bvaOpsAuditLogs.staffEmail, testEmail));
    }
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('createVercelApiApp proxies to Cloud Run when CLOUD_RUN_API_URL is configured', async () => {
  const upstream = express();
  upstream.get('/api/health', (_req, res) => {
    res.status(200).json({ ok: true, service: 'mock-cloud-run' });
  });
  const upstreamServer = http.createServer(upstream);
  await new Promise<void>((resolve) => upstreamServer.listen(0, '127.0.0.1', resolve));
  const upstreamPort = (upstreamServer.address() as { port: number }).port;

  const app = createVercelApiApp({
    env: {
      CLOUD_RUN_API_URL: `http://127.0.0.1:${upstreamPort}`
    },
    allowLocalHttpForTesting: true
  });
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as { port: number }).port;

  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-bva-backend-route'), 'cloud-run-proxy');
    const body = (await res.json()) as { ok: boolean; service: string };
    assert.equal(body.ok, true);
    assert.equal(body.service, 'mock-cloud-run');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await new Promise<void>((resolve) => upstreamServer.close(() => resolve()));
  }
});

after(async () => {
  await closePostgresPool();
});
