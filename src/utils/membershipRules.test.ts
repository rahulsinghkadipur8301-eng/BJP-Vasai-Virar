import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APPA_REVERSE_LINE_MR,
  BVA_3_CHAR_CRITICAL_THRESHOLD,
  BVA_3_CHAR_TOTAL_CAPACITY,
  BVA_3_CHAR_WARNING_THRESHOLD,
  CARD_EXPORT_DPI,
  CARD_EXPORT_PIXELS_PER_METER,
  CARD_EXPORT_PNG_HEIGHT,
  CARD_EXPORT_PNG_WIDTH,
  CARD_HEIGHT_MM,
  CARD_LOGICAL_HEIGHT,
  CARD_LOGICAL_WIDTH,
  CARD_PDF_HEIGHT_PT,
  CARD_PDF_WIDTH_PT,
  CARD_WIDTH_MM,
  MEMBERSHIP_TAB_LABELS,
  PARTY_TAGLINE_MR,
  buildMembershipCardModel,
  buildPublicMembershipQrUrl,
  detectReferralCodeFormat,
  detectSavedCardLookupInput,
  evaluateThreeCharCapacity,
  extractCardCodeFromLocation,
  extractReferralCodeFromLocation,
  formatCardDate,
  formatWardCardDisplay,
  getMembershipCodeLookupCandidates,
  isAcceptablePublicOrigin,
  isValidIndianMobileFormat,
  BLOOD_GROUP_OPTIONS,
  MANUAL_CONSTITUENCY_VALUE,
  MANUAL_LOCATION_VALUE,
  PALGHAR_DISTRICT_PLACES,
  VIDHAN_SABHA_CONSTITUENCIES,
  inferJurisdictionForStationTown,
  inferVidhanSabhaForStationTown,
  isValidMembershipCode,
  isValidReferralCodeFormat,
  normalizeAssemblyConstituency,
  normalizeBloodGroupCode,
  normalizeMembershipCode,
  normalizeReferralCode,
  parseIsoCalendarDate,
  resolveAutoCardSide,
  validateMembershipDraft
} from './membershipRules';

test('card geometry, slogans, and exact bilingual tab labels match specification', () => {
  // Exact ISO/IEC 7810 ID-1 (CR80): 85.60 mm × 53.98 mm (8.56 cm × 5.4 cm / 3.37 × 2.13 in)
  assert.equal(CARD_WIDTH_MM, 85.6);
  assert.equal(CARD_HEIGHT_MM, 53.98);
  assert.ok(Math.abs((CARD_PDF_WIDTH_PT / 72) * 25.4 - 85.6) < 1e-9);
  assert.ok(Math.abs((CARD_PDF_HEIGHT_PT / 72) * 25.4 - 53.98) < 1e-9);
  assert.equal(CARD_EXPORT_DPI, 600);
  assert.equal(CARD_EXPORT_PIXELS_PER_METER, 23622);
  assert.equal(CARD_EXPORT_PNG_WIDTH, 2022);
  assert.equal(CARD_EXPORT_PNG_HEIGHT, 1275);

  const exactRatio = 85.6 / 53.98;
  assert.ok(Math.abs(CARD_LOGICAL_WIDTH / CARD_LOGICAL_HEIGHT - exactRatio) < 0.0005);
  assert.ok(Math.abs(CARD_EXPORT_PNG_WIDTH / CARD_EXPORT_PNG_HEIGHT - exactRatio) < 0.0005);

  assert.equal(MEMBERSHIP_TAB_LABELS.en.register, 'Apply for membership');
  assert.equal(MEMBERSHIP_TAB_LABELS.en.lookup, 'Scan & Find Card');
  assert.equal(MEMBERSHIP_TAB_LABELS.mr.register, 'सदस्यत्वासाठी अर्ज करा');
  assert.equal(MEMBERSHIP_TAB_LABELS.mr.lookup, 'कार्ड स्कॅन करा / शोधा');

  assert.equal(PARTY_TAGLINE_MR, 'सबका साथ · सबका विकास · सबका विश्वास · सबका प्रयास');
  assert.equal(APPA_REVERSE_LINE_MR, 'भाजप वसई-विरार जिल्हा संघटना · पालघर');
});

