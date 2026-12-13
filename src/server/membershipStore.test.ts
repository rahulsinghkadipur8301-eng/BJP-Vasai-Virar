import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import Database from 'better-sqlite3';
import { PNG } from 'pngjs';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import {
  MembershipStore,
  SlidingWindowRateLimiter,
  generateCryptographicMembershipCode
} from './membershipStore';
import { createMembershipApiRouter } from './membershipApiRouter';
import { EphemeralMembershipStore } from './ephemeralMembershipStore';
import {
  verifyPersonalAccessToken,
  hashMobileNumber,
  verifyMobileNumberHash
} from './membershipSecurity';
import {
  stripJpegMetadata,
  stripPngMetadata,
  validateAndSanitizePhotoDataUrl
} from './photoSanitizer';
import {
  decryptMemberMobile,
  encryptMemberMobile
} from './opsCrypto';
import { isValidMembershipCode } from '../utils/membershipRules';

function makeSamplePngDataUrl(withTextChunk = false): string {
  const png = new PNG({ width: 64, height: 64 });
  for (let i = 0; i < png.data.length; i += 4) {
    png.data[i] = 40;
    png.data[i + 1] = 85;
    png.data[i + 2] = 175;
    png.data[i + 3] = 255;
  }
  let buf = PNG.sync.write(png);
  if (withTextChunk) {
    const iendOffset = buf.length - 12;
    const keyVal = Buffer.from('Comment\0GPS-SECRET-LOCATION-19.45');
    const chunkLen = Buffer.alloc(4);
    chunkLen.writeUInt32BE(keyVal.length, 0);
    const chunkType = Buffer.from('tEXt', 'ascii');
    const fakeCrc = Buffer.alloc(4);
    buf = Buffer.concat([
      buf.subarray(0, iendOffset),
      chunkLen,
      chunkType,
      keyVal,
      fakeCrc,
      buf.subarray(iendOffset)
    ]);
  }
  return `data:image/png;base64,${buf.toString('base64')}`;
}

test('photo sanitizer validates magic bytes and strips PNG/JPEG metadata segments', () => {
  const pngWithMeta = makeSamplePngDataUrl(true);
  assert.ok(Buffer.from(pngWithMeta.split(',')[1], 'base64').includes('GPS-SECRET-LOCATION'));

  const sanitized = validateAndSanitizePhotoDataUrl(pngWithMeta);
  assert.equal(sanitized.ok, true);
  if (sanitized.ok) {
    const outBuf = Buffer.from(sanitized.dataUrl.split(',')[1], 'base64');
    assert.equal(outBuf.includes('GPS-SECRET-LOCATION'), false);
  }

  // JPEG APP1 EXIF segment stripping
  const fakeExifPayload = Buffer.from('Exif\0\0SENSITIVE_CAMERA_GPS');
  const app1Len = Buffer.alloc(2);
  app1Len.writeUInt16BE(fakeExifPayload.length + 2, 0);
  const fakeJpeg = Buffer.concat([
    Buffer.from([0xff, 0xd8]),
    Buffer.from([0xff, 0xe1]),
    app1Len,
    fakeExifPayload,
    Buffer.from([0xff, 0xda, 0x00, 0x08, 0x01, 0x02, 0x03, 0xff, 0xd9])
  ]);
  const strippedJpeg = stripJpegMetadata(fakeJpeg);
  assert.equal(strippedJpeg.includes('SENSITIVE_CAMERA_GPS'), false);
  assert.equal(strippedJpeg[0], 0xff);
  assert.equal(strippedJpeg[1], 0xd8);

  // Reject spoofed MIME with wrong magic bytes
  const spoofed = validateAndSanitizePhotoDataUrl(
    `data:image/jpeg;base64,${Buffer.from('not-really-a-jpeg-file-at-all-1234567890').toString('base64')}`
  );
  assert.equal(spoofed.ok, false);

  // Ensure stripPngMetadata keeps IHDR/IDAT/IEND intact
  const cleanPngBuf = stripPngMetadata(Buffer.from(pngWithMeta.split(',')[1], 'base64'));
  assert.ok(cleanPngBuf.includes('IHDR'));
  assert.ok(cleanPngBuf.includes('IEND'));
});

