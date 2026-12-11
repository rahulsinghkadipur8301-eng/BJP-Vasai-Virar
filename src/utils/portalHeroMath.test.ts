import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PORTAL_HERO_LEADERS,
  SECTION_2_PARTY_LEADERS,
  computePortalHeroState,
  computePortalScrollProgress
} from './portalHeroMath';

test('Portal hero starts CLOSED at scroll 0 and opens reversibly past 100% width on scroll', () => {
  const closed = computePortalHeroState(0);
  assert.equal(closed.panelLeftXPercent, 0);
  assert.equal(closed.panelRightXPercent, 0);
  assert.equal(closed.titleScale, 1);
  assert.equal(closed.titleLeftXPercent, 0);
  assert.equal(closed.titleRightXPercent, 0);
  assert.equal(closed.duotoneOpacity, 0);
  assert.equal(closed.isPortalOpen, false);

  const mid = computePortalHeroState(0.325);
  // Signature move: grows in scale while simultaneously tightening letter-spacing & splitting halves
  assert.ok(mid.titleScale > closed.titleScale, 'title must scale UP as scroll progresses');
  assert.ok(
    mid.titleLetterSpacingEm < closed.titleLetterSpacingEm,
    'title tracking must tighten simultaneously as it scales up'
  );
  assert.ok(mid.titleLeftXPercent < -20 && mid.titleRightXPercent > 20);
  assert.ok(mid.panelLeftXPercent <= -50 && mid.panelRightXPercent >= 50);
  assert.ok(mid.duotoneOpacity > 0 && mid.duotoneOpacity <= 0.14);
  assert.ok(mid.backdropScale < closed.backdropScale);

  const open = computePortalHeroState(0.7);
  assert.ok(open.panelLeftXPercent <= -100, 'left panel must clear the frame past 100%');
  assert.ok(open.panelRightXPercent >= 100, 'right panel must clear the frame past 100%');
  assert.equal(open.backdropScale, 1);
  assert.equal(open.isPortalOpen, true);
});

test('Portal hero moves panels well over 100px across the first 700px of scroll', () => {
  const viewportHeight = 900;
  const heroHeight = viewportHeight * 2.5; // 2250px
  const viewportWidth = 1440;
  const panelWidthPx = viewportWidth * 0.51; // ~734px

  const p0 = computePortalScrollProgress(0, heroHeight, viewportHeight);
  const p700 = computePortalScrollProgress(-700, heroHeight, viewportHeight);

  const state0 = computePortalHeroState(p0);
  const state700 = computePortalHeroState(p700);
  const travelPx = Math.abs(state700.panelRightXPercent - state0.panelRightXPercent) * 0.01 * panelWidthPx;

  assert.ok(travelPx > 400, `Expected >100px panel travel in first 700px of scroll, got ${travelPx.toFixed(1)}px`);
});

test('Portal hero leader sequence matches exact user order: Modi -> Amit Shah -> Yogi -> Hemant Savara -> Rajan Naik -> Sneha Dube', () => {
  assert.deepEqual(
    PORTAL_HERO_LEADERS.map((l) => l.id),
    [
      'narendra-modi',
      'amit-shah',
      'yogi-adityanath',
      'hemant-savara',
      'rajan-naik',
      'sneha-dube-pandit'
    ]
  );
});

test('Section 2 party leadership order matches exact user hierarchy: Modi -> Amit Shah -> Nitin Nabin -> Hemant Savara -> Rajan Naik -> Sneha Dube', () => {
  assert.deepEqual(
    SECTION_2_PARTY_LEADERS.map((l) => l.id),
    [
      'narendra-modi',
      'amit-shah',
      'nitin-nabin',
      'hemant-savara',
      'rajan-naik',
      'sneha-dube-pandit'
    ]
  );
  assert.deepEqual(
    SECTION_2_PARTY_LEADERS.map((l) => l.group),
    ['national', 'national', 'national', 'elected', 'elected', 'elected']
  );
});
