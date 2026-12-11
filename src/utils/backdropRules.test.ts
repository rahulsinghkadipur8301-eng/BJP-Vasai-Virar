import test from 'node:test';
import assert from 'node:assert/strict';
import { computeBackdropPlacement, resolveBackdrop3DMode } from './backdropRules';

test('resolveBackdrop3DMode uses sculpted official 3D BJP Lotus logo across mobile and desktop', () => {
  assert.equal(resolveBackdrop3DMode(360), 'mobile-official-lotus');
  assert.equal(resolveBackdrop3DMode(390), 'mobile-official-lotus');
  assert.equal(resolveBackdrop3DMode(767), 'mobile-official-lotus');
  assert.equal(resolveBackdrop3DMode(768), 'desktop-official-lotus');
  assert.equal(resolveBackdrop3DMode(1440), 'desktop-official-lotus');
});

test('computeBackdropPlacement centers official BJP Lotus on mobile and frames it beside Palghar map on desktop', () => {
  const mobile = computeBackdropPlacement(390, 'mobile-official-lotus');
  assert.equal(mobile.x, 0);
  assert.ok(mobile.scale > 0.95);

  const compact = computeBackdropPlacement(340, 'mobile-official-lotus');
  assert.equal(compact.x, 0);
  assert.ok(compact.scale < mobile.scale);

  const desktop = computeBackdropPlacement(1440, 'desktop-official-lotus');
  assert.ok(desktop.x > 2.0);
  assert.ok(desktop.scale >= 1.4);
});