test('mobile scrypt hashing uses unique per-record salts and constant-time verification', () => {
  const hashA = hashMobileNumber('9820998877');
  const hashB = hashMobileNumber('9820998877');
  assert.notEqual(hashA, hashB, 'Same mobile should produce different salted hashes');
  assert.equal(hashA.includes('9820998877'), false);
  assert.equal(verifyMobileNumberHash('9820998877', hashA), true);
  assert.equal(verifyMobileNumberHash('9820998878', hashA), false);
});

test('MembershipStore enforces atomic idempotency, collision retry, strict BVA-XXXXX format, public PII exclusion, and protected unlock', async () => {
  const firstCode = generateCryptographicMembershipCode();
  const secondCode = generateCryptographicMembershipCode();
  assert.match(firstCode, /^BJPVV-[0-9A-HJKMNP-TV-Z]{5}$/);
  assert.match(secondCode, /^BJPVV-[0-9A-HJKMNP-TV-Z]{5}$/);
  assert.equal(isValidMembershipCode(firstCode), true);
  assert.equal(isValidMembershipCode(secondCode), true);
  assert.notEqual(firstCode, secondCode);

  const scriptedCodes = [
    'BVA-7K4M9',
    'BVA-7K4M9', // forced collision
    'BVA-8P2RX'
  ];
  let idx = 0;

  const store = new MembershipStore({
    dbPath: ':memory:',
    codeGenerator: () => scriptedCodes[idx++] || generateCryptographicMembershipCode()
  });

  try {
    const publicOrigin = 'https://bva.example.org';
    const samplePhoto = makeSamplePngDataUrl(true);

    const baseInput = {
      fullName: 'संतोष पाटील',
      mobileNumber: '9820998877',
      dateOfBirth: '1989-11-04',
      stationTown: 'VIRAR',
      locality: 'Global City, Virar West',
      pinCode: '401303',
      residentialWardNumber: 3,
      address: 'बी-२०४, ग्लोबल सिटी, विरार पश्चिम, पालघर ४०१३०३',
      cardLanguage: 'mr' as const,
      photoDataUrl: samplePhoto,
      bloodGroup: 'A+' as const,
      gender: 'male' as const,
      motherTongue: 'marathi' as const,
      consentVoluntary: true,
      consentPublicCard: true
    };

    // Concurrent duplicate submission with identical Idempotency-Key yields ONE record
    const [first, concurrentDup] = await Promise.all([
      store.createMembership({
        input: baseInput,
        idempotencyKey: 'idem-key-submission-0001',
        publicOrigin,
        clientIp: '203.0.113.10',
        ownerFirebaseUid: 'firebase-uid-owner-1'
      }),
      store.createMembership({
        input: baseInput,
        idempotencyKey: 'idem-key-submission-0001',
        publicOrigin,
        clientIp: '203.0.113.10',
        ownerFirebaseUid: 'firebase-uid-owner-1'
      })
    ]);

    assert.equal(first.ok, true);
    assert.equal(concurrentDup.ok, true);
    if (!first.ok || !concurrentDup.ok) return;

    assert.equal(first.record.membershipCode, 'BVA-7K4M9');
    assert.equal(concurrentDup.record.membershipCode, first.record.membershipCode);
    assert.equal(first.created !== concurrentDup.created, true);
    assert.equal(first.record.accessLevel, 'personal');
    assert.equal(first.record.stationTown, 'VIRAR');
    assert.equal(first.record.residentialWardNumber, 3);
    assert.equal(first.record.bloodGroup, 'A+');
    assert.ok(first.record.issuedAt);
    assert.equal(first.record.dateOfBirth, '1989-11-04');
    assert.equal(first.record.address, baseInput.address);
    assert.equal(first.record.hasLinkedGoogleAccount, true);
    assert.equal(
      verifyPersonalAccessToken(first.personalAccessToken, first.record.membershipCode),
      true
    );

    // Mobile number MUST NEVER appear in any returned record
    const createdSerialized = JSON.stringify(first.record);
    assert.equal(createdSerialized.includes('9820998877'), false);
    assert.equal('mobileNumber' in first.record, false);
    assert.equal('mobileLast4' in first.record, false);
    assert.equal('mobileNumberHash' in first.record, false);
    assert.equal(
      first.record.qrUrl,
      'https://bva.example.org/?card=BVA-7K4M9#bva-membership'
    );

    // Photo URL points to private photo route and serves EXIF-stripped image bytes
    assert.ok(first.record.photoDataUrl.startsWith('/api/memberships/photos/'));
    const photoKey = first.record.photoDataUrl.replace('/api/memberships/photos/', '');
    const fetchedPhoto = await store.getPhotoByObjectKey(photoKey);
    assert.ok(fetchedPhoto);
    assert.equal(fetchedPhoto.mimeType, 'image/png');
    assert.equal(fetchedPhoto.buffer.includes('GPS-SECRET-LOCATION'), false);

    // Path traversal / non-UUID photo keys are strictly rejected
    assert.equal(await store.getPhotoByObjectKey('../etc/passwd'), null);
    assert.equal(await store.getPhotoByObjectKey('not-a-valid-uuid'), null);

    // Second distinct submission collides once then succeeds with next random code
    const second = await store.createMembership({
      input: { ...baseInput, fullName: 'प्रिया कुलकर्णी', mobileNumber: '9820112233' },
      idempotencyKey: 'idem-key-submission-0002',
      publicOrigin
    });
    assert.equal(second.ok, true);
    if (!second.ok) return;
    assert.equal(second.record.membershipCode, 'BVA-8P2RX');

    // CRITICAL: Public QR/code lookup strictly excludes DOB, address, mobile, and internal ID
    const publicLookup = await store.getPublicMembershipByCode(
      'bva 7k4m9',
      publicOrigin
    );
    assert.equal(publicLookup.found, true);
    if (publicLookup.found) {
      const pub = publicLookup.record;
      assert.equal(pub.fullName, 'संतोष पाटील');
      assert.equal(pub.stationTown, 'VIRAR');
      assert.equal(pub.locality, 'Global City, Virar West');
      assert.equal(pub.residentialWardNumber, 3);
      assert.equal(pub.bloodGroup, 'A+');
      assert.ok(pub.issuedAt);
      assert.equal(pub.accessLevel, 'public');
      assert.equal(pub.recordStatus, 'active');

      const pubJson = JSON.stringify(pub);
      assert.equal('dateOfBirth' in pub, false, 'Public API must NOT expose dateOfBirth');
      assert.equal('address' in pub, false, 'Public API must NOT expose address');
      assert.equal('mobileNumber' in pub, false, 'Public API must NOT expose mobileNumber');
      assert.equal('id' in pub, false, 'Public API must NOT expose internal numeric id');
      assert.equal(pubJson.includes('1989-11-04'), false);
      assert.equal(pubJson.includes('ग्लोबल सिटी'), false);
      assert.equal(pubJson.includes('9820998877'), false);
    }

    // Protected unlock: wrong mobile and wrong Firebase UID must fail with 403
    const wrongMobileUnlock = await store.unlockPersonalMembership({
      rawCode: first.record.membershipCode,
      mobileNumber: '9820000000',
      publicOrigin
    });
    assert.equal(wrongMobileUnlock.ok, false);
    if (!wrongMobileUnlock.ok) assert.equal(wrongMobileUnlock.status, 403);

    const wrongUidUnlock = await store.unlockPersonalMembership({
      rawCode: first.record.membershipCode,
      firebaseUid: 'firebase-uid-stranger',
      publicOrigin
    });
    assert.equal(wrongUidUnlock.ok, false);
    if (!wrongUidUnlock.ok) assert.equal(wrongUidUnlock.status, 403);

    // Protected unlock: correct registered mobile succeeds and reveals DOB + address
    const validMobileUnlock = await store.unlockPersonalMembership({
      rawCode: first.record.membershipCode,
      mobileNumber: '+91 98209-98877',
      publicOrigin
    });
    assert.equal(validMobileUnlock.ok, true);
    if (validMobileUnlock.ok) {
      assert.equal(validMobileUnlock.record.accessLevel, 'personal');
      assert.equal(validMobileUnlock.record.dateOfBirth, '1989-11-04');
      assert.equal(validMobileUnlock.record.address, baseInput.address);
    }

    // Protected unlock: matching Firebase UID succeeds
    const validUidUnlock = await store.unlockPersonalMembership({
      rawCode: first.record.membershipCode,
      firebaseUid: 'firebase-uid-owner-1',
      publicOrigin
    });
    assert.equal(validUidUnlock.ok, true);

    // Protected personal fetch: accepts valid scoped token, rejects cross-card token & missing auth
    const personalWithValidToken = await store.getPersonalMembershipByCode(
      first.record.membershipCode,
      publicOrigin,
      { personalAccessToken: first.personalAccessToken }
    );
    assert.equal(personalWithValidToken.ok, true);

    const personalWithOtherCardToken = await store.getPersonalMembershipByCode(
      first.record.membershipCode,
      publicOrigin,
      { personalAccessToken: second.personalAccessToken }
    );
    assert.equal(personalWithOtherCardToken.ok, false);
    if (!personalWithOtherCardToken.ok) assert.equal(personalWithOtherCardToken.status, 401);

    const personalWithTamperedToken = await store.getPersonalMembershipByCode(
      first.record.membershipCode,
      publicOrigin,
      { personalAccessToken: `${first.personalAccessToken}tampered` }
    );
    assert.equal(personalWithTamperedToken.ok, false);

    const personalWithWrongUid = await store.getPersonalMembershipByCode(
      first.record.membershipCode,
      publicOrigin,
      { firebaseUid: 'firebase-uid-stranger' }
    );
    assert.equal(personalWithWrongUid.ok, false);
    if (!personalWithWrongUid.ok) assert.equal(personalWithWrongUid.status, 403);

    const unknown = await store.getPublicMembershipByCode(
      'BVA-99999-99999-99999-99999',
      publicOrigin
    );
    assert.equal(unknown.found, false);
  } finally {
    store.close();
  }
});

