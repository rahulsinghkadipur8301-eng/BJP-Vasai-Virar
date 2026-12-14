import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  computeAmbientCardTilt,
  computeCardTilt3D,
  computeLayerParallax,
  computePointerNormalized
} from './heroMotionMath';

test('clamp handles finite bounds and non-finite inputs safely', () => {
  assert.equal(clamp(0.5, -1, 1), 0.5);
  assert.equal(clamp(-5, -1, 1), -1);
  assert.equal(clamp(150, 0, 100), 100);
  assert.equal(clamp(Number.NaN, 0, 100), 0);
});

test('computePointerNormalized maps corners, center, and invalid rects accurately', () => {
  const rect = { left: 100, top: 200, width: 400, height: 200 };

  const center = computePointerNormalized(300, 300, rect);
  assert.equal(center.nx, 0);
  assert.equal(center.ny, 0);
  assert.equal(center.px, 50);
  assert.equal(center.py, 50);
  assert.equal(center.distance, 0);

  const topLeft = computePointerNormalized(100, 200, rect);
  assert.equal(topLeft.nx, -1);
  assert.equal(topLeft.ny, -1);
  assert.equal(topLeft.px, 0);
  assert.equal(topLeft.py, 0);
  assert.ok(topLeft.distance > 0.99 && topLeft.distance <= 1);

  const outsideBottomRight = computePointerNormalized(900, 900, rect);
  assert.equal(outsideBottomRight.nx, 1);
  assert.equal(outsideBottomRight.ny, 1);
  assert.equal(outsideBottomRight.px, 100);
  assert.equal(outsideBottomRight.py, 100);

  const zeroRect = computePointerNormalized(10, 10, { left: 0, top: 0, width: 0, height: 0 });
  assert.deepEqual(zeroRect, { nx: 0, ny: 0, px: 50, py: 50, distance: 0 });
});

test('computeCardTilt3D computes physically intuitive tilt directions and glare angle', () => {
  const rightDown = computeCardTilt3D(1, 1, 10, 6);
  assert.equal(rightDown.rotateX, -10);
  assert.equal(rightDown.rotateY, 10);
  assert.equal(rightDown.translateX, 6);
  assert.equal(rightDown.translateY, 6);
  assert.ok(rightDown.glareAngle >= 0 && rightDown.glareAngle < 360);

  const leftUp = computeCardTilt3D(-1, -1, 10, 6);
  assert.equal(leftUp.rotateX, 10);
  assert.equal(leftUp.rotateY, -10);
  assert.equal(leftUp.translateX, -6);
  assert.equal(leftUp.translateY, -6);

  const center = computeCardTilt3D(0, 0, 10, 6);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);
});

test('computeLayerParallax scales offsets linearly with depthFactor', () => {
  const shallow = computeLayerParallax(1, -1, 0.5);
  const deep = computeLayerParallax(1, -1, 2);
  assert.equal(deep.x, shallow.x * 4);
  assert.equal(deep.y, shallow.y * 4);
});

test('computeAmbientCardTilt gives symmetrical opposite inward bias for left and right hero cards', () => {
  const leftRest = computeAmbientCardTilt(0, 0, 'left');
  const rightRest = computeAmbientCardTilt(0, 0, 'right');
  assert.equal(leftRest.rotateY, -rightRest.rotateY);
  assert.ok(leftRest.rotateY > 0);
  assert.ok(rightRest.rotateY < 0);
});
