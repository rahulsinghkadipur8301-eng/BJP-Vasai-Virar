import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { eq, inArray } from 'drizzle-orm';
import { PNG } from 'pngjs';
import { createVercelApiApp } from './vercelApiApp.ts';
import {
  encryptMfaSecret,
  generateBase32Secret,
  generateSessionToken,
  hashSessionToken,
  hashStaffPassword
} from './opsCrypto.ts';
import {
  type FilterGroup,
  type FilterableMemberSnapshot,
  evaluateFilterTreeOnSnapshot,
  validateFilterTree
} from './filterEngine.ts';
import { BJP_NAGARSEVAKS_2026 } from '../data/dossier/nagarsevaks2026.ts';
import { closePostgresPool, db } from '../db/index.ts';
import {
  bvaCardIssuances,
  bvaEventAttendance,
  bvaEventCheckinRequests,
  bvaEventOrganizerAccounts,
  bvaEventOrganizerSessions,
  bvaEventScanEvents,
  bvaEvents,
  bvaExportAuditLogs,
  bvaMemberPhotos,
  bvaMemberships,
  bvaOpsAuditLogs,
  bvaQrVerifications,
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
      png.data[idx + 2] = 160;
      png.data[idx + 3] = 255;
    }
  }
  return `data:image/png;base64,${PNG.sync.write(png).toString('base64')}`;
}

test('Ward 16A corporator name is corrected to Nilesh Ramesh Chaudhary across EN, MR, and HI', () => {
  const w16a = BJP_NAGARSEVAKS_2026.find((c) => c.seat === '16A');
  assert.ok(w16a, 'Expected Ward 16A entry in BJP_NAGARSEVAKS_2026');
  assert.equal(w16a.name, 'Nilesh Ramesh Chaudhary');
  assert.equal(w16a.localizedName.en, 'Nilesh Ramesh Chaudhary');
  assert.equal(w16a.localizedName.mr, 'निलेश रमेश चौधरी');
  assert.equal(w16a.localizedName.hi, 'निलेश रमेश चौधरी');
});

