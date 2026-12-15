import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import express from 'express';
import sharp from 'sharp';
import {
  assertIsolatedBjpDatabase,
  closePostgresPool,
  isBvaDatabaseNameCollision,
  isEmbeddedFallbackPermitted,
  isPostgresConfigured
} from '../db/index.ts';
import { redactSensitiveText } from './logRedactor.ts';
import {
  decryptEnvelopeWithKey,
  deriveMasterKeyMaterialFromSeed,
  encryptEnvelopeWithKey,
  resolveMasterKeyMaterial
} from './opsCrypto.ts';
import {
  buildSignedPhotoRouteUrl,
  resolveMembershipTokenSecret,
  type MembershipRepository,
  type StoredPhotoPayload
} from './membershipSecurity.ts';
import { processAndOptimizePhotoDataUrl } from './photoSanitizer.ts';
import {
  loadStoredMemberPhotoBuffer,
  persistProcessedMemberPhoto
} from './photoStorage.ts';
import { createMembershipApiRouter } from './membershipApiRouter.ts';
import { buildOpsBootstrapStatusPayload, createOpsApiRouter } from './opsRouter.ts';
import { createEventPortalRouter } from './eventPortalRouter.ts';
import {
  clearGcpOidcTokenCache,
  mintCloudRunIdTokenViaVercelOidc
} from './gcpOidcAuth.ts';
import {
  createVercelCloudRunProxyHandler,
  parseAllowedOrigins
} from './cloudRunSecurity.ts';
import { createVercelApiApp } from './vercelApiApp.ts';
import { SharedPostgresRateLimiter } from './sharedRateLimiter.ts';

function makeFakeJwt(expUnixSeconds: number): string {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({ iss: 'https://accounts.google.com', exp: expUnixSeconds })
  ).toString('base64url');
  return `${header}.${payload}.fake-signature`;
}

async function makeRealisticLargePngDataUrl(): Promise<string> {
  // Generate a 1000x1250 textured PNG with EXIF-like metadata to exercise resizing + WebP compression
  const width = 1000;
  const height = 1250;
  const raw = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = (y * width + x) * 3;
      raw[idx] = (x * 3 + y) % 256;
      raw[idx + 1] = (y * 2 + (x % 97)) % 256;
      raw[idx + 2] = ((x ^ y) + 60) % 256;
    }
  }
  const pngBuffer = await sharp(raw, { raw: { width, height, channels: 3 } })
    .png()
    .toBuffer();
  return `data:image/png;base64,${pngBuffer.toString('base64')}`;
}

test('Production DB guards disable embedded fallbacks and enforce BJP-only database isolation', () => {
  assert.equal(isEmbeddedFallbackPermitted({ NODE_ENV: 'production' }), false);
  assert.equal(isEmbeddedFallbackPermitted({ NODE_ENV: 'development' }), true);
  assert.equal(isPostgresConfigured({ NODE_ENV: 'production' }), false);

  // Must block BVA database names in production
  assert.equal(isBvaDatabaseNameCollision('bva_prod'), true);
  assert.equal(isBvaDatabaseNameCollision('bahujan_vikas_aghadi'), true);
  assert.equal(isBvaDatabaseNameCollision('bjp_vasai_virar_prod'), false);

  assert.throws(
    () =>
      assertIsolatedBjpDatabase({
        NODE_ENV: 'production',
        SQL_DB_NAME: 'bva_production'
      }),
    /ISOLATED_BJP_DATABASE_VIOLATION/
  );

  assert.doesNotThrow(() =>
    assertIsolatedBjpDatabase({
      NODE_ENV: 'production',
      SQL_DB_NAME: 'bjp_vasai_virar_prod'
    })
  );
});