test('strict BVA 5.0 code formats and legacy backward compatibility normalize cleanly without mutating invalid characters', () => {
  // New 5-char BJP Vasai-Virar & backward-compatible BVA Member / Representative format
  assert.equal(isValidMembershipCode('BJPVV-7K9M2'), true);
  assert.equal(isValidMembershipCode('BVA-7K9M2'), true);
  assert.equal(normalizeMembershipCode('  bjpvv 7k9m2 '), 'BJPVV-7K9M2');
  assert.equal(normalizeMembershipCode('  bva 7k9m2 '), 'BVA-7K9M2');
  assert.equal(normalizeMembershipCode('7K9M2'), 'BJPVV-7K9M2');
  assert.equal(detectReferralCodeFormat('BJPVV-7K9M2'), 'BVA-XXXXX');
  assert.equal(detectReferralCodeFormat('BVA-7K9M2'), 'BVA-XXXXX');

  // Named Individual 3-char and 4-char formats
  assert.equal(normalizeReferralCode('bva 7k4'), 'BVA-7K4');
  assert.equal(detectReferralCodeFormat('BVA-7K4'), 'BVA-XXX');
  assert.equal(isValidReferralCodeFormat('BVA-7K4'), true);

  assert.equal(normalizeReferralCode('bva_7k4m'), 'BVA-7K4M');
  assert.equal(detectReferralCodeFormat('BVA-7K4M'), 'BVA-XXXX');
  assert.equal(isValidReferralCodeFormat('BVA-7K4M'), true);

  // Legacy 20-char Member format preserved
  const legacyMember = 'BVA-7K9M2-PQ4RX-8V3TW-6N5YH';
  assert.equal(isValidMembershipCode(legacyMember), true);
  assert.equal(normalizeMembershipCode('bva 7k9m2 pq4rx 8v3tw 6n5yh'), legacyMember);
  assert.equal(normalizeMembershipCode('  BVA-7K9M2_PQ4RX 8V3TW-6N5YH  '), legacyMember);
  assert.equal(normalizeMembershipCode('7K9M2PQ4RX8V3TW6N5YH'), legacyMember);
  assert.equal(detectReferralCodeFormat(legacyMember), 'LEGACY');

  // Legacy W0XX-XXXX Representative format preserved
  assert.equal(normalizeReferralCode('w023 7k4m'), 'W023-7K4M');
  assert.equal(detectReferralCodeFormat('W023-7K4M'), 'LEGACY');

  // Crockford-excluded letters (I, L, O, U) must NOT be silently mutated into another ID
  assert.equal(isValidMembershipCode(normalizeMembershipCode('BVA-IIIII')), false);
  assert.equal(isValidMembershipCode(normalizeMembershipCode('BVA-IIIII-LLLLL-OOOOO-UUUUU')), false);
  assert.equal(isValidReferralCodeFormat(normalizeReferralCode('BVA-OIL')), false);
  assert.equal(isValidReferralCodeFormat('BVA-7K'), false); // 2 chars invalid
  assert.equal(isValidReferralCodeFormat('BVA-7K4M92'), false); // 6 chars invalid
});

test('3-character BVA-XXX capacity monitoring transitions cleanly through healthy, warning, critical, and exhausted states', () => {
  assert.equal(BVA_3_CHAR_TOTAL_CAPACITY, 32768);

  const healthy = evaluateThreeCharCapacity(120);
  assert.equal(healthy.level, 'healthy');
  assert.equal(healthy.recommendFourChar, false);
  assert.equal(healthy.remaining, 32648);

  const warning = evaluateThreeCharCapacity(BVA_3_CHAR_WARNING_THRESHOLD);
  assert.equal(warning.level, 'warning');
  assert.equal(warning.recommendFourChar, true);

  const critical = evaluateThreeCharCapacity(BVA_3_CHAR_CRITICAL_THRESHOLD);
  assert.equal(critical.level, 'critical');
  assert.equal(critical.recommendFourChar, true);

  const exhausted = evaluateThreeCharCapacity(BVA_3_CHAR_TOTAL_CAPACITY);
  assert.equal(exhausted.level, 'exhausted');
  assert.equal(exhausted.remaining, 0);
  assert.equal(exhausted.recommendFourChar, true);
});

