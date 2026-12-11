export const DECK_THROW_THRESHOLD_RATIO = 0.1;

export interface DeckCardRestTransform {
  translateX: number;
  translateY: number;
  scale: number;
  rotateDeg: number;
  opacity: number;
  zIndex: number;
}

export interface DeckDragTransform {
  translateX: number;
  translateY: number;
  rotateDeg: number;
  scale: number;
}

export interface DeckThrowDecision {
  shouldThrow: boolean;
  direction: -1 | 0 | 1;
}

/**
 * Computes physical resting stack offset for each visible sleeve (0 = top card).
 * Offsets each successive sleeve slightly across, up, down in scale, and in rotation
 * so the stack reads as physical tactile sleeves.
 */
export function computeStackSlotTransform(
  stackPosition: number,
  totalCards: number
): DeckCardRestTransform {
  const clampedPos = Math.max(0, stackPosition);
  const rotationSign = clampedPos % 2 === 1 ? 1 : -1;
  const rotateDeg = clampedPos === 0 ? 0 : rotationSign * Math.min(5.2, clampedPos * 1.9);
  const translateX = clampedPos === 0 ? 0 : clampedPos * 10;
  const translateY = clampedPos === 0 ? 0 : -clampedPos * 8;
  const scale = Math.max(0.84, 1 - clampedPos * 0.038);
  const opacity = clampedPos > 3 ? 0 : Math.max(0.45, 1 - clampedPos * 0.14);

  return {
    translateX,
    translateY,
    scale,
    rotateDeg,
    opacity,
    zIndex: Math.max(1, totalCards - clampedPos)
  };
}

/**
 * Tracks active pointer drag on the top sleeve with rotation proportional to horizontal distance
 * and a slight scale up (1.02) so the card feels lifted off the stack.
 */
export function computeDragTransform(
  dx: number,
  dy: number,
  deckWidth: number
): DeckDragTransform {
  const safeWidth = Math.max(180, deckWidth);
  const ratio = Math.max(-1.4, Math.min(1.4, dx / safeWidth));
  return {
    translateX: dx,
    translateY: dy * 0.35,
    rotateDeg: ratio * 18,
    scale: 1.02
  };
}

/**
 * Determines whether pointer release crossed the ~10% deck-width throw threshold.
 */
export function shouldThrowDeckCard(dx: number, deckWidth: number): DeckThrowDecision {
  const threshold = Math.max(24, deckWidth * DECK_THROW_THRESHOLD_RATIO);
  if (Math.abs(dx) >= threshold) {
    return {
      shouldThrow: true,
      direction: dx >= 0 ? 1 : -1
    };
  }
  return { shouldThrow: false, direction: 0 };
}

/**
 * Computes the exit trajectory when a card is thrown aside across the deck's width
 * with a subtle upward lift and roll in the direction of travel.
 */
export function computeThrowExitTransform(
  direction: -1 | 1,
  deckWidth: number
): DeckDragTransform {
  const safeWidth = Math.max(240, deckWidth);
  return {
    translateX: direction * safeWidth * 1.28,
    translateY: -28,
    rotateDeg: direction * 20,
    scale: 0.98
  };
}

/**
 * Pure cyclic index helper used for pointer throws and keyboard ArrowLeft / ArrowRight navigation.
 */
export function cycleDeckIndex(currentIndex: number, delta: number, length: number): number {
  if (length <= 0) return 0;
  return (((currentIndex + delta) % length) + length) % length;
}
