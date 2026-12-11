import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDragTransform,
  computeStackSlotTransform,
  computeThrowExitTransform,
  cycleDeckIndex,
  shouldThrowDeckCard
} from './throwableDeckMath';

test('Stack slots offset successive sleeves across, up, down in scale, and in rotation', () => {
  const top = computeStackSlotTransform(0, 5);
  const second = computeStackSlotTransform(1, 5);
  const third = computeStackSlotTransform(2, 5);

  assert.equal(top.translateX, 0);
  assert.equal(top.translateY, 0);
  assert.equal(top.scale, 1);
  assert.equal(top.rotateDeg, 0);

  assert.ok(second.translateX > top.translateX);
  assert.ok(second.translateY < top.translateY);
  assert.ok(second.scale < top.scale);
  assert.notEqual(second.rotateDeg, 0);
  assert.ok(third.scale < second.scale);
  assert.ok(top.zIndex > second.zIndex && second.zIndex > third.zIndex);
});

test('Pointer drag applies proportional rotation and slight scale up; throw fires past ~10% deck width', () => {
  const drag = computeDragTransform(80, 10, 400);
  assert.equal(drag.translateX, 80);
  assert.ok(drag.rotateDeg > 0);
  assert.equal(drag.scale, 1.02);

  assert.deepEqual(shouldThrowDeckCard(30, 400), { shouldThrow: false, direction: 0 });
  assert.deepEqual(shouldThrowDeckCard(42, 400), { shouldThrow: true, direction: 1 });
  assert.deepEqual(shouldThrowDeckCard(-45, 400), { shouldThrow: true, direction: -1 });

  const exitRight = computeThrowExitTransform(1, 400);
  assert.ok(exitRight.translateX > 400);
  assert.ok(exitRight.translateY < 0, 'throw exit should lift slightly');
  assert.ok(exitRight.rotateDeg > 0);
});

test('Cyclic deck indexing wraps cleanly in both directions for keyboard & pointer throws', () => {
  assert.equal(cycleDeckIndex(0, 1, 5), 1);
  assert.equal(cycleDeckIndex(4, 1, 5), 0);
  assert.equal(cycleDeckIndex(0, -1, 5), 4);
});
