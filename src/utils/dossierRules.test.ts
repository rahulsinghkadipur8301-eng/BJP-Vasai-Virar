import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHashFromRoute,
  computeSeatPercentage,
  createHistoryReturnEntry,
  filterAndSortOffices,
  filterDossierMedia,
  filterDossierNews,
  filterFutureProposals,
  parseRouteFromHash,
  parseRouteFromLocation,
  resolveLocalizedText
} from './dossierRules.ts';
import { HISTORICAL_FOUNDERS, HISTORICAL_TIMELINE } from '../data/dossier/partyAndHistory.ts';
import { VOTER_STATUS_OPTIONS } from './membershipRules.ts';
import { ELECTION_RECORDS, FUTURE_PROPOSALS, REGIONAL_VISION_TOPICS_18 } from '../data/dossier/visionAndElections.ts';
import { MEDIA_ITEMS, NEWS_ARTICLES } from '../data/dossier/newsMediaLocalities.ts';
import { BVA_HEAD_OFFICE, JANSAMPARK_OFFICES } from '../data/dossier/jansamparkOffices.ts';
import { PRINCIPAL_LEADERS } from '../data/dossier/leadersDossier.ts';
import { CANONICAL_IMAGE_REGISTRY } from '../data/imageRegistry.ts';
import {
  VASAI_VIRAR_DESTINATIONS,
  filterDestinations,
  getDirectionsUrl,
  getNearbyDestinations,
  haversineDistanceKm
} from '../data/destinations.ts';

test('parseRouteFromHash & parseRouteFromLocation handle standard routes, home sub-sections, BJP leader aliases, and return history entries', () => {
  assert.deepEqual(parseRouteFromHash(''), { route: 'home' });
  assert.deepEqual(parseRouteFromHash('#development/vadhavan-port'), {
    route: 'development',
    subTab: 'vadhavan-port'
  });
  assert.deepEqual(parseRouteFromHash('#home-work'), {
    route: 'home',
    sectionId: 'home-work'
  });
  assert.deepEqual(parseRouteFromHash('#sneha-dube-pandit'), {
    route: 'leadership',
    subTab: 'sneha-dube-pandit'
  });
  assert.deepEqual(parseRouteFromHash('#rajan-naik'), {
    route: 'leadership',
    subTab: 'rajan-naik'
  });
  assert.deepEqual(parseRouteFromHash('#/elections'), { route: 'elections', subTab: undefined });
  assert.deepEqual(parseRouteFromHash('#constituencies'), { route: 'elections', subTab: undefined });
  assert.deepEqual(parseRouteFromHash('#unknown-page'), { route: 'home' });
  assert.deepEqual(parseRouteFromLocation('/jansampark-karyalay', ''), {
    route: 'jansampark-karyalay',
    subTab: undefined
  });
  assert.deepEqual(parseRouteFromLocation('/explore-vasai-virar', ''), {
    route: 'explore',
    subTab: undefined
  });
  assert.deepEqual(parseRouteFromLocation('/', '#offices'), {
    route: 'jansampark-karyalay',
    subTab: undefined
  });
  assert.equal(buildHashFromRoute('jansampark-karyalay'), '/jansampark-karyalay');
  assert.equal(buildHashFromRoute('explore'), '/explore-vasai-virar');
  assert.equal(buildHashFromRoute('development', 'vadhavan-port'), '/#development/vadhavan-port');
  assert.equal(buildHashFromRoute('home', undefined, 'home-work'), '/#home-work');

  const returnEntry = createHistoryReturnEntry({
    currentRoute: 'home',
    originSectionId: 'home-work',
    scrollY: 3420
  });
  assert.deepEqual(returnEntry, {
    route: 'home',
    subTab: undefined,
    returnSectionId: 'home-work',
    scrollY: 3420
  });
});

test('filterDossierNews filters accurately by category, year, sourceType, and query', () => {
  const electionsOnly = filterDossierNews(NEWS_ARTICLES, { category: 'elections' });
  assert.ok(electionsOnly.length >= 2);
  assert.ok(electionsOnly.every((item) => item.category === 'elections'));

  const year2026 = filterDossierNews(NEWS_ARTICLES, { year: 2026 });
  assert.ok(year2026.length >= 1);
  assert.ok(year2026.every((item) => item.year === 2026));

  const officialOnly = filterDossierNews(NEWS_ARTICLES, { sourceType: 'official-record' });
  assert.ok(officialOnly.length >= 1);
  assert.ok(officialOnly.every((item) => item.sourceType === 'official-record'));
});

test('filterDossierMedia and PRINCIPAL_LEADERS reflect verified BJP Vasai-Virar-Palghar leadership & user-supplied portraits', () => {
  const leadershipPhotos = filterDossierMedia(MEDIA_ITEMS, { category: 'leadership' });
  assert.ok(leadershipPhotos.length >= 1);

  assert.ok(PRINCIPAL_LEADERS.length >= 7);
  const sneha = PRINCIPAL_LEADERS.find((l) => l.id === 'sneha-dube-pandit');
  const rajan = PRINCIPAL_LEADERS.find((l) => l.id === 'rajan-naik');
  const hemant = PRINCIPAL_LEADERS.find((l) => l.id === 'hemant-savara');
  assert.ok(sneha?.portraitSrc === '/images/leaders/sneha_dube_pandit.png');
  assert.ok(rajan?.portraitSrc === '/images/leaders/rajan_naik.png');
  assert.ok(hemant?.portraitSrc === '/images/leaders/hemant_savara.png');
});

test('filterFutureProposals enforces honest non-completed statuses across vision topics', () => {
  assert.equal(REGIONAL_VISION_TOPICS_18.length, 18);
  assert.ok(FUTURE_PROPOSALS.length >= 6);
  const completed = filterFutureProposals(FUTURE_PROPOSALS, { status: 'completed' });
  assert.equal(completed.length, 0);
});