test('ward display formatting works across English, Marathi, and Hindi', () => {
  assert.equal(formatWardCardDisplay(3, 'en', 'VVCMC'), 'Ward No. 3 · VVCMC');
  assert.equal(formatWardCardDisplay(3, 'mr', 'VVCMC'), 'प्रभाग क्र. 3 · VVCMC');
  assert.equal(formatWardCardDisplay(3, 'hi', 'VVCMC'), 'वार्ड संख्या 3 · VVCMC');
  assert.equal(formatWardCardDisplay(null, 'en', 'VVCMC'), '');
  assert.equal(formatWardCardDisplay(0, 'en', 'VVCMC'), '');
});

test('date parsing and formatting handle partial dates cleanly without Invalid Date', () => {
  assert.deepEqual(parseIsoCalendarDate('1994-08-15'), { year: 1994, month: 8, day: 15 });
  assert.equal(parseIsoCalendarDate('2025-02-30'), null);
  assert.equal(parseIsoCalendarDate('1994-08-'), null);
  assert.equal(formatCardDate('', 'mr'), '');
  assert.equal(formatCardDate('1994-02-30', 'en'), '');
  assert.equal(formatCardDate('not-a-date', 'mr').includes('Invalid'), false);

  const formattedMr = formatCardDate('1994-08-15', 'mr');
  const formattedEn = formatCardDate('1994-08-15', 'en');
  assert.ok(formattedMr.length > 0 && !formattedMr.includes('Invalid'));
  assert.ok(formattedEn.includes('1994') && !formattedEn.includes('Invalid'));

  const issuedIst = formatCardDate('2026-04-10T20:30:00.000Z', 'en', {
    isServerTimestamp: true
  });
  // 20:30 UTC is 02:00 AM next day (Apr 11) in Asia/Kolkata (IST)
  assert.ok(issuedIst.includes('11'), `Expected IST date Apr 11, got ${issuedIst}`);
});

test('draft card model keeps blank fields genuinely empty with no fake ID or QR', () => {
  const blank = buildMembershipCardModel({
    draft: {},
    savedRecord: null,
    displayLanguage: 'mr'
  });
  assert.equal(blank.isIssued, false);
  assert.equal(blank.hasPersonalAccess, true);
  assert.equal(blank.fullName, '');
  assert.equal(blank.membershipCode, '');
  assert.equal(blank.stationTown, '');
  assert.equal(blank.wardNumberDisplay, '');
  assert.equal(blank.issueDateFormatted, '');
  assert.equal(blank.qrUrl, '');
  assert.equal(blank.labels.appaLine, 'भाजप वसई-विरार जिल्हा संघटना · पालघर');
});

