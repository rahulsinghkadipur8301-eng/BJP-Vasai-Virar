import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { eq, inArray } from 'drizzle-orm';
import { PNG } from 'pngjs';
import { createVercelApiApp } from './vercelApiApp.ts';
import { generateTotpCode } from './opsCrypto.ts';
import { closePostgresPool, db } from '../db/index.ts';
import {
  bvaCardIssuances,
  bvaExportAuditLogs,
  bvaMemberPhotos,
  bvaMemberships,
  bvaOpsAuditLogs,
  bvaReferralCodes,
  bvaStaffAccounts,
  bvaStaffSessions
} from '../db/schema.ts';

function makePortraitDataUrl(seed: number): string {
  const png = new PNG({ width: 120, height: 150 });
  for (let y = 0; y < png.height; y += 1) {
    for (let x = 0; x < png.width; x += 1) {
      const idx = (png.width * y + x) << 2;
      png.data[idx] = (x * 3 + seed * 40) % 256;
      png.data[idx + 1] = (y * 2 + seed * 25) % 256;
      png.data[idx + 2] = 140;
      png.data[idx + 3] = 255;
    }
  }
  return `data:image/png;base64,${PNG.sync.write(png).toString('base64')}`;
}

test('Member Cards API supports day-wise grouping, Ward/Date/Men-Women filters, and full Front+Back render batch with audit logging', async () => {
  const prevCloudRun = process.env.CLOUD_RUN_API_URL;
  delete process.env.CLOUD_RUN_API_URL;

  const app = createVercelApiApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as { port: number }).port;
  const baseUrl = `http://127.0.0.1:${port}`;

  const createdCodes: string[] = [];
  const createdPhotoKeys: string[] = [];
  let createdStaffEmail: string | null = null;
  let createdSessionId: string | null = null;
  const createdExportIds: string[] = [];

  try {
    // 1. Unauthenticated requests must be rejected with 401
    const unauthRes = await fetch(`${baseUrl}/api/ops/v7/member-cards/batches`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    assert.equal(unauthRes.status, 401);

    // 2. Register 3 members across 2 wards (Ward 19 & Ward 14) and both genders (Men & Women)
    const fixtures = [
      {
        fullName: 'Ajay Kulkarni',
        mobileNumber: '9820441101',
        dateOfBirth: '1989-04-12',
        bloodGroup: 'O+',
        gender: 'male',
        motherTongue: 'marathi',
        stationTown: 'NALASOPARA',
        assemblyConstituency: 'AC-132-NALASOPARA',
        locality: 'Oswal Nagari',
        pinCode: '401209',
        address: 'A-101 Shanti Park, Oswal Nagari, Nalasopara East',
        cardLanguage: 'en',
        residentialWardId: 'VVCMC-W19',
        residentialWardNumber: 19,
        issuedAtIso: '2026-12-10T06:00:00.000Z' // IST: 2026-12-10
      },
      {
        fullName: 'Meera Joshi',
        mobileNumber: '9820441102',
        dateOfBirth: '1993-09-21',
        bloodGroup: 'A+',
        gender: 'female',
        motherTongue: 'marathi',
        stationTown: 'NALASOPARA',
        assemblyConstituency: 'AC-132-NALASOPARA',
        locality: 'Oswal Nagari',
        pinCode: '401209',
        address: 'B-205 Lotus Residency, Oswal Nagari, Nalasopara East',
        cardLanguage: 'mr',
        residentialWardId: 'VVCMC-W19',
        residentialWardNumber: 19,
        issuedAtIso: '2026-12-10T09:15:00.000Z' // IST: 2026-12-10
      },
      {
        fullName: 'Kavita Sawant',
        mobileNumber: '9820441103',
        dateOfBirth: '1991-11-05',
        bloodGroup: 'B+',
        gender: 'female',
        motherTongue: 'hindi',
        stationTown: 'VIRAR',
        assemblyConstituency: 'AC-131-VASAI',
        locality: 'Virar West',
        pinCode: '401303',
        address: 'C-302 Global City, Virar West',
        cardLanguage: 'hi',
        residentialWardId: 'VVCMC-W14',
        residentialWardNumber: 14,
        issuedAtIso: '2026-12-12T10:30:00.000Z' // IST: 2026-12-12
      }
    ];

    for (let i = 0; i < fixtures.length; i += 1) {
      const f = fixtures[i];
      const regRes = await fetch(`${baseUrl}/api/memberships`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': `pvc-batch-test-${Date.now()}-${i}`
        },
        body: JSON.stringify({
          fullName: f.fullName,
          mobileNumber: f.mobileNumber,
          dateOfBirth: f.dateOfBirth,
          bloodGroup: f.bloodGroup,
          gender: f.gender,
          motherTongue: f.motherTongue,
          stationTown: f.stationTown,
          assemblyConstituency: f.assemblyConstituency,
          locality: f.locality,
          pinCode: f.pinCode,
          address: f.address,
          cardLanguage: f.cardLanguage,
          residentialWardId: f.residentialWardId,
          residentialWardNumber: f.residentialWardNumber,
          wardJurisdiction: 'VVCMC',
          wardConfirmedByApplicant: true,
          consentVoluntary: true,
          consentPublicCard: true,
          photoDataUrl: makePortraitDataUrl(i + 1)
        })
      });
      assert.equal(regRes.status, 201, `Registration ${i} failed`);
      const regBody = (await regRes.json()) as { record: { membershipCode: string } };
      createdCodes.push(regBody.record.membershipCode);

      // Pin deterministic IST registration dates so day-wise grouping & date filters are exact
      await db
        .update(bvaMemberships)
        .set({ issuedAt: new Date(f.issuedAtIso) })
        .where(eq(bvaMemberships.membershipCode, regBody.record.membershipCode));
    }

    const insertedRows = await db
      .select({ photoObjectKey: bvaMemberships.photoObjectKey })
      .from(bvaMemberships)
      .where(inArray(bvaMemberships.membershipCode, createdCodes));
    for (const row of insertedRows) {
      createdPhotoKeys.push(row.photoObjectKey);
    }

    // 3. Create temporary verified system_owner staff session for this test
    const bootstrapRes = await fetch(`${baseUrl}/api/ops/bootstrap-status`);
    const bootstrapBody = (await bootstrapRes.json()) as { needsOwnerClaim?: boolean };
    let bearerToken = '';

    if (bootstrapBody.needsOwnerClaim) {
      const testEmail = `pvc-cards-owner-${Date.now()}@bjpvasaivirar.in`;
      const claimRes = await fetch(`${baseUrl}/api/ops/auth/claim-owner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testEmail,
          fullName: 'PVC Print Test Admin',
          password: 'TestStrongPassword123'
        })
      });
      assert.equal(claimRes.status, 201);
      createdStaffEmail = testEmail;
      const claimBody = (await claimRes.json()) as {
        sessionToken: string;
        totpSecret: string;
      };
      const verifyRes = await fetch(`${baseUrl}/api/ops/auth/verify-mfa`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${claimBody.sessionToken}`
        },
        body: JSON.stringify({ code: generateTotpCode(claimBody.totpSecret) })
      });
      assert.equal(verifyRes.status, 200);
      bearerToken = claimBody.sessionToken;
    } else {
      // Insert a self-contained temporary verified system_owner + session (cleaned up in finally)
      const {
        encryptMfaSecret,
        generateBase32Secret,
        generateSessionToken,
        hashSessionToken,
        hashStaffPassword
      } = await import('./opsCrypto.ts');
      const testEmail = `pvc-cards-owner-${Date.now()}@bjpvasaivirar.in`;
      createdStaffEmail = testEmail;
      const insertedStaff = await db
        .insert(bvaStaffAccounts)
        .values({
          email: testEmail,
          fullName: 'PVC Print Test Admin',
          role: 'system_owner',
          passwordHash: hashStaffPassword('TestStrongPassword123'),
          mfaSecretEnc: encryptMfaSecret(generateBase32Secret()),
          mfaEnabled: true,
          status: 'active'
        })
        .returning({ id: bvaStaffAccounts.id });
      assert.ok(insertedStaff[0], 'Expected temporary staff account');
      bearerToken = generateSessionToken();
      createdSessionId = `test_pvc_sess_${Date.now()}`;
      await db.insert(bvaStaffSessions).values({
        sessionId: createdSessionId,
        staffAccountId: insertedStaff[0].id,
        tokenHash: hashSessionToken(bearerToken),
        mfaVerified: true,
        userAgent: 'memberCardsBatch.test',
        expiresAt: new Date(Date.now() + 60 * 60 * 1000)
      });
    }

    // 4. Query day-wise batches strictly within our synthetic date range 2026-12-10..2026-12-12
    const allDaysRes = await fetch(`${baseUrl}/api/ops/v7/member-cards/batches`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken}`
      },
      body: JSON.stringify({
        dateFrom: '2026-12-10',
        dateTo: '2026-12-12'
      })
    });
    assert.equal(allDaysRes.status, 200);
    const allDaysBody = (await allDaysRes.json()) as {
      summary: { totalCards: number; totalDays: number; maleCount: number; femaleCount: number };
      dayBatches: Array<{ date: string; totalCards: number; maleCount: number; femaleCount: number }>;
      wards: Array<{ wardId: string; wardNumber: number }>;
    };

    assert.equal(allDaysBody.summary.totalCards, 3);
    assert.equal(allDaysBody.summary.totalDays, 2);
    assert.equal(allDaysBody.summary.maleCount, 1);
    assert.equal(allDaysBody.summary.femaleCount, 2);
    assert.ok(allDaysBody.wards.length >= 29, 'Expected all 29 VVCMC wards in filter list');

    // Newest IST day first: 2026-12-12 (1 woman) then 2026-12-10 (1 man + 1 woman)
    assert.equal(allDaysBody.dayBatches[0].date, '2026-12-12');
    assert.equal(allDaysBody.dayBatches[0].totalCards, 1);
    assert.equal(allDaysBody.dayBatches[0].femaleCount, 1);
    assert.equal(allDaysBody.dayBatches[1].date, '2026-12-10');
    assert.equal(allDaysBody.dayBatches[1].totalCards, 2);
    assert.equal(allDaysBody.dayBatches[1].maleCount, 1);
    assert.equal(allDaysBody.dayBatches[1].femaleCount, 1);

    // 5. Combined Filter: Ward 19 + Women + Date Created 2026-12-10..2026-12-12 => ONLY Meera Joshi
    const wardWomenRes = await fetch(`${baseUrl}/api/ops/v7/member-cards/batches`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken}`
      },
      body: JSON.stringify({
        wardId: 'VVCMC-W19',
        gender: 'female',
        dateFrom: '2026-12-10',
        dateTo: '2026-12-12'
      })
    });
    assert.equal(wardWomenRes.status, 200);
    const wardWomenBody = (await wardWomenRes.json()) as {
      summary: { totalCards: number };
      cards: Array<{ fullName: string; residentialWardNumber: number }>;
    };
    assert.equal(wardWomenBody.summary.totalCards, 1);
    assert.equal(wardWomenBody.cards[0].fullName, 'Meera Joshi');
    assert.equal(wardWomenBody.cards[0].residentialWardNumber, 19);

    // 6. Men filter across date range => ONLY Ajay Kulkarni
    const menRes = await fetch(`${baseUrl}/api/ops/v7/member-cards/batches`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken}`
      },
      body: JSON.stringify({
        gender: 'male',
        dateFrom: '2026-12-10',
        dateTo: '2026-12-12'
      })
    });
    assert.equal(menRes.status, 200);
    const menBody = (await menRes.json()) as {
      summary: { totalCards: number };
      cards: Array<{ fullName: string }>;
    };
    assert.equal(menBody.summary.totalCards, 1);
    assert.equal(menBody.cards[0].fullName, 'Ajay Kulkarni');

    // 7. One-click Day PDF render-batch for 2026-12-10 returns BOTH members with signed staff photos & audit log
    const renderDayRes = await fetch(`${baseUrl}/api/ops/v7/member-cards/render-batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken}`
      },
      body: JSON.stringify({
        date: '2026-12-10',
        layout: 'cr80_duplex'
      })
    });
    assert.equal(renderDayRes.status, 200);
    const renderDayBody = (await renderDayRes.json()) as {
      exportId: string;
      totalMatching: number;
      members: Array<{
        membershipCode: string;
        fullName: string;
        photoUrl: string;
        dateOfBirth: string;
        address: string;
        qrUrl: string;
      }>;
    };
    assert.equal(renderDayBody.totalMatching, 2);
    assert.equal(renderDayBody.members.length, 2);
    assert.ok(renderDayBody.exportId.startsWith('PVC-'));
    createdExportIds.push(renderDayBody.exportId);

    // Verify signed staff photo URLs actually serve HTTP 200 image bytes for Canvas rendering!
    for (const m of renderDayBody.members) {
      assert.ok(m.photoUrl.includes('/api/memberships/photos/'));
      assert.ok(m.qrUrl.includes(m.membershipCode));
      assert.equal('gender' in m, false, 'Card render payload must never include gender');
      const photoRes = await fetch(`${baseUrl}${m.photoUrl}`);
      assert.equal(photoRes.status, 200, `Signed photo fetch failed for ${m.membershipCode}`);
    }

    // Verify export audit log was recorded
    const auditRows = await db
      .select({ exportId: bvaExportAuditLogs.exportId, recordCount: bvaExportAuditLogs.recordCount })
      .from(bvaExportAuditLogs)
      .where(eq(bvaExportAuditLogs.exportId, renderDayBody.exportId));
    assert.equal(auditRows.length, 1);
    assert.equal(auditRows[0].recordCount, 2);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));

    if (createdCodes.length > 0) {
      await db.delete(bvaCardIssuances).where(inArray(bvaCardIssuances.membershipCode, createdCodes));
      await db.delete(bvaReferralCodes).where(inArray(bvaReferralCodes.code, createdCodes));
      await db.delete(bvaMemberships).where(inArray(bvaMemberships.membershipCode, createdCodes));
    }
    if (createdPhotoKeys.length > 0) {
      await db.delete(bvaMemberPhotos).where(inArray(bvaMemberPhotos.objectKey, createdPhotoKeys));
    }
    if (createdExportIds.length > 0) {
      await db.delete(bvaExportAuditLogs).where(inArray(bvaExportAuditLogs.exportId, createdExportIds));
    }
    if (createdSessionId) {
      await db.delete(bvaStaffSessions).where(eq(bvaStaffSessions.sessionId, createdSessionId));
    }
    if (createdStaffEmail) {
      const staffRows = await db
        .select({ id: bvaStaffAccounts.id })
        .from(bvaStaffAccounts)
        .where(eq(bvaStaffAccounts.email, createdStaffEmail));
      for (const s of staffRows) {
        await db.delete(bvaStaffSessions).where(eq(bvaStaffSessions.staffAccountId, s.id));
        await db.delete(bvaStaffAccounts).where(eq(bvaStaffAccounts.id, s.id));
      }
      await db.delete(bvaOpsAuditLogs).where(eq(bvaOpsAuditLogs.staffEmail, createdStaffEmail));
    }
    await db
      .delete(bvaOpsAuditLogs)
      .where(eq(bvaOpsAuditLogs.actionType, 'MEMBER_CARDS_BULK_PDF_EXPORT'));

    if (prevCloudRun === undefined) delete process.env.CLOUD_RUN_API_URL;
    else process.env.CLOUD_RUN_API_URL = prevCloudRun;
  }
});

after(async () => {
  await closePostgresPool();
});
