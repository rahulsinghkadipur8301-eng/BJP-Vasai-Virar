import { WARD_GEO_PROFILES } from '../data/dossier/wardProfiles.ts';
import { PALGHAR_DISTRICT_PLACES } from './membershipRules.ts';
import type {
  LocalityOption,
  LocationReferenceBundle,
  MunicipalJurisdictionOption,
  TownStationOption,
  WardLocalityRelationRecord,
  WardReferenceOption
} from './wardSuggestionRules.ts';

function mapZoneToTownId(zone: string): string {
  if (zone.startsWith('Virar')) return 'VVCMC-VIRAR';
  if (zone.startsWith('Nalasopara')) return 'VVCMC-NALASOPARA';
  if (zone.startsWith('Vasai')) return 'VVCMC-VASAI';
  return 'VVCMC-NAIGAON';
}

function slugifyLocalityKey(townId: string, nameEn: string): string {
  const slug = nameEn
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const townPart = townId.replace('VVCMC-', '');
  return `LOC-${townPart}-${slug}`;
}

const EXTRA_ALIASES_BY_LOCALITY_EN: Record<string, string[]> = {
  'Global City': ['Rustomjee Global City', 'Virar Global City', 'ग्लोबल सिटी विरार'],
  'Bolinj Naka': ['Bolinj', 'Virar Bolinj', 'बोळींज'],
  'VIVA College Road': ['Viva College', 'Virar West College Road', 'विवा कॉलेज'],
  'MHADA Colony Virar': ['Mhada Virar', 'Virar Mhada', 'म्हाडा विरार'],
  'Manvelpada': ['Manvel Pada', 'Virar East Manvelpada', 'मनवेल पाडा'],
  'Phoolpada': ['Fulpada', 'Phulpada', 'फुलपाडा विरार'],
  'Jivdani Road': ['Jivdani Mandir Road', 'Jivdani Foothill', 'जीवदानी'],
  'Gokul Township': ['Gokul Twp', 'Virar Gokul', 'गोकुळ टाऊनशिप'],
  'Yashwant Nagar Virar': ['Yashwant Nagar', 'Virar Yashwant Nagar', 'यशवंत नगर'],
  'Nilemore': ['Nalla Sopara West Nilemore', 'Nalasopara Nilemore', 'निळेमोरे'],
  'Patankar Park': ['Nalasopara Patankar Park', 'पाटणकर पार्क'],
  'Fun Fiesta Road': ['Fun Fiesta', 'Nalasopara Fun Fiesta', 'फन फिएस्टा'],
  'Achole Road': ['Achole', 'Nalla Sopara Achole', 'आचोळे'],
  'Pragati Nagar': ['Nalasopara Pragati Nagar', 'प्रगती नगर नालासोपारा'],
  'Tulinj': ['Tulinj Road', 'Nalasopara Tulinj', 'तुळींज रोड'],
  'Oswal Nagari': ['Oswal Nagri', 'Nalasopara Oswal Nagari', 'ओसवाल नगरी'],
  'Central Park': ['Nalasopara Central Park', 'सेंट्रल पार्क नालासोपारा'],
  'Pelhar': ['Pelhar Dam Road', 'NH48 Pelhar', 'पेल्हार'],
  'Waliv': ['Valiv', 'Vasai Waliv', 'वालीव फाटा'],
  'Sativali': ['Sativali Road', 'Vasai Sativali', 'सातीवली'],
  'Evershine City': ['Evershine', 'Vasai Evershine', 'एव्हरशाईन'],
  'Vasant Nagari': ['Vasai Vasant Nagari', 'वसंत नगरी वसई'],
  'Ambadi Road': ['Ambadi', 'Vasai Ambadi Road', 'आंबाडी रोड'],
  'Manickpur': ['Manikpur', 'Vasai Manikpur', 'माणिकपूर वसई'],
  'Vasai Road Station West': ['Vasai Road West', 'Vasai Station West', 'वसई रोड पश्चिम'],
  'Killa Bunder Vasai Fort': ['Vasai Fort', 'Vasai Killa', 'वसई किल्ला'],
  'Naigaon West': ['Naigaon Station West', 'नायगाव पश्चिम'],
  'Naigaon East': ['Naigaon Station East', 'Sun City Naigaon', 'नायगाव पूर्व'],
  'Virat Nagar': ['Virat Nagar Virar', 'Virar West Virat Nagar', 'विराट नगर विरार'],
  'Marambalpada': ['Marambal Pada', 'Virar Marambalpada', 'मरंबळपाडा'],
  'Kargil Nagar': ['Virar East Kargil Nagar', 'Kargil Nagar Virar', 'कारगिल नगर'],
  'Gopchar Pada': ['Gopcharpada', 'Chandansar Gopchar Pada', 'गोपचर पाडा'],
  'Damodar Nagar': ['Damodar Nagar Nalasopara', 'नालासोपारा दामोदर नगर'],
  'Samel Pada': ['Samelpada', 'Nalasopara Samel Pada', 'समेळपाडा'],
  'Chakradhar Nagar': ['Nalasopara West Chakradhar Nagar', 'चक्रधर नगर'],
  'Ganesh Nagar': ['Ganesh Nagar Nalasopara', 'गणेश नगर नालासोपारा'],
  'Vijay Nagar': ['Vijay Nagar Nalasopara East', 'विजय नगर नालासोपारा'],
  'Alkapuri': ['Alkapuri Nalasopara East', 'अल्कापुरी नालासोपारा'],
  'Dhaniv Baug': ['Dhaniv Bag', 'Dhaniv Nalasopara East', 'धनीव बाग'],
  'Bilalpada': ['Bilal Pada', 'Nalasopara Bilalpada', 'बिलालपाडा'],
  'Panchvati Vasai East': ['Panchvati', 'Vasai East Panchvati', 'पंचवटी वसई पूर्व'],
  'Madhuban Township': ['Madhuban Vasai East', 'मधुबन टाऊनशिप'],
  'Navghar Vasai East': ['Navghar East', 'नवघर वसई पूर्व'],
  'Chulna': ['Chulne', 'Vasai Chulna', 'चुळणा वसई'],
  'Sandor': ['Vasai Sandor', 'सांडोर वसई']
};