test('saved card model exposes Station/Town on Front and Confirmed Ward on Back, while separating public vs personal access', () => {
  const publicModel = buildMembershipCardModel({
    draft: {},
    savedRecord: {
      membershipCode: 'BVA-7K9M2',
      fullName: 'संतोष पाटील',
      stationTown: 'VIRAR',
      locality: 'Global City, Virar West',
      wardJurisdiction: 'VVCMC',
      residentialWardNumber: 3,
      bloodGroup: 'AB+',
      cardLanguage: 'mr',
      photoDataUrl: '/api/memberships/photos/00000000-0000-4000-8000-000000000001',
      issuedAt: '2026-04-10T10:00:00.000Z',
      qrUrl: 'https://bva.example.org/?card=BVA-7K9M2#bva-membership',
      recordStatus: 'active',
      accessLevel: 'public',
      hasLinkedGoogleAccount: false
    },
    displayLanguage: 'en'
  });
  assert.equal(publicModel.isIssued, true);
  assert.equal(publicModel.hasPersonalAccess, false);
  assert.equal(publicModel.stationTown, 'VIRAR');
  assert.equal(publicModel.bloodGroup, 'AB+');
  assert.equal(publicModel.labels.bloodGroup, 'Blood Group');
  assert.ok(publicModel.issueDateFormatted.includes('2026'));
  assert.equal(publicModel.wardNumberDisplay, 'Ward No. 3 · VVCMC');
  assert.equal(publicModel.dateOfBirthFormatted, '');
  assert.equal(publicModel.address, '');
  assert.ok(publicModel.labels.protectedReverseTitle.length > 0);

  const personalModel = buildMembershipCardModel({
    draft: {},
    savedRecord: {
      membershipCode: 'BVA-7K9M2',
      fullName: 'संतोष पाटील',
      stationTown: 'VIRAR',
      locality: 'Global City, Virar West',
      wardJurisdiction: 'VVCMC',
      residentialWardNumber: 3,
      bloodGroup: 'AB+',
      dateOfBirth: '1989-11-04',
      address: 'B-204, Global City, Virar West',
      cardLanguage: 'mr',
      photoDataUrl: '/api/memberships/photos/00000000-0000-4000-8000-000000000001',
      issuedAt: '2026-04-10T10:00:00.000Z',
      qrUrl: 'https://bva.example.org/?card=BVA-7K9M2#bva-membership',
      recordStatus: 'active',
      accessLevel: 'personal',
      hasLinkedGoogleAccount: false
    },
    displayLanguage: 'en'
  });
  assert.equal(personalModel.isIssued, true);
  assert.equal(personalModel.hasPersonalAccess, true);
  assert.equal(personalModel.stationTown, 'VIRAR');
  assert.equal(personalModel.bloodGroup, 'AB+');
  assert.ok(personalModel.issueDateFormatted.includes('2026'));
  assert.equal(personalModel.wardNumberDisplay, 'Ward No. 3 · VVCMC');
  assert.ok(personalModel.dateOfBirthFormatted.includes('1989'));
  assert.equal(personalModel.address, 'B-204, Global City, Virar West');
});

test('validation enforces compulsory Station/Town, compulsory Municipal Ward, consents, mobile format, DOB, and printable limits', () => {
  assert.equal(isValidIndianMobileFormat('9820123456'), true);
  assert.equal(isValidIndianMobileFormat('+91 98201-23456'), true);
  assert.equal(isValidIndianMobileFormat('1234567890'), false);

  // Missing stationTown and residentialWardNumber MUST fail validation
  const missingLocationRes = validateMembershipDraft(
    {
      fullName: 'राजेश देशमुख',
      mobileNumber: '9820123456',
      dateOfBirth: '1992-05-12',
      locality: 'Global City',
      address: 'Bolinj Road, Virar West, Palghar 401303',
      cardLanguage: 'mr',
      photoDataUrl: 'data:image/jpeg;base64,AAAA',
      consentVoluntary: true,
      consentPublicCard: false
    },
    'en'
  );
  assert.equal(missingLocationRes.valid, false);
  assert.ok(missingLocationRes.errors.stationTown);
  assert.ok(missingLocationRes.errors.residentialWard);
  assert.ok(missingLocationRes.errors.bloodGroup);
  assert.ok(missingLocationRes.errors.gender);
  assert.ok(missingLocationRes.errors.motherTongue);
  assert.ok(missingLocationRes.errors.consentPublicCard);

  const validRes = validateMembershipDraft(
    {
      fullName: 'राजेश देशमुख',
      mobileNumber: '9820123456',
      dateOfBirth: '1992-05-12',
      stationTown: 'VIRAR',
      locality: 'Global City',
      pinCode: '401303',
      residentialWardNumber: 3,
      bloodGroup: 'O+',
      address: 'फ्लॅट क्र. ३०२, बोळींज रोड, विरार पश्चिम, पालघर ४०१३०३',
      cardLanguage: 'mr',
      photoDataUrl: 'data:image/jpeg;base64,AAAA',
      referralCode: 'BVA-7K4M',
      gender: 'male',
      motherTongue: 'marathi',
      consentVoluntary: true,
      consentPublicCard: true
    },
    'mr'
  );
  assert.equal(validRes.valid, true);
});

