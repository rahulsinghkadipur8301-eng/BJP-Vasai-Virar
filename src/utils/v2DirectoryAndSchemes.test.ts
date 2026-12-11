import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  FEATURED_REPRESENTATIVE_OFFICES,
  LOCAL_OFFICE_RECORDS,
  buildOfficeDirectionsUrl,
  buildOfficeMapsUrl,
  filterBjpOffices
} from '../data/dossier/bjpOfficesV2';
import {
  MAHARASHTRA_GOVERNMENT_SCHEMES,
  NATIONAL_GOVERNMENT_SCHEMES
} from '../data/dossier/schemesV2';
import {
  BACK_CARD_LEADERS,
  CARD_HEADER_PORTRAIT_BAND,
  FRONT_CARD_LEADERS,
  computeHeaderPortraitFrames
} from './cardPortraitCalibration';

test('BJP Offices V2 contains exact 3 featured representative offices and 20 local office records', () => {
  assert.equal(FEATURED_REPRESENTATIVE_OFFICES.length, 3);
  assert.equal(LOCAL_OFFICE_RECORDS.length, 20);

  const areaCounts = {
    vasai: LOCAL_OFFICE_RECORDS.filter((o) => o.area === 'vasai').length,
    nalasopara: LOCAL_OFFICE_RECORDS.filter((o) => o.area === 'nalasopara').length,
    virar: LOCAL_OFFICE_RECORDS.filter((o) => o.area === 'virar').length,
    palghar: LOCAL_OFFICE_RECORDS.filter((o) => o.area === 'palghar').length
  };

  assert.deepEqual(areaCounts, {
    vasai: 5,
    nalasopara: 4,
    virar: 8,
    palghar: 3
  });
});

test('Featured representative offices enforce strict verification and map/directions rules', () => {
  const mp = FEATURED_REPRESENTATIVE_OFFICES.find((o) => o.id === 'featured-mp-hemant-savara');
  const mlaNalasopara = FEATURED_REPRESENTATIVE_OFFICES.find(
    (o) => o.id === 'featured-mla-rajan-naik'
  );
  const mlaVasai = FEATURED_REPRESENTATIVE_OFFICES.find(
    (o) => o.id === 'featured-mla-sneha-dube-pandit'
  );

  assert.ok(mp && mlaNalasopara && mlaVasai);

  // MP office: Location unverified, search-only, NO Wada residence listed
  assert.equal(mp.verificationStatus, 'unverified');
  assert.ok(!mp.directionsAllowed);
  assert.equal(mp.placeId, undefined);
  assert.equal(buildOfficeDirectionsUrl(mp), null);
  assert.ok(!buildOfficeMapsUrl(mp).includes('query_place_id'));
  assert.ok(!mp.address.en.toLowerCase().includes('wada'));

  // MLA Rajan Naik: Map-listed with exact Place ID, no direct turn-by-turn directions
  assert.equal(mlaNalasopara.verificationStatus, 'map-listed');
  assert.equal(mlaNalasopara.placeId, 'ChIJq7FUlPGp5zsRLnuJtPQ-vic');
  assert.ok(!mlaNalasopara.directionsAllowed);
  assert.equal(buildOfficeDirectionsUrl(mlaNalasopara), null);
  assert.ok(buildOfficeMapsUrl(mlaNalasopara).includes('query_place_id=ChIJq7FUlPGp5zsRLnuJtPQ-vic'));

  // MLA Sneha Dube Pandit: ONLY record with confirmed Verified office location & directions enabled
  assert.equal(mlaVasai.verificationStatus, 'verified');
  assert.equal(mlaVasai.placeId, 'ChIJdXgjegCv5zsRT6ixb85wCoY');
  assert.equal(mlaVasai.directionsAllowed, true);
  const dirs = buildOfficeDirectionsUrl(mlaVasai);
  assert.ok(dirs && dirs.includes('destination_place_id=ChIJdXgjegCv5zsRT6ixb85wCoY'));

  // All 20 local offices must NOT expose direct turn-by-turn directions
  for (const office of LOCAL_OFFICE_RECORDS) {
    assert.ok(!office.directionsAllowed, `Unexpected directions enabled on ${office.id}`);
    assert.equal(buildOfficeDirectionsUrl(office), null);
  }
});

