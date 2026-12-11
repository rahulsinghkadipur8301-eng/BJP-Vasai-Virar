import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BACK_CARD_LEADERS,
  CARD_HEADER_PORTRAIT_BAND,
  FRONT_CARD_LEADERS,
  computeHeaderPortraitFrames
} from './cardPortraitCalibration.ts';

test('Front card specifies 4 leaders in exact left-to-right order with real portraits', () => {
  assert.deepEqual(
    FRONT_CARD_LEADERS.map((l) => l.id),
    ['narendra-modi', 'amit-shah', 'yogi-adityanath', 'devendra-fadnavis']
  );
  for (const leader of FRONT_CARD_LEADERS) {
    assert.ok(leader.imageSrc && leader.imageSrc.startsWith('/images/leaders/'));
  }
});

test('Back card specifies 3 regional leaders in exact left-to-right order with real portraits', () => {
  assert.deepEqual(
    BACK_CARD_LEADERS.map((l) => l.id),
    ['hemant-savara', 'rajan-naik', 'sneha-dube-pandit']
  );
  for (const leader of BACK_CARD_LEADERS) {
    assert.ok(leader.imageSrc && leader.imageSrc.startsWith('/images/leaders/'));
  }
});

test('Front 4 and Back 3 portrait frames have identical width and height and stay within header band', () => {
  const frontFrames = computeHeaderPortraitFrames(4);
  const backFrames = computeHeaderPortraitFrames(3);

  assert.equal(frontFrames.length, 4);
  assert.equal(backFrames.length, 3);

  for (const frame of [...frontFrames, ...backFrames]) {
    assert.equal(frame.width, CARD_HEADER_PORTRAIT_BAND.frameWidth);
    assert.equal(frame.height, CARD_HEADER_PORTRAIT_BAND.frameHeight);
    assert.ok(frame.x >= CARD_HEADER_PORTRAIT_BAND.stripLeft - 1);
    assert.ok(frame.x + frame.width <= CARD_HEADER_PORTRAIT_BAND.stripRight + 1);
  }

  // Verify Back 3 row is horizontally centred relative to Front 4 row
  const frontCenter =
    (frontFrames[0].x + (frontFrames[3].x + frontFrames[3].width)) / 2;
  const backCenter =
    (backFrames[0].x + (backFrames[2].x + backFrames[2].width)) / 2;
  assert.ok(Math.abs(frontCenter - backCenter) <= 1, 'Back 3 portraits should be centred');
});