test('generated QR PNG buffer decodes cleanly via jsQR back to exact member lookup URL', async () => {
  const expectedUrl =
    'https://bva.example.org/?card=BVA-7K9M2-PQ4RX-8V3TW-6N5YH#bva-membership';
  const pngBuffer = await QRCode.toBuffer(expectedUrl, {
    type: 'png',
    errorCorrectionLevel: 'M',
    margin: 4,
    width: 360,
    color: { dark: '#000000', light: '#FFFFFF' }
  });
  const decodedPng = PNG.sync.read(pngBuffer);
  const qrResult = jsQR(
    new Uint8ClampedArray(decodedPng.data),
    decodedPng.width,
    decodedPng.height
  );
  assert.ok(qrResult, 'Expected QR PNG to decode cleanly');
  assert.equal(qrResult.data, expectedUrl);
});

test('SlidingWindowRateLimiter enforces limit and recovers after window expiry', () => {
  const limiter = new SlidingWindowRateLimiter(2, 1000);
  assert.equal(limiter.check('ip-1', 100).allowed, true);
  assert.equal(limiter.check('ip-1', 200).allowed, true);
  assert.equal(limiter.check('ip-1', 300).allowed, false);
  assert.equal(limiter.check('ip-1', 1200).allowed, true);
});