test('blood group normalization enforces strict 8-group allowlist and localized card labels', () => {
  assert.equal(BLOOD_GROUP_OPTIONS.length, 8);
  for (const bg of BLOOD_GROUP_OPTIONS) {
    assert.equal(normalizeBloodGroupCode(`  ${bg.value.toLowerCase()}  `), bg.value);
  }
  assert.equal(normalizeBloodGroupCode('X+'), null);
  assert.equal(normalizeBloodGroupCode('O positive'), null);
  assert.equal(normalizeBloodGroupCode(''), null);

  const mrCard = buildMembershipCardModel({
    draft: { bloodGroup: 'B-' },
    savedRecord: null,
    displayLanguage: 'mr'
  });
  assert.equal(mrCard.bloodGroup, 'B-');
  assert.equal(mrCard.labels.bloodGroup, 'रक्तगट');

  const hiCard = buildMembershipCardModel({
    draft: { bloodGroup: 'AB-' },
    savedRecord: null,
    displayLanguage: 'hi'
  });
  assert.equal(hiCard.bloodGroup, 'AB-');
  assert.equal(hiCard.labels.bloodGroup, 'रक्त समूह');
});

test('public QR URL builder and referral URL parser round-trip both 5-char and legacy codes', () => {
  assert.equal(isAcceptablePublicOrigin('http://localhost:3000'), false);
  assert.equal(isAcceptablePublicOrigin('http://127.0.0.1:3000'), false);
  assert.equal(isAcceptablePublicOrigin('https://bva.example.org'), true);

  const shortCode = 'BVA-7K9M2';
  const qrUrl = buildPublicMembershipQrUrl('https://bva.example.org/', shortCode);
  assert.equal(qrUrl, `https://bva.example.org/?card=${shortCode}#bva-membership`);

  const parsed = new URL(qrUrl);
  assert.equal(extractCardCodeFromLocation(parsed.search, parsed.hash), shortCode);
  assert.equal(extractCardCodeFromLocation('', `#bva-membership?card=${shortCode}`), shortCode);

  // Referral query extraction
  assert.equal(extractReferralCodeFromLocation('?ref=bva-7k4m', '#bva-membership'), 'BVA-7K4M');
  assert.equal(extractReferralCodeFromLocation('', '#bva-membership?ref=bva%207k4'), 'BVA-7K4');
  assert.equal(extractReferralCodeFromLocation('?ref=BVA-7K9M2', ''), 'BVA-7K9M2');
  assert.equal(extractReferralCodeFromLocation('', '#bva-membership'), null);
});

test('auto side selection flips once on entering opposite group (including ward on back) and honors manual override', () => {
  // Moving from front group to DOB or ward flips once to back
  const toBack = resolveAutoCardSide({
    focusField: 'ward',
    previousGroup: 'front',
    currentSide: 'front',
    manualOverride: false
  });
  assert.equal(toBack.nextSide, 'back');

  // Typing/focusing address (same back group) after user manually toggled back to front preserves manual front
  const stayFront = resolveAutoCardSide({
    focusField: 'address',
    previousGroup: 'back',
    currentSide: 'front',
    manualOverride: true
  });
  assert.equal(stayFront.nextSide, 'front');
  assert.equal(stayFront.nextManualOverride, true);
});

