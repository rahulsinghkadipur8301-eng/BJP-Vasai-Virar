/**
 * Shared portrait framing & geometry calibration for the BJP Vasai-Virar Local Membership Card.
 * Guarantees IDENTICAL frameless portrait dimensions across Front (4 portraits, L->R)
 * and Back (3 centred portraits, L->R) with ZERO gaps, ZERO boxes, and ZERO nameplates
 * in Live HTML Preview, Saved Card, and 600 DPI Canvas/PDF exports (CR80 85.60mm x 53.98mm).
 */

export interface CardLeaderPortraitSpec {
  id: string;
  nameEn: string;
  shortLabelEn: string;
  roleShortEn: string;
  initials: string;
  imageSrc: string | null;
  /** Portrait crop focal X (0..1) and Y (0..1) so every leader's eyes align consistently */
  focalX: number;
  focalY: number;
  zoom: number;
}

export interface PortraitFrameRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const CARD_HEADER_PORTRAIT_BAND = {
  /** Logical 1080x681 card coordinates: zero gap, zero nameplate height, identical size Front & Back */
  stripLeft: 668,
  stripRight: 1052,
  stripTop: 18,
  frameWidth: 94,
  frameHeight: 152,
  gap: 0,
  labelHeight: 0
} as const;

/**
 * Exact 4 Front Leadership Portraits (Left -> Right, zero gap, portraits only):
 * 1. Narendra Modi, 2. Amit Shah, 3. Yogi Adityanath, 4. Devendra Fadnavis
 */
export const FRONT_CARD_LEADERS: readonly CardLeaderPortraitSpec[] = [
  {
    id: 'narendra-modi',
    nameEn: 'Narendra Modi',
    shortLabelEn: 'Narendra Modi',
    roleShortEn: 'Prime Minister',
    initials: 'NM',
    imageSrc: '/images/leaders/modi_ji.png',
    focalX: 0.5,
    focalY: 0.1,
    zoom: 1.06
  },
  {
    id: 'amit-shah',
    nameEn: 'Amit Shah',
    shortLabelEn: 'Amit Shah',
    roleShortEn: 'Home Minister',
    initials: 'AS',
    imageSrc: '/images/leaders/amit_shah.png',
    focalX: 0.5,
    focalY: 0.12,
    zoom: 1.26
  },
  {
    id: 'yogi-adityanath',
    nameEn: 'Yogi Adityanath',
    shortLabelEn: 'Yogi Adityanath',
    roleShortEn: 'CM Uttar Pradesh',
    initials: 'YA',
    imageSrc: '/images/leaders/yogi_adityanath.png',
    focalX: 0.5,
    focalY: 0.1,
    zoom: 1.18
  },
  {
    id: 'devendra-fadnavis',
    nameEn: 'Devendra Fadnavis',
    shortLabelEn: 'Devendra Fadnavis',
    roleShortEn: 'CM Maharashtra',
    initials: 'DF',
    imageSrc: '/images/leaders/devendra_fadnavis.png',
    focalX: 0.5,
    focalY: 0.1,
    zoom: 1.06
  }
];

/**
 * Exact 3 Back Regional Leadership Portraits (Left -> Right, Centred, zero gap, portraits only):
 * 1. Dr. Hemant Vishnu Savara, 2. Rajan Naik, 3. Sneha Dube Pandit
 */
export const BACK_CARD_LEADERS: readonly CardLeaderPortraitSpec[] = [
  {
    id: 'hemant-savara',
    nameEn: 'Dr. Hemant Vishnu Savara',
    shortLabelEn: 'Dr. Hemant Savara',
    roleShortEn: 'MP · 22-Palghar',
    initials: 'HS',
    imageSrc: '/images/leaders/hemant_savara_portrait.png',
    focalX: 0.5,
    focalY: 0.1,
    zoom: 1.06
  },
  {
    id: 'rajan-naik',
    nameEn: 'Rajan Balkrishna Naik',
    shortLabelEn: 'Rajan Balkrishna Naik',
    roleShortEn: '132-Nalasopara',
    initials: 'RN',
    imageSrc: '/images/leaders/rajan_naik.png',
    focalX: 0.5,
    focalY: 0.12,
    zoom: 1.14
  },
  {
    id: 'sneha-dube-pandit',
    nameEn: 'Sneha Dube Pandit',
    shortLabelEn: 'Sneha Dube Pandit',
    roleShortEn: '133-Vasai',
    initials: 'SP',
    imageSrc: '/images/leaders/sneha_dube_pandit.png',
    focalX: 0.5,
    focalY: 0.1,
    zoom: 1.06
  }
];

/**
 * Computes exact pixel-aligned portrait frame rectangles inside the card header band.
 * Both 4-portrait (Front) and 3-portrait (Back) rows share IDENTICAL frameWidth x frameHeight
 * with ZERO spacing (gap = 0), and the 3-portrait Back row is mathematically centred within
 * the exact same horizontal band.
 */
export function computeHeaderPortraitFrames(count: 3 | 4): PortraitFrameRect[] {
  const { stripLeft, stripRight, stripTop, frameWidth, frameHeight, gap } =
    CARD_HEADER_PORTRAIT_BAND;
  const bandWidth = stripRight - stripLeft;
  const totalWidth = count * frameWidth + (count - 1) * gap;
  const startX = Math.round(stripLeft + (bandWidth - totalWidth) / 2);

  return Array.from({ length: count }, (_, idx) => ({
    x: startX + idx * (frameWidth + gap),
    y: stripTop,
    width: frameWidth,
    height: frameHeight
  }));
}