test('Production Vercel direct mode fails safely with 503 instead of falling back to /tmp', async () => {
  const app = createVercelApiApp({
    env: {
      NODE_ENV: 'production',
      PUBLIC_SITE_ORIGIN: 'https://bjpvasaivirar.vercel.app'
    }
  });
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as { port: number }).port;

  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(res.status, 503);
    const body = (await res.json()) as {
      ok: boolean;
      database: { provider: string; external: boolean };
    };
    assert.equal(body.ok, false);
    assert.notEqual(body.database.provider, 'vercel_ephemeral_fallback');
    assert.notEqual(body.database.provider, 'embedded_pglite');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('Production cryptographic secrets require 32+ chars and support legacy key re-encryption', () => {
  assert.throws(
    () => resolveMasterKeyMaterial({ NODE_ENV: 'production' }),
    /MISSING_PRODUCTION_OPS_MASTER_SECRET/
  );
  assert.throws(
    () =>
      resolveMasterKeyMaterial({
        NODE_ENV: 'production',
        OPS_MASTER_SECRET: 'too-short'
      }),
    /MISSING_PRODUCTION_OPS_MASTER_SECRET/
  );
  assert.doesNotThrow(() =>
    resolveMasterKeyMaterial({
      NODE_ENV: 'production',
      OPS_MASTER_SECRET: 'a'.repeat(48)
    })
  );

  assert.throws(
    () => resolveMembershipTokenSecret({ NODE_ENV: 'production' }),
    /MISSING_PRODUCTION_MEMBERSHIP_TOKEN_SECRET/
  );
  assert.doesNotThrow(() =>
    resolveMembershipTokenSecret({
      NODE_ENV: 'production',
      MEMBERSHIP_TOKEN_SECRET: 'b'.repeat(48)
    })
  );

  // Verify legacy key -> new production key re-encryption roundtrip
  const legacyKey = deriveMasterKeyMaterialFromSeed('legacy-seed-derived-from-db');
  const prodKey = deriveMasterKeyMaterialFromSeed('prod-explicit-secret-' + 'x'.repeat(32));
  const oldCipher = encryptEnvelopeWithKey('9820123456', 'mob1', legacyKey);
  const plain = decryptEnvelopeWithKey(oldCipher, 'mob1', legacyKey);
  assert.equal(plain, '9820123456');
  const newCipher = encryptEnvelopeWithKey(plain, 'mob1', prodKey);
  assert.equal(decryptEnvelopeWithKey(newCipher, 'mob1', prodKey), '9820123456');
  assert.throws(() => decryptEnvelopeWithKey(newCipher, 'mob1', legacyKey));
});

test('Production mode disables public first-run owner claim and public event organizer setup', async () => {
  const prevNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';

  const app = express();
  app.use('/api/ops', createOpsApiRouter());
  app.use('/api/event-portal', createEventPortalRouter());
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as { port: number }).port;

  try {
    const payload = buildOpsBootstrapStatusPayload({
      dbReady: true,
      totalStaff: 0,
      externalDb: true,
      databaseProvider: 'google_cloud_sql',
      isVercelRuntime: false,
      isProductionRuntime: true
    });
    assert.equal(payload.needsOwnerClaim, false);
    assert.equal(payload.publicClaimDisabled, true);

    const claimRes = await fetch(`http://127.0.0.1:${port}/api/ops/auth/claim-owner`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'attacker@example.com',
        fullName: 'Attacker',
        password: 'StrongPassword123!'
      })
    });
    assert.equal(claimRes.status, 403);
    const claimBody = (await claimRes.json()) as { code: string };
    assert.equal(claimBody.code, 'OWNER_CLAIM_DISABLED_IN_PRODUCTION');

    const setupRes = await fetch(`http://127.0.0.1:${port}/api/event-portal/auth/setup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://bjpvasaivirar.vercel.app',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify({
        username: 'attacker_events',
        password: 'StrongPassword123!'
      })
    });
    assert.equal(setupRes.status, 403);
    const setupBody = (await setupRes.json()) as { code: string };
    assert.equal(setupBody.code, 'SETUP_DISABLED_IN_PRODUCTION');
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('Sharp photo pipeline outputs 400x500 WebP <= 80KB, strips metadata, and rejects spoofed bytes', async () => {
  const dataUrl = await makeRealisticLargePngDataUrl();
  const processed = await processAndOptimizePhotoDataUrl(dataUrl);
  assert.equal(processed.ok, true);
  if (!processed.ok) return;

  assert.equal(processed.mimeType, 'image/webp');
  assert.equal(processed.width, 400);
  assert.equal(processed.height, 500);
  assert.ok(
    processed.byteLength > 0 && processed.byteLength <= 80 * 1024,
    `Expected <= 80KB, got ${processed.byteLength}`
  );
  assert.equal(processed.buffer.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(processed.buffer.subarray(8, 12).toString('ascii'), 'WEBP');

  const meta = await sharp(processed.buffer).metadata();
  assert.equal(meta.format, 'webp');
  assert.equal(meta.width, 400);
  assert.equal(meta.height, 500);
  assert.equal(meta.exif, undefined);

  const expectedSha = crypto.createHash('sha256').update(processed.buffer).digest('hex');
  assert.equal(processed.sha256, expectedSha);

  // Reject spoofed HTML masquerading as JPEG
  const spoofed = `data:image/jpeg;base64,${Buffer.from('<script>alert(1)</script>').toString('base64')}`;
  const rejected = await processAndOptimizePhotoDataUrl(spoofed);
  assert.equal(rejected.ok, false);
});

test('Private GCS photo storage writes metadata-only records, dual-reads legacy Base64, and enforces bucket in prod', async () => {
  const dataUrl = await makeRealisticLargePngDataUrl();
  const processed = await processAndOptimizePhotoDataUrl(dataUrl);
  assert.equal(processed.ok, true);
  if (!processed.ok) return;

  const mockBucketObjects = new Map<string, Buffer>();
  const objectKey = '11111111-1111-4111-8111-111111111111';

  const persisted = await persistProcessedMemberPhoto({
    objectKey,
    buffer: processed.buffer,
    mimeType: processed.mimeType,
    sha256: processed.sha256,
    width: processed.width,
    height: processed.height,
    env: {
      NODE_ENV: 'production',
      GCS_PHOTOS_BUCKET: 'bjp-vvp-member-photos-prod',
      GCS_PHOTOS_PREFIX: 'members/photos'
    },
    gcsUploader: async ({ bucket, objectPath, buffer }) => {
      mockBucketObjects.set(`${bucket}/${objectPath}`, buffer);
    }
  });

  assert.equal(persisted.storageProvider, 'gcs');
  assert.equal(persisted.gcsBucket, 'bjp-vvp-member-photos-prod');
  assert.ok(persisted.gcsObjectPath?.startsWith('members/photos/'));
  assert.ok(persisted.gcsObjectPath?.endsWith(`/${objectKey}.webp`));
  assert.equal(persisted.dataBase64, null);
  assert.equal(persisted.width, 400);
  assert.equal(persisted.height, 500);

  // Read back from private GCS
  const loadedFromGcs = await loadStoredMemberPhotoBuffer(
    {
      storageProvider: persisted.storageProvider,
      gcsBucket: persisted.gcsBucket,
      gcsObjectPath: persisted.gcsObjectPath,
      dataBase64: null
    },
    async (bucket, objectPath) => {
      const hit = mockBucketObjects.get(`${bucket}/${objectPath}`);
      if (!hit) throw new Error('NOT_FOUND');
      return hit;
    }
  );
  assert.ok(loadedFromGcs);
  assert.equal(loadedFromGcs.equals(processed.buffer), true);

  // Backward compatibility: legacy Base64 record still loads transparently
  const legacyLoaded = await loadStoredMemberPhotoBuffer({
    storageProvider: 'postgres_base64',
    gcsBucket: null,
    gcsObjectPath: null,
    dataBase64: processed.buffer.toString('base64')
  });
  assert.ok(legacyLoaded);
  assert.equal(legacyLoaded.equals(processed.buffer), true);

  // Production without GCS_PHOTOS_BUCKET fails closed
  await assert.rejects(
    () =>
      persistProcessedMemberPhoto({
        objectKey: '22222222-2222-4222-8222-222222222222',
        buffer: processed.buffer,
        mimeType: processed.mimeType,
        sha256: processed.sha256,
        width: processed.width,
        height: processed.height,
        env: { NODE_ENV: 'production' }
      }),
    /GCS_PHOTOS_BUCKET_NOT_CONFIGURED/
  );
});

test('Authorized photo endpoint blocks unauthenticated, private, and revoked member photos while preserving QR verification privacy', async () => {
  const prevSecret = process.env.MEMBERSHIP_TOKEN_SECRET;
  const prevNodeEnv = process.env.NODE_ENV;
  const prevPublicOrigin = process.env.PUBLIC_SITE_ORIGIN;
  process.env.MEMBERSHIP_TOKEN_SECRET = 'test-membership-secret-32-chars-minimum-001';
  process.env.NODE_ENV = 'production';
  process.env.PUBLIC_SITE_ORIGIN = 'https://bjpvasaivirar.vercel.app';

  const dataUrl = await makeRealisticLargePngDataUrl();
  const processed = await processAndOptimizePhotoDataUrl(dataUrl);
  assert.equal(processed.ok, true);
  if (!processed.ok) return;

  const activeKey = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const revokedKey = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  const privateKey = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

  const photos = new Map<string, StoredPhotoPayload>([
    [
      activeKey,
      {
        objectKey: activeKey,
        mimeType: 'image/webp',
        sha256: processed.sha256,
        buffer: processed.buffer,
        membershipCode: 'BJP-ACT01',
        recordStatus: 'active',
        qrStatus: 'active',
        consentPublicCard: true
      }
    ],
    [
      revokedKey,
      {
        objectKey: revokedKey,
        mimeType: 'image/webp',
        sha256: processed.sha256,
        buffer: processed.buffer,
        membershipCode: 'BJP-REV01',
        recordStatus: 'revoked',
        qrStatus: 'revoked',
        consentPublicCard: true
      }
    ],
    [
      privateKey,
      {
        objectKey: privateKey,
        mimeType: 'image/webp',
        sha256: processed.sha256,
        buffer: processed.buffer,
        membershipCode: 'BJP-PRV01',
        recordStatus: 'active',
        qrStatus: 'active',
        consentPublicCard: false
      }
    ]
  ]);

  const fakeStore: MembershipRepository = {
    close: () => {},
    createMembership: async () => {
      throw new Error('not used');
    },
    getPublicMembershipByCode: async (code: string) => {
      if (code.toUpperCase() === 'BJPVV-PRV23') {
        return {
          found: true,
          record: {
            membershipCode: 'BJPVV-PRV23',
            fullName: 'Private Member',
            stationTown: 'VASAI',
            locality: 'Vasai West',
            pinCode: '401202',
            assemblyConstituency: 'AC-133-VASAI',
            residentialWardId: 'VVCMC-W10',
            residentialWardNumber: 10,
            residentialWardName: 'Ward 10',
            wardJurisdiction: 'VVCMC',
            cardLanguage: 'mr',
            photoDataUrl: '',
            issuedAt: new Date().toISOString(),
            qrUrl: 'https://bjpvasaivirar.vercel.app/verify/BJPVV-PRV23',
            recordStatus: 'active',
            accessLevel: 'public'
          }
        };
      }
      return { found: false, reason: 'not-found' };
    },
    lookupMembershipsByMobile: async () => ({
      ok: false,
      status: 404,
      code: 'NOT_FOUND',
      message: 'Not found'
    }),
    unlockPersonalMembership: async () => ({
      ok: false,
      status: 404,
      code: 'NOT_FOUND',
      message: 'Not found'
    }),
    getPersonalMembershipByCode: async () => ({
      ok: false,
      status: 404,
      code: 'NOT_FOUND',
      message: 'Not found'
    }),
    getPhotoByObjectKey: async (key: string) => photos.get(key) || null
  };

  const membershipApi = createMembershipApiRouter({ store: fakeStore });
  const app = express();
  app.use('/api/memberships', membershipApi.router);
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as { port: number }).port;

  try {
    // 1. Unsigned request to private photo endpoint is rejected with 401
    const unsignedRes = await fetch(`http://127.0.0.1:${port}/api/memberships/photos/${activeKey}`);
    assert.equal(unsignedRes.status, 401);

    // 2. Signed public URL for active consented member succeeds
    const signedActiveUrl = buildSignedPhotoRouteUrl(activeKey, { scope: 'public', ttlSeconds: 300 });
    const activeRes = await fetch(`http://127.0.0.1:${port}${signedActiveUrl}`);
    assert.equal(activeRes.status, 200);
    assert.equal(activeRes.headers.get('content-type'), 'image/webp');

    // 3. Signed public URL for revoked member is blocked with 403 PHOTO_ACCESS_REVOKED
    const signedRevokedPublic = buildSignedPhotoRouteUrl(revokedKey, { scope: 'public', ttlSeconds: 300 });
    const revokedPublicRes = await fetch(`http://127.0.0.1:${port}${signedRevokedPublic}`);
    assert.equal(revokedPublicRes.status, 403);
    const revokedBody = (await revokedPublicRes.json()) as { code: string };
    assert.equal(revokedBody.code, 'PHOTO_ACCESS_REVOKED');

    // 4. Signed staff URL for revoked member still allows admin review
    const signedRevokedStaff = buildSignedPhotoRouteUrl(revokedKey, { scope: 'staff', ttlSeconds: 300 });
    const revokedStaffRes = await fetch(`http://127.0.0.1:${port}${signedRevokedStaff}`);
    assert.equal(revokedStaffRes.status, 200);

    // 5. Signed public URL for non-consented private member is blocked with 403 PHOTO_PRIVATE
    const signedPrivatePublic = buildSignedPhotoRouteUrl(privateKey, { scope: 'public', ttlSeconds: 300 });
    const privateRes = await fetch(`http://127.0.0.1:${port}${signedPrivatePublic}`);
    assert.equal(privateRes.status, 403);
    const privateBody = (await privateRes.json()) as { code: string };
    assert.equal(privateBody.code, 'PHOTO_PRIVATE');

    // 6. Public QR verification endpoint exposes minimal approved fields only (never phone/address/DOB/private photo)
    const verifyRes = await fetch(`http://127.0.0.1:${port}/api/memberships/BJPVV-PRV23?format=json`);
    assert.equal(verifyRes.status, 200);
    const verifyBody = (await verifyRes.json()) as { record: Record<string, unknown> };
    assert.equal(verifyBody.record.membershipCode, 'BJPVV-PRV23');
    assert.equal(verifyBody.record.photoDataUrl, '');
    assert.equal('mobileNumber' in verifyBody.record, false);
    assert.equal('address' in verifyBody.record, false);
    assert.equal('dateOfBirth' in verifyBody.record, false);
  } finally {
    process.env.MEMBERSHIP_TOKEN_SECRET = prevSecret;
    process.env.NODE_ENV = prevNodeEnv;
    process.env.PUBLIC_SITE_ORIGIN = prevPublicOrigin;
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('Vercel OIDC + Google WIF exchanges tokens with caching, attaches X-Serverless-Authorization, prevents proxy loops, and enforces HTTPS CORS in prod', async () => {
  clearGcpOidcTokenCache();
  let stsCalls = 0;
  let iamCalls = 0;
  const fakeIdToken = makeFakeJwt(Math.floor(Date.now() / 1000) + 3600);

  const mockOidcFetch: typeof fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    if (url === 'https://sts.googleapis.com/v1/token') {
      stsCalls += 1;
      const body = JSON.parse(String(init?.body || '{}')) as { audience: string; subjectToken: string };
      assert.equal(
        body.audience,
        '//iam.googleapis.com/projects/123456789/locations/global/workloadIdentityPools/vercel-pool/providers/vercel-oidc'
      );
      assert.equal(body.subjectToken, 'vercel-oidc-jwt-token');
      return new Response(JSON.stringify({ access_token: 'sts-federated-access-token' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    if (url.includes('iamcredentials.googleapis.com') && url.endsWith(':generateIdToken')) {
      iamCalls += 1;
      assert.equal((init?.headers as Record<string, string>)?.Authorization, 'Bearer sts-federated-access-token');
      return new Response(JSON.stringify({ token: fakeIdToken }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    throw new Error(`Unexpected OIDC URL: ${url}`);
  };

  // Direct token mint + cache hit check
  const first = await mintCloudRunIdTokenViaVercelOidc({
    config: {
      workloadIdentityProvider:
        'projects/123456789/locations/global/workloadIdentityPools/vercel-pool/providers/vercel-oidc',
      serviceAccountEmail: 'vercel-cloudrun-invoker@bjp-vasai-virar-2026.iam.gserviceaccount.com',
      audience: 'https://bjp-vvp-api-xyz-el.a.run.app'
    },
    subjectToken: 'vercel-oidc-jwt-token',
    fetchImpl: mockOidcFetch
  });
  assert.equal(first.token, fakeIdToken);
  assert.equal(first.cached, false);

  const second = await mintCloudRunIdTokenViaVercelOidc({
    config: {
      workloadIdentityProvider:
        'projects/123456789/locations/global/workloadIdentityPools/vercel-pool/providers/vercel-oidc',
      serviceAccountEmail: 'vercel-cloudrun-invoker@bjp-vasai-virar-2026.iam.gserviceaccount.com',
      audience: 'https://bjp-vvp-api-xyz-el.a.run.app'
    },
    subjectToken: 'vercel-oidc-jwt-token',
    fetchImpl: mockOidcFetch
  });
  assert.equal(second.token, fakeIdToken);
  assert.equal(second.cached, true);
  assert.equal(stsCalls, 1);
  assert.equal(iamCalls, 1);

  // Proxy integration check: X-Serverless-Authorization preserves app Authorization
  const upstream = express();
  upstream.get('/api/ops/overview', (req, res) => {
    res.status(200).json({
      appAuth: req.headers.authorization || null,
      serverlessAuth: req.headers['x-serverless-authorization'] || null,
      altAppAuth: req.headers['x-bva-authorization'] || null
    });
  });
  const upstreamServer = http.createServer(upstream);
  await new Promise<void>((resolve) => upstreamServer.listen(0, '127.0.0.1', resolve));
  const upstreamPort = (upstreamServer.address() as { port: number }).port;

  const proxyApp = express();
  proxyApp.all(
    '/api/*',
    createVercelCloudRunProxyHandler({
      targetBaseUrl: `http://127.0.0.1:${upstreamPort}`,
      env: {
        GCP_WORKLOAD_IDENTITY_PROVIDER:
          'projects/123456789/locations/global/workloadIdentityPools/vercel-pool/providers/vercel-oidc',
        GCP_SERVICE_ACCOUNT_EMAIL:
          'vercel-cloudrun-invoker@bjp-vasai-virar-2026.iam.gserviceaccount.com',
        VERCEL_OIDC_TOKEN: 'vercel-oidc-jwt-token'
      },
      allowLocalHttpForTesting: true,
      oidcFetchImpl: mockOidcFetch
    })
  );
  const proxyServer = http.createServer(proxyApp);
  await new Promise<void>((resolve) => proxyServer.listen(0, '127.0.0.1', resolve));
  const proxyPort = (proxyServer.address() as { port: number }).port;

  try {
    const res = await fetch(`http://127.0.0.1:${proxyPort}/api/ops/overview`, {
      headers: { Authorization: 'Bearer bva_ops_staff_token_123' }
    });
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      appAuth: string | null;
      serverlessAuth: string | null;
    };
    assert.equal(body.appAuth, 'Bearer bva_ops_staff_token_123');
    assert.equal(body.serverlessAuth, `Bearer ${fakeIdToken}`);

    // Proxy loop detection rejects repeated x-bva-forwarded-by header with 508
    const loopRes = await fetch(`http://127.0.0.1:${proxyPort}/api/ops/overview`, {
      headers: { 'x-bva-forwarded-by': 'vercel-cloud-run-proxy' }
    });
    assert.equal(loopRes.status, 508);
    const loopBody = (await loopRes.json()) as { code: string };
    assert.equal(loopBody.code, 'PROXY_LOOP_DETECTED');

    // Strict production CORS excludes http:// origins
    const prodOrigins = parseAllowedOrigins({
      NODE_ENV: 'production',
      ALLOWED_ORIGINS: 'http://insecure.example.com, https://bjpvasaivirar.vercel.app, https://admin.bjpvasaivirar.in'
    });
    assert.equal(prodOrigins.has('https://bjpvasaivirar.vercel.app'), true);
    assert.equal(prodOrigins.has('https://admin.bjpvasaivirar.in'), true);
    assert.equal(prodOrigins.has('http://insecure.example.com'), false);
  } finally {
    clearGcpOidcTokenCache();
    await new Promise<void>((resolve) => proxyServer.close(() => resolve()));
    await new Promise<void>((resolve) => upstreamServer.close(() => resolve()));
  }
});

test('Log redactor strips DB credentials, bearer tokens, mobile numbers, and base64 images; rate limiter enforces windows', async () => {
  const sample =
    'Failed connecting postgres://bjp_user:SuperSecret99@10.0.0.4:5432/bjp_prod with Bearer bva_ops_abcdef1234567890 for mobile 9820123456 data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA';
  const redacted = redactSensitiveText(sample);
  assert.equal(redacted.includes('SuperSecret99'), false);
  assert.equal(redacted.includes('bva_ops_abcdef1234567890'), false);
  assert.equal(redacted.includes('9820123456'), false);
  assert.equal(redacted.includes('iVBORw0KGgo'), false);

  const limiter = new SharedPostgresRateLimiter({
    namespace: `test-rl-${Date.now()}`,
    maxRequests: 2,
    windowMs: 60_000
  });
  const r1 = await limiter.check('ip-1');
  const r2 = await limiter.check('ip-1');
  const r3 = await limiter.check('ip-1');
  assert.equal(r1.allowed, true);
  assert.equal(r2.allowed, true);
  assert.equal(r3.allowed, false);
});

test('Docker runtime manifest includes sharp, pg, @google-cloud/storage and excludes SQLite/PGlite dev-only deps', async () => {
  const fs = await import('node:fs');
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8')) as {
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
  };
  const lock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8')) as {
    packages: Record<string, { dev?: boolean; devOptional?: boolean; version?: string }>;
  };
  const dockerfile = fs.readFileSync('Dockerfile', 'utf8');

  for (const requiredRuntimeDep of [
    'sharp',
    'pg',
    '@google-cloud/storage',
    'express',
    'drizzle-orm',
    'dotenv',
    'qrcode',
    'firebase-admin'
  ]) {
    assert.ok(
      pkg.dependencies[requiredRuntimeDep],
      `Expected ${requiredRuntimeDep} in package.json dependencies`
    );
    const lockEntry = lock.packages[`node_modules/${requiredRuntimeDep}`];
    assert.ok(lockEntry, `Expected ${requiredRuntimeDep} in package-lock.json`);
    assert.notEqual(
      lockEntry.dev,
      true,
      `Expected ${requiredRuntimeDep} to be a runtime (non-dev) dependency in package-lock.json`
    );
    assert.notEqual(
      lockEntry.devOptional,
      true,
      `Expected ${requiredRuntimeDep} NOT to be omitted by npm ci --omit=dev`
    );
  }

  for (const devOnlyDep of ['better-sqlite3', '@electric-sql/pglite', 'drizzle-kit']) {
    assert.equal(
      pkg.dependencies[devOnlyDep],
      undefined,
      `Expected ${devOnlyDep} NOT in runtime dependencies`
    );
    const lockEntry = lock.packages[`node_modules/${devOnlyDep}`];
    const omittedByProdCi = lockEntry?.dev === true || lockEntry?.devOptional === true;
    assert.equal(
      omittedByProdCi,
      true,
      `Expected ${devOnlyDep} marked dev:true or devOptional:true in package-lock.json so npm ci --omit=dev excludes it`
    );
  }

  assert.match(dockerfile, /npm ci --no-audit --no-fund/);
  assert.match(dockerfile, /npm ci --omit=dev --no-audit --no-fund/);
  assert.match(dockerfile, /USER node/);
  assert.match(dockerfile, /CMD \["node", "dist-server\/server\.mjs"\]/);
});

test('Compiled production backend starts cleanly with Cloud SQL Unix socket config and fails closed on /healthz when unreachable', async () => {
  const { spawn } = await import('node:child_process');
  const net = await import('node:net');
  const fs = await import('node:fs');

  assert.ok(fs.existsSync('dist-server/server.mjs'), 'dist-server/server.mjs must exist (run npm run build:server)');

  // Pick a free local port
  const freePort = await new Promise<number>((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });

  const child = spawn(process.execPath, ['dist-server/server.mjs'], {
    env: {
      ...process.env,
      NODE_ENV: 'production',
      API_ONLY: 'true',
      REQUIRE_DB_FOR_HEALTH: 'true',
      PORT: String(freePort),
      CLOUD_SQL_CONNECTION_NAME: 'bjp-vasai-virar-2026:asia-south1:bjp-vvp-pg-prod',
      SQL_DB_NAME: 'bjp_vasai_virar_prod',
      SQL_USER: 'bjp_vvp_app',
      SQL_PASSWORD: 'dummy-local-test-password-only',
      OPS_MASTER_SECRET: 'test-ops-master-secret-at-least-32-chars-0001',
      MEMBERSHIP_TOKEN_SECRET: 'test-membership-token-secret-32-chars-0001',
      GCS_PHOTOS_BUCKET: 'bjp-vasai-virar-2026-member-photos',
      PUBLIC_SITE_ORIGIN: 'https://bjpvasaivirar.vercel.app',
      ALLOWED_ORIGINS: 'https://bjpvasaivirar.vercel.app',
      // Ensure local DATABASE_URL does not override Cloud SQL socket
      DATABASE_URL: '',
      POSTGRES_URL: ''
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let stdout = '';
  let stderr = '';
  child.stdout?.on('data', (chunk) => {
    stdout += String(chunk);
  });
  child.stderr?.on('data', (chunk) => {
    stderr += String(chunk);
  });

  try {
    // Poll /healthz until server binds
    let healthRes: Response | null = null;
    const deadline = Date.now() + 8000;
    while (Date.now() < deadline) {
      try {
        healthRes = await fetch(`http://127.0.0.1:${freePort}/healthz`);
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 150));
      }
    }

    assert.ok(healthRes, `Compiled server failed to listen. stdout=${stdout} stderr=${stderr}`);
    // Fails safely with 503 because no live Cloud SQL socket exists in this sandbox
    assert.equal(healthRes.status, 503);
    const body = (await healthRes.json()) as {
      ok: boolean;
      apiOnly: boolean;
      database: {
        connected: boolean;
        configured: boolean;
        external: boolean;
        provider: string;
        transport: string;
      };
    };
    assert.equal(body.ok, false);
    assert.equal(body.apiOnly, true);
    assert.equal(body.database.configured, true);
    assert.equal(body.database.external, true);
    assert.equal(body.database.connected, false);
    assert.equal(body.database.provider, 'google_cloud_sql');
    assert.equal(body.database.transport, 'unix_socket');
  } finally {
    child.kill('SIGTERM');
    await new Promise<void>((resolve) => {
      child.once('exit', () => resolve());
      setTimeout(() => {
        child.kill('SIGKILL');
        resolve();
      }, 2000);
    });
  }
});

test('PostgreSQL migrations 000/002/003/004 are additive, idempotent, require zero admin/superuser privileges, and work on both fresh and existing databases', async () => {
  const fs = await import('node:fs');
  const { PGlite } = await import('@electric-sql/pglite');

  const migrationFiles = [
    'db/migrations/000_postgres_baseline.sql',
    'db/migrations/002_bva_system_7_0.sql',
    'db/migrations/003_bva_event_portal.sql',
    'db/migrations/004_gcp_production_gcs_and_scale.sql'
  ];

  const migrationSqls = migrationFiles.map((file) => ({
    file,
    sqlText: fs.readFileSync(file, 'utf8')
  }));

  // 1. Static safety audit: zero destructive DDL and zero superuser/admin privilege statements
  const forbiddenPatterns = [
    /\bDROP\s+TABLE\b/i,
    /\bDROP\s+COLUMN\b/i,
    /\bTRUNCATE\b/i,
    /\bCREATE\s+EXTENSION\b/i,
    /\bSUPERUSER\b/i,
    /\bCREATE\s+ROLE\b/i,
    /\bALTER\s+ROLE\b/i,
    /\bALTER\s+DATABASE\b/i,
    /\bALTER\s+SYSTEM\b/i
  ];
  for (const { file, sqlText } of migrationSqls) {
    // Strip single-line SQL comments before scanning
    const uncommented = sqlText.replace(/--.*$/gm, '');
    for (const pattern of forbiddenPatterns) {
      assert.equal(
        pattern.test(uncommented),
        false,
        `Migration ${file} contains forbidden statement matching ${pattern}`
      );
    }
  }

  // 2. Fresh empty PostgreSQL database + double-run idempotency
  const freshPg = new PGlite();
  try {
    for (let pass = 1; pass <= 2; pass += 1) {
      for (const { sqlText } of migrationSqls) {
        await freshPg.exec(sqlText);
      }
    }
    const tablesRes = await freshPg.query<{ table_name: string }>(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`
    );
    const tableSet = new Set(tablesRes.rows.map((r) => r.table_name));
    for (const expected of [
      'bva_memberships',
      'bva_member_photos',
      'bva_staff_accounts',
      'bva_staff_sessions',
      'bva_events',
      'bva_event_organizer_accounts',
      'bva_rate_limit_buckets'
    ]) {
      assert.equal(tableSet.has(expected), true, `Fresh DB missing table ${expected}`);
    }
  } finally {
    await freshPg.close();
  }

  // 3. Existing legacy pre-v7 PostgreSQL database preserves all existing rows, Base64 photos, and staff MFA
  const legacyPg = new PGlite();
  try {
    await legacyPg.exec(`
      CREATE TABLE bva_member_photos (
        object_key TEXT PRIMARY KEY,
        mime_type TEXT NOT NULL,
        byte_size INTEGER NOT NULL,
        sha256 TEXT NOT NULL,
        data_base64 TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE bva_memberships (
        id BIGSERIAL PRIMARY KEY,
        membership_code TEXT NOT NULL UNIQUE,
        idempotency_key TEXT NOT NULL UNIQUE,
        full_name TEXT NOT NULL,
        mobile_number_hash TEXT NOT NULL,
        mobile_last4 TEXT NOT NULL,
        date_of_birth TEXT NOT NULL,
        station_town TEXT NOT NULL DEFAULT '',
        assembly_constituency TEXT NOT NULL DEFAULT '',
        locality TEXT NOT NULL,
        pin_code TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL,
        card_language TEXT NOT NULL DEFAULT 'mr',
        photo_object_key TEXT NOT NULL REFERENCES bva_member_photos(object_key),
        record_status TEXT NOT NULL DEFAULT 'active',
        residential_ward_id TEXT,
        residential_ward_number INTEGER,
        ward_jurisdiction TEXT NOT NULL DEFAULT 'VVCMC',
        issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE bva_staff_accounts (
        id SERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        full_name TEXT NOT NULL,
        role TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        mfa_secret_enc TEXT NOT NULL,
        mfa_enabled BOOLEAN NOT NULL DEFAULT TRUE
      );
      CREATE TABLE bva_staff_sessions (
        session_id TEXT PRIMARY KEY,
        staff_account_id INTEGER NOT NULL REFERENCES bva_staff_accounts(id),
        token_hash TEXT NOT NULL UNIQUE,
        expires_at TIMESTAMPTZ NOT NULL,
        revoked_at TIMESTAMPTZ
      );

      INSERT INTO bva_member_photos (object_key, mime_type, byte_size, sha256, data_base64)
      VALUES ('33333333-3333-4333-8333-333333333333', 'image/jpeg', 12, 'abc123', 'ZmFrZWJhc2U2NA==');

      INSERT INTO bva_memberships (
        membership_code, idempotency_key, full_name, mobile_number_hash, mobile_last4,
        date_of_birth, locality, address, photo_object_key
      ) VALUES (
        'BJPVV-LEG23', 'idem-legacy-1', 'Legacy Member', 'v1:salt:hash', '3456',
        '1990-01-01', 'Vasai West', 'Vasai West Road', '33333333-3333-4333-8333-333333333333'
      );

      INSERT INTO bva_staff_accounts (email, full_name, role, password_hash, mfa_secret_enc, mfa_enabled)
      VALUES ('owner@bjpvasaivirar.in', 'Legacy Owner', 'system_owner', 'scrypt:salt:hash', 'gcm1:iv:tag:ct', TRUE);
    `);

    // Apply all PostgreSQL migrations twice over existing data
    for (let pass = 1; pass <= 2; pass += 1) {
      for (const { sqlText } of migrationSqls) {
        await legacyPg.exec(sqlText);
      }
    }

    const memberRow = await legacyPg.query<{ membership_code: string; card_version: number }>(
      `SELECT membership_code, card_version FROM bva_memberships WHERE membership_code = 'BJPVV-LEG23'`
    );
    assert.equal(memberRow.rows.length, 1);
    assert.equal(memberRow.rows[0].card_version, 1);

    const photoRow = await legacyPg.query<{ storage_provider: string; data_base64: string }>(
      `SELECT storage_provider, data_base64 FROM bva_member_photos WHERE object_key = '33333333-3333-4333-8333-333333333333'`
    );
    assert.equal(photoRow.rows.length, 1);
    assert.equal(photoRow.rows[0].storage_provider, 'postgres_base64');
    assert.equal(photoRow.rows[0].data_base64, 'ZmFrZWJhc2U2NA==');

    const staffRow = await legacyPg.query<{ email: string; mfa_secret_enc: string }>(
      `SELECT email, mfa_secret_enc FROM bva_staff_accounts WHERE email = 'owner@bjpvasaivirar.in'`
    );
    assert.equal(staffRow.rows.length, 1);
    assert.equal(staffRow.rows[0].mfa_secret_enc, 'gcm1:iv:tag:ct');
  } finally {
    await legacyPg.close();
  }
});

test('Vercel OIDC proxy preserves admin Bearer authentication in both X-Serverless-Authorization and Authorization/X-BVA-Authorization modes', async () => {
  clearGcpOidcTokenCache();
  const fakeIdToken = makeFakeJwt(Math.floor(Date.now() / 1000) + 3600);

  const upstream = express();
  upstream.get('/api/ops/overview', (req, res) => {
    const appAuth =
      (typeof req.headers['x-bva-authorization'] === 'string' && req.headers['x-bva-authorization']) ||
      (typeof req.headers.authorization === 'string' && req.headers.authorization) ||
      null;
    res.status(200).json({
      resolvedAppAuth: appAuth,
      rawAuthorization: req.headers.authorization || null,
      rawServerlessAuth: req.headers['x-serverless-authorization'] || null,
      rawBvaAuth: req.headers['x-bva-authorization'] || null
    });
  });

  const upstreamServer = http.createServer(upstream);
  await new Promise<void>((resolve) => upstreamServer.listen(0, '127.0.0.1', resolve));
  const upstreamPort = (upstreamServer.address() as { port: number }).port;

  // Alternate header mode: CLOUD_RUN_AUTH_HEADER=authorization moves app token to X-BVA-Authorization
  const altProxyApp = express();
  altProxyApp.all(
    '/api/*',
    createVercelCloudRunProxyHandler({
      targetBaseUrl: `http://127.0.0.1:${upstreamPort}`,
      env: { CLOUD_RUN_AUTH_HEADER: 'authorization' },
      allowLocalHttpForTesting: true,
      idTokenProvider: async () => fakeIdToken
    })
  );
  const altProxyServer = http.createServer(altProxyApp);
  await new Promise<void>((resolve) => altProxyServer.listen(0, '127.0.0.1', resolve));
  const altProxyPort = (altProxyServer.address() as { port: number }).port;

  try {
    const res = await fetch(`http://127.0.0.1:${altProxyPort}/api/ops/overview`, {
      headers: { Authorization: 'Bearer bva_ops_admin_session_999' }
    });
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      resolvedAppAuth: string | null;
      rawAuthorization: string | null;
      rawBvaAuth: string | null;
    };
    assert.equal(body.rawAuthorization, `Bearer ${fakeIdToken}`);
    assert.equal(body.rawBvaAuth, 'Bearer bva_ops_admin_session_999');
    assert.equal(body.resolvedAppAuth, 'Bearer bva_ops_admin_session_999');
  } finally {
    await new Promise<void>((resolve) => altProxyServer.close(() => resolve()));
    await new Promise<void>((resolve) => upstreamServer.close(() => resolve()));
  }
});

after(async () => {
  await closePostgresPool();
});
