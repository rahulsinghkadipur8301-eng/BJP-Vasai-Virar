import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampSlideIndex,
  computeSlideProgressPercent,
  resolveNextSlideIndex,
  resolveSwipeDirection,
  shouldSliderAutoplay
} from './sliderRules';

test('resolveNextSlideIndex wraps forward and backward cleanly across bounds', () => {
  assert.equal(resolveNextSlideIndex({ currentIndex: 0, totalSlides: 5, direction: 'next' }), 1);
  assert.equal(resolveNextSlideIndex({ currentIndex: 4, totalSlides: 5, direction: 'next' }), 0);
  assert.equal(resolveNextSlideIndex({ currentIndex: 0, totalSlides: 5, direction: 'prev' }), 4);
  assert.equal(resolveNextSlideIndex({ currentIndex: 2, totalSlides: 5, direction: 'prev' }), 1);
  assert.equal(resolveNextSlideIndex({ currentIndex: 0, totalSlides: 1, direction: 'next' }), 0);
});

test('clampSlideIndex guards out-of-range and non-finite indices', () => {
  assert.equal(clampSlideIndex(-3, 4), 0);
  assert.equal(clampSlideIndex(9, 4), 3);
  assert.equal(clampSlideIndex(Number.NaN, 4), 0);
  assert.equal(clampSlideIndex(2, 0), 0);
});

test('resolveSwipeDirection distinguishes horizontal swipes from vertical scrolling', () => {
  assert.equal(resolveSwipeDirection({ deltaX: -65, deltaY: 12 }), 'next');
  assert.equal(resolveSwipeDirection({ deltaX: 70, deltaY: -10 }), 'prev');
  assert.equal(resolveSwipeDirection({ deltaX: -20, deltaY: 5 }), null);
  assert.equal(resolveSwipeDirection({ deltaX: -50, deltaY: 75 }), null);
});

test('shouldSliderAutoplay pauses on reduced motion, hover, focus, hidden tab, or manual pause', () => {
  const base = {
    totalSlides: 4,
    prefersReducedMotion: false,
    isUserPaused: false,
    isHovered: false,
    isFocusWithin: false,
    isDocumentHidden: false,
    autoPlayMs: 6500
  };
  assert.equal(shouldSliderAutoplay(base), true);
  assert.equal(shouldSliderAutoplay({ ...base, totalSlides: 1 }), false);
  assert.equal(shouldSliderAutoplay({ ...base, prefersReducedMotion: true }), false);
  assert.equal(shouldSliderAutoplay({ ...base, isUserPaused: true }), false);
  assert.equal(shouldSliderAutoplay({ ...base, isHovered: true }), false);
  assert.equal(shouldSliderAutoplay({ ...base, isFocusWithin: true }), false);
  assert.equal(shouldSliderAutoplay({ ...base, isDocumentHidden: true }), false);
  assert.equal(shouldSliderAutoplay({ ...base, autoPlayMs: 500 }), false);
});

test('computeSlideProgressPercent maps active slide index to 0-100 range', () => {
  assert.equal(computeSlideProgressPercent(0, 4), 25);
  assert.equal(computeSlideProgressPercent(3, 4), 100);
  assert.equal(computeSlideProgressPercent(0, 0), 0);
});
