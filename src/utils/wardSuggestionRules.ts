import type { CardLanguage } from './membershipRules.ts';

export interface MunicipalJurisdictionOption {
  jurisdictionId: string;
  nameEn: string;
  nameMr: string;
  nameHi: string;
  district: string;
  state: string;
  activeBoundaryVersion: string;
  sourceDocument: string;
  verificationStatus: string;
}

export interface TownStationOption {
  townId: string;
  jurisdictionId: string;
  nameEn: string;
  nameMr: string;
  nameHi: string;
  cardDisplayLabel: string;
  sortOrder: number;
}

export interface LocalityOption {
  localityId: string;
  jurisdictionId: string;
  townId: string;
  nameEn: string;
  nameMr: string;
  nameHi: string;
  pinCodes: string[];
  aliases: string[];
  verificationStatus: string;
}

export interface WardLocalityRelationRecord {
  wardId: string;
  localityId: string;
  boundaryVersion: string;
  matchType: 'primary' | 'neighboring';
  noteEn: string;
}

export interface WardReferenceOption {
  wardId: string;
  jurisdiction: string;
  wardNumber: number;
  wardNameEn: string;
  wardNameMr: string;
  wardNameHi: string;
  assemblyConstituency: string;
  boundaryVersion: string;
  effectiveDate: string;
  sourceDocument: string;
  verificationStatus: string;
  prabhagSamiti?: string;
  prabhagSamitiNameEn?: string;
  prabhagSamitiNameMr?: string;
  prabhagSamitiNameHi?: string;
  seatCount?: number;
  seatLabels?: string[];
  pinCodes?: string[];
  geographicBeltEn?: string;
  geographicBeltMr?: string;
  geographicBeltHi?: string;
}

export interface LocationReferenceBundle {
  jurisdictions: MunicipalJurisdictionOption[];
  towns: TownStationOption[];
  localities: LocalityOption[];
  wardLocalityRelations: WardLocalityRelationRecord[];
  wards: WardReferenceOption[];
}

export type WardMatchSignal =
  | 'explicit_ward'
  | 'locality'
  | 'address'
  | 'pin_code'
  | 'station_town'
  | 'vidhan_sabha';

export interface WardSuggestionCandidate {
  wardId: string;
  wardNumber: number;
  jurisdiction: string;
  wardNameEn: string;
  wardNameMr: string;
  wardNameHi: string;
  assemblyConstituency?: string;
  prabhagSamiti?: string;
  prabhagSamitiNameEn?: string;
  prabhagSamitiNameMr?: string;
  prabhagSamitiNameHi?: string;
  seatCount?: number;
  seatLabels?: string[];
  pinCodes?: string[];
  boundaryVersion: string;
  matchType: 'primary' | 'neighboring' | 'address_match' | 'pin_match';
  confidence: 'strong' | 'possible';
  score: number;
  matchedSignals?: WardMatchSignal[];
  explanationEn: string;
  explanationMr: string;
  explanationHi: string;
}

export interface WardSuggestionResponse {
  suggestions: WardSuggestionCandidate[];
  status: 'unambiguous' | 'multiple_candidates' | 'no_direct_match';
  advisoryEn: string;
  advisoryMr: string;
  advisoryHi: string;
}