test('FilterEngine supports voter status, numeric age, multi-gender, and mother tongue with strict RBAC gating', () => {
  const samples: FilterableMemberSnapshot[] = [
    {
      membershipCode: 'BVA-TST01',
      fullName: 'Rohan Patil',
      wardId: 'VVCMC-W16',
      wardNumber: 16,
      locality: 'Nalasopara',
      stationTown: 'Nalasopara',
      pinCode: '401209',
      recordStatus: 'active',
      cardStatus: 'issued',
      correctionStatus: 'none',
      cardLanguage: 'mr',
      primaryEnrollmentSource: 'DIRECT',
      issuedAt: '2026-12-01T10:00:00.000Z',
      dateOfBirth: '1980-05-10', // age >= 35
      bloodGroup: 'O+',
      gender: 'male',
      motherTongue: 'marathi',
      isVoter: true
    },
    {
      membershipCode: 'BVA-TST02',
      fullName: 'Sunita Deshmukh',
      wardId: 'VVCMC-W16',
      wardNumber: 16,
      locality: 'Nalasopara',
      stationTown: 'Nalasopara',
      pinCode: '401209',
      recordStatus: 'active',
      cardStatus: 'issued',
      correctionStatus: 'none',
      cardLanguage: 'mr',
      primaryEnrollmentSource: 'DIRECT',
      issuedAt: '2026-12-01T10:00:00.000Z',
      dateOfBirth: '1984-03-20', // age >= 35
      bloodGroup: 'A+',
      gender: 'female',
      motherTongue: 'marathi',
      isVoter: true
    },
    {
      membershipCode: 'BVA-TST03',
      fullName: 'Priya Sharma',
      wardId: 'VVCMC-W14',
      wardNumber: 14,
      locality: 'Virar West',
      stationTown: 'Virar',
      pinCode: '401303',
      recordStatus: 'active',
      cardStatus: 'issued',
      correctionStatus: 'none',
      cardLanguage: 'hi',
      primaryEnrollmentSource: 'DIRECT',
      issuedAt: '2026-12-01T10:00:00.000Z',
      dateOfBirth: '1982-11-11', // age >= 35
      bloodGroup: 'B+',
      gender: 'female',
      motherTongue: 'hindi',
      isVoter: false
    },
    {
      membershipCode: 'BVA-TST04',
      fullName: 'Aarav Shinde',
      wardId: 'VVCMC-W14',
      wardNumber: 14,
      locality: 'Virar West',
      stationTown: 'Virar',
      pinCode: '401303',
      recordStatus: 'active',
      cardStatus: 'issued',
      correctionStatus: 'none',
      cardLanguage: 'mr',
      primaryEnrollmentSource: 'DIRECT',
      issuedAt: '2026-12-01T10:00:00.000Z',
      dateOfBirth: '2003-08-15', // age < 35
      bloodGroup: 'AB+',
      gender: 'male',
      motherTongue: 'marathi',
      isVoter: null
    }
  ];

  // Both Male & Female 35+ speaking Marathi => Rohan Patil + Sunita Deshmukh
  const combinedTree: FilterGroup = {
    type: 'group',
    combinator: 'AND',
    children: [
      { type: 'condition', field: 'gender', operator: 'in', value: ['male', 'female'] },
      { type: 'condition', field: 'age', operator: 'gte', value: 35 },
      { type: 'condition', field: 'motherTongue', operator: 'eq', value: 'marathi' }
    ]
  };

  assert.equal(validateFilterTree(combinedTree, 'operational', { allowDemographicFields: false }).valid, false);
  assert.equal(validateFilterTree(combinedTree, 'operational', { allowDemographicFields: true }).valid, true);

  const matchedCodes = samples
    .filter((s) => evaluateFilterTreeOnSnapshot(combinedTree, s))
    .map((s) => s.membershipCode);
  assert.deepEqual(matchedCodes, ['BVA-TST01', 'BVA-TST02']);

  // Non-voters => Priya Sharma
  const nonVoterTree: FilterGroup = {
    type: 'group',
    combinator: 'AND',
    children: [{ type: 'condition', field: 'isVoter', operator: 'eq', value: 'false' }]
  };
  assert.deepEqual(
    samples.filter((s) => evaluateFilterTreeOnSnapshot(nonVoterTree, s)).map((s) => s.membershipCode),
    ['BVA-TST03']
  );

  // Unspecified voter => Aarav Shinde
  const emptyVoterTree: FilterGroup = {
    type: 'group',
    combinator: 'AND',
    children: [{ type: 'condition', field: 'isVoter', operator: 'is_empty' }]
  };
  assert.deepEqual(
    samples.filter((s) => evaluateFilterTreeOnSnapshot(emptyVoterTree, s)).map((s) => s.membershipCode),
    ['BVA-TST04']
  );
});

