export type CardLanguage = 'mr' | 'en' | 'hi';
export type CardSide = 'front' | 'back';
export type CardFocusField =
  | 'photo'
  | 'fullName'
  | 'bloodGroup'
  | 'stationTown'
  | 'assemblyConstituency'
  | 'locality'
  | 'ward'
  | 'dateOfBirth'
  | 'address';
export type MembershipRecordState = 'draft' | 'saving' | 'saved' | 'error';

// Exact ISO/IEC 7810 ID-1 (CR80) physical membership card dimensions — NO approximation
export const CARD_WIDTH_MM = 85.6; // Exact 85.60 mm (8.56 cm)
export const CARD_HEIGHT_MM = 53.98; // Exact 53.98 mm (5.398 cm ≈ 5.4 cm)
export const CARD_WIDTH_CM = 8.56;
export const CARD_HEIGHT_CM = 5.398;
export const CARD_WIDTH_INCHES = CARD_WIDTH_MM / 25.4; // 3.37007874... in (3.37 in)
export const CARD_HEIGHT_INCHES = CARD_HEIGHT_MM / 25.4; // 2.12519685... in (2.13 in)
export const CARD_PDF_WIDTH_PT = (CARD_WIDTH_MM * 72) / 25.4; // 242.64566929... pt
export const CARD_PDF_HEIGHT_PT = (CARD_HEIGHT_MM * 72) / 25.4; // 153.01417323... pt
export const CARD_EXPORT_DPI = 600;
export const CARD_EXPORT_PIXELS_PER_METER = Math.round(CARD_EXPORT_DPI / 0.0254); // 23622 px/m (exact 600 DPI)
export const CARD_LOGICAL_WIDTH = 1080; // Matches ISO ID-1 85.60 : 53.98 aspect ratio (1.5859 vs 1.5858)
export const CARD_LOGICAL_HEIGHT = 681;
export const CARD_EXPORT_PNG_WIDTH = Math.round(
  (CARD_WIDTH_MM / 1000) * CARD_EXPORT_PIXELS_PER_METER
); // 2022 px @ 600 DPI = 85.60 mm
export const CARD_EXPORT_PNG_HEIGHT = Math.round(
  (CARD_HEIGHT_MM / 1000) * CARD_EXPORT_PIXELS_PER_METER
); // 1275 px @ 600 DPI = 53.98 mm

export const PARTY_TAGLINE_MR = 'सबका साथ · सबका विकास · सबका विश्वास · सबका प्रयास';
export const PARTY_TAGLINE_EN = 'Sabka Saath · Sabka Vikas · Sabka Vishwas · Sabka Prayas';
export const PARTY_TAGLINE_HI = 'सबका साथ · सबका विकास · सबका विश्वास · सबका प्रयास';
export const APPA_REVERSE_LINE_MR = 'भाजप वसई-विरार जिल्हा संघटना · पालघर';
export const SAMPLE_WATERMARK_EN = 'BJP VASAI-VIRAR LOCAL ORGANISATIONAL CARD';
export const SAMPLE_WATERMARK_MR = 'भाजप वसई-विरार स्थानिक संघटना ओळखपत्र';
export const SAMPLE_WATERMARK_HI = 'भाजपा वसई-विरार स्थानीय संगठन पहचान पत्र';
export const OFFICIAL_BJP_MEMBERSHIP_URL = 'https://www.bjp.org/';
export const REGION_LINE_MR = 'वसई · विरार · नालासोपारा · नायगाव · पालघर';
export const REGION_LINE_EN = 'Vasai · Virar · Nalasopara · Naigaon · Palghar';
export const DEMO_REFERENCE_PREFIX = 'BJPVV-';

export function generateDemoReferenceCode(seedInput?: string): string {
  const seed = (seedInput || '').trim();
  if (!seed) return 'BJPVV-00001';
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const num = (hash % 89999) + 10000;
  return `BJPVV-${num}`;
}

export function getSampleWatermarkText(lang: CardLanguage): string {
  if (lang === 'mr') return SAMPLE_WATERMARK_MR;
  if (lang === 'hi') return SAMPLE_WATERMARK_HI;
  return SAMPLE_WATERMARK_EN;
}

export const MEMBERSHIP_TAB_LABELS: Record<
  CardLanguage,
  { register: string; lookup: string }
> = {
  en: {
    register: 'Apply for membership',
    lookup: 'Scan & Find Card'
  },
  mr: {
    register: 'सदस्यत्वासाठी अर्ज करा',
    lookup: 'कार्ड स्कॅन करा / शोधा'
  },
  hi: {
    register: 'सदस्यता के लिए आवेदन करें',
    lookup: 'कार्ड स्कैन करें / खोजें'
  }
};

// Crockford Base32 alphabet (excludes ambiguous I, L, O, U)
export const CROCKFORD_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

// BJP Vasai-Virar local codes (BJPVV-XXXXX) + backward-compatible BVA-XXXXX/XXX/XXXX formats
export const BVA_SHORT_5_CODE_REGEX = /^(?:BJPVV|BVA)-[0-9A-HJKMNP-TV-Z]{5}$/; // Members & Ward Representatives
export const BVA_NAMED_3_CODE_REGEX = /^(?:BJPVV|BVA)-[0-9A-HJKMNP-TV-Z]{3}$/; // Admin Named Individual (3 chars, capacity 32,768)
export const BVA_NAMED_4_CODE_REGEX = /^(?:BJPVV|BVA)-[0-9A-HJKMNP-TV-Z]{4}$/; // Admin Named Individual (4 chars, capacity 1,048,576)

// Legacy formats preserved strictly for backward-compatible lookup & attribution
export const LEGACY_MEMBERSHIP_CODE_REGEX =
  /^(?:BJPVV|BVA)-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/;
export const LEGACY_REPRESENTATIVE_CODE_REGEX = /^W\d{3}-[0-9A-HJKMNP-TV-Z]{4,6}$/;

// Exported aliases for backward compatibility with existing callers/tests
export const MEMBERSHIP_CODE_REGEX = BVA_SHORT_5_CODE_REGEX;
export const REPRESENTATIVE_CODE_REGEX = BVA_SHORT_5_CODE_REGEX;

export const BVA_3_CHAR_TOTAL_CAPACITY = 32 ** 3; // 32,768
export const BVA_4_CHAR_TOTAL_CAPACITY = 32 ** 4; // 1,048,576
export const BVA_5_CHAR_TOTAL_CAPACITY = 32 ** 5; // 33,554,432
export const BVA_3_CHAR_WARNING_THRESHOLD = Math.floor(BVA_3_CHAR_TOTAL_CAPACITY * 0.75); // 24,576 (75%)
export const BVA_3_CHAR_CRITICAL_THRESHOLD = Math.floor(BVA_3_CHAR_TOTAL_CAPACITY * 0.92); // 30,146 (92%)

export type ReferralCodeFormat = 'BVA-XXX' | 'BVA-XXXX' | 'BVA-XXXXX' | 'LEGACY';
export type ReferralOwnerType = 'MEMBER' | 'WARD_REPRESENTATIVE' | 'NAMED_PERSON';
export type PrimaryEnrollmentSource =
  | 'DIRECT'
  | 'WARD_REPRESENTATIVE'
  | 'MEMBER_REFERRAL'
  | 'NAMED_PERSON_REFERRAL';

export interface ThreeCharCapacityStatus {
  used: number;
  total: number;
  remaining: number;
  utilizationPct: number;
  level: 'healthy' | 'warning' | 'critical' | 'exhausted';
  recommendFourChar: boolean;
}

export function evaluateThreeCharCapacity(usedCount: number): ThreeCharCapacityStatus {
  const safeUsed = Math.max(0, Math.floor(usedCount));
  const remaining = Math.max(0, BVA_3_CHAR_TOTAL_CAPACITY - safeUsed);
  const utilizationPct = Number(((safeUsed / BVA_3_CHAR_TOTAL_CAPACITY) * 100).toFixed(2));
  let level: ThreeCharCapacityStatus['level'] = 'healthy';
  if (safeUsed >= BVA_3_CHAR_TOTAL_CAPACITY) {
    level = 'exhausted';
  } else if (safeUsed >= BVA_3_CHAR_CRITICAL_THRESHOLD) {
    level = 'critical';
  } else if (safeUsed >= BVA_3_CHAR_WARNING_THRESHOLD) {
    level = 'warning';
  }
  return {
    used: safeUsed,
    total: BVA_3_CHAR_TOTAL_CAPACITY,
    remaining,
    utilizationPct,
    level,
    recommendFourChar: level !== 'healthy'
  };
}

export const FIELD_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 64,
  stationTownMin: 2,
  stationTownMax: 42,
  localityMin: 2,
  localityMax: 54,
  addressMin: 8,
  addressMax: 180,
  assemblyConstituencyMax: 64,
  selfDescribeMax: 60,
  motherTongueOtherMax: 60,
  maxPhotoBytes: 450 * 1024,
  maxUploadSourceBytes: 8 * 1024 * 1024
} as const;

export const MANUAL_LOCATION_VALUE = '__MANUAL__';
export const MANUAL_CONSTITUENCY_VALUE = '__MANUAL__';

export type VidhanSabhaCode =
  | 'AC-132-NALASOPARA'
  | 'AC-133-VASAI'
  | 'AC-131-BOISAR'
  | 'AC-130-PALGHAR'
  | 'AC-128-DAHANU'
  | 'AC-129-VIKRAMGAD'
  | 'OTHER';

export type LocationJurisdictionCode = 'VVCMC' | 'PALGHAR' | 'CUSTOM';

export interface VidhanSabhaConstituencyOption {
  code: VidhanSabhaCode;
  value: string;
  acNumber: number;
  en: string;
  mr: string;
  hi: string;
  shortEn: string;
  shortMr: string;
  shortHi: string;
  defaultJurisdiction: LocationJurisdictionCode;
  supportsVvcmcWard: boolean;
  lokSabha: string;
}

