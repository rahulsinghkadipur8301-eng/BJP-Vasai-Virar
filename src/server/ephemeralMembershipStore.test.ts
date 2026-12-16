import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { EphemeralMembershipStore } from './ephemeralMembershipStore.ts';
import { parseAllowedOrigins } from './cloudRunSecurity.ts';

// Minimal valid 1x1 PNG data URL for portrait validation
const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const SAMPLE_DRAFT = {
  fullName: 'Aarav Patil',
  mobileNumber: '9822334455',
  dateOfBirth: '1994-05-12',
  stationTown: 'VIRAR',
  localityId: null,
  locality: 'Virar West',
  pinCode: '401303',
  address: '12 Lotus Residency, Agashi Road, Virar West, Palghar 401303',
  cardLanguage: 'en' as const,
  photoDataUrl: SAMPLE_PNG_DATA_URL,
  consentVoluntary: true,
  consentPublicCard: true,
  bloodGroup: 'O+' as const,
  gender: 'male' as const,
  motherTongue: 'marathi' as const,
  wardJurisdiction: 'VVCMC',
  residentialWardId: 'vvcmc-w1',
  residentialWardNumber: 1
};

test('EphemeralMembershipStore supports full register -> public lookup -> mobile+DOB lookup -> unlock -> photo flow', async () => {
  const tmpFile = path.join(os.tmpdir(), `bjp-vvp-test-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
  try {
    const store = new EphemeralMembershipStore({ filePath: tmpFile });

    const created = await store.createMembership({
      input: SAMPLE_DRAFT,
      idempotencyKey: 'idem-ephemeral-001',
      publicOrigin: 'https://bjpvasaivirar.vercel.app'
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;
    assert.equal(created.created, true);
    assert.match(created.record.membershipCode, /^BJPVV-[0-9A-Z]{5}$/);
    assert.equal(created.record.cardLanguage, 'en');
    assert.equal(created.record.bloodGroup, 'O+');
    assert.equal(created.record.accessLevel, 'personal');

    // Duplicate mobile is rejected with 409
    const duplicate = await store.createMembership({
      input: SAMPLE_DRAFT,
      idempotencyKey: 'idem-ephemeral-002',
      publicOrigin: 'https://bjpvasaivirar.vercel.app'
    });
    assert.equal(duplicate.ok, false);
    if (!duplicate.ok) {
      assert.equal(duplicate.status, 409);
      assert.equal(duplicate.code, 'DUPLICATE_MOBILE_NUMBER');
    }

    // Re-read from a fresh store instance backed by the same temp file (simulating warm serverless container)
    const storeReloaded = new EphemeralMembershipStore({ filePath: tmpFile });
    const publicLookup = await storeReloaded.getPublicMembershipByCode(
      created.record.membershipCode,
      'https://bjpvasaivirar.vercel.app'
    );
    assert.equal(publicLookup.found, true);
    if (!publicLookup.found) return;
    assert.equal(publicLookup.record.accessLevel, 'public');
    assert.equal(publicLookup.record.bloodGroup, 'O+');
    assert.equal('dateOfBirth' in publicLookup.record, false);
    assert.equal('address' in publicLookup.record, false);

    // Prefixless 5-char code & full QR URL resolve identically
    const shortSuffix = created.record.membershipCode.replace(/^BJPVV-/, '');
    const prefixlessLookup = await storeReloaded.getPublicMembershipByCode(
      shortSuffix,
      'https://bjpvasaivirar.vercel.app'
    );
    assert.equal(prefixlessLookup.found, true);
    const urlLookup = await storeReloaded.getPublicMembershipByCode(
      created.record.qrUrl,
      'https://bjpvasaivirar.vercel.app'
    );
    assert.equal(urlLookup.found, true);

    // Mobile + DOB lookup succeeds
    const mobileLookup = await storeReloaded.lookupMembershipsByMobile(
      '9822334455',
      'https://bjpvasaivirar.vercel.app',
      '1994-05-12'
    );
    assert.equal(mobileLookup.ok, true);
    if (mobileLookup.ok) {
      assert.equal(mobileLookup.records.length, 1);
      assert.equal(mobileLookup.records[0].membershipCode, created.record.membershipCode);
    }

    // Unlock fails with wrong mobile and succeeds with registered mobile
    const wrongUnlock = await storeReloaded.unlockPersonalMembership({
      rawCode: created.record.membershipCode,
      mobileNumber: '9000000000',
      publicOrigin: 'https://bjpvasaivirar.vercel.app'
    });
    assert.equal(wrongUnlock.ok, false);

    const unlocked = await storeReloaded.unlockPersonalMembership({
      rawCode: created.record.membershipCode,
      mobileNumber: '9822334455',
      publicOrigin: 'https://bjpvasaivirar.vercel.app'
    });
    assert.equal(unlocked.ok, true);
    if (unlocked.ok) {
      assert.equal(unlocked.record.dateOfBirth, '1994-05-12');
      assert.equal(unlocked.record.bloodGroup, 'O+');
      assert.match(unlocked.personalAccessToken, /^bva_pat_/);
    }

    // Photo route object lookup succeeds
    const key = created.record.photoDataUrl.split('/').pop() || '';
    const photo = await storeReloaded.getPhotoByObjectKey(key);
    assert.ok(photo);
    assert.equal(photo.mimeType, 'image/png');
  } finally {
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
  }
});

test('parseAllowedOrigins automatically permits bjpvasaivirar.vercel.app and Vercel env hostnames', () => {
  const origins = parseAllowedOrigins({
    VERCEL_PROJECT_PRODUCTION_URL: 'bjpvasaivirar.vercel.app',
    VERCEL_URL: 'bjpvasaivirar-git-main.vercel.app'
  });
  assert.equal(origins.has('https://bjpvasaivirar.vercel.app'), true);
  assert.equal(origins.has('https://bjpvasaivirar-git-main.vercel.app'), true);
});