test('detectSavedCardLookupInput distinguishes BVA membership codes from 10-digit Indian mobile numbers', () => {
  assert.deepEqual(detectSavedCardLookupInput('BVA-7K9M2'), {
    kind: 'code',
    normalized: 'BVA-7K9M2'
  });
  assert.deepEqual(detectSavedCardLookupInput('  bva 7k9m2 '), {
    kind: 'code',
    normalized: 'BVA-7K9M2'
  });
  assert.deepEqual(detectSavedCardLookupInput('9820112233'), {
    kind: 'mobile',
    normalized: '9820112233'
  });
  assert.deepEqual(detectSavedCardLookupInput('+91 98201-12233'), {
    kind: 'mobile',
    normalized: '9820112233'
  });
  assert.deepEqual(detectSavedCardLookupInput('09820112233'), {
    kind: 'mobile',
    normalized: '9820112233'
  });
  assert.deepEqual(detectSavedCardLookupInput('7K9M2'), {
    kind: 'code',
    normalized: 'BJPVV-7K9M2'
  });
  assert.deepEqual(
    detectSavedCardLookupInput('https://bjpvasaivirar.vercel.app/?card=BJPVV-1BKXD#bva-membership'),
    {
      kind: 'code',
      normalized: 'BJPVV-1BKXD'
    }
  );
  assert.deepEqual(detectSavedCardLookupInput('/#bva-membership?card=bva-7k9m2'), {
    kind: 'code',
    normalized: 'BVA-7K9M2'
  });
  assert.deepEqual(getMembershipCodeLookupCandidates('7K9M2'), ['BJPVV-7K9M2', 'BVA-7K9M2']);
  assert.deepEqual(getMembershipCodeLookupCandidates('BVA-7K9M2'), ['BVA-7K9M2']);
  assert.deepEqual(
    getMembershipCodeLookupCandidates('https://bjpvasaivirar.vercel.app/?card=BJPVV-1BKXD'),
    ['BJPVV-1BKXD']
  );
  assert.equal(detectSavedCardLookupInput('1234567890').kind, 'invalid');
  assert.equal(detectSavedCardLookupInput('98201122').kind, 'invalid');
  assert.equal(detectSavedCardLookupInput('BVA-OIL').kind, 'invalid');
  assert.equal(detectSavedCardLookupInput('').kind, 'invalid');
});

