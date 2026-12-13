import { CARD_HEIGHT_MM, CARD_WIDTH_MM, type CardSide } from './membershipRules';

/**
 * ISO/IEC 7810 ID-1 (CR80) aspect ratio & world-space dimensions for the 3D card mesh.
 */
export const CARD_3D_ASPECT = CARD_WIDTH_MM / CARD_HEIGHT_MM; // ~1.58577
export const CARD_3D_WIDTH = 3.56;
export const CARD_3D_HEIGHT = CARD_3D_WIDTH / CARD_3D_ASPECT; // ~2.24496
export const CARD_3D_DEPTH = 0.082;
export const CARD_3D_BEVEL = 0.018;
export const CARD_3D_CORNER_RADIUS = 0.145;

/**
 * High-resolution offscreen canvas texture dimensions preserving exact CR80 aspect.
 */
export const CARD_3D_TEXTURE_WIDTH = 1280;
export const CARD_3D_TEXTURE_HEIGHT = Math.round(CARD_3D_TEXTURE_WIDTH / CARD_3D_ASPECT); // 807

/**
 * Rotation limits and interaction sensitivities matching Lotus3D ergonomics.
 */
export const CARD_3D_MAX_PITCH_RAD = 0.56;
export const CARD_3D_DEFAULT_PITCH_RAD = 0.08;
export const CARD_3D_DEFAULT_YAW_RAD = -0.18;
export const CARD_3D_AUTO_SPIN_SPEED_RAD_S = 0.58;
export const CARD_3D_DRAG_YAW_SENSITIVITY = 0.0105;
export const CARD_3D_DRAG_PITCH_SENSITIVITY = 0.0072;

export function clampCardPitch(pitchRad: number): number {
  if (!Number.isFinite(pitchRad)) return CARD_3D_DEFAULT_PITCH_RAD;
  return Math.max(-CARD_3D_MAX_PITCH_RAD, Math.min(CARD_3D_MAX_PITCH_RAD, pitchRad));
}

export function applyCardDragDelta(
  currentYaw: number,
  currentPitch: number,
  deltaX: number,
  deltaY: number
): { yaw: number; pitch: number } {
  return {
    yaw: currentYaw + deltaX * CARD_3D_DRAG_YAW_SENSITIVITY,
    pitch: clampCardPitch(currentPitch + deltaY * CARD_3D_DRAG_PITCH_SENSITIVITY)
  };
}

/**
 * Returns which physical side of the card is currently facing the viewer camera.
 * Front face points toward +Z at yaw = 0 (mod 2π); back face points toward +Z at yaw = π (mod 2π).
 */
export function getCardFacingSide(yawRad: number): CardSide {
  if (!Number.isFinite(yawRad)) return 'front';
  return Math.cos(yawRad) >= 0 ? 'front' : 'back';
}

/**
 * Computes a smooth target Y angle that rotates the card to the requested side
 * (or flips 180° to the opposite side) along the shortest forward angular step.
 */
export function computeCardFlipTargetYaw(currentYaw: number, targetSide?: CardSide): number {
  const desiredSide: CardSide =
    targetSide ?? (getCardFacingSide(currentYaw) === 'front' ? 'back' : 'front');
  const desiredMod = desiredSide === 'front' ? 0 : Math.PI;
  const twoPi = Math.PI * 2;
  const currentMod = ((currentYaw % twoPi) + twoPi) % twoPi;
  let delta = desiredMod - currentMod;
  if (delta <= -Math.PI) delta += twoPi;
  if (delta > Math.PI) delta -= twoPi;
  // When already near the exact side but user requested a toggle, guarantee a crisp 180° flip
  if (Math.abs(delta) < 0.05 && !targetSide) {
    delta += Math.PI;
  }
  return currentYaw + delta;
}

/**
 * Computes a full 360° celebratory showcase spin target from the current yaw.
 */
export function computeCardShowcaseSpinYaw(currentYaw: number): number {
  return currentYaw + Math.PI * 2;
}