const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'] as const;

function toMarathiNumber(num: number): string {
  return String(num)
    .split('')
    .map((ch) => DEVANAGARI_DIGITS[Number(ch)] ?? ch)
    .join('');
}

export function getStaticJurisdictions(): MunicipalJurisdictionOption[] {
  return [
    {
      jurisdictionId: 'VVCMC',
      nameEn: 'Vasai-Virar City Municipal Corporation (VVCMC)',
      nameMr: 'वसई-विरार शहर महानगरपालिका (VVCMC)',
      nameHi: 'वसई-विरार शहर महानगरपालिका (VVCMC)',
      district: 'Palghar',
      state: 'Maharashtra',
      activeBoundaryVersion: 'VVCMC-2026-v1',
      sourceDocument: 'VVCMC Official Ward Delimitation & Jan 2026 Municipal Gazette',
      verificationStatus: 'verified'
    },
    {
      jurisdictionId: 'PALGHAR',
      nameEn: 'Palghar District (Outside VVCMC)',
      nameMr: 'पालघर जिल्हा (VVCMC बाहेरील)',
      nameHi: 'पालघर जिला (VVCMC के बाहर)',
      district: 'Palghar',
      state: 'Maharashtra',
      activeBoundaryVersion: 'PALGHAR-DIST-2026-v1',
      sourceDocument: 'Palghar District Collectorate & Assembly Constituency Directory',
      verificationStatus: 'verified'
    },
    {
      jurisdictionId: 'PALGHAR_DISTRICT',
      nameEn: 'Palghar District — Municipal Council / Gram Panchayat',
      nameMr: 'पालघर जिल्हा — नगरपरिषद / ग्रामपंचायत',
      nameHi: 'पालघर जिला — नगर परिषद / ग्राम पंचायत',
      district: 'Palghar',
      state: 'Maharashtra',
      activeBoundaryVersion: 'PALGHAR-DIST-2026-v1',
      sourceDocument: 'Palghar District Collectorate & Assembly Constituency Directory',
      verificationStatus: 'verified'
    }
  ];
}

export function getStaticTowns(): TownStationOption[] {
  return PALGHAR_DISTRICT_PLACES.map((p) => ({
    townId: p.townId,
    jurisdictionId: p.jurisdictionId,
    nameEn: p.nameEn,
    nameMr: p.nameMr,
    nameHi: p.nameHi,
    cardDisplayLabel: p.cardDisplayLabel,
    sortOrder: p.sortOrder
  }));
}

