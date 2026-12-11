export type Backdrop3DMode = 'mobile-official-lotus' | 'desktop-petal-lotus';

/**
 * Selects the 3D backdrop geometry mode by viewport width:
 * - Mobile (< 768px): Sculpted two-sided 3D official BJP Lotus logo centered in motion.
 * - Desktop (>= 768px): Sculpted architectural petal lotus alongside the Palghar 3D map.
 */
export function resolveBackdrop3DMode(viewportWidth: number): Backdrop3DMode {
  return viewportWidth < 768 ? 'mobile-official-lotus' : 'desktop-petal-lotus';
}

export interface BackdropPlacement {
  x: number;
  y: number;
  scale: number;
}

export function computeBackdropPlacement(
  viewportWidth: number,
  mode: Backdrop3DMode
): BackdropPlacement {
  if (mode === 'mobile-official-lotus') {
    const compactPhone = viewportWidth < 380;
    return {
      x: 0,
      y: 0.08,
      scale: compactPhone ? 0.92 : 1.04
    };
  }
  return {
    x: 2.25,
    y: 0.2,
    scale: 1.08
  };
}
