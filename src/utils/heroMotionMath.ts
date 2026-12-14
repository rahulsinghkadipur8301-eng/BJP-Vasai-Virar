export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface NormalizedPointer {
  /** Normalized X coordinate in [-1, 1] relative to element center */
  nx: number;
  /** Normalized Y coordinate in [-1, 1] relative to element center */
  ny: number;
  /** Percentage X coordinate in [0, 100] from left edge */
  px: number;
  /** Percentage Y coordinate in [0, 100] from top edge */
  py: number;
  /** Radial distance from center in [0, 1] */
  distance: number;
}

export interface CardTiltTransform {
  rotateX: number;
  rotateY: number;
  translateX: number;
  translateY: number;
  glareAngle: number;
}

export interface LayerParallaxOffset {
  x: number;
  y: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Converts viewport pointer coordinates into clamped normalized [-1, 1] and percentage [0, 100]
 * coordinates relative to a bounding rectangle.
 */
export function computePointerNormalized(
  clientX: number,
  clientY: number,
  rect: RectLike
): NormalizedPointer {
  if (rect.width <= 0 || rect.height <= 0) {
    return { nx: 0, ny: 0, px: 50, py: 50, distance: 0 };
  }

  const ratioX = clamp((clientX - rect.left) / rect.width, 0, 1);
  const ratioY = clamp((clientY - rect.top) / rect.height, 0, 1);

  const nx = ratioX * 2 - 1;
  const ny = ratioY * 2 - 1;
  const distance = clamp(Math.hypot(nx, ny) / Math.SQRT2, 0, 1);

  return {
    nx,
    ny,
    px: ratioX * 100,
    py: ratioY * 100,
    distance
  };
}

/**
 * Computes physical 3D tilt and magnetic micro-translation for a motion card.
 * Moving pointer right (+nx) tilts right side forward (positive rotateY).
 * Moving pointer down (+ny) tilts bottom forward (negative rotateX).
 */
export function computeCardTilt3D(
  nx: number,
  ny: number,
  maxTiltDeg = 9.5,
  maxShiftPx = 6
): CardTiltTransform {
  const safeNx = clamp(nx, -1, 1);
  const safeNy = clamp(ny, -1, 1);

  const rotateX = Number((-safeNy * maxTiltDeg).toFixed(3));
  const rotateY = Number((safeNx * maxTiltDeg).toFixed(3));
  const translateX = Number((safeNx * maxShiftPx).toFixed(3));
  const translateY = Number((safeNy * maxShiftPx).toFixed(3));

  // Angle in degrees for directional specular sheen (0-360)
  const rad = Math.atan2(safeNy, safeNx);
  const glareAngle = Number((((rad * 180) / Math.PI + 450) % 360).toFixed(2));

  return {
    rotateX,
    rotateY,
    translateX,
    translateY,
    glareAngle
  };
}

/**
 * Computes subtle multi-layer inner parallax offsets so headings, accent bars, and body text
 * float at distinct Z-depths during card movement.
 */
export function computeLayerParallax(
  nx: number,
  ny: number,
  depthFactor = 1
): LayerParallaxOffset {
  const safeNx = clamp(nx, -1, 1);
  const safeNy = clamp(ny, -1, 1);
  return {
    x: Number((safeNx * 5.5 * depthFactor).toFixed(3)),
    y: Number((safeNy * 4.5 * depthFactor).toFixed(3))
  };
}

/**
 * Computes subtle ambient parallax from hero-level pointer position so cards gently breathe
 * and orient toward the cursor even before direct hover.
 */
export function computeAmbientCardTilt(
  heroNx: number,
  heroNy: number,
  side: 'left' | 'right'
): { rotateX: number; rotateY: number; translateX: number; translateY: number } {
  const safeNx = clamp(heroNx, -1, 1);
  const safeNy = clamp(heroNy, -1, 1);
  const restBiasY = side === 'left' ? 1.8 : -1.8;

  return {
    rotateX: Number((-safeNy * 2.8).toFixed(3)),
    rotateY: Number((restBiasY + safeNx * 3.4).toFixed(3)),
    translateX: Number((safeNx * 4).toFixed(3)),
    translateY: Number((safeNy * 3).toFixed(3))
  };
}