export const VIDHAN_SABHA_CONSTITUENCIES: readonly VidhanSabhaConstituencyOption[] = [
  {
    code: 'AC-132-NALASOPARA',
    value: 'AC-132-NALASOPARA',
    acNumber: 132,
    en: '132 – Nalasopara Vidhan Sabha',
    mr: '१३२ – नालासोपारा विधानसभा',
    hi: '132 – नालासोपारा विधानसभा',
    shortEn: '132 · Nalasopara AC',
    shortMr: '१३२ · नालासोपारा',
    shortHi: '132 · नालासोपारा',
    defaultJurisdiction: 'VVCMC',
    supportsVvcmcWard: true,
    lokSabha: '22 — Palghar'
  },
  {
    code: 'AC-133-VASAI',
    value: 'AC-133-VASAI',
    acNumber: 133,
    en: '133 – Vasai Vidhan Sabha',
    mr: '१३३ – वसई विधानसभा',
    hi: '133 – वसई विधानसभा',
    shortEn: '133 · Vasai AC',
    shortMr: '१३३ · वसई',
    shortHi: '133 · वसई',
    defaultJurisdiction: 'VVCMC',
    supportsVvcmcWard: true,
    lokSabha: '22 — Palghar'
  },
  {
    code: 'AC-131-BOISAR',
    value: 'AC-131-BOISAR',
    acNumber: 131,
    en: '131 – Boisar (ST) Vidhan Sabha',
    mr: '१३१ – बोईसर (अ.ज.) विधानसभा',
    hi: '131 – बोईसर (अ.ज.) विधानसभा',
    shortEn: '131 · Boisar AC',
    shortMr: '१३१ · बोईसर',
    shortHi: '131 · बोईसर',
    defaultJurisdiction: 'PALGHAR',
    supportsVvcmcWard: true,
    lokSabha: '22 — Palghar'
  },
  {
    code: 'AC-130-PALGHAR',
    value: 'AC-130-PALGHAR',
    acNumber: 130,
    en: '130 – Palghar (ST) Vidhan Sabha',
    mr: '१३० – पालघर (अ.ज.) विधानसभा',
    hi: '130 – पालघर (अ.ज.) विधानसभा',
    shortEn: '130 · Palghar AC',
    shortMr: '१३० · पालघर',
    shortHi: '130 · पालघर',
    defaultJurisdiction: 'PALGHAR',
    supportsVvcmcWard: false,
    lokSabha: '22 — Palghar'
  },
  {
    code: 'AC-128-DAHANU',
    value: 'AC-128-DAHANU',
    acNumber: 128,
    en: '128 – Dahanu (ST) Vidhan Sabha',
    mr: '१२८ – डहाणू (अ.ज.) विधानसभा',
    hi: '128 – डहाणू (अ.ज.) विधानसभा',
    shortEn: '128 · Dahanu AC',
    shortMr: '१२८ · डहाणू',
    shortHi: '128 · डहाणू',
    defaultJurisdiction: 'PALGHAR',
    supportsVvcmcWard: false,
    lokSabha: '22 — Palghar'
  },
  {
    code: 'AC-129-VIKRAMGAD',
    value: 'AC-129-VIKRAMGAD',
    acNumber: 129,
    en: '129 – Vikramgad (ST) Vidhan Sabha',
    mr: '१२९ – विक्रमगड (अ.ज.) विधानसभा',
    hi: '129 – विक्रमगढ़ (अ.ज.) विधानसभा',
    shortEn: '129 · Vikramgad AC',
    shortMr: '१२९ · विक्रमगड',
    shortHi: '129 · विक्रमगढ़',
    defaultJurisdiction: 'PALGHAR',
    supportsVvcmcWard: false,
    lokSabha: '22 — Palghar'
  },
  {
    code: 'OTHER',
    value: 'OTHER',
    acNumber: 0,
    en: 'Other Constituency / Outside Palghar District',
    mr: 'इतर मतदारसंघ / पालघर जिल्ह्याबाहेर',
    hi: 'अन्य निर्वाचन क्षेत्र / पालघर जिले से बाहर',
    shortEn: 'Other Constituency',
    shortMr: 'इतर मतदारसंघ',
    shortHi: 'अन्य क्षेत्र',
    defaultJurisdiction: 'CUSTOM',
    supportsVvcmcWard: false,
    lokSabha: ''
  }
] as const;

export function findVidhanSabhaOption(
  raw: string | null | undefined
): VidhanSabhaConstituencyOption | null {
  const cleaned = sanitizeCardText(raw || '');
  if (!cleaned || cleaned === MANUAL_CONSTITUENCY_VALUE) return null;
  const lower = cleaned.toLowerCase();
  return (
    VIDHAN_SABHA_CONSTITUENCIES.find(
      (opt) =>
        opt.code.toLowerCase() === lower ||
        opt.value.toLowerCase() === lower ||
        opt.en.toLowerCase() === lower ||
        opt.mr === cleaned ||
        opt.hi === cleaned ||
        (opt.acNumber > 0 &&
          (lower.startsWith(`${opt.acNumber} `) ||
            lower.startsWith(`${opt.acNumber}—`) ||
            lower.startsWith(`${opt.acNumber}–`) ||
            lower.startsWith(`${opt.acNumber}-`) ||
            lower === String(opt.acNumber)))
    ) || null
  );
}

export function formatAssemblyConstituencyCardDisplay(
  raw: string | null | undefined,
  lang: CardLanguage
): string {
  const cleaned = sanitizeCardText(raw || '');
  if (!cleaned || cleaned === MANUAL_CONSTITUENCY_VALUE) return '';
  const matched = findVidhanSabhaOption(cleaned);
  if (matched) {
    if (matched.code === 'OTHER') return '';
    if (lang === 'mr') return matched.shortMr;
    if (lang === 'hi') return matched.shortHi;
    return matched.shortEn;
  }
  return cleaned;
}

export interface RegionalStationTownOption {
  placeId: string;
  townId: string;
  jurisdictionId: 'VVCMC' | 'PALGHAR';
  constituencyCode: Exclude<VidhanSabhaCode, 'OTHER'>;
  nameEn: string;
  nameMr: string;
  nameHi: string;
  cardDisplayLabel: string;
  defaultLocalities: readonly string[];
  sortOrder: number;
}

export const REGIONAL_STATION_TOWNS: readonly RegionalStationTownOption[] = [
  // 5 VVCMC Places (triggers ward engine & requires Municipal Ward confirmation)
  {
    placeId: 'PLACE-VIRAR',
    townId: 'VVCMC-VIRAR',
    jurisdictionId: 'VVCMC',
    constituencyCode: 'AC-132-NALASOPARA',
    nameEn: 'Virar',
    nameMr: 'विरार',
    nameHi: 'विरार',
    cardDisplayLabel: 'VIRAR',
    defaultLocalities: ['Global City', 'Bolinj Naka', 'Manvelpada', 'Gokul Township', 'Yashwant Nagar'],
    sortOrder: 10
  },
  {
    placeId: 'PLACE-NALASOPARA',
    townId: 'VVCMC-NALASOPARA',
    jurisdictionId: 'VVCMC',
    constituencyCode: 'AC-132-NALASOPARA',
    nameEn: 'Nalasopara',
    nameMr: 'नालासोपारा',
    nameHi: 'नालासोपारा',
    cardDisplayLabel: 'NALASOPARA',
    defaultLocalities: ['Oswal Nagari', 'Achole Road', 'Nilemore', 'Central Park', 'Tulinj'],
    sortOrder: 20
  },
  {
    placeId: 'PLACE-VASAI',
    townId: 'VVCMC-VASAI',
    jurisdictionId: 'VVCMC',
    constituencyCode: 'AC-133-VASAI',
    nameEn: 'Vasai',
    nameMr: 'वसई',
    nameHi: 'वसई',
    cardDisplayLabel: 'VASAI',
    defaultLocalities: ['Evershine City', 'Manickpur', 'Vasant Nagari', 'Ambadi Road', 'Waliv'],
    sortOrder: 30
  },
  {
    placeId: 'PLACE-NAIGAON',
    townId: 'VVCMC-NAIGAON',
    jurisdictionId: 'VVCMC',
    constituencyCode: 'AC-133-VASAI',
    nameEn: 'Naigaon',
    nameMr: 'नायगाव',
    nameHi: 'नायगांव',
    cardDisplayLabel: 'NAIGAON',
    defaultLocalities: ['Naigaon West', 'Naigaon East', 'Juchandra', 'Sun City'],
    sortOrder: 40
  },
  {
    placeId: 'PLACE-ARNALA-AGASHI',
    townId: 'VVCMC-VIRAR',
    jurisdictionId: 'VVCMC',
    constituencyCode: 'AC-131-BOISAR',
    nameEn: 'Arnala / Agashi',
    nameMr: 'अर्नाळा / आगाशी',
    nameHi: 'अर्नाला / आगाशी',
    cardDisplayLabel: 'ARNALA / AGASHI',
    defaultLocalities: ['Arnala', 'Agashi', 'Rajodi', 'Vatar'],
    sortOrder: 50
  },
  // 13 Palghar District Places (non-VVCMC; Step 7 Municipal Ward optional)
  {
    placeId: 'PLACE-PALGHAR',
    townId: 'PLG-PALGHAR',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-130-PALGHAR',
    nameEn: 'Palghar',
    nameMr: 'पालघर',
    nameHi: 'पालघर',
    cardDisplayLabel: 'PALGHAR',
    defaultLocalities: ['Palghar West', 'Palghar East', 'Kacheri Road', 'Mahim Road', 'Tembhode'],
    sortOrder: 100
  },
  {
    placeId: 'PLACE-BOISAR',
    townId: 'PLG-BOISAR',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-131-BOISAR',
    nameEn: 'Boisar',
    nameMr: 'बोईसर',
    nameHi: 'बोईसर',
    cardDisplayLabel: 'BOISAR',
    defaultLocalities: ['Boisar West', 'Boisar East', 'Tarapur MIDC', 'Navapur Road', 'Chitralaya'],
    sortOrder: 110
  },
  {
    placeId: 'PLACE-SAFALE',
    townId: 'PLG-SAFALE',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-131-BOISAR',
    nameEn: 'Safale',
    nameMr: 'सफाळे',
    nameHi: 'सफाले',
    cardDisplayLabel: 'SAFALE',
    defaultLocalities: ['Safale West', 'Safale East', 'Makane', 'Edwan'],
    sortOrder: 120
  },
  {
    placeId: 'PLACE-KELVE',
    townId: 'PLG-KELVE-ROAD',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-130-PALGHAR',
    nameEn: 'Kelve',
    nameMr: 'केळवे',
    nameHi: 'केलवे',
    cardDisplayLabel: 'KELVE',
    defaultLocalities: ['Kelve Road', 'Kelve Beach', 'Mahim'],
    sortOrder: 130
  },
  {
    placeId: 'PLACE-DAHANU',
    townId: 'PLG-DAHANU',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-128-DAHANU',
    nameEn: 'Dahanu',
    nameMr: 'डहाणू',
    nameHi: 'डहाणू',
    cardDisplayLabel: 'DAHANU',
    defaultLocalities: ['Dahanu Road', 'Dahanu West', 'Dahanu East', 'Bordi', 'Chinchani'],
    sortOrder: 140
  },
  {
    placeId: 'PLACE-TALASARI',
    townId: 'PLG-TALASARI',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-128-DAHANU',
    nameEn: 'Talasari',
    nameMr: 'तलासरी',
    nameHi: 'तलासरी',
    cardDisplayLabel: 'TALASARI',
    defaultLocalities: ['Talasari Market', 'Amgaon', 'Uplat'],
    sortOrder: 150
  },
  {
    placeId: 'PLACE-VANGAON',
    townId: 'PLG-VANGAON',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-128-DAHANU',
    nameEn: 'Vangaon',
    nameMr: 'वाणगाव',
    nameHi: 'वाणगांव',
    cardDisplayLabel: 'VANGAON',
    defaultLocalities: ['Vangaon Station', 'Vangaon Market', 'Asangaon'],
    sortOrder: 160
  },
  {
    placeId: 'PLACE-MANOR',
    townId: 'PLG-MANOR',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-130-PALGHAR',
    nameEn: 'Manor',
    nameMr: 'मनोर',
    nameHi: 'मनोर',
    cardDisplayLabel: 'MANOR',
    defaultLocalities: ['Manor Naka', 'Manor Market', 'NH48 Manor'],
    sortOrder: 170
  },
  {
    placeId: 'PLACE-WADA',
    townId: 'PLG-WADA',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-129-VIKRAMGAD',
    nameEn: 'Wada',
    nameMr: 'वाडा',
    nameHi: 'वाडा',
    cardDisplayLabel: 'WADA',
    defaultLocalities: ['Wada Town', 'Kudus', 'Kanchad'],
    sortOrder: 180
  },
  {
    placeId: 'PLACE-VIKRAMGAD',
    townId: 'PLG-VIKRAMGAD',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-129-VIKRAMGAD',
    nameEn: 'Vikramgad',
    nameMr: 'विक्रमगड',
    nameHi: 'विक्रमगढ़',
    cardDisplayLabel: 'VIKRAMGAD',
    defaultLocalities: ['Vikramgad Town', 'Talwada', 'Sakhare'],
    sortOrder: 190
  },
  {
    placeId: 'PLACE-JAWHAR',
    townId: 'PLG-JAWHAR',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-129-VIKRAMGAD',
    nameEn: 'Jawhar',
    nameMr: 'जव्हार',
    nameHi: 'जव्हार',
    cardDisplayLabel: 'JAWHAR',
    defaultLocalities: ['Jawhar Town', 'Dabhosa', 'Sakur'],
    sortOrder: 200
  },
  {
    placeId: 'PLACE-MOKHADA',
    townId: 'PLG-MOKHADA',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-129-VIKRAMGAD',
    nameEn: 'Mokhada',
    nameMr: 'मोखाडा',
    nameHi: 'मोखाडा',
    cardDisplayLabel: 'MOKHADA',
    defaultLocalities: ['Mokhada Town', 'Khodala', 'Poshera'],
    sortOrder: 210
  },
  {
    placeId: 'PLACE-UMROLI',
    townId: 'PLG-UMROLI',
    jurisdictionId: 'PALGHAR',
    constituencyCode: 'AC-130-PALGHAR',
    nameEn: 'Umroli',
    nameMr: 'उमरोळी',
    nameHi: 'उमरोली',
    cardDisplayLabel: 'UMROLI',
    defaultLocalities: ['Umroli Station', 'Umroli West', 'Umroli East'],
    sortOrder: 220
  }
] as const;

