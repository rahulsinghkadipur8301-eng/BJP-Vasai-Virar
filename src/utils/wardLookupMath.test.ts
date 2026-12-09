import assert from 'node:assert/strict';
import test from 'node:test';
import { BVA_NAGARSEVAKS_2026 } from '../data/dossier/nagarsevaks2026';
import { WARD_GEO_PROFILES } from '../data/dossier/wardProfiles';
import {
  findNearestJansamparkOffice,
  findWardByCoordinates,
  formatDistanceKm,
  getNagarsevakInitials,
  haversineDistanceKm,
  resolveWardLookupBundle,
  searchWardProfiles
} from './wardLookupMath';

test('WARD_GEO_PROFILES covers Vasai-Virar wards with valid coordinates and localities', () => {
  assert.ok(WARD_GEO_PROFILES.length >= 12);
  for (const profile of WARD_GEO_PROFILES) {
    assert.ok(
      profile.lat >= 19.3 && profile.lat <= 19.52,
      `Ward ${profile.wardNumber} lat ${profile.lat} must lie inside Vasai–Virar`
    );
    assert.ok(
      profile.lng >= 72.72 && profile.lng <= 72.92,
      `Ward ${profile.wardNumber} lng ${profile.lng} must lie inside Vasai–Virar`
    );
    assert.ok(profile.localities.length >= 4, `Ward ${profile.wardNumber} must list >= 4 localities`);
  }
  const bjpWards = new Set(BVA_NAGARSEVAKS_2026.map((n) => n.wardNumber));
  assert.ok(bjpWards.size === 12);
});

test('haversineDistanceKm and findWardByCoordinates accurately detect Vasai–Virar wards and out-of-region GPS', () => {
  assert.equal(haversineDistanceKm(19.4559, 72.8013, 19.4559, 72.8013), 0);

  const virarToVasai = haversineDistanceKm(19.4559, 72.8013, 19.3425, 72.8118);
  assert.ok(virarToVasai > 11 && virarToVasai < 14, `Expected ~12.6 km, got ${virarToVasai}`);

  const bolinj = findWardByCoordinates(19.4526, 72.7946);
  assert.equal(bolinj.ward.wardNumber, 7);
  assert.equal(bolinj.isInsideRegion, true);
  assert.ok(bolinj.distanceKm < 0.5);

  const evershine = findWardByCoordinates(19.387, 72.8332);
  assert.equal(evershine.ward.wardNumber, 24);
  assert.equal(evershine.isInsideRegion, true);

  const achole = findWardByCoordinates(19.419, 72.8252);
  assert.equal(achole.ward.wardNumber, 14);
  assert.equal(achole.isInsideRegion, true);

  const vasaiFort = findWardByCoordinates(19.341, 72.812);
  assert.equal(vasaiFort.ward.wardNumber, 27);
  assert.equal(vasaiFort.isInsideRegion, true);

  const delhi = findWardByCoordinates(28.6139, 77.209);
  assert.equal(delhi.isInsideRegion, false);
  assert.ok(delhi.distanceKm > 1000);
  assert.ok(delhi.ward.wardNumber > 0);
});

test('searchWardProfiles supports English, Marathi, Hindi localities, PIN codes, ward numbers, and BJP corporator names', () => {
  const evershine = searchWardProfiles('Evershine City');
  assert.equal(evershine[0]?.wardNumber, 24);

  const bolinjMr = searchWardProfiles('बोळींज');
  assert.equal(bolinjMr[0]?.wardNumber, 7);

  const acholeHi = searchWardProfiles('आचोले');
  assert.equal(acholeHi[0]?.wardNumber, 14);

  const ward27 = searchWardProfiles('Ward 27');
  assert.equal(ward27[0]?.wardNumber, 27);

  const pin401201 = searchWardProfiles('401201');
  assert.equal(pin401201[0]?.wardNumber, 27);

  const bySeat = searchWardProfiles('21A');
  assert.equal(bySeat[0]?.wardNumber, 21);

  const byMemberName = searchWardProfiles('Vishal Ramesh Jadhav');
  assert.equal(byMemberName[0]?.wardNumber, 21);
});

test('resolveWardLookupBundle hydrates BJP corporators, nearest public office, and localized formatting', () => {
  const bundle = resolveWardLookupBundle(6);
  assert.ok(bundle, 'Expected valid Ward 6 bundle');
  assert.equal(bundle.ward.wardNumber, 6);
  assert.equal(bundle.nagarsevaks.length, 3);
  assert.ok(bundle.nearestOffice.id.length > 0);
  assert.ok(bundle.nearestOfficeDistanceKm >= 0);

  const vasaiNearest = findNearestJansamparkOffice(19.3834, 72.8256);
  assert.ok(vasaiNearest.office.id.length > 0);
  assert.ok(vasaiNearest.distanceKm >= 0);

  assert.equal(formatDistanceKm(0.42, 'en'), '~400 m');
  assert.equal(formatDistanceKm(1.85, 'mr'), '~1.9 किमी');
  assert.equal(formatDistanceKm(12.4, 'hi'), '~12 किमी');
  assert.equal(getNagarsevakInitials('Adv. Sneha Dube Pandit'), 'SP');
  assert.equal(getNagarsevakInitials('Dr. Hemant Vishnu Savara'), 'HS');
});
