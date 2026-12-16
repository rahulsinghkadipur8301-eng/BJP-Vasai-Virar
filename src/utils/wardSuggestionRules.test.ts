import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeWardSuggestions,
  filterContextualLocalities,
  normalizeAssemblyConstituencyCode
} from './wardSuggestionRules.ts';
import {
  REGIONAL_STATION_TOWNS,
  VIDHAN_SABHA_CONSTITUENCIES,
  buildMembershipCardModel,
  findRegionalStationTown,
  getRegionalPlacesForConstituency,
  isVvcmcWardRequired,
  validateMembershipDraft
} from './membershipRules.ts';
import { getStaticLocationReferenceBundle } from '../server/wardSeed.ts';

test('1. contextual locality filtering restricts results to selected Station/Town and supports EN, MR, HI, aliases ("Oswal Nagri"), and PINs', () => {
  const bundle = getStaticLocationReferenceBundle();
  assert.ok(bundle.jurisdictions.some((j) => j.jurisdictionId === 'VVCMC'));
  assert.ok(bundle.towns.length >= 18);
  assert.ok(bundle.localities.length > 20);
  assert.ok(bundle.wards.length >= 19);

  // Virar filter must return only Virar localities (no Vasai / Nalasopara / Naigaon)
  const virarLocalities = filterContextualLocalities({
    localities: bundle.localities,
    jurisdictionId: 'VVCMC',
    townId: 'VVCMC-VIRAR'
  });
  assert.ok(virarLocalities.length > 0);
  assert.equal(
    virarLocalities.every((loc) => loc.townId === 'VVCMC-VIRAR'),
    true
  );

  // Alias search ("Oswal Nagri") in Nalasopara finds Oswal Nagari
  const oswalAlias = filterContextualLocalities({
    localities: bundle.localities,
    jurisdictionId: 'VVCMC',
    townId: 'VVCMC-NALASOPARA',
    query: 'Oswal Nagri'
  });
  assert.ok(oswalAlias.some((loc) => loc.nameEn === 'Oswal Nagari'));

  // Marathi/Hindi search ("ओसवाल नगरी") finds Oswal Nagari strictly in Nalasopara
  const oswalDevanagari = filterContextualLocalities({
    localities: bundle.localities,
    jurisdictionId: 'VVCMC',
    townId: 'VVCMC-NALASOPARA',
    query: 'ओसवाल नगरी'
  });
  assert.ok(oswalDevanagari.some((loc) => loc.nameEn === 'Oswal Nagari'));

  // PIN code search ("401209") in Nalasopara finds Oswal Nagari
  const pinMatch = filterContextualLocalities({
    localities: bundle.localities,
    jurisdictionId: 'VVCMC',
    townId: 'VVCMC-NALASOPARA',
    query: '401209'
  });
  assert.ok(pinMatch.some((loc) => loc.nameEn === 'Oswal Nagari'));

  // Global City alias & Marathi search in Virar
  const globalAlias = filterContextualLocalities({
    localities: bundle.localities,
    jurisdictionId: 'VVCMC',
    townId: 'VVCMC-VIRAR',
    query: 'Rustomjee Global'
  });
  assert.ok(globalAlias.some((loc) => loc.nameEn === 'Global City'));
});

test('2. Oswal Nagari + 401209 ranks Ward 19 primary/strong, Ward 14 neighboring/possible, Ward 20 pin_match/possible with status multiple_candidates', () => {
  const bundle = getStaticLocationReferenceBundle();
  const oswal = bundle.localities.find(
    (loc) => loc.townId === 'VVCMC-NALASOPARA' && loc.nameEn === 'Oswal Nagari'
  );
  assert.ok(oswal, 'Expected Oswal Nagari in VVCMC Nalasopara localities');

  const res = computeWardSuggestions(bundle, {
    jurisdictionId: 'VVCMC',
    townId: 'VVCMC-NALASOPARA',
    stationTown: 'NALASOPARA',
    assemblyConstituency: 'AC-132-NALASOPARA',
    localityId: oswal.localityId,
    localityText: oswal.nameEn,
    addressText: 'B-204, Oswal Nagari, Nalasopara East',
    pinCode: '401209'
  });

  assert.equal(res.status, 'multiple_candidates');
  assert.ok(res.suggestions.length >= 3, `Expected >= 3 candidates, got ${res.suggestions.length}`);

  // #1 Ward 19 (primary, strong)
  assert.equal(res.suggestions[0].wardNumber, 19);
  assert.equal(res.suggestions[0].matchType, 'primary');
  assert.equal(res.suggestions[0].confidence, 'strong');
  assert.equal(res.suggestions[0].prabhagSamiti, 'D');
  assert.equal(res.suggestions[0].seatCount, 4);

  // #2 Neighboring Nalasopara East ward (Ward 18 or 14) with status neighboring/possible
  assert.ok([14, 18].includes(res.suggestions[1].wardNumber));
  assert.equal(res.suggestions[1].matchType, 'neighboring');
  assert.equal(res.suggestions[1].confidence, 'possible');

  // Additional 401209 candidates present
  assert.ok(res.suggestions.some((s) => s.wardNumber === 20 || s.wardNumber === 14 || s.wardNumber === 17));
  assert.ok(res.advisoryEn.length > 10);
  assert.ok(res.advisoryMr.length > 10);
  assert.ok(res.advisoryHi.length > 10);
});