test('encryptMemberMobile and decryptMemberMobile round-trip with random IVs and reject tampered envelopes', () => {
  const encA = encryptMemberMobile('9820445566');
  const encB = encryptMemberMobile('9820445566');
  assert.notEqual(encA, encB, 'Random IV must produce distinct ciphertexts');
  assert.equal(encA.startsWith('mob1:'), true);
  assert.equal(encA.includes('9820445566'), false);
  assert.equal(decryptMemberMobile(encA), '9820445566');
  assert.equal(decryptMemberMobile(encB), '9820445566');
  assert.equal(decryptMemberMobile(`${encA}tampered`), null);
  assert.equal(decryptMemberMobile(null), null);
  assert.equal(decryptMemberMobile(''), null);
});

test('MembershipStore enforces strict one active registration per mobile number and retrieves exact card on lookup', async () => {
  const store = new MembershipStore({ dbPath: ':memory:' });
  const publicOrigin = 'https://bva.example.org';
  const samplePhoto = makeSamplePngDataUrl(false);

  try {
    const member1 = await store.createMembership({
      input: {
        fullName: 'Asha Patil',
        mobileNumber: '9820554321',
        dateOfBirth: '1988-05-12',
        stationTown: 'VIRAR',
        locality: 'Virar West',
        residentialWardNumber: 12,
        wardJurisdiction: 'VVCMC',
        address: 'Flat 202, Sai Krupa, Virar West 401303',
        cardLanguage: 'mr',
        photoDataUrl: samplePhoto,
        bloodGroup: 'B+',
        gender: 'female',
        motherTongue: 'marathi',
        consentVoluntary: true,
        consentPublicCard: true
      },
      idempotencyKey: 'idem-mobile-lookup-1',
      publicOrigin
    });
    assert.equal(member1.ok, true);

    // Second registration using the exact same mobile number (with +91 formatting) MUST be rejected with 409
    const duplicateAttempt = await store.createMembership({
      input: {
        fullName: 'Ramesh Patil',
        mobileNumber: '+91 98205 54321',
        dateOfBirth: '1985-09-20',
        stationTown: 'VIRAR',
        locality: 'Virar West',
        residentialWardNumber: 12,
        wardJurisdiction: 'VVCMC',
        address: 'Flat 202, Sai Krupa, Virar West 401303',
        cardLanguage: 'en',
        photoDataUrl: samplePhoto,
        bloodGroup: 'O+',
        gender: 'male',
        motherTongue: 'marathi',
        consentVoluntary: true,
        consentPublicCard: true
      },
      idempotencyKey: 'idem-mobile-lookup-2',
      publicOrigin
    });
    assert.equal(duplicateAttempt.ok, false);
    if (!duplicateAttempt.ok) {
      assert.equal(duplicateAttempt.status, 409);
      assert.equal(duplicateAttempt.code, 'DUPLICATE_MOBILE_NUMBER');
      assert.ok(duplicateAttempt.fieldErrors?.mobileNumber);
    }

    // Replaying the FIRST registration with its original idempotency key still succeeds idempotently
    const idempotentRetry = await store.createMembership({
      input: {
        fullName: 'Asha Patil',
        mobileNumber: '9820554321',
        dateOfBirth: '1988-05-12',
        stationTown: 'VIRAR',
        locality: 'Virar West',
        residentialWardNumber: 12,
        wardJurisdiction: 'VVCMC',
        address: 'Flat 202, Sai Krupa, Virar West 401303',
        cardLanguage: 'mr',
        photoDataUrl: samplePhoto,
        bloodGroup: 'B+',
        gender: 'female',
        motherTongue: 'marathi',
        consentVoluntary: true,
        consentPublicCard: true
      },
      idempotencyKey: 'idem-mobile-lookup-1',
      publicOrigin
    });
    assert.equal(idempotentRetry.ok, true);
    if (idempotentRetry.ok && member1.ok) {
      assert.equal(idempotentRetry.created, false);
      assert.equal(idempotentRetry.record.membershipCode, member1.record.membershipCode);
    }

    // Unrelated member sharing the same last 4 digits (4321) but different mobile prefix MUST succeed
    const otherSameLast4 = await store.createMembership({
      input: {
        fullName: 'Sneha Joshi',
        mobileNumber: '9765004321',
        dateOfBirth: '1992-01-15',
        stationTown: 'VASAI',
        locality: 'Vasai West',
        residentialWardNumber: 15,
        wardJurisdiction: 'VVCMC',
        address: '14, Shanti Park, Vasai West 401202',
        cardLanguage: 'en',
        photoDataUrl: samplePhoto,
        bloodGroup: 'AB+',
        gender: 'female',
        motherTongue: 'marathi',
        consentVoluntary: true,
        consentPublicCard: true
      },
      idempotencyKey: 'idem-mobile-lookup-3',
      publicOrigin
    });
    assert.equal(otherSameLast4.ok, true);

    // Lookup Asha's mobile + DOB -> returns ONLY Asha Patil, never Sneha Joshi, and never leaks DOB/address
    const ashaRes = await store.lookupMembershipsByMobile('9820554321', publicOrigin, '1988-05-12');
    assert.equal(ashaRes.ok, true);
    if (ashaRes.ok) {
      assert.equal(ashaRes.records.length, 1);
      assert.equal(ashaRes.records[0].fullName, 'Asha Patil');
      assert.equal(ashaRes.records[0].accessLevel, 'public');
      assert.equal('dateOfBirth' in ashaRes.records[0], false);
      assert.equal('address' in ashaRes.records[0], false);
    }

    // Wrong DOB for Asha's mobile -> 404 (prevents enumeration)
    const wrongDobRes = await store.lookupMembershipsByMobile('9820554321', publicOrigin, '1999-01-01');
    assert.equal(wrongDobRes.ok, false);
    if (!wrongDobRes.ok) assert.equal(wrongDobRes.status, 404);

    // Missing/invalid DOB -> 400
    const missingDobRes = await store.lookupMembershipsByMobile('9820554321', publicOrigin, '');
    assert.equal(missingDobRes.ok, false);
    if (!missingDobRes.ok) assert.equal(missingDobRes.status, 400);

    // Lookup Sneha's mobile + DOB -> returns ONLY Sneha
    const singleRes = await store.lookupMembershipsByMobile('09765004321', publicOrigin, '1992-01-15');
    assert.equal(singleRes.ok, true);
    if (singleRes.ok) {
      assert.equal(singleRes.records.length, 1);
      assert.equal(singleRes.records[0].fullName, 'Sneha Joshi');
    }

    // Unregistered mobile with same last 4 -> 404
    const missingRes = await store.lookupMembershipsByMobile('9911004321', publicOrigin, '1992-01-15');
    assert.equal(missingRes.ok, false);
    if (!missingRes.ok) assert.equal(missingRes.status, 404);

    // Invalid mobile format -> 400
    const invalidRes = await store.lookupMembershipsByMobile('12345', publicOrigin, '1992-01-15');
    assert.equal(invalidRes.ok, false);
    if (!invalidRes.ok) assert.equal(invalidRes.status, 400);
  } finally {
    store.close();
  }
});

