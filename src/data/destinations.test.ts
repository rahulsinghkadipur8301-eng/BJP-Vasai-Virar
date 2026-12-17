import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  VASAI_VIRAR_DESTINATIONS,
  filterDestinations,
  getDirectionsUrl,
  getNearbyDestinations,
  haversineDistanceKm
} from './destinations.ts';

describe('VASAI_VIRAR_DESTINATIONS dataset and helpers', () => {
  it('contains all 63 destinations with exact verified, pending, and outside-VVCMC counts', () => {
    assert.equal(VASAI_VIRAR_DESTINATIONS.length, 63);

    const verified = VASAI_VIRAR_DESTINATIONS.filter((d) => d.coordinateStatus === 'verified');
    const pending = VASAI_VIRAR_DESTINATIONS.filter((d) => d.coordinateStatus === 'research-pending');
    const outside = VASAI_VIRAR_DESTINATIONS.filter((d) => d.outsideMunicipalLimits);

    assert.equal(verified.length, 60);
    assert.equal(pending.length, 3);
    assert.deepEqual(
      pending.map((d) => d.id).sort(),
      ['central-park-civic-gardens', 'gaodevi-temple-virar', 'mahakali-temple-arnala']
    );
    assert.equal(outside.length, 10);

    for (const item of verified) {
      assert.equal(typeof item.lat, 'number', `Missing lat for ${item.id}`);
      assert.equal(typeof item.lng, 'number', `Missing lng for ${item.id}`);
    }
  });

  it('provides full trilingual fields (mr, en, hi) on every destination', () => {
    for (const item of VASAI_VIRAR_DESTINATIONS) {
      assert.ok(item.name.mr.trim().length > 0 && item.name.en.trim().length > 0 && item.name.hi.trim().length > 0, `Missing name translation for ${item.id}`);
      assert.ok(item.locality.mr.trim().length > 0 && item.locality.en.trim().length > 0 && item.locality.hi.trim().length > 0, `Missing locality translation for ${item.id}`);
      assert.ok(item.summary.mr.trim().length > 0 && item.summary.en.trim().length > 0 && item.summary.hi.trim().length > 0, `Missing summary translation for ${item.id}`);
    }
  });

  it('computes accurate Haversine distances and nearby verified destinations', () => {
    const jivdani = VASAI_VIRAR_DESTINATIONS.find((d) => d.id === 'jivdani-mata-temple')!;
    const vasaiFort = VASAI_VIRAR_DESTINATIONS.find((d) => d.id === 'vasai-fort')!;
    assert.ok(jivdani && vasaiFort);

    const dist = haversineDistanceKm(jivdani.lat!, jivdani.lng!, vasaiFort.lat!, vasaiFort.lng!);
    assert.ok(dist > 10 && dist < 18, `Expected ~14km between Jivdani & Vasai Fort, got ${dist}`);

    const nearby = getNearbyDestinations(vasaiFort, VASAI_VIRAR_DESTINATIONS, 2);
    assert.equal(nearby.length, 2);
    assert.ok(nearby[0].distanceKm <= nearby[1].distanceKm);
    assert.ok(nearby.every((n) => n.destination.coordinateStatus === 'verified' && n.destination.id !== vasaiFort.id));

    const pending = VASAI_VIRAR_DESTINATIONS.find((d) => d.id === 'gaodevi-temple-virar')!;
    assert.deepEqual(getNearbyDestinations(pending, VASAI_VIRAR_DESTINATIONS, 2), []);
  });

  it('builds Google Maps coordinate directions for verified pins and search fallback for pending items', () => {
    const vasaiFort = VASAI_VIRAR_DESTINATIONS.find((d) => d.id === 'vasai-fort')!;
    const pending = VASAI_VIRAR_DESTINATIONS.find((d) => d.id === 'gaodevi-temple-virar')!;

    assert.equal(
      getDirectionsUrl(vasaiFort, 'en'),
      `https://www.google.com/maps/dir/?api=1&destination=${vasaiFort.lat},${vasaiFort.lng}`
    );
    assert.ok(getDirectionsUrl(pending, 'en').startsWith('https://www.google.com/maps/search/?api=1&query='));
  });

  it('filters by category, saved IDs, and trilingual search query', () => {
    const beaches = filterDestinations(VASAI_VIRAR_DESTINATIONS, { category: 'beaches' });
    assert.ok(beaches.length >= 6);
    assert.ok(beaches.every((d) => d.category === 'beaches' || d.secondaryCategory === 'beaches'));

    const saved = filterDestinations(VASAI_VIRAR_DESTINATIONS, {
      category: 'saved',
      savedIds: ['vasai-fort', 'arnala-beach']
    });
    assert.deepEqual(
      saved.map((d) => d.id),
      ['arnala-beach', 'vasai-fort']
    );

    const marathiSearch = filterDestinations(VASAI_VIRAR_DESTINATIONS, { query: 'जीवदानी' });
    assert.ok(marathiSearch.some((d) => d.id === 'jivdani-mata-temple'));
  });
});