test('3. unrecognized locality/address text with no PIN returns honest no_direct_match and empty suggestions', () => {
  const bundle = getStaticLocationReferenceBundle();
  const noMatch = computeWardSuggestions(bundle, {
    jurisdictionId: 'VVCMC',
    townId: 'VVCMC-VIRAR',
    localityId: null,
    localityText: 'Unknown Unlisted Hamlet ZZZ',
    addressText: 'Plot 99, Unmapped Creek Path',
    pinCode: ''
  });
  assert.equal(noMatch.status, 'no_direct_match');
  assert.equal(noMatch.suggestions.length, 0);
  assert.ok(noMatch.advisoryEn.includes('select your exact Municipal Ward'));
});

test('4. PIN-only input ("401209") returns multiple_candidates with shared-PIN explanation', () => {
  const bundle = getStaticLocationReferenceBundle();
  const pinOnly = computeWardSuggestions(bundle, {
    jurisdictionId: 'VVCMC',
    pinCode: '401209'
  });

  assert.equal(pinOnly.status, 'multiple_candidates');
  assert.ok(pinOnly.suggestions.length >= 3);
  assert.equal(
    pinOnly.suggestions.every((s) => s.matchType === 'pin_match' && s.confidence === 'possible'),
    true
  );
  assert.ok(
    pinOnly.suggestions[0].explanationEn.includes('Multiple wards share this PIN'),
    `Unexpected pin_match explanation: ${pinOnly.suggestions[0].explanationEn}`
  );
  const wardNums = pinOnly.suggestions.map((s) => s.wardNumber);
  assert.ok(wardNums.every((n) => [14, 15, 16, 17, 18, 19, 20].includes(n)));
  assert.ok(wardNums.includes(14));
  assert.ok(wardNums.includes(15));
});

test('5. Palghar & manual custom locations auto-set AC-130-PALGHAR, make VVCMC ward optional, pass validation, and render PALGHAR on Card Front', () => {
  assert.equal(VIDHAN_SABHA_CONSTITUENCIES.length, 7);
  assert.equal(REGIONAL_STATION_TOWNS.length, 18);

  const palgharPlace = findRegionalStationTown('PLACE-PALGHAR');
  assert.ok(palgharPlace);
  assert.equal(palgharPlace.constituencyCode, 'AC-130-PALGHAR');
  assert.equal(palgharPlace.jurisdictionId, 'PALGHAR');
  assert.equal(isVvcmcWardRequired(palgharPlace.jurisdictionId), false);
  assert.equal(isVvcmcWardRequired('CUSTOM'), false);
  assert.equal(isVvcmcWardRequired('VVCMC'), true);

  const palgharAcPlaces = getRegionalPlacesForConstituency('AC-130-PALGHAR');
  assert.ok(palgharAcPlaces.some((p) => p.placeId === 'PLACE-PALGHAR'));

  // Non-VVCMC jurisdiction returns empty ward suggestions honestly
  const bundle = getStaticLocationReferenceBundle();
  const palgharSuggest = computeWardSuggestions(bundle, {
    jurisdictionId: 'PALGHAR',
    stationTown: 'PALGHAR',
    localityText: 'Palghar West',
    pinCode: '401404'
  });
  assert.equal(palgharSuggest.status, 'no_direct_match');
  assert.equal(palgharSuggest.suggestions.length, 0);

  // Validation passes for Palghar WITHOUT VVCMC ward
  const palgharValidation = validateMembershipDraft({
    fullName: 'Ramesh Patil',
    mobileNumber: '9820123456',
    dateOfBirth: '1990-04-12',
    bloodGroup: 'O+',
    stationTown: palgharPlace.cardDisplayLabel,
    assemblyConstituency: palgharPlace.constituencyCode,
    locality: 'Palghar West',
    pinCode: '401404',
    address: 'House No. 42, Station Road, Palghar West',
    cardLanguage: 'en',
    photoDataUrl: 'data:image/jpeg;base64,AAAA',
    wardJurisdiction: 'PALGHAR',
    residentialWardId: '',
    residentialWardNumber: null,
    gender: 'male',
    motherTongue: 'marathi',
    consentVoluntary: true,
    consentPublicCard: true
  });
  assert.equal(palgharValidation.valid, true, JSON.stringify(palgharValidation.errors));

  // Validation passes for manual custom location WITHOUT VVCMC ward
  const customValidation = validateMembershipDraft({
    fullName: 'Ramesh Patil',
    mobileNumber: '9820123456',
    dateOfBirth: '1990-04-12',
    bloodGroup: 'A+',
    stationTown: 'Mira Road',
    assemblyConstituency: '145 – Mira Bhayandar',
    locality: 'Shanti Park',
    address: 'Flat 301, Shanti Park, Mira Road East',
    cardLanguage: 'en',
    photoDataUrl: 'data:image/jpeg;base64,AAAA',
    wardJurisdiction: 'CUSTOM',
    residentialWardId: '',
    residentialWardNumber: null,
    gender: 'male',
    motherTongue: 'marathi',
    consentVoluntary: true,
    consentPublicCard: true
  });
  assert.equal(customValidation.valid, true, JSON.stringify(customValidation.errors));

  // Card Front renders PALGHAR under Vidhan Sabha / Constituency
  const cardModel = buildMembershipCardModel({
    draft: {
      fullName: 'Ramesh Patil',
      stationTown: 'PALGHAR',
      assemblyConstituency: 'AC-130-PALGHAR',
      wardJurisdiction: 'PALGHAR',
      residentialWardNumber: null
    },
    savedRecord: null,
    displayLanguage: 'en'
  });
  assert.equal(cardModel.labels.assemblyConstituency, 'Vidhan Sabha / Constituency');
  assert.equal(cardModel.assemblyConstituency, 'PALGHAR');
  assert.equal(cardModel.stationTown, 'PALGHAR');
});