test('Palghar places catalog, Vidhan Sabha constituencies, and manual location / Palghar District validation work cleanly', () => {
  const labels = PALGHAR_DISTRICT_PLACES.map((p) => p.cardDisplayLabel);
  assert.ok(labels.includes('PALGHAR'));
  assert.ok(labels.includes('BOISAR'));
  assert.ok(labels.includes('DAHANU'));
  assert.ok(labels.includes('SAFALE'));
  assert.ok(labels.includes('WADA'));
  assert.ok(labels.includes('VIKRAMGAD'));
  assert.ok(labels.includes('JAWHAR'));
  assert.ok(labels.includes('MOKHADA'));
  assert.ok(labels.includes('TALASARI'));
  assert.ok(labels.includes('VIRAR'));
  assert.ok(labels.includes('NALASOPARA'));
  assert.ok(labels.includes('VASAI'));
  assert.ok(labels.includes('NAIGAON'));

  assert.equal(VIDHAN_SABHA_CONSTITUENCIES.length, 7);
  assert.deepEqual(
    VIDHAN_SABHA_CONSTITUENCIES.map((c) => c.code),
    [
      'AC-132-NALASOPARA',
      'AC-133-VASAI',
      'AC-131-BOISAR',
      'AC-130-PALGHAR',
      'AC-128-DAHANU',
      'AC-129-VIKRAMGAD',
      'OTHER'
    ]
  );

  assert.equal(inferVidhanSabhaForStationTown('PALGHAR'), 'AC-130-PALGHAR');
  assert.equal(inferVidhanSabhaForStationTown('PLG-PALGHAR'), 'AC-130-PALGHAR');
  assert.equal(inferVidhanSabhaForStationTown('BOISAR'), 'AC-131-BOISAR');
  assert.equal(inferVidhanSabhaForStationTown('DAHANU'), 'AC-128-DAHANU');
  assert.equal(inferVidhanSabhaForStationTown('WADA'), 'AC-129-VIKRAMGAD');
  assert.equal(inferVidhanSabhaForStationTown('NALASOPARA'), 'AC-132-NALASOPARA');
  assert.equal(inferVidhanSabhaForStationTown('VASAI'), 'AC-133-VASAI');
  assert.equal(inferJurisdictionForStationTown('PALGHAR'), 'PALGHAR');
  assert.equal(inferJurisdictionForStationTown('VIRAR'), 'VVCMC');
  assert.equal(normalizeAssemblyConstituency('130'), 'AC-130-PALGHAR');
  assert.equal(normalizeAssemblyConstituency('145 — Mira Bhayandar'), '145 — Mira Bhayandar');

  const palgharManualRes = validateMembershipDraft({
    fullName: 'रमेश पाटील',
    mobileNumber: '9820123456',
    dateOfBirth: '1990-04-12',
    bloodGroup: 'O+',
    stationTown: 'Kelve Beach',
    assemblyConstituency: 'AC-130-PALGHAR',
    locality: 'Kelve Road East',
    address: 'House No. 42, Near Kelve Temple, Palghar 401401',
    cardLanguage: 'mr',
    photoDataUrl: 'data:image/jpeg;base64,AAAA',
    wardJurisdiction: 'PALGHAR',
    residentialWardNumber: null,
    gender: 'male',
    motherTongue: 'marathi',
    consentVoluntary: true,
    consentPublicCard: true
  });
  assert.equal(palgharManualRes.valid, true, JSON.stringify(palgharManualRes.errors));

  const sentinelRes = validateMembershipDraft({
    fullName: 'रमेश पाटील',
    mobileNumber: '9820123456',
    dateOfBirth: '1990-04-12',
    bloodGroup: 'O+',
    stationTown: MANUAL_LOCATION_VALUE,
    assemblyConstituency: MANUAL_CONSTITUENCY_VALUE,
    locality: 'Palghar West',
    address: 'House No. 42, Station Road, Palghar 401404',
    cardLanguage: 'en',
    photoDataUrl: 'data:image/jpeg;base64,AAAA',
    wardJurisdiction: 'PALGHAR',
    residentialWardNumber: null,
    gender: 'male',
    motherTongue: 'marathi',
    consentVoluntary: true,
    consentPublicCard: true
  });
  assert.equal(sentinelRes.valid, false);
  assert.ok(sentinelRes.errors.stationTown);
  assert.ok(sentinelRes.errors.assemblyConstituency);

  // Card front renders Vidhan Sabha / Constituency label and uppercase Place value (e.g. PALGHAR)
  const palgharCardEn = buildMembershipCardModel({
    draft: {
      fullName: 'Ramesh Patil',
      stationTown: 'PALGHAR',
      assemblyConstituency: 'AC-130-PALGHAR',
      wardJurisdiction: 'PALGHAR'
    },
    savedRecord: null,
    displayLanguage: 'en'
  });
  assert.equal(palgharCardEn.labels.assemblyConstituency, 'Vidhan Sabha / Constituency');
  assert.equal(palgharCardEn.assemblyConstituency, 'PALGHAR');

  const palgharCardMr = buildMembershipCardModel({
    draft: {
      fullName: 'रमेश पाटील',
      stationTown: '',
      assemblyConstituency: 'AC-130-PALGHAR'
    },
    savedRecord: null,
    displayLanguage: 'mr'
  });
  assert.equal(palgharCardMr.labels.assemblyConstituency, 'विधानसभा / मतदारसंघ');
  assert.equal(palgharCardMr.assemblyConstituency, '१३० · पालघर');

  const customCardEn = buildMembershipCardModel({
    draft: {
      stationTown: 'Kelve Beach',
      assemblyConstituency: '145 — Mira Bhayandar'
    },
    savedRecord: null,
    displayLanguage: 'en'
  });
  assert.equal(customCardEn.assemblyConstituency, 'Kelve Beach');
});