export function getRegionalPlacesForConstituency(
  constituencyCode?: string | null
): readonly RegionalStationTownOption[] {
  const cleaned = (constituencyCode || '').trim();
  if (!cleaned) return REGIONAL_STATION_TOWNS;
  const opt = findVidhanSabhaOption(cleaned);
  if (!opt || opt.code === 'OTHER') return [];
  return REGIONAL_STATION_TOWNS.filter((p) => p.constituencyCode === opt.code);
}

export function findRegionalStationTown(
  idOrLabel: string | null | undefined
): RegionalStationTownOption | null {
  const cleaned = (idOrLabel || '').trim().toLowerCase();
  if (!cleaned) return null;
  return (
    REGIONAL_STATION_TOWNS.find(
      (p) =>
        p.placeId.toLowerCase() === cleaned ||
        p.townId.toLowerCase() === cleaned ||
        p.cardDisplayLabel.toLowerCase() === cleaned ||
        p.nameEn.toLowerCase() === cleaned
    ) || null
  );
}

export interface PalgharPlaceOption {
  townId: string;
  jurisdictionId: 'VVCMC' | 'PALGHAR_DISTRICT';
  group: 'vasai_virar' | 'palghar_district';
  nameEn: string;
  nameMr: string;
  nameHi: string;
  cardDisplayLabel: string;
  defaultConstituency: string;
  sortOrder: number;
}