test('End-to-end production upgrade: Admin Gmail Event Logins (zero authenticator), Master Directory Age/Voter/Gender/Language Filters, & Card Privacy', async () => {
  const prevCloudRun = process.env.CLOUD_RUN_API_URL;
  const prevEnvUser = process.env.EVENT_ORGANIZER_USERNAME;
  const prevEnvPass = process.env.EVENT_ORGANIZER_PASSWORD;

  delete process.env.CLOUD_RUN_API_URL;
  // Simulate production env where fallback EVENT_ORGANIZER_* is ALSO set simultaneously!
  process.env.EVENT_ORGANIZER_USERNAME = 'env.fallback.desk';
  process.env.EVENT_ORGANIZER_PASSWORD = 'EnvFallbackPass2026!';

  const app = createVercelApiApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as { port: number }).port;
  const baseUrl = `http://127.0.0.1:${port}`;

  const createdCodes: string[] = [];
  const createdPhotoKeys: string[] = [];
  const createdStaffEmails: string[] = [];
  const createdSessionIds: string[] = [];
  const createdExportIds: string[] = [];
  const createdEventIds: string[] = [];
  const createdOrganizerUsernames: string[] = [];

  try {
    // -------------------------------------------------------------------------
    // A. Create verified system_owner AND ward_coordinator (non-PII role)
    // -------------------------------------------------------------------------
    const nowTag = Date.now();
    const ownerEmail = `prod-owner-${nowTag}@bjpvasaivirar.in`;
    const wardCoordEmail = `prod-wardcoord-${nowTag}@bjpvasaivirar.in`;
    createdStaffEmails.push(ownerEmail, wardCoordEmail);

    const [ownerRow] = await db
      .insert(bvaStaffAccounts)
      .values({
        email: ownerEmail,
        fullName: 'Prod Upgrade Owner',
        role: 'system_owner',
        passwordHash: hashStaffPassword('OwnerStrongPass2026!'),
        mfaSecretEnc: encryptMfaSecret(generateBase32Secret()),
        mfaEnabled: true,
        status: 'active'
      })
      .returning({ id: bvaStaffAccounts.id });

    const [wardCoordRow] = await db
      .insert(bvaStaffAccounts)
      .values({
        email: wardCoordEmail,
        fullName: 'Ward Coordinator No PII',
        role: 'ward_coordinator', // has members:list, does NOT have members:reveal_pii
        passwordHash: hashStaffPassword('CoordStrongPass2026!'),
        mfaSecretEnc: encryptMfaSecret(generateBase32Secret()),
        mfaEnabled: true,
        status: 'active'
      })
      .returning({ id: bvaStaffAccounts.id });

    const ownerToken = generateSessionToken();
    const ownerSessId = `test_owner_sess_${nowTag}`;
    createdSessionIds.push(ownerSessId);
    await db.insert(bvaStaffSessions).values({
      sessionId: ownerSessId,
      staffAccountId: ownerRow.id,
      tokenHash: hashSessionToken(ownerToken),
      mfaVerified: true,
      userAgent: 'opsProductionUpgrade.test',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000)
    });

    const wardToken = generateSessionToken();
    const wardSessId = `test_ward_sess_${nowTag}`;
    createdSessionIds.push(wardSessId);
    await db.insert(bvaStaffSessions).values({
      sessionId: wardSessId,
      staffAccountId: wardCoordRow.id,
      tokenHash: hashSessionToken(wardToken),
      mfaVerified: true,
      userAgent: 'opsProductionUpgrade.test',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000)
    });

    // -------------------------------------------------------------------------
    // B. Admin-Created Gmail Event Portal Login (Password-Only, Zero TOTP)
    // -------------------------------------------------------------------------
    const orgGmail = `ward16.coordinator+${nowTag}@gmail.com`;
    createdOrganizerUsernames.push(orgGmail);

    // Non-manager role (support_agent? or ward_coordinator HAS events:manage; check list + create)
    const createOrgRes = await fetch(`${baseUrl}/api/ops/v7/event-organizers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`
      },
      body: JSON.stringify({
        username: orgGmail,
        displayName: 'Ward 16 Event Desk',
        password: 'EventDesk2026!Pass'
      })
    });
    assert.equal(createOrgRes.status, 201, 'Admin must be able to create Gmail Event Portal login');
    const createOrgBody = (await createOrgRes.json()) as {
      account: { id: number; username: string; status: string };
    };
    assert.equal(createOrgBody.account.username, orgGmail.toLowerCase());
    assert.equal(createOrgBody.account.status, 'active');

    // List organizers verifies envFallbackConfigured alongside DB account
    const listOrgRes = await fetch(`${baseUrl}/api/ops/v7/event-organizers`, {
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    assert.equal(listOrgRes.status, 200);
    const listOrgBody = (await listOrgRes.json()) as {
      accounts: Array<{ username: string }>;
      envFallbackConfigured: boolean;
    };
    assert.equal(listOrgBody.envFallbackConfigured, true);
    assert.ok(listOrgBody.accounts.some((a) => a.username === orgGmail.toLowerCase()));

    // Organizer logs in directly with Gmail + Password (zero TOTP/authenticator) EVEN while env vars exist!
    const orgLoginRes = await fetch(`${baseUrl}/api/event-portal/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'BVA-Event-Portal'
      },
      body: JSON.stringify({
        username: orgGmail,
        password: 'EventDesk2026!Pass'
      })
    });
    assert.equal(
      orgLoginRes.status,
      200,
      'DB-created Gmail organizer must log in cleanly even when EVENT_ORGANIZER_* env vars are set'
    );
    const orgLoginBody = (await orgLoginRes.json()) as {
      authenticated: boolean;
      token: string;
      organizer: { username: string };
    };
    assert.equal(orgLoginBody.authenticated, true);
    assert.equal(orgLoginBody.organizer.username, orgGmail.toLowerCase());

    // Admin resets password -> old session token invalidated, new password logs in
    const resetPwRes = await fetch(`${baseUrl}/api/ops/v7/event-organizers/${createOrgBody.account.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`
      },
      body: JSON.stringify({ newPassword: 'RotatedEvent2026!Pass' })
    });
    assert.equal(resetPwRes.status, 200);

    const staleStatusRes = await fetch(`${baseUrl}/api/event-portal/auth/status`, {
      headers: { Authorization: `Bearer ${orgLoginBody.token}` }
    });
    const staleStatusBody = (await staleStatusRes.json()) as { authenticated: boolean };
    assert.equal(staleStatusBody.authenticated, false, 'Old Event Portal session must be revoked on password reset');

    const newLoginRes = await fetch(`${baseUrl}/api/event-portal/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'BVA-Event-Portal'
      },
      body: JSON.stringify({
        username: orgGmail,
        password: 'RotatedEvent2026!Pass'
      })
    });
    assert.equal(newLoginRes.status, 200);
    const newLoginBody = (await newLoginRes.json()) as { token: string };

    // Revoke active sessions endpoint
    const revokeRes = await fetch(
      `${baseUrl}/api/ops/v7/event-organizers/${createOrgBody.account.id}/revoke-sessions`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${ownerToken}` }
      }
    );
    assert.equal(revokeRes.status, 200);

    const postRevokeStatus = await fetch(`${baseUrl}/api/event-portal/auth/status`, {
      headers: { Authorization: `Bearer ${newLoginBody.token}` }
    });
    assert.equal(((await postRevokeStatus.json()) as { authenticated: boolean }).authenticated, false);

    // -------------------------------------------------------------------------
    // C. Register Test Members with Age, Gender, Mother Tongue & Voter Status
    // -------------------------------------------------------------------------
    const uniqSuffix = String(nowTag).slice(-4);
    const memberFixtures = [
      {
        fullName: 'Vikram Sawant Male35 Marathi Voter',
        mobileNumber: `982101${uniqSuffix}`,
        dateOfBirth: '1980-06-15',
        gender: 'male',
        motherTongue: 'marathi',
        isVoter: true
      },
      {
        fullName: 'Rekha Rane Female35 Marathi Voter',
        mobileNumber: `982102${uniqSuffix}`,
        dateOfBirth: '1982-09-10',
        gender: 'female',
        motherTongue: 'marathi',
        isVoter: true
      },
      {
        fullName: 'Anjali Verma Female35 Hindi NonVoter',
        mobileNumber: `982103${uniqSuffix}`,
        dateOfBirth: '1984-01-25',
        gender: 'female',
        motherTongue: 'hindi',
        isVoter: false
      },
      {
        fullName: 'Sahil Thakur Male22 Marathi NonVoter',
        mobileNumber: `982104${uniqSuffix}`,
        dateOfBirth: '2003-04-05',
        gender: 'male',
        motherTongue: 'marathi',
        isVoter: false
      }
    ];

    for (let i = 0; i < memberFixtures.length; i += 1) {
      const f = memberFixtures[i];
      const regRes = await fetch(`${baseUrl}/api/memberships`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': `prod-upgrade-mem-${nowTag}-${i}`
        },
        body: JSON.stringify({
          fullName: f.fullName,
          mobileNumber: f.mobileNumber,
          dateOfBirth: f.dateOfBirth,
          bloodGroup: 'O+',
          gender: f.gender,
          motherTongue: f.motherTongue,
          isVoter: f.isVoter,
          stationTown: 'NALASOPARA',
          assemblyConstituency: 'AC-132-NALASOPARA',
          locality: 'Ward 16 Test Locality',
          pinCode: '401209',
          address: `Room ${i + 1}, Samarth Nagar, Nalasopara West`,
          cardLanguage: 'en',
          residentialWardId: 'VVCMC-W16',
          residentialWardNumber: 16,
          wardJurisdiction: 'VVCMC',
          wardConfirmedByApplicant: true,
          consentVoluntary: true,
          consentPublicCard: true,
          photoDataUrl: makePortraitDataUrl(i + 5)
        })
      });
      assert.equal(regRes.status, 201, `Member fixture ${i} registration failed`);
      const regBody = (await regRes.json()) as { record: { membershipCode: string } };
      createdCodes.push(regBody.record.membershipCode);
    }

    const photoRows = await db
      .select({ photoObjectKey: bvaMemberships.photoObjectKey })
      .from(bvaMemberships)
      .where(inArray(bvaMemberships.membershipCode, createdCodes));
    for (const r of photoRows) createdPhotoKeys.push(r.photoObjectKey);

    const scopeCodesFilter = {
      type: 'condition',
      field: 'membershipCode',
      operator: 'in',
      value: createdCodes
    };

    // -------------------------------------------------------------------------
    // D. Master Directory Demographic Queries + RBAC + Export + Card Privacy
    // -------------------------------------------------------------------------
    // 1) Ward coordinator without reveal_pii MUST receive 403 DEMOGRAPHIC_FILTER_RESTRICTED
    const deniedRes = await fetch(`${baseUrl}/api/ops/v7/members/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${wardToken}`
      },
      body: JSON.stringify({
        filterTree: {
          type: 'group',
          combinator: 'AND',
          children: [
            scopeCodesFilter,
            { type: 'condition', field: 'isVoter', operator: 'eq', value: 'true' }
          ]
        }
      })
    });
    assert.equal(deniedRes.status, 403);
    assert.equal(((await deniedRes.json()) as { code: string }).code, 'DEMOGRAPHIC_FILTER_RESTRICTED');

    // 2) PII-authorized system_owner: Women speaking Marathi => Rekha Rane
    const womenMarathiRes = await fetch(`${baseUrl}/api/ops/v7/members/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`
      },
      body: JSON.stringify({
        filterTree: {
          type: 'group',
          combinator: 'AND',
          children: [
            scopeCodesFilter,
            { type: 'condition', field: 'gender', operator: 'eq', value: 'female' },
            { type: 'condition', field: 'motherTongue', operator: 'eq', value: 'marathi' }
          ]
        }
      })
    });
    assert.equal(womenMarathiRes.status, 200);
    const womenMarathiBody = (await womenMarathiRes.json()) as {
      items: Array<{ fullName: string; isVoter: boolean | null }>;
    };
    assert.equal(womenMarathiBody.items.length, 1);
    assert.equal(womenMarathiBody.items[0].fullName, 'Rekha Rane Female35 Marathi Voter');
    assert.equal(womenMarathiBody.items[0].isVoter, true);

    // 3) Both Male & Female 35+ speaking Marathi => Vikram + Rekha (excludes Male22 & Female35 Hindi)
    const both35MarathiRes = await fetch(`${baseUrl}/api/ops/v7/members/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`
      },
      body: JSON.stringify({
        filterTree: {
          type: 'group',
          combinator: 'AND',
          children: [
            scopeCodesFilter,
            { type: 'condition', field: 'gender', operator: 'in', value: ['male', 'female'] },
            { type: 'condition', field: 'age', operator: 'gte', value: 35 },
            { type: 'condition', field: 'motherTongue', operator: 'eq', value: 'marathi' }
          ]
        }
      })
    });
    assert.equal(both35MarathiRes.status, 200);
    const both35MarathiBody = (await both35MarathiRes.json()) as {
      items: Array<{ fullName: string }>;
    };
    assert.equal(both35MarathiBody.items.length, 2);

    // 4) Non-Voters => Anjali Verma + Sahil Thakur
    const nonVoterRes = await fetch(`${baseUrl}/api/ops/v7/members/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`
      },
      body: JSON.stringify({
        filterTree: {
          type: 'group',
          combinator: 'AND',
          children: [
            scopeCodesFilter,
            { type: 'condition', field: 'isVoter', operator: 'eq', value: 'false' }
          ]
        }
      })
    });
    assert.equal(nonVoterRes.status, 200);
    const nonVoterBody = (await nonVoterRes.json()) as {
      items: Array<{ fullName: string }>;
    };
    assert.equal(nonVoterBody.items.length, 2);

    // 5) CSV Export includes Registered Voter column for system_owner when demographic columns requested
    const exportRes = await fetch(`${baseUrl}/api/ops/v7/members/export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`
      },
      body: JSON.stringify({
        format: 'csv',
        purpose: 'Ward 16 demographic verification audit',
        columns: ['membershipCode', 'fullName', 'gender', 'motherTongue', 'age', 'isVoter'],
        filterTree: {
          type: 'group',
          combinator: 'AND',
          children: [scopeCodesFilter]
        }
      })
    });
    assert.equal(exportRes.status, 200);
    const exportIdHeader = exportRes.headers.get('x-export-id');
    if (exportIdHeader) createdExportIds.push(exportIdHeader);
    const csvText = await exportRes.text();
    assert.ok(csvText.includes('Registered Voter'), 'CSV export must include Registered Voter column for authorized role');

    // 6) Member Cards render-batch MUST NEVER include isVoter, gender, or motherTongue
    const renderRes = await fetch(`${baseUrl}/api/ops/v7/member-cards/render-batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`
      },
      body: JSON.stringify({
        wardId: 'VVCMC-W16',
        search: 'Vikram Sawant Male35'
      })
    });
    assert.equal(renderRes.status, 200);
    const renderBody = (await renderRes.json()) as {
      exportId: string;
      members: Array<Record<string, unknown>>;
    };
    if (renderBody.exportId) createdExportIds.push(renderBody.exportId);
    assert.ok(renderBody.members.length >= 1);
    for (const card of renderBody.members) {
      assert.equal('isVoter' in card, false, 'Card payload must NEVER expose isVoter');
      assert.equal('gender' in card, false, 'Card payload must NEVER expose gender');
      assert.equal('motherTongue' in card, false, 'Card payload must NEVER expose motherTongue');
    }

    // 7) Multiple simultaneously open events in Event Portal + independent check-in per open event
    const eventOrgLoginRes = await fetch(`${baseUrl}/api/event-portal/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'BJP-Event-Portal'
      },
      body: JSON.stringify({
        username: orgGmail,
        password: 'RotatedEvent2026!Pass'
      })
    });
    assert.equal(eventOrgLoginRes.status, 200);
    const eventOrgLoginBody = (await eventOrgLoginRes.json()) as { token: string };
    const eventToken = eventOrgLoginBody.token;
    assert.ok(eventToken);

    const createEventPayload = (title: string, venue: string) => ({
      title,
      purpose: 'Concurrent multi-event check-in test',
      venue,
      eventDate: '2026-12-20',
      startTime: '09:00',
      endTime: '21:00'
    });

    const evt1Res = await fetch(`${baseUrl}/api/event-portal/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'BJP-Event-Portal',
        Authorization: `Bearer ${eventToken}`
      },
      body: JSON.stringify(createEventPayload('Ward 16 Booth Conclave', 'Nalasopara East'))
    });
    assert.equal(evt1Res.status, 201);
    const evt1Body = (await evt1Res.json()) as { eventId: string; status: string };
    createdEventIds.push(evt1Body.eventId);
    assert.equal(evt1Body.status, 'open');

    const evt2Res = await fetch(`${baseUrl}/api/event-portal/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'BJP-Event-Portal',
        Authorization: `Bearer ${eventToken}`
      },
      body: JSON.stringify(createEventPayload('Vasai Coastal Karyakarta Sabha', 'Vasai West'))
    });
    assert.equal(evt2Res.status, 201);
    const evt2Body = (await evt2Res.json()) as { eventId: string; status: string };
    createdEventIds.push(evt2Body.eventId);
    assert.equal(evt2Body.status, 'open');

    const listEventsRes = await fetch(`${baseUrl}/api/event-portal/events`, {
      headers: { Authorization: `Bearer ${eventToken}` }
    });
    assert.equal(listEventsRes.status, 200);
    const listEventsBody = (await listEventsRes.json()) as {
      events: Array<{ eventId: string; status: string }>;
    };
    const bothOpen = [evt1Body.eventId, evt2Body.eventId].every(
      (id) => listEventsBody.events.find((e) => e.eventId === id)?.status === 'open'
    );
    assert.equal(bothOpen, true, 'Both newly created events must remain open simultaneously');

    const memberCodeToCheckIn = createdCodes[0];
    const checkInEvt1Res = await fetch(`${baseUrl}/api/event-portal/events/${evt1Body.eventId}/check-in`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'BJP-Event-Portal',
        Authorization: `Bearer ${eventToken}`
      },
      body: JSON.stringify({
        qrOrCode: memberCodeToCheckIn,
        checkinMethod: 'manual_code',
        clientRequestId: `req_evt1_${Date.now()}`
      })
    });
    assert.equal(checkInEvt1Res.status, 200);
    const checkInEvt1Body = (await checkInEvt1Res.json()) as { outcome: string; totalAttendance: number };
    assert.equal(checkInEvt1Body.outcome, 'checked_in');
    assert.equal(checkInEvt1Body.totalAttendance, 1);

    const checkInEvt2Res = await fetch(`${baseUrl}/api/event-portal/events/${evt2Body.eventId}/check-in`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'BJP-Event-Portal',
        Authorization: `Bearer ${eventToken}`
      },
      body: JSON.stringify({
        qrOrCode: memberCodeToCheckIn,
        checkinMethod: 'manual_code',
        clientRequestId: `req_evt2_${Date.now()}`
      })
    });
    assert.equal(checkInEvt2Res.status, 200);
    const checkInEvt2Body = (await checkInEvt2Res.json()) as { outcome: string; totalAttendance: number };
    assert.equal(checkInEvt2Body.outcome, 'checked_in');
    assert.equal(checkInEvt2Body.totalAttendance, 1);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));

    if (createdEventIds.length > 0) {
      await db.delete(bvaQrVerifications).where(inArray(bvaQrVerifications.eventId, createdEventIds));
      await db.delete(bvaEventCheckinRequests).where(inArray(bvaEventCheckinRequests.eventId, createdEventIds));
      await db.delete(bvaEventScanEvents).where(inArray(bvaEventScanEvents.eventId, createdEventIds));
      await db.delete(bvaEventAttendance).where(inArray(bvaEventAttendance.eventId, createdEventIds));
      await db.delete(bvaEvents).where(inArray(bvaEvents.eventId, createdEventIds));
    }

    if (createdOrganizerUsernames.length > 0) {
      const normalizedNames = createdOrganizerUsernames.map((u) => u.toLowerCase());
      await db
        .delete(bvaEventOrganizerSessions)
        .where(inArray(bvaEventOrganizerSessions.username, normalizedNames));
      await db
        .delete(bvaEventOrganizerAccounts)
        .where(inArray(bvaEventOrganizerAccounts.username, normalizedNames));
    }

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
    if (createdSessionIds.length > 0) {
      await db.delete(bvaStaffSessions).where(inArray(bvaStaffSessions.sessionId, createdSessionIds));
    }
    if (createdStaffEmails.length > 0) {
      await db.delete(bvaStaffAccounts).where(inArray(bvaStaffAccounts.email, createdStaffEmails));
      await db.delete(bvaOpsAuditLogs).where(inArray(bvaOpsAuditLogs.staffEmail, createdStaffEmails));
    }

    if (prevCloudRun === undefined) delete process.env.CLOUD_RUN_API_URL;
    else process.env.CLOUD_RUN_API_URL = prevCloudRun;

    if (prevEnvUser === undefined) delete process.env.EVENT_ORGANIZER_USERNAME;
    else process.env.EVENT_ORGANIZER_USERNAME = prevEnvUser;

    if (prevEnvPass === undefined) delete process.env.EVENT_ORGANIZER_PASSWORD;
    else process.env.EVENT_ORGANIZER_PASSWORD = prevEnvPass;
  }
});

after(async () => {
  await closePostgresPool();
});