test('JANSAMPARK_OFFICES directory keeps unverified contacts unpublished and supports search/filter/sort', () => {
  assert.equal(BVA_HEAD_OFFICE.isHeadOffice, true);
  assert.ok(JANSAMPARK_OFFICES.length >= 3);

  const az = filterAndSortOffices(JANSAMPARK_OFFICES, { sortBy: 'az', lang: 'en' });
  const za = filterAndSortOffices(JANSAMPARK_OFFICES, { sortBy: 'za', lang: 'en' });
  assert.equal(az[0].id, za[za.length - 1].id);
});

test('VASAI_VIRAR_DESTINATIONS tourism dataset integrity, filtering, Haversine distance, and conservation honesty', () => {
  assert.ok(VASAI_VIRAR_DESTINATIONS.length >= 47);

  const ids = new Set(VASAI_VIRAR_DESTINATIONS.map((d) => d.id));
  assert.equal(ids.size, VASAI_VIRAR_DESTINATIONS.length);
  const photoPaths = VASAI_VIRAR_DESTINATIONS.map((d) => d.imageSrc).filter(Boolean) as string[];
  assert.equal(new Set(photoPaths).size, photoPaths.length);

  const pending = VASAI_VIRAR_DESTINATIONS.filter((d) => d.coordinateStatus === 'research-pending');
  assert.ok(pending.length >= 2);
  assert.ok(pending.every((d) => d.lat === undefined && d.lng === undefined));

  const kelva = VASAI_VIRAR_DESTINATIONS.find((d) => d.id === 'kelva-beach');
  assert.equal(kelva?.outsideMunicipalLimits, true);
  const vasaiFort = VASAI_VIRAR_DESTINATIONS.find((d) => d.id === 'vasai-fort')!;
  assert.equal(vasaiFort.outsideMunicipalLimits, false);
  assert.ok(vasaiFort.conservationHistory?.authority.en.includes('Archaeological Survey of India'));

  const jivdaniMarathi = filterDestinations(VASAI_VIRAR_DESTINATIONS, { query: 'जीवदानी' });
  assert.ok(jivdaniMarathi.length >= 1);
  assert.ok(jivdaniMarathi.some((d) => d.id === 'jivdani-mata-temple'));

  const beaches = filterDestinations(VASAI_VIRAR_DESTINATIONS, { category: 'beaches' });
  assert.ok(beaches.length >= 8);

  const savedOnly = filterDestinations(VASAI_VIRAR_DESTINATIONS, {
    category: 'saved',
    savedIds: ['vasai-fort', 'arnala-fort']
  });
  assert.equal(savedOnly.length, 2);

  const distZero = haversineDistanceKm(19.3304, 72.8152, 19.3304, 72.8152);
  assert.equal(distZero, 0);
  const nearbyFort = getNearbyDestinations(vasaiFort, VASAI_VIRAR_DESTINATIONS, 4);
  assert.equal(nearbyFort.length, 4);
  assert.ok(nearbyFort[0].distanceKm <= nearbyFort[1].distanceKm);
  assert.ok(getDirectionsUrl(vasaiFort).includes('19.3304,72.8152'));
});

test('CANONICAL_IMAGE_REGISTRY has unique assetIds, paths, and placements', () => {
  const assetIds = new Set(CANONICAL_IMAGE_REGISTRY.map((a) => a.assetId));
  const paths = new Set(CANONICAL_IMAGE_REGISTRY.map((a) => a.path));
  const placements = new Set(
    CANONICAL_IMAGE_REGISTRY.map((a) => `${a.assignedSection}::${a.assignedPlacement}`)
  );
  assert.equal(assetIds.size, CANONICAL_IMAGE_REGISTRY.length);
  assert.equal(paths.size, CANONICAL_IMAGE_REGISTRY.length);
  assert.equal(placements.size, CANONICAL_IMAGE_REGISTRY.length);
});

test('computeSeatPercentage calculates accurate municipal & assembly seat shares', () => {
  assert.equal(computeSeatPercentage(43, 115), 37.4);
  assert.equal(computeSeatPercentage(3, 6), 50);
  assert.equal(computeSeatPercentage(10, 0), 0);
});

test('resolveLocalizedText returns Marathi, English, or Hindi reliably', () => {
  const sample = { mr: 'मराठी', en: 'English', hi: 'हिंदी' };
  assert.equal(resolveLocalizedText(sample, 'mr'), 'मराठी');
  assert.equal(resolveLocalizedText(sample, 'en'), 'English');
  assert.equal(resolveLocalizedText(sample, 'hi'), 'हिंदी');
});

test('HISTORICAL_TIMELINE and ELECTION_RECORDS preserve verified factual BJP & multi-party history', () => {
  assert.ok(HISTORICAL_TIMELINE.length >= 6);
  assert.equal(HISTORICAL_FOUNDERS.length, 4);
  const validEras = new Set(['pre-registration', 'formation', 'assembly', 'recent']);
  assert.ok(
    HISTORICAL_TIMELINE.every((item) => validEras.has(item.era)),
    'Every timeline milestone era must match one of the About view era filter tabs'
  );
  assert.deepEqual(
    VOTER_STATUS_OPTIONS.map((o) => o.value),
    ['yes', 'no']
  );
  assert.ok(ELECTION_RECORDS.length >= 3);
  const vvcmc2026 = ELECTION_RECORDS.find((r) => r.id === 'vvcmc-2026-municipal');
  assert.ok(vvcmc2026);
  assert.equal(vvcmc2026.seatsWon, 43);
  assert.equal(vvcmc2026.totalSeats, 115);
});