export function getStaticVerifiedWards(): WardReferenceOption[] {
  const byNumber = new Map<number, WardReferenceOption>();

  for (const w of WARD_GEO_PROFILES) {
    byNumber.set(w.wardNumber, {
      wardId: `VVCMC-W${String(w.wardNumber).padStart(2, '0')}`,
      jurisdiction: 'VVCMC',
      wardNumber: w.wardNumber,
      wardNameEn: w.areaTitle.en,
      wardNameMr: w.areaTitle.mr,
      wardNameHi: w.areaTitle.hi,
      assemblyConstituency: w.constituency,
      boundaryVersion: 'VVCMC-2026-v1',
      effectiveDate: '2026-01-17',
      sourceDocument: 'VVCMC Official Ward Delimitation & Jan 2026 Municipal Gazette',
      verificationStatus: 'verified',
      prabhagSamiti: w.prabhagSamiti,
      prabhagSamitiNameEn: w.prabhagSamitiName.en,
      prabhagSamitiNameMr: w.prabhagSamitiName.mr,
      prabhagSamitiNameHi: w.prabhagSamitiName.hi,
      seatCount: w.seatCount,
      seatLabels: [...w.seatLabels],
      pinCodes: [...w.pinCodes],
      geographicBeltEn: w.geographicBelt.en,
      geographicBeltMr: w.geographicBelt.mr,
      geographicBeltHi: w.geographicBelt.hi
    });
  }

  for (let wardNum = 1; wardNum <= 29; wardNum += 1) {
    if (!byNumber.has(wardNum)) {
      byNumber.set(wardNum, {
        wardId: `VVCMC-W${String(wardNum).padStart(2, '0')}`,
        jurisdiction: 'VVCMC',
        wardNumber: wardNum,
        wardNameEn: `VVCMC Municipal Ward ${wardNum}`,
        wardNameMr: `वसई-विरार महापालिका प्रभाग ${toMarathiNumber(wardNum)}`,
        wardNameHi: `वसई-विरार महापालिका वार्ड ${wardNum}`,
        assemblyConstituency: '',
        boundaryVersion: 'VVCMC-2026-v1',
        effectiveDate: '2026-01-17',
        sourceDocument: 'VVCMC Official Ward Delimitation & Jan 2026 Municipal Gazette',
        verificationStatus: 'official_number'
      });
    }
  }

  return Array.from(byNumber.values()).sort((a, b) => a.wardNumber - b.wardNumber);
}

export function getStaticLocationReferenceBundle(): LocationReferenceBundle {
  const jurisdictions = getStaticJurisdictions();
  const towns = getStaticTowns();
  const wards = getStaticVerifiedWards();

  const localityMap = new Map<string, LocalityOption>();
  const relationKeySet = new Set<string>();
  const wardLocalityRelations: WardLocalityRelationRecord[] = [];

  for (const profile of WARD_GEO_PROFILES) {
    const wardId = `VVCMC-W${String(profile.wardNumber).padStart(2, '0')}`;
    const townId = mapZoneToTownId(profile.zone);

    for (const loc of profile.localities) {
      const localityId = slugifyLocalityKey(townId, loc.en);
      const existing = localityMap.get(localityId);
      const baseAliases = [
        loc.en,
        loc.mr,
        loc.hi,
        ...(EXTRA_ALIASES_BY_LOCALITY_EN[loc.en] || [])
      ];

      if (!existing) {
        localityMap.set(localityId, {
          localityId,
          jurisdictionId: 'VVCMC',
          townId,
          nameEn: loc.en,
          nameMr: loc.mr,
          nameHi: loc.hi,
          pinCodes: [...profile.pinCodes],
          aliases: Array.from(new Set(baseAliases)),
          verificationStatus: 'verified'
        });
      } else {
        existing.pinCodes = Array.from(new Set([...existing.pinCodes, ...profile.pinCodes]));
        existing.aliases = Array.from(new Set([...existing.aliases, ...baseAliases]));
      }

      const primaryKey = `${wardId}::${localityId}`;
      if (!relationKeySet.has(primaryKey)) {
        relationKeySet.add(primaryKey);
        wardLocalityRelations.push({
          wardId,
          localityId,
          boundaryVersion: 'VVCMC-2026-v1',
          matchType: 'primary',
          noteEn: `Official VVCMC mapping places ${loc.en} within Ward ${profile.wardNumber}.`
        });
      }
    }
  }

  for (const profile of WARD_GEO_PROFILES) {
    const townId = mapZoneToTownId(profile.zone);
    const neighboringWards = WARD_GEO_PROFILES.filter(
      (other) =>
        other.wardNumber !== profile.wardNumber &&
        other.zone === profile.zone &&
        other.pinCodes.some((p) => profile.pinCodes.includes(p))
    );

    if (neighboringWards.length === 0) continue;
    const closest = neighboringWards
      .map((other) => ({
        other,
        dist: Math.hypot(other.lat - profile.lat, other.lng - profile.lng)
      }))
      .sort((a, b) => a.dist - b.dist)[0]?.other;

    if (!closest) continue;
    const neighborWardId = `VVCMC-W${String(closest.wardNumber).padStart(2, '0')}`;

    for (const loc of profile.localities) {
      const localityId = slugifyLocalityKey(townId, loc.en);
      const relKey = `${neighborWardId}::${localityId}`;
      if (!relationKeySet.has(relKey)) {
        relationKeySet.add(relKey);
        wardLocalityRelations.push({
          wardId: neighborWardId,
          localityId,
          boundaryVersion: 'VVCMC-2026-v1',
          matchType: 'neighboring',
          noteEn: `Adjacent ward (${closest.wardNumber}) borders ${loc.en} in ${profile.zone}.`
        });
      }
    }
  }

  const localities = Array.from(localityMap.values()).sort((a, b) =>
    a.nameEn.localeCompare(b.nameEn)
  );

  return {
    jurisdictions,
    towns,
    localities,
    wardLocalityRelations,
    wards
  };
}
