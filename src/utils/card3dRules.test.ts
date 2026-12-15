import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CARD_3D_ASPECT,
  CARD_3D_HEIGHT,
  CARD_3D_MAX_PITCH_RAD,
  CARD_3D_TEXTURE_HEIGHT,
  CARD_3D_TEXTURE_WIDTH,
  CARD_3D_WIDTH,
  applyCardDragDelta,
  clampCardPitch,
  computeCardFlipTargetYaw,
  computeCardShowcaseSpinYaw,
  getCardFacingSide,
  resolveCard3DPixelRatio,
  resolveCard3DTextureDimensions
} from './card3dRules';

test('3D card world & 4K texture dimensions match ISO CR80 aspect ratio', () => {
  const worldAspect = CARD_3D_WIDTH / CARD_3D_HEIGHT;
  assert.ok(Math.abs(worldAspect - CARD_3D_ASPECT) < 0.001);

  assert.equal(CARD_3D_TEXTURE_WIDTH, 3840);
  const texAspect = CARD_3D_TEXTURE_WIDTH / CARD_3D_TEXTURE_HEIGHT;
  assert.ok(Math.abs(texAspect - CARD_3D_ASPECT) < 0.005);

  const gpu4k = resolveCard3DTextureDimensions(4096, false);
  assert.equal(gpu4k.width, 3840);
  assert.equal(gpu4k.tier, '4k');

  const swFallback = resolveCard3DTextureDimensions(4096, true);
  assert.equal(swFallback.width, 2048);
  assert.equal(swFallback.tier, '2k');

  assert.equal(resolveCard3DPixelRatio(3, false), 3);
  assert.equal(resolveCard3DPixelRatio(4, false), 3);
  assert.equal(resolveCard3DPixelRatio(3, true), 1.5);
});

test('clampCardPitch clamps vertical tilt cleanly and guards non-finite inputs', () => {
  assert.equal(clampCardPitch(5), CARD_3D_MAX_PITCH_RAD);
  assert.equal(clampCardPitch(-5), -CARD_3D_MAX_PITCH_RAD);
  assert.equal(clampCardPitch(0.25), 0.25);
  assert.ok(Number.isFinite(clampCardPitch(Number.NaN)));
});

test('applyCardDragDelta allows unconstrained 360° horizontal yaw while clamping pitch', () => {
  const step1 = applyCardDragDelta(0, 0, 800, 500);
  assert.ok(step1.yaw > Math.PI * 2, 'large horizontal drag should rotate past 360°');
  assert.equal(step1.pitch, CARD_3D_MAX_PITCH_RAD);

  const step2 = applyCardDragDelta(step1.yaw, step1.pitch, -1600, -1000);
  assert.ok(step2.yaw < 0, 'reverse drag should allow negative yaw cleanly');
  assert.equal(step2.pitch, -CARD_3D_MAX_PITCH_RAD);
});

test('getCardFacingSide detects front and back across full 360° rotations', () => {
  assert.equal(getCardFacingSide(0), 'front');
  assert.equal(getCardFacingSide(0.4), 'front');
  assert.equal(getCardFacingSide(Math.PI), 'back');
  assert.equal(getCardFacingSide(-Math.PI), 'back');
  assert.equal(getCardFacingSide(Math.PI * 2), 'front');
  assert.equal(getCardFacingSide(Math.PI * 3), 'back');
});

test('computeCardFlipTargetYaw smoothly switches between front and back', () => {
  const toBack = computeCardFlipTargetYaw(0.1);
  assert.equal(getCardFacingSide(toBack), 'back');
  assert.ok(Math.abs(toBack - Math.PI) < 0.001);

  const backToFront = computeCardFlipTargetYaw(toBack);
  assert.equal(getCardFacingSide(backToFront), 'front');

  const explicitFront = computeCardFlipTargetYaw(Math.PI * 3 + 0.2, 'front');
  assert.equal(getCardFacingSide(explicitFront), 'front');
});

test('computeCardShowcaseSpinYaw adds a full 360° (2π) flourish', () => {
  const start = 0.35;
  const end = computeCardShowcaseSpinYaw(start);
  assert.ok(Math.abs(end - start - Math.PI * 2) < 1e-9);
  assert.equal(getCardFacingSide(end), getCardFacingSide(start));
});