export const PALGHAR_DISTRICT_PLACES: readonly PalgharPlaceOption[] = [
  { townId: 'VVCMC-VIRAR', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Virar', nameMr: 'विरार', nameHi: 'विरार', cardDisplayLabel: 'VIRAR', defaultConstituency: '132 — Nalasopara', sortOrder: 10 },
  { townId: 'VVCMC-VIRAR-WEST', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Virar West', nameMr: 'विरार पश्चिम', nameHi: 'विरार पश्चिम', cardDisplayLabel: 'VIRAR WEST', defaultConstituency: '132 — Nalasopara', sortOrder: 12 },
  { townId: 'VVCMC-VIRAR-EAST', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Virar East', nameMr: 'विरार पूर्व', nameHi: 'विरार पूर्व', cardDisplayLabel: 'VIRAR EAST', defaultConstituency: '131 — Boisar (ST)', sortOrder: 14 },
  { townId: 'VVCMC-NALASOPARA', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Nalasopara', nameMr: 'नालासोपारा', nameHi: 'नालासोपारा', cardDisplayLabel: 'NALASOPARA', defaultConstituency: '132 — Nalasopara', sortOrder: 20 },
  { townId: 'VVCMC-NALASOPARA-WEST', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Nalasopara West', nameMr: 'नालासोपारा पश्चिम', nameHi: 'नालासोपारा पश्चिम', cardDisplayLabel: 'NALASOPARA WEST', defaultConstituency: '132 — Nalasopara', sortOrder: 22 },
  { townId: 'VVCMC-NALASOPARA-EAST', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Nalasopara East', nameMr: 'नालासोपारा पूर्व', nameHi: 'नालासोपारा पूर्व', cardDisplayLabel: 'NALASOPARA EAST', defaultConstituency: '132 — Nalasopara', sortOrder: 24 },
  { townId: 'VVCMC-VASAI', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Vasai', nameMr: 'वसई', nameHi: 'वसई', cardDisplayLabel: 'VASAI', defaultConstituency: '133 — Vasai', sortOrder: 30 },
  { townId: 'VVCMC-VASAI-WEST', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Vasai West', nameMr: 'वसई पश्चिम', nameHi: 'वसई पश्चिम', cardDisplayLabel: 'VASAI WEST', defaultConstituency: '133 — Vasai', sortOrder: 32 },
  { townId: 'VVCMC-VASAI-EAST', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Vasai East', nameMr: 'वसई पूर्व', nameHi: 'वसई पूर्व', cardDisplayLabel: 'VASAI EAST', defaultConstituency: '133 — Vasai', sortOrder: 34 },
  { townId: 'VVCMC-NAIGAON', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Naigaon', nameMr: 'नायगाव', nameHi: 'नायगांव', cardDisplayLabel: 'NAIGAON', defaultConstituency: '133 — Vasai', sortOrder: 40 },
  { townId: 'VVCMC-NAIGAON-WEST', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Naigaon West', nameMr: 'नायगाव पश्चिम', nameHi: 'नायगांव पश्चिम', cardDisplayLabel: 'NAIGAON WEST', defaultConstituency: '133 — Vasai', sortOrder: 42 },
  { townId: 'VVCMC-NAIGAON-EAST', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Naigaon East', nameMr: 'नायगाव पूर्व', nameHi: 'नायगांव पूर्व', cardDisplayLabel: 'NAIGAON EAST', defaultConstituency: '133 — Vasai', sortOrder: 44 },
  { townId: 'VVCMC-ARNALA', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Arnala', nameMr: 'अर्नाळा', nameHi: 'अर्नाला', cardDisplayLabel: 'ARNALA', defaultConstituency: '132 — Nalasopara', sortOrder: 46 },
  { townId: 'VVCMC-AGASHI', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Agashi', nameMr: 'आगाशी', nameHi: 'आगाशी', cardDisplayLabel: 'AGASHI', defaultConstituency: '132 — Nalasopara', sortOrder: 48 },
  { townId: 'VVCMC-BOLINJ', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Bolinj', nameMr: 'बोळींज', nameHi: 'बोलिंज', cardDisplayLabel: 'BOLINJ', defaultConstituency: '132 — Nalasopara', sortOrder: 50 },
  { townId: 'VVCMC-PELHAR-WALIV', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Pelhar / Waliv', nameMr: 'पेल्हार / वालीव', nameHi: 'पेल्हार / वालीव', cardDisplayLabel: 'PELHAR / WALIV', defaultConstituency: '133 — Vasai', sortOrder: 52 },
  { townId: 'VVCMC-KAMAN-BAPANE', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Kaman / Bapane', nameMr: 'कामण / बापाणे', nameHi: 'कामण / बापाणे', cardDisplayLabel: 'KAMAN', defaultConstituency: '133 — Vasai', sortOrder: 54 },
  { townId: 'VVCMC-JUCHANDRA', jurisdictionId: 'VVCMC', group: 'vasai_virar', nameEn: 'Juchandra', nameMr: 'जुचंद्र', nameHi: 'जुचंद्र', cardDisplayLabel: 'JUCHANDRA', defaultConstituency: '133 — Vasai', sortOrder: 56 },
  { townId: 'PLG-PALGHAR', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Palghar', nameMr: 'पालघर', nameHi: 'पालघर', cardDisplayLabel: 'PALGHAR', defaultConstituency: '130 — Palghar (ST)', sortOrder: 100 },
  { townId: 'PLG-BOISAR', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Boisar', nameMr: 'बोईसर', nameHi: 'बोईसर', cardDisplayLabel: 'BOISAR', defaultConstituency: '131 — Boisar (ST)', sortOrder: 110 },
  { townId: 'PLG-TARAPUR', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Tarapur', nameMr: 'तारापूर', nameHi: 'तारापुर', cardDisplayLabel: 'TARAPUR', defaultConstituency: '131 — Boisar (ST)', sortOrder: 115 },
  { townId: 'PLG-DAHANU', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Dahanu / Dahanu Road', nameMr: 'डहाणू / डहाणू रोड', nameHi: 'डहाणू / डहाणू रोड', cardDisplayLabel: 'DAHANU', defaultConstituency: '128 — Dahanu (ST)', sortOrder: 120 },
  { townId: 'PLG-SAFALE', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Safale (Saphale)', nameMr: 'सफाळे', nameHi: 'सफाले', cardDisplayLabel: 'SAFALE', defaultConstituency: '130 — Palghar (ST)', sortOrder: 130 },
  { townId: 'PLG-KELVE-ROAD', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Kelve / Kelve Road', nameMr: 'केळवे / केळवे रोड', nameHi: 'केलवे / केलवे रोड', cardDisplayLabel: 'KELVE ROAD', defaultConstituency: '130 — Palghar (ST)', sortOrder: 140 },
  { townId: 'PLG-UMROLI', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Umroli', nameMr: 'उमरोळी', nameHi: 'उमरोली', cardDisplayLabel: 'UMROLI', defaultConstituency: '130 — Palghar (ST)', sortOrder: 150 },
  { townId: 'PLG-VANGAON', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Vangaon', nameMr: 'वाणगाव', nameHi: 'वाणगांव', cardDisplayLabel: 'VANGAON', defaultConstituency: '131 — Boisar (ST)', sortOrder: 160 },
  { townId: 'PLG-MANOR', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Manor', nameMr: 'मनोर', nameHi: 'मनोर', cardDisplayLabel: 'MANOR', defaultConstituency: '130 — Palghar (ST)', sortOrder: 170 },
  { townId: 'PLG-SATPATI', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Satpati', nameMr: 'सातपाटी', nameHi: 'सातपाटी', cardDisplayLabel: 'SATPATI', defaultConstituency: '130 — Palghar (ST)', sortOrder: 175 },
  { townId: 'PLG-MAHIM', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Mahim (Palghar)', nameMr: 'माहीम (पालघर)', nameHi: 'माहीम (पालघर)', cardDisplayLabel: 'MAHIM (PALGHAR)', defaultConstituency: '130 — Palghar (ST)', sortOrder: 180 },
  { townId: 'PLG-SHIRGAON', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Shirgaon', nameMr: 'शिरगाव', nameHi: 'शिरगांव', cardDisplayLabel: 'SHIRGAON', defaultConstituency: '130 — Palghar (ST)', sortOrder: 185 },
  { townId: 'PLG-CHINCHANI', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Chinchani', nameMr: 'चिंचणी', nameHi: 'चिंचणी', cardDisplayLabel: 'CHINCHANI', defaultConstituency: '128 — Dahanu (ST)', sortOrder: 190 },
  { townId: 'PLG-BORDI-GHOLVAD', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Bordi / Gholvad', nameMr: 'बोर्डी / घोलवड', nameHi: 'बोर्डी / घोलवड', cardDisplayLabel: 'BORDI / GHOLVAD', defaultConstituency: '128 — Dahanu (ST)', sortOrder: 195 },
  { townId: 'PLG-TALASARI', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Talasari', nameMr: 'तलासरी', nameHi: 'तलासरी', cardDisplayLabel: 'TALASARI', defaultConstituency: '128 — Dahanu (ST)', sortOrder: 200 },
  { townId: 'PLG-KASA', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Kasa', nameMr: 'कासा', nameHi: 'कासा', cardDisplayLabel: 'KASA', defaultConstituency: '128 — Dahanu (ST)', sortOrder: 205 },
  { townId: 'PLG-WADA', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Wada', nameMr: 'वाडा', nameHi: 'वाडा', cardDisplayLabel: 'WADA', defaultConstituency: '129 — Vikramgad (ST)', sortOrder: 210 },
  { townId: 'PLG-VIKRAMGAD', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Vikramgad', nameMr: 'विक्रमगड', nameHi: 'विक्रमगढ़', cardDisplayLabel: 'VIKRAMGAD', defaultConstituency: '129 — Vikramgad (ST)', sortOrder: 220 },
  { townId: 'PLG-JAWHAR', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Jawhar', nameMr: 'जव्हार', nameHi: 'जव्हार', cardDisplayLabel: 'JAWHAR', defaultConstituency: '129 — Vikramgad (ST)', sortOrder: 230 },
  { townId: 'PLG-MOKHADA', jurisdictionId: 'PALGHAR_DISTRICT', group: 'palghar_district', nameEn: 'Mokhada', nameMr: 'मोखाडा', nameHi: 'मोखाडा', cardDisplayLabel: 'MOKHADA', defaultConstituency: '129 — Vikramgad (ST)', sortOrder: 240 }
] as const;

export function isPalgharDistrictJurisdiction(jurisdiction: string | null | undefined): boolean {
  const cleaned = (jurisdiction || '').trim().toUpperCase();
  return cleaned === 'PALGHAR_DISTRICT' || cleaned === 'PALGHAR' || cleaned === 'CUSTOM';
}

export function isVvcmcWardRequired(jurisdiction: string | null | undefined): boolean {
  const cleaned = (jurisdiction || 'VVCMC').trim().toUpperCase();
  return cleaned === 'VVCMC';
}

export function normalizeAssemblyConstituency(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = sanitizeCardText(raw).slice(0, FIELD_LIMITS.assemblyConstituencyMax);
  if (!cleaned || cleaned === MANUAL_CONSTITUENCY_VALUE) return '';
  const matched = findVidhanSabhaOption(cleaned);
  if (matched) return matched.code;
  return cleaned;
}

export function inferVidhanSabhaForStationTown(stationTownOrId: string): string {
  const cleaned = (stationTownOrId || '').trim().toLowerCase();
  if (!cleaned || cleaned === MANUAL_LOCATION_VALUE.toLowerCase()) return '';

  const regional = findRegionalStationTown(cleaned);
  if (regional) return regional.constituencyCode;

  const exact = PALGHAR_DISTRICT_PLACES.find(
    (p) =>
      p.townId.toLowerCase() === cleaned ||
      p.cardDisplayLabel.toLowerCase() === cleaned ||
      p.nameEn.toLowerCase() === cleaned
  );
  if (exact) {
    const matched = findVidhanSabhaOption(exact.defaultConstituency);
    return matched ? matched.code : exact.defaultConstituency;
  }

  if (cleaned.includes('dahanu') || cleaned.includes('talasari') || cleaned.includes('vangaon') || cleaned.includes('bordi') || cleaned.includes('gholvad') || cleaned.includes('chinchani') || cleaned.includes('kasa')) {
    return 'AC-128-DAHANU';
  }
  if (cleaned.includes('vikramgad') || cleaned.includes('wada') || cleaned.includes('jawhar') || cleaned.includes('mokhada')) {
    return 'AC-129-VIKRAMGAD';
  }
  if (cleaned.includes('palghar') || cleaned.includes('kelve') || cleaned.includes('kelwa') || cleaned.includes('umroli') || cleaned.includes('manor') || cleaned.includes('satpati') || cleaned.includes('shirgaon') || cleaned.includes('mahim')) {
    return 'AC-130-PALGHAR';
  }
  if (cleaned.includes('boisar') || cleaned.includes('safale') || cleaned.includes('saphale') || cleaned.includes('tarapur') || cleaned.includes('arnala') || cleaned.includes('agashi')) {
    return 'AC-131-BOISAR';
  }
  if (cleaned.includes('nalasopara') || cleaned.includes('nallasopara') || cleaned.includes('virar') || cleaned.includes('bolinj')) {
    return 'AC-132-NALASOPARA';
  }
  if (cleaned.includes('vasai') || cleaned.includes('naigaon') || cleaned.includes('waliv') || cleaned.includes('pelhar') || cleaned.includes('kaman') || cleaned.includes('juchandra')) {
    return 'AC-133-VASAI';
  }
  return '';
}

export function inferJurisdictionForStationTown(
  stationTownOrId: string
): 'VVCMC' | 'PALGHAR' | 'CUSTOM' {
  const cleaned = (stationTownOrId || '').trim().toLowerCase();
  if (!cleaned || cleaned === MANUAL_LOCATION_VALUE.toLowerCase()) return 'CUSTOM';

  const regional = findRegionalStationTown(cleaned);
  if (regional) return regional.jurisdictionId;

  const exact = PALGHAR_DISTRICT_PLACES.find(
    (p) =>
      p.townId.toLowerCase() === cleaned ||
      p.cardDisplayLabel.toLowerCase() === cleaned ||
      p.nameEn.toLowerCase() === cleaned
  );
  if (exact) return exact.jurisdictionId === 'VVCMC' ? 'VVCMC' : 'PALGHAR';

  if (
    cleaned.includes('palghar') ||
    cleaned.includes('boisar') ||
    cleaned.includes('tarapur') ||
    cleaned.includes('dahanu') ||
    cleaned.includes('safale') ||
    cleaned.includes('saphale') ||
    cleaned.includes('kelve') ||
    cleaned.includes('vangaon') ||
    cleaned.includes('umroli') ||
    cleaned.includes('manor') ||
    cleaned.includes('wada') ||
    cleaned.includes('vikramgad') ||
    cleaned.includes('jawhar') ||
    cleaned.includes('mokhada') ||
    cleaned.includes('talasari') ||
    cleaned.includes('chinchani') ||
    cleaned.includes('bordi') ||
    cleaned.includes('gholvad') ||
    cleaned.includes('satpati') ||
    cleaned.includes('kasa')
  ) {
    return 'PALGHAR';
  }
  return 'VVCMC';
}

export type GenderCode = 'male' | 'female' | 'self_describe' | 'prefer_not_to_say';

export interface LocalizedOption<T extends string> {
  value: T;
  en: string;
  mr: string;
  hi: string;
}

export const GENDER_OPTIONS: readonly LocalizedOption<GenderCode>[] = [
  { value: 'male', en: 'Male', mr: 'पुरुष', hi: 'पुरुष' },
  { value: 'female', en: 'Female', mr: 'महिला', hi: 'महिला' },
  {
    value: 'self_describe',
    en: 'Another identity / Self-describe',
    mr: 'इतर ओळख / स्वतः नमूद करा',
    hi: 'अन्य पहचान / स्वयं बताएं'
  },
  {
    value: 'prefer_not_to_say',
    en: 'Prefer not to say',
    mr: 'सांगू इच्छित नाही',
    hi: 'नहीं बताना चाहते'
  }
] as const;

export type MotherTongueCode =
  | 'marathi'
  | 'hindi'
  | 'gujarati'
  | 'marwari'
  | 'urdu'
  | 'english'
  | 'bhojpuri'
  | 'awadhi'
  | 'konkani'
  | 'sindhi'
  | 'punjabi'
  | 'tamil'
  | 'telugu'
  | 'kannada'
  | 'malayalam'
  | 'bengali'
  | 'odia'
  | 'other'
  | 'prefer_not_to_say';

export const MOTHER_TONGUE_OPTIONS: readonly LocalizedOption<MotherTongueCode>[] = [
  { value: 'marathi', en: 'Marathi', mr: 'मराठी', hi: 'मराठी' },
  { value: 'hindi', en: 'Hindi', mr: 'हिंदी', hi: 'हिन्दी' },
  { value: 'gujarati', en: 'Gujarati', mr: 'गुजराती', hi: 'गुजराती' },
  { value: 'marwari', en: 'Marwari', mr: 'मारवाडी', hi: 'मारवाड़ी' },
  { value: 'urdu', en: 'Urdu', mr: 'उर्दू', hi: 'उर्दू' },
  { value: 'english', en: 'English', mr: 'इंग्रजी', hi: 'अंग्रेज़ी' },
  { value: 'bhojpuri', en: 'Bhojpuri', mr: 'भोजपुरी', hi: 'भोजपुरी' },
  { value: 'awadhi', en: 'Awadhi', mr: 'अवधी', hi: 'अवधी' },
  { value: 'konkani', en: 'Konkani', mr: 'कोंकणी', hi: 'कोंकणी' },
  { value: 'sindhi', en: 'Sindhi', mr: 'सिंधी', hi: 'सिंधी' },
  { value: 'punjabi', en: 'Punjabi', mr: 'पंजाबी', hi: 'पंजाबी' },
  { value: 'tamil', en: 'Tamil', mr: 'तमिळ', hi: 'तमिल' },
  { value: 'telugu', en: 'Telugu', mr: 'तेलुगू', hi: 'तेलुगु' },
  { value: 'kannada', en: 'Kannada', mr: 'कन्नड', hi: 'कन्नड़' },
  { value: 'malayalam', en: 'Malayalam', mr: 'मल्याळम', hi: 'मलयालम' },
  { value: 'bengali', en: 'Bengali', mr: 'बंगाली', hi: 'बंगाली' },
  { value: 'odia', en: 'Odia', mr: 'उडिया', hi: 'ओड़िया' },
  { value: 'other', en: 'Other — Specify', mr: 'इतर — नमूद करा', hi: 'अन्य — स्पष्ट करें' },
  { value: 'prefer_not_to_say', en: 'Prefer not to say', mr: 'सांगू इच्छित नाही', hi: 'नहीं बताना चाहते' }
] as const;

const VALID_GENDER_SET = new Set<string>(GENDER_OPTIONS.map((o) => o.value));
const VALID_MOTHER_TONGUE_SET = new Set<string>(MOTHER_TONGUE_OPTIONS.map((o) => o.value));

export function normalizeGenderCode(raw: unknown): GenderCode | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase();
  return VALID_GENDER_SET.has(cleaned) ? (cleaned as GenderCode) : null;
}

export function normalizeMotherTongueCode(raw: unknown): MotherTongueCode | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase();
  return VALID_MOTHER_TONGUE_SET.has(cleaned) ? (cleaned as MotherTongueCode) : null;
}

export function formatGenderLabel(
  code: string | null | undefined,
  selfDescribe?: string | null,
  lang: CardLanguage = 'en'
): string {
  if (!code) return lang === 'mr' ? 'नमूद नाही' : lang === 'hi' ? 'उपलब्ध नहीं' : 'Not provided';
  const opt = GENDER_OPTIONS.find((o) => o.value === code);
  if (!opt) return lang === 'mr' ? 'नमूद नाही' : lang === 'hi' ? 'उपलब्ध नहीं' : 'Not provided';
  if (code === 'self_describe' && selfDescribe && selfDescribe.trim()) {
    return `${opt[lang]} (${selfDescribe.trim()})`;
  }
  return opt[lang];
}

export type BloodGroupCode = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export const BLOOD_GROUP_OPTIONS = [
  { value: 'A+', en: 'A+', mr: 'A+', hi: 'A+' },
  { value: 'A-', en: 'A-', mr: 'A-', hi: 'A-' },
  { value: 'B+', en: 'B+', mr: 'B+', hi: 'B+' },
  { value: 'B-', en: 'B-', mr: 'B-', hi: 'B-' },
  { value: 'AB+', en: 'AB+', mr: 'AB+', hi: 'AB+' },
  { value: 'AB-', en: 'AB-', mr: 'AB-', hi: 'AB-' },
  { value: 'O+', en: 'O+', mr: 'O+', hi: 'O+' },
  { value: 'O-', en: 'O-', mr: 'O-', hi: 'O-' }
] as const;

const VALID_BLOOD_GROUP_SET = new Set<string>(BLOOD_GROUP_OPTIONS.map((o) => o.value));

export function normalizeBloodGroupCode(raw: unknown): BloodGroupCode | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, '');
  return VALID_BLOOD_GROUP_SET.has(cleaned) ? (cleaned as BloodGroupCode) : null;
}

export function formatBloodGroupLabel(
  code: string | null | undefined,
  lang: CardLanguage = 'en'
): string {
  const normalized = normalizeBloodGroupCode(code);
  if (!normalized) return lang === 'mr' ? 'नमूद नाही' : lang === 'hi' ? 'उपलब्ध नहीं' : 'Not provided';
  return normalized;
}

export function formatMotherTongueLabel(
  code: string | null | undefined,
  otherText?: string | null,
  lang: CardLanguage = 'en'
): string {
  if (!code) return lang === 'mr' ? 'नमूद नाही' : lang === 'hi' ? 'उपलब्ध नहीं' : 'Not provided';
  const opt = MOTHER_TONGUE_OPTIONS.find((o) => o.value === code);
  if (!opt) return lang === 'mr' ? 'नमूद नाही' : lang === 'hi' ? 'उपलब्ध नहीं' : 'Not provided';
  if (code === 'other' && otherText && otherText.trim()) {
    return `${otherText.trim()} (${opt[lang]})`;
  }
  return opt[lang];
}

export type VoterStatusCode = 'yes' | 'no' | 'prefer_not_to_say';

export const VOTER_STATUS_OPTIONS: readonly LocalizedOption<VoterStatusCode>[] = [
  { value: 'yes', en: 'Registered Voter (Yes)', mr: 'नोंदणीकृत मतदार (होय)', hi: 'पंजीकृत मतदाता (हाँ)' },
  { value: 'no', en: 'Non-Voter (No)', mr: 'मतदार नाही (नाही)', hi: 'गैर-मतदाता (नहीं)' },
  {
    value: 'prefer_not_to_say',
    en: 'Prefer not to say',
    mr: 'सांगू इच्छित नाही',
    hi: 'नहीं बताना चाहते'
  }
] as const;

export function normalizeIsVoterValue(raw: unknown): boolean | null {
  if (raw === true) return true;
  if (raw === false) return false;
  if (typeof raw === 'string') {
    const cleaned = raw.trim().toLowerCase();
    if (cleaned === 'true' || cleaned === 'yes' || cleaned === '1' || cleaned === 'voter') {
      return true;
    }
    if (
      cleaned === 'false' ||
      cleaned === 'no' ||
      cleaned === '0' ||
      cleaned === 'non_voter' ||
      cleaned === 'non-voter'
    ) {
      return false;
    }
  }
  return null;
}

export function formatVoterStatusLabel(
  val: boolean | null | undefined,
  lang: CardLanguage = 'en'
): string {
  if (val === true) {
    return lang === 'mr' ? 'नोंदणीकृत मतदार (होय)' : lang === 'hi' ? 'पंजीकृत मतदाता (हाँ)' : 'Voter (Yes)';
  }
  if (val === false) {
    return lang === 'mr' ? 'मतदार नाही (नाही)' : lang === 'hi' ? 'गैर-मतदाता (नहीं)' : 'Non-Voter (No)';
  }
  return lang === 'mr' ? 'नमूद नाही' : lang === 'hi' ? 'उपलब्ध नहीं' : 'Not provided';
}

export type AgeBandKey = 'under_18' | '18_25' | '26_35' | '36_45' | '46_60' | 'over_60' | 'unknown';

export const AGE_BAND_LABELS: Record<AgeBandKey, string> = {
  under_18: 'Under 18',
  '18_25': '18–25',
  '26_35': '26–35',
  '36_45': '36–45',
  '46_60': '46–60',
  over_60: 'Over 60',
  unknown: 'Unknown DOB'
};

export function calculateAgeFromDob(dob: string | null | undefined, referenceDate: Date = new Date()): number | null {
  if (!dob) return null;
  const parsed = parseIsoCalendarDate(dob);
  if (!parsed) return null;
  const refParts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Kolkata'
  })
    .format(referenceDate)
    .split('-');
  const refYear = Number(refParts[0]);
  const refMonth = Number(refParts[1]);
  const refDay = Number(refParts[2]);
  if (!Number.isFinite(refYear)) return null;
  let age = refYear - parsed.year;
  if (refMonth < parsed.month || (refMonth === parsed.month && refDay < parsed.day)) {
    age -= 1;
  }
  if (age < 0 || age > 125) return null;
  return age;
}

export function classifyAgeBand(age: number | null): AgeBandKey {
  if (age === null || !Number.isFinite(age)) return 'unknown';
  if (age < 18) return 'under_18';
  if (age <= 25) return '18_25';
  if (age <= 35) return '26_35';
  if (age <= 45) return '36_45';
  if (age <= 60) return '46_60';
  return 'over_60';
}

export function getIstDateKey(date: Date | string): string {
  const dt = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(dt.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Kolkata'
  }).format(dt);
}

export interface PhotoCropTransform {
  zoom: number; // 1.0 .. 2.4
  offsetX: number; // -50 .. +50 (%)
  offsetY: number; // -50 .. +50 (%)
}

export const DEFAULT_PHOTO_CROP: PhotoCropTransform = {
  zoom: 1,
  offsetX: 0,
  offsetY: 0
};

export interface MembershipDraftInput {
  fullName: string;
  mobileNumber: string;
  dateOfBirth: string;
  bloodGroup?: BloodGroupCode | '' | null;
  stationTown?: string;
  assemblyConstituency?: string;
  localityId?: string | null;
  locality: string;
  pinCode?: string;
  address: string;
  cardLanguage: CardLanguage;
  photoDataUrl: string;
  consentVoluntary: boolean;
  consentPublicCard: boolean;
  wardJurisdiction?: string;
  residentialWardId?: string;
  residentialWardNumber?: number | null;
  referralCode?: string;
  referralConfirmed?: boolean;
  // BVA 7.0 Profile Fields (NEVER printed on card or public QR page)
  gender?: GenderCode | '' | null;
  genderSelfDescribe?: string;
  motherTongue?: MotherTongueCode | '' | null;
  motherTongueOther?: string;
  isVoter?: boolean | null;
}

export type MembershipRecordStatus = 'active' | 'cancelled' | 'revoked';

/**
 * Deliberately public fields returned by unrestricted QR scans or membership-number lookup.
 * NEVER includes dateOfBirth, residential address, mobile number, gender, mother tongue, Aadhaar, or internal IDs.
 */
export interface PublicMembershipCardRecord {
  membershipCode: string;
  fullName: string;
  bloodGroup?: BloodGroupCode | null;
  stationTown: string;
  assemblyConstituency?: string;
  locality: string;
  cardLanguage: CardLanguage;
  photoDataUrl: string;
  issuedAt: string;
  qrUrl: string;
  recordStatus: MembershipRecordStatus;
  verificationStatus?: 'valid' | 'inactive' | 'revoked' | 'invalid';
  cardVersion?: number;
  accessLevel: 'public';
  hasLinkedGoogleAccount?: boolean;
  wardJurisdiction?: string;
  residentialWardId?: string | null;
  residentialWardNumber?: number | null;
  primaryEnrollmentSource?: PrimaryEnrollmentSource;
}

/**
 * Protected personal card record returned ONLY immediately upon issuance or after
 * server-verified member access (registered mobile verification).
 */
export interface PersonalMembershipCardRecord
  extends Omit<PublicMembershipCardRecord, 'accessLevel'> {
  accessLevel: 'personal';
  dateOfBirth: string;
  address: string;
  pinCode?: string;
}

export type SavedMembershipCardRecord =
  | PublicMembershipCardRecord
  | PersonalMembershipCardRecord;

export function isPersonalMembershipRecord(
  record: SavedMembershipCardRecord | null | undefined
): record is PersonalMembershipCardRecord {
  return Boolean(record && record.accessLevel === 'personal');
}

export interface MembershipCardLabels {
  partyPrimary: string;
  partySecondary: string;
  cardHeading: string;
  photoCaption: string;
  fullName: string;
  memberNumber: string;
  stationTown: string;
  assemblyConstituency: string;
  locality: string;
  wardNumber: string;
  bloodGroup: string;
  issueDate: string;
  dateOfBirth: string;
  address: string;
  tagline: string;
  regionLine: string;
  appaLine: string;
  protectedReverseTitle: string;
  protectedReverseNote: string;
}

export interface MembershipCardModel {
  isIssued: boolean;
  hasPersonalAccess: boolean;
  recordStatus: 'draft' | MembershipRecordStatus;
  cardLanguage: CardLanguage;
  labels: MembershipCardLabels;
  fullName: string;
  membershipCode: string;
  bloodGroup: string;
  stationTown: string;
  assemblyConstituency: string;
  locality: string;
  wardNumberDisplay: string;
  wardJurisdiction: string;
  issueDateFormatted: string;
  dateOfBirthFormatted: string;
  address: string;
  pinCode?: string | null;
  photoDataUrl: string;
  qrUrl: string;
}

export type ValidationFieldKey =
  | 'photoDataUrl'
  | 'fullName'
  | 'mobileNumber'
  | 'dateOfBirth'
  | 'bloodGroup'
  | 'stationTown'
  | 'assemblyConstituency'
  | 'locality'
  | 'pinCode'
  | 'residentialWard'
  | 'address'
  | 'referralCode'
  | 'cardLanguage'
  | 'gender'
  | 'genderSelfDescribe'
  | 'motherTongue'
  | 'motherTongueOther'
  | 'consentVoluntary'
  | 'consentPublicCard';

export type MembershipValidationErrors = Partial<Record<ValidationFieldKey, string>>;

export function getCardLabels(lang: CardLanguage): MembershipCardLabels {
  if (lang === 'en') {
    return {
      partyPrimary: 'BJP Vasai-Virar',
      partySecondary: 'Vasai-Virar District Organisation · Palghar',
      cardHeading: 'Local Membership Identity Card',
      photoCaption: 'Member Photo',
      fullName: 'Member Name',
      memberNumber: 'Membership No.',
      stationTown: 'Vidhan Sabha / Constituency',
      assemblyConstituency: 'Vidhan Sabha / Constituency',
      locality: 'Locality',
      wardNumber: 'VVCMC Ward',
      bloodGroup: 'Blood Group',
      issueDate: 'Issue Date',
      dateOfBirth: 'Date of Birth',
      address: 'Residential Address',
      tagline: PARTY_TAGLINE_EN,
      regionLine: REGION_LINE_EN,
      appaLine: 'BJP Vasai-Virar Local Organisational Card · Palghar District',
      protectedReverseTitle: 'Protected Personal Details',
      protectedReverseNote:
        'BJP Vasai-Virar local organisational card (Palghar District). Not a national BJP membership card; visit bjp.org for national enrolment.'
    };
  }
  if (lang === 'hi') {
    return {
      partyPrimary: 'भारतीय जनता पार्टी – वसई-विरार',
      partySecondary: 'वसई-विरार जिला संगठन · पालघर',
      cardHeading: 'स्थानीय सदस्यता पहचान पत्र',
      photoCaption: 'सदस्य छायाचित्र',
      fullName: 'सदस्य का नाम',
      memberNumber: 'सदस्यता क्रमांक',
      stationTown: 'विधानसभा / निर्वाचन क्षेत्र',
      assemblyConstituency: 'विधानसभा / निर्वाचन क्षेत्र',
      locality: 'परिसर',
      wardNumber: 'VVCMC वार्ड',
      bloodGroup: 'रक्त समूह',
      issueDate: 'जारी तिथि',
      dateOfBirth: 'जन्म तिथि',
      address: 'निवासी पता',
      tagline: PARTY_TAGLINE_HI,
      regionLine: REGION_LINE_MR,
      appaLine: 'भाजपा वसई-विरार स्थानीय संगठन पहचान पत्र · पालघर जिला',
      protectedReverseTitle: 'संरक्षित व्यक्तिगत विवरण',
      protectedReverseNote:
        'यह भाजपा वसई-विरार स्थानीय संगठन का कार्ड है (पालघर जिला)। राष्ट्रीय भाजपा सदस्यता के लिए bjp.org पर जाएं।'
    };
  }
  return {
    partyPrimary: 'भारतीय जनता पक्ष – वसई-विरार',
    partySecondary: 'वसई-विरार जिल्हा संघटना · पालघर',
    cardHeading: 'स्थानिक सदस्यत्व ओळखपत्र',
    photoCaption: 'सदस्य छायाचित्र',
    fullName: 'सदस्याचे नाव',
    memberNumber: 'सदस्य क्रमांक',
    stationTown: 'विधानसभा / मतदारसंघ',
    assemblyConstituency: 'विधानसभा / मतदारसंघ',
    locality: 'परिसर',
    wardNumber: 'VVCMC प्रभाग',
    bloodGroup: 'रक्तगट',
    issueDate: 'नोंदणी दिनांक',
    dateOfBirth: 'जन्मतारीख',
    address: 'निवासी पत्ता',
    tagline: PARTY_TAGLINE_MR,
    regionLine: REGION_LINE_MR,
    appaLine: APPA_REVERSE_LINE_MR,
    protectedReverseTitle: 'संरक्षित वैयक्तिक तपशील',
    protectedReverseNote:
      'हे भाजप वसई-विरार स्थानिक संघटनेचे ओळखपत्र आहे (पालघर जिल्हा). राष्ट्रीय भाजपा सदस्यत्वासाठी bjp.org ला भेट द्या.'
  };
}

function isStrictCrockford(alnum: string): boolean {
  for (let i = 0; i < alnum.length; i++) {
    if (!CROCKFORD_ALPHABET.includes(alnum[i])) return false;
  }
  return alnum.length > 0;
}

/**
 * Normalizes harmless whitespace, case, and grouping separators on a membership code.
 * Supports:
 * - Current BJP Vasai-Virar 5-char Crockford Base32 local member code: `BJPVV-XXXXX`
 * - Backward-compatible 5-char code: `BVA-XXXXX`
 * - Legacy 20-char Crockford Base32 member code: `BVA-XXXXX-XXXXX-XXXXX-XXXXX`
 * Never silently remaps invalid characters (I, L, O, U) into another ID.
 */
export function normalizeMembershipCode(raw: string): string {
  const cleaned = (raw || '')
    .trim()
    .toUpperCase()
    .replace(/[\s\u2010-\u2015_]+/g, '');
  if (!cleaned) return '';

  let prefix = 'BJPVV';
  let withoutPrefix = cleaned;
  if (cleaned.startsWith('BJPVV')) {
    prefix = 'BJPVV';
    withoutPrefix = cleaned.slice(5);
  } else if (cleaned.startsWith('BVA')) {
    prefix = 'BVA';
    withoutPrefix = cleaned.slice(3);
  }
  const alnum = withoutPrefix.replace(/[^0-9A-Z]/g, '');

  if (alnum.length === 5 && isStrictCrockford(alnum)) {
    return `${prefix}-${alnum}`;
  }
  if (alnum.length === 20 && isStrictCrockford(alnum)) {
    const legacyPrefix = cleaned.startsWith('BJPVV') ? 'BJPVV' : 'BVA';
    return `${legacyPrefix}-${alnum.slice(0, 5)}-${alnum.slice(5, 10)}-${alnum.slice(10, 15)}-${alnum.slice(15, 20)}`;
  }
  return cleaned;
}

export function isValidMembershipCode(code: string): boolean {
  return BVA_SHORT_5_CODE_REGEX.test(code) || LEGACY_MEMBERSHIP_CODE_REGEX.test(code);
}

export function isLegacyMembershipCode(code: string): boolean {
  return LEGACY_MEMBERSHIP_CODE_REGEX.test(code);
}

/**
 * Normalizes ANY valid BJP Vasai-Virar or backward-compatible BVA referral code:
 * - Member / Ward Representative: `BJPVV-XXXXX` or `BVA-XXXXX` (or legacy 20-char / `W0XX-XXXX`)
 * - Admin Named Individual: `BJPVV-XXX`/`BJPVV-XXXX` or `BVA-XXX`/`BVA-XXXX`
 */
export function normalizeReferralCode(raw: string): string {
  const trimmed = (raw || '').trim().toUpperCase();
  if (!trimmed) return '';

  const hyphenNormalized = trimmed.replace(/[\s\u2010-\u2015_]+/g, '-');
  if (LEGACY_REPRESENTATIVE_CODE_REGEX.test(hyphenNormalized)) {
    return hyphenNormalized;
  }

  const compact = trimmed.replace(/[^0-9A-Z]/g, '');
  // Legacy W0XX-XXXX representative code
  const legacyRepMatch = /^W(\d{3})([0-9A-HJKMNP-TV-Z]{4,6})$/.exec(compact);
  if (legacyRepMatch) {
    return `W${legacyRepMatch[1]}-${legacyRepMatch[2]}`;
  }

  if (compact.startsWith('BJPVV')) {
    const body = compact.slice(5);
    if ((body.length === 3 || body.length === 4 || body.length === 5) && isStrictCrockford(body)) {
      return `BJPVV-${body}`;
    }
    if (body.length === 20 && isStrictCrockford(body)) {
      return `BJPVV-${body.slice(0, 5)}-${body.slice(5, 10)}-${body.slice(10, 15)}-${body.slice(15, 20)}`;
    }
  }

  if (compact.startsWith('BVA')) {
    const body = compact.slice(3);
    if ((body.length === 3 || body.length === 4 || body.length === 5) && isStrictCrockford(body)) {
      return `BVA-${body}`;
    }
    if (body.length === 20 && isStrictCrockford(body)) {
      return `BVA-${body.slice(0, 5)}-${body.slice(5, 10)}-${body.slice(10, 15)}-${body.slice(15, 20)}`;
    }
  }

  return hyphenNormalized;
}

export function detectReferralCodeFormat(code: string): ReferralCodeFormat | null {
  if (BVA_NAMED_3_CODE_REGEX.test(code)) return 'BVA-XXX';
  if (BVA_NAMED_4_CODE_REGEX.test(code)) return 'BVA-XXXX';
  if (BVA_SHORT_5_CODE_REGEX.test(code)) return 'BVA-XXXXX';
  if (LEGACY_MEMBERSHIP_CODE_REGEX.test(code) || LEGACY_REPRESENTATIVE_CODE_REGEX.test(code)) {
    return 'LEGACY';
  }
  return null;
}

export function isValidReferralCodeFormat(code: string): boolean {
  return detectReferralCodeFormat(code) !== null;
}

export function normalizeRepresentativeCode(raw: string): string {
  return normalizeReferralCode(raw);
}

export function isValidRepresentativeCode(code: string): boolean {
  return BVA_SHORT_5_CODE_REGEX.test(code) || LEGACY_REPRESENTATIVE_CODE_REGEX.test(code);
}

/**
 * Normalizes Indian mobile digits for format checking only (does NOT verify ownership).
 */
export function normalizeMobileDigits(raw: string): string {
  const digits = (raw || '').replace(/\D+/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobileFormat(raw: string): boolean {
  const digits = normalizeMobileDigits(raw);
  return /^[6-9]\d{9}$/.test(digits);
}

export type SavedCardLookupQuery =
  | { kind: 'code'; normalized: string }
  | { kind: 'mobile'; normalized: string }
  | { kind: 'invalid'; normalized: string };

/**
 * Extracts a raw membership code token from either a bare code or a QR verification URL
 * (`https://.../?card=BJPVV-XXXXX#bva-membership`, `/?card=...`, `#bva-membership?card=...`).
 */
export function extractMembershipCodeFromAnyInput(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/?') ||
    trimmed.startsWith('/#') ||
    trimmed.startsWith('?card=') ||
    trimmed.includes('?card=')
  ) {
    try {
      const normalizedUrl =
        trimmed.startsWith('http://') || trimmed.startsWith('https://')
          ? trimmed
          : `https://bva.local${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
      const parsed = new URL(normalizedUrl);
      const extracted = extractCardCodeFromLocation(parsed.search, parsed.hash);
      if (extracted) {
        return extracted.trim();
      }
    } catch {
      // Fall through to raw input
    }
  }

  return trimmed;
}

/**
 * Returns candidate normalized membership codes in lookup priority order.
 * If the citizen typed an explicit prefix (`BJPVV-...` or `BVA-...`), returns `[normalized]`.
 * If the citizen omitted the prefix (e.g. `7K9M2`), returns both `BJPVV-7K9M2` and `BVA-7K9M2`
 * so legacy `BVA-` cards also resolve cleanly.
 */
export function getMembershipCodeLookupCandidates(raw: string): string[] {
  const token = extractMembershipCodeFromAnyInput(raw);
  const cleaned = token
    .trim()
    .toUpperCase()
    .replace(/[\s\u2010-\u2015_]+/g, '');
  if (!cleaned) return [];

  const normalized = normalizeMembershipCode(token);
  if (!isValidMembershipCode(normalized)) return [];

  if (cleaned.startsWith('BJPVV') || cleaned.startsWith('BVA')) {
    return [normalized];
  }

  const alternate = normalized.startsWith('BJPVV-')
    ? `BVA-${normalized.slice(6)}`
    : normalized.startsWith('BVA-')
      ? `BJPVV-${normalized.slice(4)}`
      : null;

  return alternate && isValidMembershipCode(alternate) ? [normalized, alternate] : [normalized];
}

/**
 * Classifies a citizen's "View Saved Membership Card" lookup input as either:
 * - a valid membership number (`BJPVV-XXXXX`, `BVA-XXXXX`, legacy 20-char code, or scanned QR URL), or
 * - a valid 10-digit Indian mobile number (accepting optional +91 / 0 / spaces / hyphens).
 */
export function detectSavedCardLookupInput(raw: string): SavedCardLookupQuery {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return { kind: 'invalid', normalized: '' };
  }

  const extractedToken = extractMembershipCodeFromAnyInput(trimmed);
  const normalizedCode = normalizeMembershipCode(extractedToken);
  if (isValidMembershipCode(normalizedCode)) {
    return { kind: 'code', normalized: normalizedCode };
  }

  if (/^[+\d\s\-().]+$/.test(trimmed) && isValidIndianMobileFormat(trimmed)) {
    return { kind: 'mobile', normalized: normalizeMobileDigits(trimmed) };
  }

  return { kind: 'invalid', normalized: trimmed };
}

export function normalizeIndianPinCode(raw: string): string {
  return (raw || '').replace(/\D+/g, '').slice(0, 6);
}

export function isValidIndianPinCode(raw: string): boolean {
  const digits = normalizeIndianPinCode(raw);
  return /^[1-9]\d{5}$/.test(digits);
}

/**
 * Parses strictly formatted YYYY-MM-DD calendar dates without ever producing Invalid Date.
 */
export function parseIsoCalendarDate(
  raw: string
): { year: number; month: number; day: number } | null {
  const trimmed = (raw || '').trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(probe.getTime()) ||
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

/**
 * Formats DOB (YYYY-MM-DD) or server-issued ISO timestamp (Asia/Kolkata IST) cleanly in the selected card language.
 * Returns empty string for empty or partial input — never returns "Invalid Date".
 */
export function formatCardDate(
  value: string,
  lang: CardLanguage,
  options?: { isServerTimestamp?: boolean }
): string {
  const trimmed = (value || '').trim();
  if (!trimmed) return '';

  const locale = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';

  if (options?.isServerTimestamp) {
    const dt = new Date(trimmed);
    if (Number.isNaN(dt.getTime())) return '';
    try {
      return new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Kolkata'
      }).format(dt);
    } catch {
      const y = dt.getUTCFullYear();
      const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
      const d = String(dt.getUTCDate()).padStart(2, '0');
      return `${d}/${m}/${y}`;
    }
  }

  const parts = parseIsoCalendarDate(trimmed);
  if (!parts) return '';
  const utcMidday = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12, 0, 0));
  try {
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(utcMidday);
  } catch {
    return `${String(parts.day).padStart(2, '0')}/${String(parts.month).padStart(2, '0')}/${parts.year}`;
  }
}

export function sanitizeCardText(raw: string): string {
  return (raw || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n')
    .trim();
}

export function formatWardCardDisplay(
  wardNumber: number | null | undefined,
  lang: CardLanguage,
  jurisdiction?: string
): string {
  if (!wardNumber || !Number.isFinite(wardNumber) || wardNumber <= 0) return '';
  const cleanJur = sanitizeCardText(jurisdiction || 'VVCMC');
  const numStr = String(Math.floor(wardNumber));
  if (lang === 'mr') {
    return cleanJur ? `प्रभाग क्र. ${numStr} · ${cleanJur}` : `प्रभाग क्र. ${numStr}`;
  }
  if (lang === 'hi') {
    return cleanJur ? `वार्ड संख्या ${numStr} · ${cleanJur}` : `वार्ड संख्या ${numStr}`;
  }
  return cleanJur ? `Ward No. ${numStr} · ${cleanJur}` : `Ward No. ${numStr}`;
}

export function isAcceptablePublicOrigin(origin: string): boolean {
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '::1') {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function buildPublicMembershipQrUrl(
  publicOrigin: string,
  membershipCode: string
): string {
  const cleanOrigin = (publicOrigin || '').trim().replace(/\/+$/, '');
  if (!isAcceptablePublicOrigin(cleanOrigin)) {
    throw new Error('PUBLIC_SITE_ORIGIN must be a valid non-localhost http(s) origin');
  }
  const normalized = normalizeMembershipCode(membershipCode);
  if (!isValidMembershipCode(normalized)) {
    throw new Error('Invalid membership code for QR URL');
  }
  return `${cleanOrigin}/?card=${encodeURIComponent(normalized)}#bva-membership`;
}

/**
 * Extracts a membership lookup code from either:
 * - "/?card=BVA-XXXXX#bva-membership"
 * - "/#bva-membership?card=BVA-XXXXX"
 */
export function extractCardCodeFromLocation(search: string, hash: string): string | null {
  try {
    if (search) {
      const qs = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
      const fromSearch = qs.get('card');
      if (fromSearch && fromSearch.trim()) {
        return fromSearch.trim();
      }
    }
    if (hash && hash.includes('?')) {
      const hashQuery = hash.slice(hash.indexOf('?') + 1);
      const qs = new URLSearchParams(hashQuery);
      const fromHash = qs.get('card');
      if (fromHash && fromHash.trim()) {
        return fromHash.trim();
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Extracts an optional referral code from URL (`/?ref=BVA-XXXX#bva-membership`).
 */
export function extractReferralCodeFromLocation(search: string, hash: string): string | null {
  try {
    if (search) {
      const qs = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
      const fromSearch = qs.get('ref');
      if (fromSearch && fromSearch.trim()) {
        return normalizeReferralCode(fromSearch.trim());
      }
    }
    if (hash && hash.includes('?')) {
      const hashQuery = hash.slice(hash.indexOf('?') + 1);
      const qs = new URLSearchParams(hashQuery);
      const fromHash = qs.get('ref');
      if (fromHash && fromHash.trim()) {
        return normalizeReferralCode(fromHash.trim());
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Validates draft membership data against printable layout limits, compulsory ward confirmation,
 * and consent rules.
 */
export function validateMembershipDraft(
  input: MembershipDraftInput,
  uiLang: CardLanguage = 'en',
  now: Date = new Date()
): { valid: boolean; errors: MembershipValidationErrors } {
  const errors: MembershipValidationErrors = {};
  const msg = (en: string, mr: string, hi: string) =>
    uiLang === 'mr' ? mr : uiLang === 'hi' ? hi : en;

  const fullName = sanitizeCardText(input.fullName);
  const stationTown = sanitizeCardText(input.stationTown || '');
  const locality = sanitizeCardText(input.locality);
  const pinCode = normalizeIndianPinCode(input.pinCode || '');
  const address = sanitizeCardText(input.address);
  const mobile = (input.mobileNumber || '').trim();
  const dob = (input.dateOfBirth || '').trim();
  const rawReferral = sanitizeCardText(input.referralCode || '');

  if (!input.photoDataUrl || !input.photoDataUrl.startsWith('data:image/')) {
    errors.photoDataUrl = msg(
      'Please upload a clear member photograph.',
      'कृपया सदस्याचे स्पष्ट छायाचित्र अपलोड करा.',
      'कृपया सदस्य का स्पष्ट छायाचित्र अपलोड करें।'
    );
  }

  if (fullName.length < FIELD_LIMITS.fullNameMin) {
    errors.fullName = msg(
      'Enter your full name (at least 2 characters).',
      'कृपया तुमचे पूर्ण नाव प्रविष्ट करा (किमान २ अक्षरे).',
      'कृपया अपना पूरा नाम दर्ज करें (कम से कम 2 अक्षर)।'
    );
  } else if (fullName.length > FIELD_LIMITS.fullNameMax) {
    errors.fullName = msg(
      `Full name must fit within ${FIELD_LIMITS.fullNameMax} characters for clear printing.`,
      `स्पष्ट छपाईसाठी पूर्ण नाव जास्तीत जास्त ${FIELD_LIMITS.fullNameMax} अक्षरांत असावे.`,
      `स्पष्ट छपाई के लिए पूरा नाम अधिकतम ${FIELD_LIMITS.fullNameMax} अक्षरों में होना चाहिए।`
    );
  }

  if (!mobile) {
    errors.mobileNumber = msg(
      'Enter a 10-digit mobile number for internal party contact.',
      'अंतर्गत संपर्कासाठी १०-अंकी मोबाईल क्रमांक प्रविष्ट करा.',
      'आंतरिक संपर्क के लिए 10-अंकीय मोबाइल नंबर दर्ज करें।'
    );
  } else if (!isValidIndianMobileFormat(mobile)) {
    errors.mobileNumber = msg(
      'Enter a valid 10-digit Indian mobile number (format check only).',
      'वैध १०-अंकी भारतीय मोबाईल क्रमांक प्रविष्ट करा.',
      'मान्य 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें।'
    );
  }

  const parsedDob = parseIsoCalendarDate(dob);
  if (!dob) {
    errors.dateOfBirth = msg(
      'Select your date of birth.',
      'कृपया तुमची जन्मतारीख निवडा.',
      'कृपया अपनी जन्म तिथि चुनें।'
    );
  } else if (!parsedDob) {
    errors.dateOfBirth = msg(
      'Enter a valid calendar date of birth.',
      'कृपया वैध जन्मतारीख प्रविष्ट करा.',
      'कृपया मान्य जन्म तिथि दर्ज करें।'
    );
  } else {
    const dobUtc = Date.UTC(parsedDob.year, parsedDob.month - 1, parsedDob.day);
    const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    if (dobUtc > todayUtc) {
      errors.dateOfBirth = msg(
        'Date of birth cannot be in the future.',
        'जन्मतारीख भविष्यातील असू शकत नाही.',
        'जन्म तिथि भविष्य की नहीं हो सकती।'
      );
    } else if (parsedDob.year < 1905) {
      errors.dateOfBirth = msg(
        'Please check the birth year entered.',
        'कृपया प्रविष्ट केलेले जन्मवर्ष तपासा.',
        'कृपया दर्ज जन्म वर्ष जांचें।'
      );
    }
  }

  const rawBloodGroup = (input.bloodGroup || '').trim();
  if (!rawBloodGroup) {
    errors.bloodGroup = msg(
      'Please select your blood group (Required — shown on card).',
      'कृपया तुमचा रक्तगट निवडा (आवश्यक — ओळखपत्रावर दिसेल).',
      'कृपया अपना रक्त समूह चुनें (आवश्यक — कार्ड पर दिखेगा)।'
    );
  } else if (!normalizeBloodGroupCode(rawBloodGroup)) {
    errors.bloodGroup = msg(
      'Please select a valid blood group (A+, A-, B+, B-, AB+, AB-, O+, O-).',
      'कृपया वैध रक्तगट निवडा (A+, A-, B+, B-, AB+, AB-, O+, O-).',
      'कृपया मान्य रक्त समूह चुनें (A+, A-, B+, B-, AB+, AB-, O+, O-)।'
    );
  }

  if (stationTown === MANUAL_LOCATION_VALUE || stationTown.length < FIELD_LIMITS.stationTownMin) {
    errors.stationTown = msg(
      'Select or type your Station / Town (shown on the front of your membership card).',
      'कृपया तुमचे स्थानक / शहर निवडा किंवा टाइप करा (ओळखपत्राच्या पुढील बाजूस दिसेल).',
      'कृपया अपना स्टेशन / शहर चुनें या लिखें (यह पहचान पत्र के सामने दिखेगा)।'
    );
  } else if (stationTown.length > FIELD_LIMITS.stationTownMax) {
    errors.stationTown = msg(
      `Station / Town must fit within ${FIELD_LIMITS.stationTownMax} characters.`,
      `स्थानक / शहर जास्तीत जास्त ${FIELD_LIMITS.stationTownMax} अक्षरांत असावे.`,
      `स्टेशन / शहर अधिकतम ${FIELD_LIMITS.stationTownMax} अक्षरों में होना चाहिए।`
    );
  }

  const rawConstituency = sanitizeCardText(input.assemblyConstituency || '');
  if (rawConstituency === MANUAL_CONSTITUENCY_VALUE) {
    errors.assemblyConstituency = msg(
      'Please type your Vidhan Sabha / Assembly Constituency.',
      'कृपया तुमचा विधानसभा मतदारसंघ टाइप करा.',
      'कृपया अपना विधानसभा निर्वाचन क्षेत्र लिखें।'
    );
  } else if (rawConstituency.length > FIELD_LIMITS.assemblyConstituencyMax) {
    errors.assemblyConstituency = msg(
      `Vidhan Sabha / Constituency must be within ${FIELD_LIMITS.assemblyConstituencyMax} characters.`,
      `विधानसभा मतदारसंघ जास्तीत जास्त ${FIELD_LIMITS.assemblyConstituencyMax} अक्षरांत असावा.`,
      `विधानसभा क्षेत्र अधिकतम ${FIELD_LIMITS.assemblyConstituencyMax} अक्षरों में होना चाहिए।`
    );
  }

  if (locality.length < FIELD_LIMITS.localityMin) {
    errors.locality = msg(
      'Select or enter your locality / area.',
      'कृपया तुमचा परिसर किंवा विभाग निवडा / प्रविष्ट करा.',
      'कृपया अपना क्षेत्र या परिसर चुनें / दर्ज करें।'
    );
  } else if (locality.length > FIELD_LIMITS.localityMax) {
    errors.locality = msg(
      `Locality must fit within ${FIELD_LIMITS.localityMax} characters for clear printing.`,
      `स्पष्ट छपाईसाठी परिसर जास्तीत जास्त ${FIELD_LIMITS.localityMax} अक्षरांत असावा.`,
      `स्पष्ट छपाई के लिए क्षेत्र अधिकतम ${FIELD_LIMITS.localityMax} अक्षरों में होना चाहिए।`
    );
  }

  if (pinCode && !isValidIndianPinCode(pinCode)) {
    errors.pinCode = msg(
      'Enter a valid 6-digit Indian PIN code (e.g. 401303).',
      'कृपया वैध ६-अंकी पिन कोड प्रविष्ट करा (उदा. ४०१३०३).',
      'कृपया मान्य 6-अंकीय पिन कोड दर्ज करें (उदा. 401303)।'
    );
  }

  const isPalgharDistrict = isPalgharDistrictJurisdiction(input.wardJurisdiction);
  const wardNum =
    typeof input.residentialWardNumber === 'number' &&
    Number.isInteger(input.residentialWardNumber) &&
    input.residentialWardNumber > 0
      ? input.residentialWardNumber
      : null;
  if (!isPalgharDistrict && !wardNum) {
    errors.residentialWard = msg(
      'Please select and confirm your Municipal Ward (Required).',
      'कृपया आपला महानगरपालिका प्रभाग निवडा आणि निश्चित करा (आवश्यक).',
      'कृपया अपना महानगरपालिका वार्ड चुनें और पुष्टि करें (आवश्यक)।'
    );
  }

  if (address.length < FIELD_LIMITS.addressMin) {
    errors.address = msg(
      'Enter your complete residential address (at least 8 characters).',
      'कृपया तुमचा संपूर्ण पत्ता प्रविष्ट करा (किमान ८ अक्षरे).',
      'कृपया अपना पूरा पता दर्ज करें (कम से कम 8 अक्षर)।'
    );
  } else if (address.length > FIELD_LIMITS.addressMax) {
    errors.address = msg(
      `Address must fit within ${FIELD_LIMITS.addressMax} characters so every line prints without clipping.`,
      `संपूर्ण पत्ता न कापता स्पष्ट छापण्यासाठी जास्तीत जास्त ${FIELD_LIMITS.addressMax} अक्षरांत असावा.`,
      `पूरा पता स्पष्ट रूप से छपने के लिए अधिकतम ${FIELD_LIMITS.addressMax} अक्षरों में होना चाहिए।`
    );
  }

  if (rawReferral) {
    const normalizedRef = normalizeReferralCode(rawReferral);
    if (!isValidReferralCodeFormat(normalizedRef)) {
      errors.referralCode = msg(
        'Enter a valid reference code or leave blank.',
        'वैध संदर्भ कोड प्रविष्ट करा किंवा रिकामा ठेवा.',
        'मान्य संदर्भ कोड दर्ज करें या खाली छोड़ें।'
      );
    }
  }

  if (!['mr', 'en', 'hi'].includes(input.cardLanguage)) {
    errors.cardLanguage = msg(
      'Select a valid card language.',
      'वैध ओळखपत्र भाषा निवडा.',
      'मान्य कार्ड भाषा चुनें।'
    );
  }

  const rawGender = (input.gender || '').trim();
  if (!rawGender) {
    errors.gender = msg(
      'Please select your gender (Required).',
      'कृपया आपले लिंग निवडा (आवश्यक).',
      'कृपया अपना लिंग चुनें (आवश्यक)।'
    );
  } else {
    const gCode = normalizeGenderCode(rawGender);
    if (!gCode) {
      errors.gender = msg(
        'Please select a valid gender option.',
        'कृपया वैध लिंग पर्याय निवडा.',
        'कृपया मान्य लिंग विकल्प चुनें।'
      );
    } else if (gCode === 'self_describe') {
      const cleanDesc = sanitizeCardText(input.genderSelfDescribe || '');
      if (!cleanDesc) {
        errors.genderSelfDescribe = msg(
          'Please specify your self-description.',
          'कृपया स्वतःचे वर्णन नमूद करा.',
          'कृपया अपना विवरण लिखें।'
        );
      } else if (cleanDesc.length > FIELD_LIMITS.selfDescribeMax) {
        errors.genderSelfDescribe = msg(
          `Self-description must be within ${FIELD_LIMITS.selfDescribeMax} characters.`,
          `ओळख वर्णन जास्तीत जास्त ${FIELD_LIMITS.selfDescribeMax} अक्षरांत असावे.`,
          `स्वयं विवरण अधिकतम ${FIELD_LIMITS.selfDescribeMax} अक्षरों में होना चाहिए।`
        );
      }
    }
  }

  const rawMotherTongue = (input.motherTongue || '').trim();
  if (!rawMotherTongue) {
    errors.motherTongue = msg(
      'Please select your mother tongue (Required).',
      'कृपया आपली मातृभाषा निवडा (आवश्यक).',
      'कृपया अपनी मातृभाषा चुनें (आवश्यक)।'
    );
  } else {
    const mtCode = normalizeMotherTongueCode(rawMotherTongue);
    if (!mtCode) {
      errors.motherTongue = msg(
        'Please select a valid mother tongue option.',
        'कृपया वैध मातृभाषा पर्याय निवडा.',
        'कृपया मान्य मातृभाषा विकल्प चुनें।'
      );
    } else if (mtCode === 'other') {
      const cleanOther = sanitizeCardText(input.motherTongueOther || '');
      if (!cleanOther) {
        errors.motherTongueOther = msg(
          'Please specify your mother tongue.',
          'कृपया आपली मातृभाषा नमूद करा.',
          'कृपया अपनी मातृभाषा लिखें।'
        );
      } else if (cleanOther.length > FIELD_LIMITS.motherTongueOtherMax) {
        errors.motherTongueOther = msg(
          `Mother tongue specification must be within ${FIELD_LIMITS.motherTongueOtherMax} characters.`,
          `मातृभाषा तपशील जास्तीत जास्त ${FIELD_LIMITS.motherTongueOtherMax} अक्षरांत असावा.`,
          `मातृभाषा विवरण अधिकतम ${FIELD_LIMITS.motherTongueOtherMax} अक्षरों में होना चाहिए।`
        );
      }
    }
  }

  if (!input.consentVoluntary) {
    errors.consentVoluntary = msg(
      'Please confirm voluntary BJP Vasai-Virar local organisational membership.',
      'कृपया भाजप वसई-विरार स्थानिक संघटना सदस्यत्वाची ऐच्छिक संमती द्या.',
      'कृपया भाजपा वसई-विरार स्थानीय संगठन की स्वैच्छिक सदस्यता की पुष्टि करें।'
    );
  }

  if (!input.consentPublicCard) {
    errors.consentPublicCard = msg(
      'Please confirm consent for front-of-card QR verification display.',
      'कृपया ओळखपत्राच्या पुढील बाजूवरील QR पडताळणीसाठी संमती द्या.',
      'कृपया कार्ड के सामने QR सत्यापन प्रदर्शन हेतु सहमति की पुष्टि करें।'
    );
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Authoritative single shared card-rendering model used by BOTH live preview AND PNG/PDF export.
 * Keeps blank draft fields genuinely empty (no fake names, invented codes, or simulated QRs).
 * Front displays Station / Town (with safe fallback to locality for legacy records).
 * Back displays Confirmed Municipal Ward Number alongside DOB and Residential Address.
 */
export function buildMembershipCardModel(params: {
  draft?: Partial<MembershipDraftInput>;
  savedRecord?: SavedMembershipCardRecord | null;
  displayLanguage: CardLanguage;
}): MembershipCardModel {
  const { draft, savedRecord, displayLanguage } = params;
  const labels = getCardLabels(displayLanguage);

  if (savedRecord) {
    const personal = isPersonalMembershipRecord(savedRecord);
    const stationOrLocality =
      sanitizeCardText(savedRecord.stationTown || '') || sanitizeCardText(savedRecord.locality || '');
    const wardJurisdiction = sanitizeCardText(savedRecord.wardJurisdiction || 'VVCMC');
    const rawConstituency =
      sanitizeCardText(savedRecord.assemblyConstituency || '') ||
      inferVidhanSabhaForStationTown(savedRecord.stationTown || '');
    const constituencyFormatted = formatAssemblyConstituencyCardDisplay(
      rawConstituency,
      displayLanguage
    );
    // Card Front displays uppercase Place / Station (e.g. PALGHAR, NALASOPARA) under Vidhan Sabha / Constituency
    const frontPlaceOrConstituency = stationOrLocality || constituencyFormatted;
    return {
      isIssued: true,
      hasPersonalAccess: personal,
      recordStatus: savedRecord.recordStatus || 'active',
      cardLanguage: displayLanguage,
      labels,
      fullName: savedRecord.fullName,
      membershipCode: savedRecord.membershipCode,
      bloodGroup: normalizeBloodGroupCode(savedRecord.bloodGroup) || '',
      stationTown: stationOrLocality,
      assemblyConstituency: frontPlaceOrConstituency,
      locality: savedRecord.locality,
      wardNumberDisplay: formatWardCardDisplay(
        savedRecord.residentialWardNumber,
        displayLanguage,
        wardJurisdiction
      ),
      wardJurisdiction,
      issueDateFormatted: formatCardDate(savedRecord.issuedAt, displayLanguage, {
        isServerTimestamp: true
      }),
      dateOfBirthFormatted: personal
        ? formatCardDate(savedRecord.dateOfBirth, displayLanguage)
        : '',
      address: personal ? savedRecord.address : '',
      pinCode: personal ? sanitizeCardText(savedRecord.pinCode || '') : '',
      photoDataUrl: savedRecord.photoDataUrl,
      qrUrl: savedRecord.qrUrl
    };
  }

  const draftStation = sanitizeCardText(draft?.stationTown || '');
  const draftLocality = sanitizeCardText(draft?.locality || '');
  const draftJurisdiction = sanitizeCardText(draft?.wardJurisdiction || 'VVCMC');
  const draftConstituencyRaw = sanitizeCardText(draft?.assemblyConstituency || '');
  const draftConstituencyFormatted =
    draftConstituencyRaw && draftConstituencyRaw !== MANUAL_CONSTITUENCY_VALUE
      ? formatAssemblyConstituencyCardDisplay(draftConstituencyRaw, displayLanguage)
      : '';
  const cleanDraftStation =
    draftStation && draftStation !== MANUAL_LOCATION_VALUE ? draftStation : '';
  const frontPlaceOrConstituency =
    cleanDraftStation || draftConstituencyFormatted || draftLocality;

  return {
    isIssued: false,
    hasPersonalAccess: true,
    recordStatus: 'draft',
    cardLanguage: displayLanguage,
    labels,
    fullName: sanitizeCardText(draft?.fullName || ''),
    membershipCode: '',
    bloodGroup: normalizeBloodGroupCode(draft?.bloodGroup) || '',
    stationTown: cleanDraftStation || draftLocality,
    assemblyConstituency: frontPlaceOrConstituency,
    locality: draftLocality,
    wardNumberDisplay: formatWardCardDisplay(
      draft?.residentialWardNumber,
      displayLanguage,
      draftJurisdiction
    ),
    wardJurisdiction: draftJurisdiction,
    issueDateFormatted: '',
    dateOfBirthFormatted: formatCardDate(draft?.dateOfBirth || '', displayLanguage),
    address: sanitizeCardText(draft?.address || ''),
    pinCode: sanitizeCardText(draft?.pinCode || ''),
    photoDataUrl: draft?.photoDataUrl || '',
    qrUrl: ''
  };
}

export function getFieldCardSide(field: CardFocusField | null): CardSide | null {
  if (!field) return null;
  if (field === 'dateOfBirth' || field === 'address' || field === 'ward') return 'back';
  return 'front';
}

export function resolveAutoCardSide(params: {
  focusField: CardFocusField | null;
  previousGroup: CardSide | null;
  currentSide: CardSide;
  manualOverride: boolean;
}): { nextSide: CardSide; nextManualOverride: boolean; nextGroup: CardSide | null } {
  const targetGroup = getFieldCardSide(params.focusField);
  if (!targetGroup) {
    return {
      nextSide: params.currentSide,
      nextManualOverride: params.manualOverride,
      nextGroup: params.previousGroup
    };
  }
  // If user intentionally entered a different form group (front <-> back), transition once and clear manual override
  if (targetGroup !== params.previousGroup) {
    return {
      nextSide: targetGroup,
      nextManualOverride: false,
      nextGroup: targetGroup
    };
  }
  // Same group: respect manual Front/Back choice and never flip per keystroke
  return {
    nextSide: params.currentSide,
    nextManualOverride: params.manualOverride,
    nextGroup: targetGroup
  };
}
