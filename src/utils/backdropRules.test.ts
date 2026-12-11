import test from 'node:test';
import assert from 'node:assert/strict';
import { computeBackdropPlacement, resolveBackdrop3DMode } from './backdropRules';

test('resolveBackdrop3DMode picks official 3D BJP Lotus logo on mobile and petal lotus on desktop', () => {
  assert.equal(resolveBackdrop3DMode(360), 'mobile-official-lotus');
  assert.equal(resolveBackdrop3DMode(390), 'mobile-official-lotus');
  assert.equal(resolveBackdrop3DMode(767), 'mobile-official-lotus');
  assert.equal(resolveBackdrop3DMode(768), 'desktop-petal-lotus');
  assert.equal(resolveBackdrop3DMode(1440), 'desktop-petal-lotus');
});

test('computeBackdropPlacement centers official BJP Lotus on mobile and offsets desktop backdrop right', () => {
  const mobile = computeBackdropPlacement(390, 'mobile-official-lotus');
  assert.equal(mobile.x, 0);
  assert.ok(mobile.scale > 0.95);

  const compact = computeBackdropPlacement(340, 'mobile-official-lotus');
  assert.equal(compact.x, 0);
  assert.ok(compact.scale < mobile.scale);

  const desktop = computeBackdropPlacement(1440, 'desktop-petal-lotus');
  assert.ok(desktop.x > 1.5);
  assert.ok(desktop.scale >= 1);
});