test('Search-only local offices (#15, #17, #19, #20) omit query_place_id and preserve exact Plus Codes', () => {
  const searchOnlyNumbers = [15, 17, 19, 20];
  for (const num of searchOnlyNumbers) {
    const record = LOCAL_OFFICE_RECORDS.find((o) => o.recordNumber === num);
    assert.ok(record, `Missing local office #${num}`);
    assert.equal(
      record.placeId,
      undefined,
      `Office #${num} must remain search-only without Place ID`
    );
    assert.ok(!buildOfficeMapsUrl(record).includes('query_place_id'));
  }

  // Verify all 4 required Plus Codes exist verbatim in the dataset
  const plusCodes = new Set(LOCAL_OFFICE_RECORDS.map((o) => o.plusCode).filter(Boolean));
  for (const requiredCode of ['CR6M+M4V', 'CRM9+V6P', 'FR4H+F53', 'FR9W+X78']) {
    assert.ok(plusCodes.has(requiredCode), `Missing required Plus Code ${requiredCode}`);
  }

  // Verify #20 Palghar District Office does NOT reuse Ambawadi (#6) Place ID
  const ambawadi = LOCAL_OFFICE_RECORDS.find((o) => o.recordNumber === 6);
  const palgharDistrict = LOCAL_OFFICE_RECORDS.find((o) => o.recordNumber === 20);
  assert.ok(ambawadi?.placeId);
  assert.equal(palgharDistrict?.placeId, undefined);
  assert.ok(!buildOfficeMapsUrl(palgharDistrict!).includes(ambawadi.placeId));
});

test('filterBjpOffices returns matching featured representatives and local offices cleanly per area', () => {
  const all = filterBjpOffices({ area: 'all', query: '' });
  assert.equal(all.featuredMatches.length, 3);
  assert.equal(all.localMatches.length, 20);

  const vasai = filterBjpOffices({ area: 'vasai', query: '' });
  assert.equal(vasai.localMatches.length, 5);
  assert.equal(vasai.featuredMatches.length, 1);
  assert.equal(vasai.featuredMatches[0].id, 'featured-mla-sneha-dube-pandit');

  const nalasopara = filterBjpOffices({ area: 'nalasopara', query: '' });
  assert.equal(nalasopara.localMatches.length, 4);
  assert.equal(nalasopara.featuredMatches.length, 1);
  assert.equal(nalasopara.featuredMatches[0].id, 'featured-mla-rajan-naik');

  const palghar = filterBjpOffices({ area: 'palghar', query: '' });
  assert.equal(palghar.localMatches.length, 3);
  assert.equal(palghar.featuredMatches.length, 1);
  assert.equal(palghar.featuredMatches[0].id, 'featured-mp-hemant-savara');

  const virar = filterBjpOffices({ area: 'virar', query: '' });
  assert.equal(virar.localMatches.length, 8);
  assert.equal(virar.featuredMatches.length, 0);

  const searchManickpur = filterBjpOffices({ area: 'all', query: 'Manickpur' });
  assert.ok(
    searchManickpur.featuredMatches.some((o) => o.id === 'featured-mla-sneha-dube-pandit')
  );
});

test('Government Schemes V2 provides exactly 8 National and 8 Maharashtra official schemes', () => {
  assert.equal(NATIONAL_GOVERNMENT_SCHEMES.length, 8);
  assert.equal(MAHARASHTRA_GOVERNMENT_SCHEMES.length, 8);

  const allSchemes = [...NATIONAL_GOVERNMENT_SCHEMES, ...MAHARASHTRA_GOVERNMENT_SCHEMES];
  const ids = new Set(allSchemes.map((s) => s.id));
  assert.equal(ids.size, 16, 'Every scheme must have a unique ID');

  for (const scheme of allSchemes) {
    assert.ok(scheme.officialPortalUrl.startsWith('https://'), `Invalid URL on ${scheme.id}`);
    assert.ok(scheme.title.en.length > 3);
    assert.ok(scheme.summary.en.length > 10);
    assert.ok(scheme.eligibilityOverview.en.length > 5);
    assert.ok(scheme.imageSrc.startsWith('/images/'), `Missing scheme imageSrc on ${scheme.id}`);
    const diskPath = path.join(process.cwd(), 'public', scheme.imageSrc.replace(/^\//, ''));
    assert.equal(fs.existsSync(diskPath), true, `Scheme image missing on disk: ${diskPath}`);
  }
});

test('Membership card header portrait geometry has zero gap, zero label height, and identical Front & Back sizing', () => {
  assert.equal(CARD_HEADER_PORTRAIT_BAND.gap, 0);
  assert.equal(CARD_HEADER_PORTRAIT_BAND.labelHeight, 0);
  assert.equal(FRONT_CARD_LEADERS.length, 4);
  assert.equal(BACK_CARD_LEADERS.length, 3);

  const frontFrames = computeHeaderPortraitFrames(4);
  const backFrames = computeHeaderPortraitFrames(3);

  assert.equal(frontFrames.length, 4);
  assert.equal(backFrames.length, 3);

  // Adjacent portraits touch with zero gap
  for (let i = 1; i < frontFrames.length; i++) {
    assert.equal(frontFrames[i].x, frontFrames[i - 1].x + frontFrames[i - 1].width);
  }
  for (let i = 1; i < backFrames.length; i++) {
    assert.equal(backFrames[i].x, backFrames[i - 1].x + backFrames[i - 1].width);
  }

  // Front and Back frames have identical width & height
  assert.equal(frontFrames[0].width, backFrames[0].width);
  assert.equal(frontFrames[0].height, backFrames[0].height);
});
