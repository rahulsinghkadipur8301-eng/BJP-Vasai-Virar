import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getStaticJurisdictions,
  getStaticLocationReferenceBundle,
  getStaticVerifiedWards
} from './staticLocationBundle.ts';

test('Static location reference bundle exposes all 29 VVCMC wards, 115 seats, 9 Samitis, and zero BVA', () => {
  const wards = getStaticVerifiedWards();
  assert.equal(wards.length, 29);

  const totalSeats = wards.reduce((sum, w) => sum + (w.seatCount ?? 4), 0);
  assert.equal(totalSeats, 115);

  const samitis = new Set(wards.map((w) => w.prabhagSamiti).filter(Boolean));
  assert.equal(samitis.size, 9);

  const bundle = getStaticLocationReferenceBundle();
  assert.equal(bundle.wards.length, 29);
  assert.ok(bundle.localities.length > 50);
  assert.ok(bundle.wardLocalityRelations.length > 50);
  assert.equal(getStaticJurisdictions().length, 3);

  const serialized = JSON.stringify(bundle);
  assert.equal(/\bbva\b/i.test(serialized), false);
});