export function normalizeLocationSearchText(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[.,/\\()[\]\-_·—–&]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function devanagariToAsciiDigits(raw: string): string {
  return raw.replace(/[०-९]/g, (ch) => String(ch.charCodeAt(0) - 0x0966));
}

/**
 * Extracts canonical Assembly Constituency number (e.g. '132' for Nalasopara, '133' for Vasai)
 * from any English/Marathi/Hindi label format such as '133 — Vasai', '133-Vasai', 'वसई विधानसभा'.
 */
export function normalizeAssemblyConstituencyCode(raw?: string): string {
  if (!raw) return '';
  const cleaned = normalizeLocationSearchText(devanagariToAsciiDigits(raw));
  if (!cleaned) return '';
  const numMatch = cleaned.match(/\b(128|129|130|131|132|133)\b/);
  if (numMatch) return numMatch[1];
  if (cleaned.includes('nalasopara') || cleaned.includes('nallasopara') || cleaned.includes('नालासोपारा')) {
    return '132';
  }
  if (cleaned.includes('vasai') || cleaned.includes('वसई')) {
    return '133';
  }
  if (cleaned.includes('boisar') || cleaned.includes('बोईसर')) return '131';
  if (cleaned.includes('palghar') || cleaned.includes('पालघर')) return '130';
  if (cleaned.includes('vikramgad') || cleaned.includes('विक्रमगड') || cleaned.includes('विक्रमगढ़')) return '129';
  if (cleaned.includes('dahanu') || cleaned.includes('डहाणू') || cleaned.includes('डहाणू')) return '128';
  return '';
}

/**
 * Infers one of the 4 VVCMC town buckets from Station/Town text, address text, or PIN code.
 */
function inferVvcmcTownId(params: {
  townId?: string;
  stationTown?: string;
  localityText?: string;
  addressText?: string;
  pinCode?: string;
}): string {
  const rawTownId = (params.townId || '').trim();
  if (rawTownId && rawTownId !== '__MANUAL__' && rawTownId.startsWith('VVCMC-')) {
    return rawTownId;
  }

  const hay = normalizeLocationSearchText(
    [params.stationTown, params.localityText, params.addressText].filter(Boolean).join(' ')
  );
  if (hay.includes('virar') || hay.includes('विरार') || hay.includes('agashi') || hay.includes('arnala') || hay.includes('bolinj')) {
    return 'VVCMC-VIRAR';
  }
  if (hay.includes('nalasopara') || hay.includes('nallasopara') || hay.includes('nalla sopara') || hay.includes('नालासोपारा') || hay.includes('sopara')) {
    return 'VVCMC-NALASOPARA';
  }
  if (hay.includes('naigaon') || hay.includes('नायगाव') || hay.includes('नायगांव') || hay.includes('juchandra')) {
    return 'VVCMC-NAIGAON';
  }
  if (hay.includes('vasai') || hay.includes('वसई') || hay.includes('manickpur') || hay.includes('manikpur') || hay.includes('waliv') || hay.includes('evershine')) {
    return 'VVCMC-VASAI';
  }

  const pin = (params.pinCode || '').replace(/\D+/g, '').slice(0, 6);
  if (pin === '401301' || pin === '401302' || pin === '401303' || pin === '401305') return 'VVCMC-VIRAR';
  if (pin === '401203' || pin === '401209') return 'VVCMC-NALASOPARA';
  if (pin === '401207') return 'VVCMC-NAIGAON';
  if (pin === '401201' || pin === '401202') return 'VVCMC-VASAI';
  return '';
}

/**
 * Detects whether the user's station/town, locality, address, or PIN indicates East vs West side of the railway line.
 */
function inferEastWestSide(params: {
  stationTown?: string;
  localityText?: string;
  addressText?: string;
  pinCode?: string;
}): 'east' | 'west' | '' {
  const hay = normalizeLocationSearchText(
    [params.stationTown, params.localityText, params.addressText].filter(Boolean).join(' ')
  );
  const hasWest =
    /\bwest\b|\(w\)|\bw\b|पश्चिम/.test(hay);
  const hasEast =
    /\beast\b|\(e\)|\be\b|पूर्व/.test(hay);

  if (hasWest && !hasEast) return 'west';
  if (hasEast && !hasWest) return 'east';

  const pin = (params.pinCode || '').replace(/\D+/g, '').slice(0, 6);
  if (pin === '401303' || pin === '401301' || pin === '401302' || pin === '401203' || pin === '401202' || pin === '401201' || pin === '401207') {
    return 'west';
  }
  if (pin === '401305' || pin === '401209' || pin === '401208') {
    return 'east';
  }
  return '';
}

/**
 * Extracts explicit Ward / Prabhag number mentioned directly in full residential address text
 * (e.g. "Ward 8", "Ward No. 15", "Prabhag 7", "प्रभाग १२").
 */
function extractExplicitWardNumber(addressText: string): number | null {
  if (!addressText) return null;
  const ascii = devanagariToAsciiDigits(addressText);
  const match = ascii.match(/(?:\bward\b|\bprabhag\b|प्रभाग|वार्ड)\s*(?:no\.?|number|क्र\.?|क्रमांक|#|:|-)?\s*(\d{1,3})\b/i);
  if (!match) return null;
  const num = Number(match[1]);
  return Number.isInteger(num) && num >= 1 && num <= 150 ? num : null;
}

/**
 * Filters localities strictly within the selected Jurisdiction and Station/Town
 * and matches against English, Marathi, Hindi names, aliases, and PIN codes.
 */
export function filterContextualLocalities(params: {
  localities: LocalityOption[];
  jurisdictionId?: string;
  townId?: string;
  query?: string;
}): LocalityOption[] {
  const { localities, jurisdictionId, townId, query } = params;
  const q = normalizeLocationSearchText(query || '');
  const effectiveTownId = townId === '__MANUAL__' ? '' : townId;

  return localities.filter((loc) => {
    if (jurisdictionId && loc.jurisdictionId !== jurisdictionId) return false;
    if (effectiveTownId && loc.townId !== effectiveTownId) return false;
    if (!q) return true;

    const haystacks = [
      loc.nameEn,
      loc.nameMr,
      loc.nameHi,
      ...loc.aliases,
      ...loc.pinCodes
    ].map(normalizeLocationSearchText);

    return haystacks.some((h) => h.includes(q));
  });
}

/**
 * Honest, deterministic, 5-signal Municipal Ward suggestion engine combining:
 * 1. Station / Town / Village
 * 2. Vidhan Sabha / Assembly Constituency
 * 3. Locality / Area (selected or typed)
 * 4. 6-digit PIN code
 * 5. Full Residential Address (landmarks, road names, East/West side, or explicit Ward/Prabhag number)
 *
 * Never fabricates a ward when zero real geographic signal matches.
 */
export function computeWardSuggestions(
  bundle: LocationReferenceBundle,
  input: {
    jurisdictionId?: string;
    townId?: string;
    stationTown?: string;
    assemblyConstituency?: string;
    localityId?: string | null;
    localityText?: string;
    addressText?: string;
    pinCode?: string;
  }
): WardSuggestionResponse {
  const jurisdictionId = (input.jurisdictionId || 'VVCMC').trim().toUpperCase();
  if (jurisdictionId !== 'VVCMC') {
    return {
      suggestions: [],
      status: 'no_direct_match',
      advisoryEn:
        'VVCMC Municipal Ward suggestions apply only to Vasai–Virar City Municipal Corporation areas. Municipal Ward is optional for this location.',
      advisoryMr:
        'वसई-विरार शहर महानगरपालिका (VVCMC) क्षेत्रासाठीच प्रभाग सूचना लागू आहेत. या ठिकाणासाठी प्रभाग ऐच्छिक आहे.',
      advisoryHi:
        'वसई-विरार शहर महानगरपालिका (VVCMC) क्षेत्र के लिए ही वार्ड सुझाव लागू हैं। इस स्थान के लिए वार्ड वैकल्पिक है।'
    };
  }

  const rawTownId = (input.townId || '').trim();
  const explicitVvcmcTownId =
    rawTownId && rawTownId !== '__MANUAL__' && rawTownId.startsWith('VVCMC-') ? rawTownId : '';
  const effectiveTownId = inferVvcmcTownId({
    townId: rawTownId,
    stationTown: input.stationTown,
    localityText: input.localityText,
    addressText: input.addressText,
    pinCode: input.pinCode
  });
  const stationTownQuery = normalizeLocationSearchText(input.stationTown || '');
  const targetAcCode = normalizeAssemblyConstituencyCode(input.assemblyConstituency || '');
  const localityId = (input.localityId || '').trim();
  const localityQuery = normalizeLocationSearchText(input.localityText || '');
  const addressQuery = normalizeLocationSearchText(input.addressText || '');
  const pinCode = (input.pinCode || '').replace(/\D+/g, '').slice(0, 6);
  const inferredSide = inferEastWestSide({
    stationTown: input.stationTown,
    localityText: input.localityText,
    addressText: input.addressText,
    pinCode
  });

  const wardById = new Map<string, WardReferenceOption>();
  const wardByNumber = new Map<number, WardReferenceOption>();
  for (const w of bundle.wards) {
    if (!jurisdictionId || w.jurisdiction === jurisdictionId) {
      wardById.set(w.wardId, w);
      wardByNumber.set(w.wardNumber, w);
    }
  }

  const localityById = new Map<string, LocalityOption>();
  for (const loc of bundle.localities) {
    localityById.set(loc.localityId, loc);
  }

  // Precompute each ward's primary townId & PIN codes & East/West metadata from relations
  const wardMeta = new Map<
    string,
    { townIds: Set<string>; pinCodes: Set<string>; eastScore: number; westScore: number }
  >();
  for (const rel of bundle.wardLocalityRelations) {
    if (rel.matchType !== 'primary') continue;
    const loc = localityById.get(rel.localityId);
    if (!loc) continue;
    let meta = wardMeta.get(rel.wardId);
    if (!meta) {
      meta = { townIds: new Set(), pinCodes: new Set(), eastScore: 0, westScore: 0 };
      wardMeta.set(rel.wardId, meta);
    }
    meta.townIds.add(loc.townId);
    for (const p of loc.pinCodes) {
      meta.pinCodes.add(p);
      if (p === '401305' || p === '401209' || p === '401208') meta.eastScore += 1;
      if (
        p === '401303' ||
        p === '401301' ||
        p === '401302' ||
        p === '401203' ||
        p === '401202' ||
        p === '401201' ||
        p === '401207'
      ) {
        meta.westScore += 1;
      }
    }
  }

  const scoreMap = new Map<
    string,
    {
      score: number;
      matchType: WardSuggestionCandidate['matchType'];
      matchedLocalityNameEn: string;
      signals: Set<WardMatchSignal>;
      explicitWardHit: boolean;
    }
  >();

  const bump = (
    wardId: string,
    points: number,
    matchType: WardSuggestionCandidate['matchType'],
    matchedLocalityNameEn: string,
    signal?: WardMatchSignal,
    explicitWardHit = false
  ) => {
    if (!wardById.has(wardId)) return;
    const prev = scoreMap.get(wardId);
    if (!prev) {
      const signals = new Set<WardMatchSignal>();
      if (signal) signals.add(signal);
      scoreMap.set(wardId, {
        score: points,
        matchType,
        matchedLocalityNameEn,
        signals,
        explicitWardHit
      });
      return;
    }
    const rankOrder: Record<WardSuggestionCandidate['matchType'], number> = {
      primary: 4,
      address_match: 3,
      neighboring: 2,
      pin_match: 1
    };
    const nextSignals = new Set(prev.signals);
    if (signal) nextSignals.add(signal);
    scoreMap.set(wardId, {
      score: prev.score + points,
      matchType: rankOrder[matchType] > rankOrder[prev.matchType] ? matchType : prev.matchType,
      matchedLocalityNameEn: prev.matchedLocalityNameEn || matchedLocalityNameEn,
      signals: nextSignals,
      explicitWardHit: prev.explicitWardHit || explicitWardHit
    });
  };

  // 0. Explicit Ward / Prabhag number written inside full residential address (highest certainty)
  const explicitWardNum = extractExplicitWardNumber(
    [input.addressText, input.localityText].filter(Boolean).join(' ')
  );
  if (explicitWardNum !== null) {
    const exactWard = wardByNumber.get(explicitWardNum);
    if (exactWard) {
      bump(exactWard.wardId, 195, 'primary', exactWard.wardNameEn, 'explicit_ward', true);
    }
  }

  // Signal 1: Exact Selected Locality ID (highest geographic precision)
  if (localityId) {
    const loc = localityById.get(localityId);
    const relations = bundle.wardLocalityRelations.filter((r) => r.localityId === localityId);
    for (const rel of relations) {
      if (rel.matchType === 'primary') {
        bump(rel.wardId, 160, 'primary', loc?.nameEn || '', 'locality');
      } else {
        bump(rel.wardId, 58, 'neighboring', loc?.nameEn || '', 'locality');
      }
    }
  }

  // Signal 2: Typed Locality Text, Station/Town, & Free-Text Residential Address (Aliases & Landmarks)
  const BROAD_ZONE_TOKENS = new Set([
    'virar',
    'virar west',
    'virar east',
    'nalasopara',
    'nalasopara west',
    'nalasopara east',
    'nallasopara',
    'vasai',
    'vasai west',
    'vasai east',
    'vasai road',
    'naigaon',
    'naigaon west',
    'naigaon east',
    'palghar',
    'road',
    'nagar',
    'colony',
    'park',
    'west',
    'east',
    'gaon',
    'pada',
    'station',
    'area',
    'sector',
    'phase',
    'building',
    'wing',
    'flat',
    'near',
    'opp',
    'opposite'
  ]);

  const combinedSearch = [localityQuery, addressQuery, stationTownQuery].filter(Boolean).join(' ');
  if (combinedSearch) {
    const allJurisdictionLocalities = bundle.localities.filter(
      (loc) => !jurisdictionId || loc.jurisdictionId === jurisdictionId
    );
    const seenHits = new Set<string>();

    for (const loc of allJurisdictionLocalities) {
      const inSelectedTown = !effectiveTownId || loc.townId === effectiveTownId;
      const terms = [loc.nameEn, loc.nameMr, loc.nameHi, ...loc.aliases]
        .map(normalizeLocationSearchText)
        .filter((t) => t.length >= 3 && !BROAD_ZONE_TOKENS.has(t));

      const exactLocalityHit =
        localityQuery.length >= 3 &&
        terms.some((t) => t === localityQuery || (localityQuery.includes(t) && t.length >= 4));
      const addressHit =
        addressQuery.length >= 4 &&
        terms.some((t) => addressQuery.includes(t) && t.length >= 4);
      const stationHit =
        stationTownQuery.length >= 4 &&
        !BROAD_ZONE_TOKENS.has(stationTownQuery) &&
        terms.some((t) => t === stationTownQuery || (stationTownQuery.includes(t) && t.length >= 5));

      if (!exactLocalityHit && !addressHit && !stationHit) continue;
      if (
        !inSelectedTown &&
        !exactLocalityHit &&
        !(addressHit && terms.some((t) => addressQuery.includes(t) && t.length >= 6))
      ) {
        continue;
      }

      const relations = bundle.wardLocalityRelations.filter(
        (r) => r.localityId === loc.localityId
      );
      for (const rel of relations) {
        const hitKind = exactLocalityHit ? 'loc' : addressHit ? 'addr' : 'stn';
        const hitKey = `${rel.wardId}:${loc.localityId}:${hitKind}`;
        if (seenHits.has(hitKey)) continue;
        seenHits.add(hitKey);

        const townFactor = inSelectedTown ? 1 : 0.72;
        if (rel.matchType === 'primary') {
          const basePts = exactLocalityHit
            ? loc.localityId === localityId
              ? 20
              : 95
            : addressHit
              ? 48
              : 48;
          bump(
            rel.wardId,
            Math.round(basePts * townFactor),
            exactLocalityHit ? 'primary' : 'address_match',
            loc.nameEn,
            exactLocalityHit ? 'locality' : addressHit ? 'address' : 'station_town'
          );
        } else {
          bump(
            rel.wardId,
            Math.round(26 * townFactor),
            'neighboring',
            loc.nameEn,
            exactLocalityHit ? 'locality' : 'address'
          );
        }
      }
    }

    // 2b. Direct Official Ward Name segment matching for wards not yet matched above
    if (addressQuery.length >= 4 || localityQuery.length >= 3) {
      for (const w of wardById.values()) {
        if (scoreMap.has(w.wardId)) continue;
        const segments = [w.wardNameEn, w.wardNameMr, w.wardNameHi]
          .flatMap((name) => name.split(/[,&·/|]|(?:\band\b)|(?:व)|(?:एवं)/i))
          .map(normalizeLocationSearchText)
          .filter((seg) => seg.length >= 4 && !BROAD_ZONE_TOKENS.has(seg));

        const matchedSeg = segments.find(
          (seg) =>
            (localityQuery.length >= 3 && (localityQuery.includes(seg) || seg === localityQuery)) ||
            (addressQuery.length >= 4 && addressQuery.includes(seg))
        );
        if (matchedSeg) {
          const isLoc = localityQuery.length >= 3 && localityQuery.includes(matchedSeg);
          bump(
            w.wardId,
            isLoc ? 72 : 48,
            isLoc ? 'primary' : 'address_match',
            w.wardNameEn,
            isLoc ? 'locality' : 'address'
          );
        }
      }
    }
  }

  // Signal 3: 6-Digit PIN Code Corroboration (+18 to every unique primary ward sharing that PIN)
  if (/^[1-9]\d{5}$/.test(pinCode)) {
    const pinLocalities = bundle.localities.filter(
      (loc) =>
        (!jurisdictionId || loc.jurisdictionId === jurisdictionId) &&
        (!explicitVvcmcTownId || loc.townId === explicitVvcmcTownId) &&
        loc.pinCodes.includes(pinCode)
    );
    const seenPinWards = new Set<string>();
    for (const loc of pinLocalities) {
      const primaryRels = bundle.wardLocalityRelations.filter(
        (r) => r.localityId === loc.localityId && r.matchType === 'primary'
      );
      for (const rel of primaryRels) {
        if (seenPinWards.has(rel.wardId)) continue;
        seenPinWards.add(rel.wardId);
        bump(rel.wardId, 18, 'pin_match', loc.nameEn, 'pin_code');
      }
    }
  }

  // Signal 4: Gentle Corroboration using Station/Town, East/West Side & Vidhan Sabha Constituency
  // Only refines wards that already earned a real locality/address match (never inflates pin_match-only wards).
  if (scoreMap.size > 0) {
    for (const [wardId, info] of scoreMap.entries()) {
      if (info.matchType === 'pin_match') continue;
      const w = wardById.get(wardId);
      if (!w) continue;
      const meta = wardMeta.get(wardId);
      let delta = 0;
      const nextSignals = new Set(info.signals);

      if (effectiveTownId && meta && meta.townIds.size > 0) {
        if (meta.townIds.has(effectiveTownId)) {
          delta += 6;
          if (stationTownQuery) nextSignals.add('station_town');
        } else if (!info.explicitWardHit) {
          delta -= 12;
        }
      }

      if (targetAcCode) {
        const wardAcCode = normalizeAssemblyConstituencyCode(w.assemblyConstituency);
        if (wardAcCode && wardAcCode === targetAcCode) {
          delta += 16;
          nextSignals.add('vidhan_sabha');
        } else if (wardAcCode && wardAcCode !== targetAcCode && !info.explicitWardHit) {
          delta -= 14;
        }
      }

      if (inferredSide && meta) {
        const wardIsEast = meta.eastScore > meta.westScore;
        const wardIsWest = meta.westScore > meta.eastScore;
        if ((inferredSide === 'east' && wardIsEast) || (inferredSide === 'west' && wardIsWest)) {
          delta += 6;
          if (stationTownQuery) nextSignals.add('station_town');
        } else if (
          ((inferredSide === 'east' && wardIsWest) || (inferredSide === 'west' && wardIsEast)) &&
          !info.explicitWardHit
        ) {
          delta -= 10;
        }
      }

      scoreMap.set(wardId, {
        ...info,
        score: Math.max(1, info.score + delta),
        signals: nextSignals
      });
    }
  }

  const ranked: WardSuggestionCandidate[] = Array.from(scoreMap.entries())
    .map(([wardId, info]) => {
      const w = wardById.get(wardId)!;
      const isStrong =
        info.explicitWardHit ||
        ((info.matchType === 'primary' || info.matchType === 'address_match') && info.score >= 80);
      const locLabel = info.matchedLocalityNameEn || w.wardNameEn;
      const matchedSignals = Array.from(info.signals);

      let explanationEn = `Mapped to ${locLabel} under ${w.boundaryVersion}. Please verify before confirming.`;
      let explanationMr = `${locLabel} या परिसराच्या नोंदीनुसार हा प्रभाग सुचवला आहे. कृपया खात्री करून निवडा.`;
      let explanationHi = `${locLabel} क्षेत्र के मानचित्रण के अनुसार यह वार्ड सुझाया गया है। कृपया पुष्टि कर चुनें।`;

      if (info.explicitWardHit) {
        explanationEn = `Matched Ward ${w.wardNumber} directly from your residential address text.`;
        explanationMr = `तुमच्या निवासी पत्त्यात नमूद प्रभाग ${w.wardNumber} नुसार थेट जुळणी.`;
        explanationHi = `आपके निवास पते में उल्लिखित वार्ड ${w.wardNumber} से सीधा मिलान।`;
      } else if (info.matchType === 'neighboring') {
        explanationEn = `Neighboring ward near ${locLabel} — nearby streets or buildings may fall across this boundary.`;
        explanationMr = `${locLabel} लगतचा प्रभाग — काही रस्ते किंवा इमारती या प्रभाग सीमेत येऊ शकतात.`;
        explanationHi = `${locLabel} के निकटवर्ती वार्ड — पास की सड़कें या इमारतें इस सीमा में आ सकती हैं।`;
      } else if (info.matchType === 'address_match') {
        explanationEn = `Matches "${locLabel}" detected in your full residential address${
          matchedSignals.includes('vidhan_sabha') ? ` & ${w.assemblyConstituency}` : ''
        }.`;
        explanationMr = `आपल्या पूर्ण पत्त्यातील "${locLabel}" या संदर्भाशी जुळणारा प्रभाग.`;
        explanationHi = `आपके पूर्ण पते में मिले "${locLabel}" संदर्भ से मेल खाने वाला वार्ड।`;
      } else if (info.matchType === 'pin_match') {
        explanationEn = `Shares PIN code ${pinCode} within VVCMC. Multiple wards share this PIN — confirm your exact ward.`;
        explanationMr = `पिन कोड ${pinCode} मधील VVCMC प्रभाग. एकाच पिन कोडमध्ये अनेक प्रभाग येतात — कृपया अचूक प्रभाग निवडा.`;
        explanationHi = `पिन कोड ${pinCode} के अंतर्गत VVCMC वार्ड। एक ही पिन कोड में कई वार्ड आते हैं — कृपया सटीक वार्ड चुनें।`;
      }

      const confidence: WardSuggestionCandidate['confidence'] = isStrong ? 'strong' : 'possible';
      return {
        wardId: w.wardId,
        wardNumber: w.wardNumber,
        jurisdiction: w.jurisdiction,
        wardNameEn: w.wardNameEn,
        wardNameMr: w.wardNameMr,
        wardNameHi: w.wardNameHi,
        assemblyConstituency: w.assemblyConstituency,
        prabhagSamiti: w.prabhagSamiti,
        prabhagSamitiNameEn: w.prabhagSamitiNameEn,
        prabhagSamitiNameMr: w.prabhagSamitiNameMr,
        prabhagSamitiNameHi: w.prabhagSamitiNameHi,
        seatCount: w.seatCount,
        seatLabels: w.seatLabels,
        pinCodes: w.pinCodes,
        boundaryVersion: w.boundaryVersion,
        matchType: info.matchType,
        confidence,
        score: info.score,
        matchedSignals,
        explanationEn,
        explanationMr,
        explanationHi
      };
    })
    .sort((a, b) => b.score - a.score || a.wardNumber - b.wardNumber)
    .slice(0, 4);

  if (ranked.length === 0) {
    return {
      suggestions: [],
      status: 'no_direct_match',
      advisoryEn:
        'We could not automatically map this address to a single ward. Please select your exact Municipal Ward from the official VVCMC ward list below.',
      advisoryMr:
        'या पत्त्यावरून एकच प्रभाग आपोआप निश्चित करता आला नाही. कृपया खालील अधिकृत प्रभाग यादीतून तुमचा अचूक प्रभाग निवडा.',
      advisoryHi:
        'इस पते से कोई एक वार्ड स्वतः निर्धारित नहीं हो सका। कृपया नीचे दी गई आधिकारिक वार्ड सूची से अपना सटीक वार्ड चुनें।'
    };
  }

  const strongCount = ranked.filter((c) => c.confidence === 'strong').length;
  const isMultiple =
    strongCount > 1 ||
    (ranked.length > 1 && ranked[1].score >= 50) ||
    ranked[0].matchType === 'pin_match';

  if (!isMultiple) {
    return {
      suggestions: ranked,
      status: 'unambiguous',
      advisoryEn:
        'Most likely Municipal Ward based on your verified locality and address. Please confirm below.',
      advisoryMr:
        'तुमच्या निवडलेल्या परिसर व पत्त्यावरून सर्वाधिक जुळणारा प्रभाग सुचवला आहे. कृपया खाली खात्री करा.',
      advisoryHi:
        'आपके चुने हुए क्षेत्र व पते के अनुसार सबसे संभावित वार्ड सुझाया गया है। कृपया नीचे पुष्टि करें।'
    };
  }

  return {
    suggestions: ranked,
    status: 'multiple_candidates',
    advisoryEn:
      'Nearby or overlapping ward boundaries detected for this locality/PIN. Please confirm your exact residential ward.',
    advisoryMr:
      'या परिसर किंवा पिन कोडमध्ये लगतच्या प्रभाग सीमा आढळल्या आहेत. कृपया आपला अचूक निवासी प्रभाग निवडा.',
    advisoryHi:
      'इस क्षेत्र या पिन कोड में निकटवर्ती वार्ड सीमाएं हैं। कृपया अपना सटीक निवासी वार्ड चुनें।'
  };
}

export function getLocalizedTownName(town: TownStationOption, lang: CardLanguage): string {
  return lang === 'mr' ? town.nameMr : lang === 'hi' ? town.nameHi : town.nameEn;
}

export function getLocalizedLocalityName(loc: LocalityOption, lang: CardLanguage): string {
  return lang === 'mr' ? loc.nameMr : lang === 'hi' ? loc.nameHi : loc.nameEn;
}

export function getLocalizedWardName(
  ward: Pick<WardReferenceOption, 'wardNameEn' | 'wardNameMr' | 'wardNameHi'>,
  lang: CardLanguage
): string {
  return lang === 'mr' ? ward.wardNameMr : lang === 'hi' ? ward.wardNameHi : ward.wardNameEn;
}
