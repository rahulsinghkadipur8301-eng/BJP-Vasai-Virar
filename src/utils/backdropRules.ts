export type Backdrop3DMode = 'mobile-official-lotus' | 'desktop-official-lotus';

/**
 * Selects the 3D backdrop placement mode by viewport width:
 * Both mobile and desktop render the sculpted two-sided 3D moving official BJP Lotus logo —
 * centered on mobile (< 768px) and harmoniously framed alongside the Palghar 3D map on desktop (>= 768px).
 */
export function resolveBackdrop3DMode(viewportWidth: number): Backdrop3DMode {
  return viewportWidth < 768 ? 'mobile-official-lotus' : 'desktop-official-lotus';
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
  const wideDesktop = viewportWidth >= 1280;
  return {
    x: wideDesktop ? 2.45 : 1.95,
    y: 0.14,
    scale: wideDesktop ? 1.52 : 1.32
  };
}