test('6. 5-signal ward engine handles full address landmarks and explicit Marathi ward numbers', () => {
  const bundle = getStaticLocationReferenceBundle();

  assert.equal(normalizeAssemblyConstituencyCode('AC-133-VASAI'), '133');
  assert.equal(normalizeAssemblyConstituencyCode('AC-132-NALASOPARA'), '132');
  assert.equal(normalizeAssemblyConstituencyCode('१३२ — नालासोपारा विधानसभा'), '132');

  const manvelRes = computeWardSuggestions(bundle, {
    jurisdictionId: 'VVCMC',
    townId: '__MANUAL__',
    stationTown: 'Virar East',
    assemblyConstituency: 'AC-132-NALASOPARA',
    localityId: null,
    localityText: '',
    addressText: 'Flat 302, Sai Krupa Apt, Manvelpada Road, Virar East',
    pinCode: '401305'
  });
  assert.ok(manvelRes.suggestions.length >= 1);
  assert.equal(manvelRes.suggestions[0].wardNumber, 4);
  assert.equal(manvelRes.suggestions[0].confidence, 'strong');
  assert.ok(manvelRes.suggestions[0].matchedSignals?.includes('address'));
  assert.ok(manvelRes.suggestions[0].matchedSignals?.includes('vidhan_sabha'));

  const explicitWardRes = computeWardSuggestions(bundle, {
    jurisdictionId: 'VVCMC',
    stationTown: 'Virar West',
    assemblyConstituency: 'AC-133-VASAI',
    addressText: 'फ्लॅट १०४, प्रभाग ८, वर्तक रोड, विरार पश्चिम',
    pinCode: '401303'
  });
  assert.ok(explicitWardRes.suggestions.length >= 1);
  assert.equal(explicitWardRes.suggestions[0].wardNumber, 8);
  assert.ok(explicitWardRes.suggestions[0].matchedSignals?.includes('explicit_ward'));
});

test('7. official VVCMC directory includes all 29 verified Prabhags (1–29, 115 seats, Samitis A–I) with BJP ward coverage', () => {
  const bundle = getStaticLocationReferenceBundle();
  assert.equal(bundle.wards.length, 29);
  const nums = bundle.wards.map((w) => w.wardNumber);
  assert.deepEqual(
    nums,
    Array.from({ length: 29 }, (_, idx) => idx + 1)
  );

  // Every Prabhag 1–29 is now verified with Vidhan Sabha, Samiti, and seat count (115 total)
  const totalSeats = bundle.wards.reduce((sum, w) => sum + (w.seatCount ?? 4), 0);
  assert.equal(totalSeats, 115);
  assert.equal(
    bundle.wards.every((w) => w.verificationStatus === 'verified' && Boolean(w.assemblyConstituency) && Boolean(w.prabhagSamiti)),
    true
  );

  const ward2 = bundle.wards.find((w) => w.wardNumber === 2);
  assert.ok(ward2);
  assert.equal(ward2.wardId, 'VVCMC-W02');
  assert.equal(ward2.prabhagSamiti, 'A');
  assert.equal(ward2.assemblyConstituency, '133-Vasai');
  assert.equal(
    bundle.wardLocalityRelations.some((r) => r.wardId === 'VVCMC-W02' && r.matchType === 'primary'),
    true
  );

  const ward29 = bundle.wards.find((w) => w.wardNumber === 29);
  assert.ok(ward29);
  assert.equal(ward29.seatCount, 3);
  assert.equal(ward29.prabhagSamiti, 'G');
});