test('legacy records without mobile_number_encrypted auto-backfill on verified lookup or unlock', async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bva-backfill-test-'));
  const dbPath = path.join(tempDir, 'memberships.sqlite');
  const store = new MembershipStore({ dbPath });
  const publicOrigin = 'https://bva.example.org';
  const samplePhoto = makeSamplePngDataUrl(false);
  try {
    const created1 = await store.createMembership({
      input: {
        fullName: 'Legacy Lookup Member',
        mobileNumber: '9820771122',
        dateOfBirth: '1988-02-14',
        stationTown: 'VIRAR',
        locality: 'Virar West',
        residentialWardNumber: 10,
        wardJurisdiction: 'VVCMC',
        address: '101, Legacy Apt, Virar West 401303',
        cardLanguage: 'en',
        photoDataUrl: samplePhoto,
        bloodGroup: 'O-',
        gender: 'male',
        motherTongue: 'marathi',
        consentVoluntary: true,
        consentPublicCard: true
      },
      idempotencyKey: 'idem-legacy-backfill-1',
      publicOrigin
    });
    assert.equal(created1.ok, true);
    if (!created1.ok) return;

    const created2 = await store.createMembership({
      input: {
        fullName: 'Legacy Unlock Member',
        mobileNumber: '9820773344',
        dateOfBirth: '1991-09-21',
        stationTown: 'VASAI',
        locality: 'Vasai West',
        residentialWardNumber: 12,
        wardJurisdiction: 'VVCMC',
        address: '202, Heritage House, Vasai West 401202',
        cardLanguage: 'en',
        photoDataUrl: samplePhoto,
        bloodGroup: 'A-',
        gender: 'male',
        motherTongue: 'hindi',
        consentVoluntary: true,
        consentPublicCard: true
      },
      idempotencyKey: 'idem-legacy-backfill-2',
      publicOrigin
    });
    assert.equal(created2.ok, true);
    if (!created2.ok) return;

    const rawDb = new Database(dbPath);
    try {
      rawDb
        .prepare('UPDATE bva_memberships_v3 SET mobile_number_encrypted = NULL WHERE membership_code IN (?, ?)')
        .run(created1.record.membershipCode, created2.record.membershipCode);
    } finally {
      rawDb.close();
    }

    const lookupRes = await store.lookupMembershipsByMobile('9820771122', publicOrigin, '1988-02-14');
    assert.equal(lookupRes.ok, true);

    const unlockRes = await store.unlockPersonalMembership({
      rawCode: created2.record.membershipCode,
      mobileNumber: '9820773344',
      publicOrigin
    });
    assert.equal(unlockRes.ok, true);

    const verifyDb = new Database(dbPath, { readonly: true });
    try {
      const row1 = verifyDb
        .prepare('SELECT mobile_number_encrypted FROM bva_memberships_v3 WHERE membership_code = ?')
        .get(created1.record.membershipCode) as { mobile_number_encrypted: string | null };
      const row2 = verifyDb
        .prepare('SELECT mobile_number_encrypted FROM bva_memberships_v3 WHERE membership_code = ?')
        .get(created2.record.membershipCode) as { mobile_number_encrypted: string | null };

      assert.ok(row1.mobile_number_encrypted?.startsWith('mob1:'));
      assert.equal(decryptMemberMobile(row1.mobile_number_encrypted), '9820771122');

      assert.ok(row2.mobile_number_encrypted?.startsWith('mob1:'));
      assert.equal(decryptMemberMobile(row2.mobile_number_encrypted), '9820773344');
    } finally {
      verifyDb.close();
    }
  } finally {
    store.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test('Membership API router serves 29 VVCMC wards, deterministic suggestions, and enforces VVCMC vs PALGHAR/CUSTOM conditional ward rules', async () => {
  const store = new EphemeralMembershipStore({ filePath: null });
  const api = createMembershipApiRouter({
    store,
    publicOrigin: 'https://bjp-vv.example.org'
  });
  const app = express();
  app.use('/api/memberships', api.router);

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as { port: number }).port;
  const baseUrl = `http://127.0.0.1:${port}/api/memberships`;
  const samplePhoto = makeSamplePngDataUrl(false);

  try {
    // 1. GET /wards returns all 29 official VVCMC wards (1–29)
    const wardsRes = await fetch(`${baseUrl}/wards`);
    assert.equal(wardsRes.status, 200);
    const wardsJson = (await wardsRes.json()) as { wards: Array<{ wardNumber: number }> };
    assert.equal(wardsJson.wards.length, 29);
    assert.equal(wardsJson.wards[0].wardNumber, 1);
    assert.equal(wardsJson.wards[28].wardNumber, 29);

    // 2. POST /suggest-wards returns honest ranked candidates for Oswal Nagari + 401209
    const suggestRes = await fetch(`${baseUrl}/suggest-wards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jurisdictionId: 'VVCMC',
        townId: 'VVCMC-NALASOPARA',
        stationTown: 'NALASOPARA',
        vidhanSabhaConstituency: 'AC-132-NALASOPARA',
        localityText: 'Oswal Nagari',
        addressText: 'B-204, Oswal Nagari, Nalasopara East',
        pinCode: '401209'
      })
    });
    assert.equal(suggestRes.status, 200);
    const suggestJson = (await suggestRes.json()) as {
      status: string;
      suggestions: Array<{ wardNumber: number; matchType: string; confidence: string }>;
    };
    assert.equal(suggestJson.status, 'multiple_candidates');
    assert.equal(suggestJson.suggestions[0].wardNumber, 19);
    assert.equal(suggestJson.suggestions[0].matchType, 'primary');

    // 3. POST / with VVCMC & missing ward MUST be rejected (400)
    const missingWardRes = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem-api-vvcmc-missing-ward'
      },
      body: JSON.stringify({
        fullName: 'Ramesh Patil',
        mobileNumber: '9820111001',
        dateOfBirth: '1990-04-12',
        bloodGroup: 'O+',
        stationTown: 'NALASOPARA',
        vidhanSabhaConstituency: 'AC-132-NALASOPARA',
        locality: 'Oswal Nagari',
        pinCode: '401209',
        address: 'B-204, Oswal Nagari, Nalasopara East',
        wardJurisdiction: 'VVCMC',
        residentialWardId: '',
        residentialWardNumber: null,
        cardLanguage: 'en',
        photoDataUrl: samplePhoto,
        gender: 'male',
        motherTongue: 'marathi',
        consentVoluntary: true,
        consentPublicCard: true
      })
    });
    assert.equal(missingWardRes.status, 400);

    // 4. POST / with VVCMC & confirmed Ward 19 succeeds (201)
    const vvcmcRes = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem-api-vvcmc-ward-19'
      },
      body: JSON.stringify({
        fullName: 'Ramesh Patil',
        mobileNumber: '9820111002',
        dateOfBirth: '1990-04-12',
        bloodGroup: 'O+',
        stationTown: 'NALASOPARA',
        vidhanSabhaConstituency: 'AC-132-NALASOPARA',
        locality: 'Oswal Nagari',
        pinCode: '401209',
        address: 'B-204, Oswal Nagari, Nalasopara East',
        wardJurisdiction: 'VVCMC',
        residentialWardId: 'VVCMC-W19',
        residentialWardNumber: 19,
        cardLanguage: 'en',
        photoDataUrl: samplePhoto,
        gender: 'male',
        motherTongue: 'marathi',
        consentVoluntary: true,
        consentPublicCard: true
      })
    });
    assert.equal(vvcmcRes.status, 201);
    const vvcmcJson = (await vvcmcRes.json()) as {
      record: {
        wardJurisdiction: string;
        residentialWardId: string | null;
        residentialWardNumber: number | null;
        assemblyConstituency: string;
        stationTown: string;
      };
    };
    assert.equal(vvcmcJson.record.wardJurisdiction, 'VVCMC');
    assert.equal(vvcmcJson.record.residentialWardId, 'VVCMC-W19');
    assert.equal(vvcmcJson.record.residentialWardNumber, 19);
    assert.equal(vvcmcJson.record.assemblyConstituency, 'AC-132-NALASOPARA');
    assert.equal(vvcmcJson.record.stationTown, 'NALASOPARA');

    // 5. POST / with Palghar District (outside VVCMC) succeeds cleanly without a VVCMC ward
    const palgharRes = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem-api-palghar-no-ward'
      },
      body: JSON.stringify({
        fullName: 'Suresh Raut',
        mobileNumber: '9820111003',
        dateOfBirth: '1988-06-21',
        bloodGroup: 'A+',
        stationTown: 'PALGHAR',
        vidhanSabhaConstituency: 'AC-130-PALGHAR',
        locality: 'Palghar West',
        pinCode: '401404',
        address: 'House No. 42, Station Road, Palghar West',
        wardJurisdiction: 'PALGHAR',
        residentialWardId: '',
        residentialWardNumber: null,
        cardLanguage: 'en',
        photoDataUrl: samplePhoto,
        gender: 'male',
        motherTongue: 'marathi',
        consentVoluntary: true,
        consentPublicCard: true
      })
    });
    assert.equal(palgharRes.status, 201);
    const palgharJson = (await palgharRes.json()) as {
      record: {
        wardJurisdiction: string;
        residentialWardId: string | null;
        residentialWardNumber: number | null;
        stationTown: string;
        assemblyConstituency: string;
      };
    };
    assert.equal(palgharJson.record.wardJurisdiction, 'PALGHAR');
    assert.equal(palgharJson.record.residentialWardId, null);
    assert.equal(palgharJson.record.residentialWardNumber, null);
    assert.equal(palgharJson.record.stationTown, 'PALGHAR');
    assert.equal(palgharJson.record.assemblyConstituency, 'AC-130-PALGHAR');

    // 6. POST / with Manual Custom Location succeeds cleanly with CUSTOM jurisdiction & null ward
    const customRes = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem-api-custom-no-ward'
      },
      body: JSON.stringify({
        fullName: 'Neha Deshmukh',
        mobileNumber: '9820111004',
        dateOfBirth: '1993-02-10',
        bloodGroup: 'B+',
        stationTown: 'Mira Road',
        vidhanSabhaConstituency: '145 – Mira Bhayandar',
        locality: 'Shanti Park',
        pinCode: '401107',
        address: 'Flat 301, Shanti Park, Mira Road East',
        wardJurisdiction: 'CUSTOM',
        residentialWardId: '',
        residentialWardNumber: null,
        cardLanguage: 'en',
        photoDataUrl: samplePhoto,
        gender: 'female',
        motherTongue: 'marathi',
        consentVoluntary: true,
        consentPublicCard: true
      })
    });
    assert.equal(customRes.status, 201);
    const customJson = (await customRes.json()) as {
      record: {
        wardJurisdiction: string;
        residentialWardId: string | null;
        residentialWardNumber: number | null;
      };
    };
    assert.equal(customJson.record.wardJurisdiction, 'CUSTOM');
    assert.equal(customJson.record.residentialWardId, null);
    assert.equal(customJson.record.residentialWardNumber, null);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await api.close();
  }
});
