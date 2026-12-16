import { asc, eq, sql } from 'drizzle-orm';
import { db, isPostgresConfigured } from '../db/index.ts';
import {
  bvaLocalities,
  bvaLocalityAliases,
  bvaMemberships,
  bvaMunicipalJurisdictions,
  bvaReferralCodes,
  bvaRepresentatives,
  bvaTownsStations,
  bvaWardLocalityRelations,
  bvaWards
} from '../db/schema.ts';
import { WARD_GEO_PROFILES, getWardGeoProfileByNumber } from '../data/dossier/wardProfiles.ts';
import { PALGHAR_DISTRICT_PLACES } from '../utils/membershipRules.ts';
import {
  type LocalityOption,
  type LocationReferenceBundle,
  type MunicipalJurisdictionOption,
  type TownStationOption,
  type WardLocalityRelationRecord,
  type WardReferenceOption,
  normalizeLocationSearchText
} from '../utils/wardSuggestionRules.ts';

export type VerifiedWardOption = WardReferenceOption;

let seededOnce = false;
let seedInFlight: Promise<void> | null = null;

const REFERENCE_CACHE_TTL_MS = 60_000;
let cachedWards: { data: VerifiedWardOption[]; expiresAt: number } | null = null;
let cachedLocationBundle: { data: LocationReferenceBundle; expiresAt: number } | null = null;

export function invalidateLocationReferenceCache(): void {
  cachedWards = null;
  cachedLocationBundle = null;
}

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

const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'] as const;

function toMarathiNumber(num: number): string {
  return String(num)
    .split('')
    .map((ch) => DEVANAGARI_DIGITS[Number(ch)] ?? ch)
    .join('');
}

export function getStaticVerifiedWards(): VerifiedWardOption[] {
  const byNumber = new Map<number, VerifiedWardOption>();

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

  // Ensure every official VVCMC ward (1–29) is selectable in Step 7 without inventing unverified locality names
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

/**
 * Builds the complete static verified LocationReferenceBundle directly from verified VVCMC ward profiles.
 * Includes primary ward-locality links plus neighboring-ward boundary links within the same zone/PIN
 * so the ward suggestion engine honestly alerts residents near multi-ward boundaries.
 */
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

  // Add honest neighboring-ward relations for adjacent wards in the same zone sharing a PIN code
  // (e.g. Virar West 401303 spans Wards 3, 7, 8 — adjacent roads near boundary should be disclosed)
  for (const profile of WARD_GEO_PROFILES) {
    const townId = mapZoneToTownId(profile.zone);
    const neighboringWards = WARD_GEO_PROFILES.filter(
      (other) =>
        other.wardNumber !== profile.wardNumber &&
        other.zone === profile.zone &&
        other.pinCodes.some((p) => profile.pinCodes.includes(p))
    );

    if (neighboringWards.length === 0) continue;
    // Link only the closest neighboring ward by WGS84 distance to keep suggestions focused & truthful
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

/**
 * Idempotently seeds:
 * 1. Verified VVCMC wards (`bva_wards`)
 * 2. Normalized Location Reference hierarchy (`bva_municipal_jurisdictions`, `bva_towns_stations`,
 *    `bva_localities`, `bva_locality_aliases`, `bva_ward_locality_relations`)
 * 3. Backfills any existing `bva_memberships` and `bva_representatives` into the global
 *    `bva_referral_codes` registry (ON CONFLICT DO NOTHING) so global uniqueness covers legacy records.
 */
export async function ensureVerifiedWardsSeeded(): Promise<void> {
  if (seededOnce || !isPostgresConfigured()) return;
  if (seedInFlight) return seedInFlight;

  seedInFlight = (async () => {
    try {
      const bundle = getStaticLocationReferenceBundle();

      await db
        .insert(bvaWards)
        .values(
          bundle.wards.map((w) => ({
            wardId: w.wardId,
            jurisdiction: w.jurisdiction,
            wardNumber: w.wardNumber,
            wardNameEn: w.wardNameEn,
            wardNameMr: w.wardNameMr,
            wardNameHi: w.wardNameHi,
            assemblyConstituency: w.assemblyConstituency,
            boundaryVersion: w.boundaryVersion,
            effectiveDate: w.effectiveDate,
            sourceDocument: w.sourceDocument,
            verificationStatus: w.verificationStatus
          }))
        )
        .onConflictDoNothing();

      // Upgrade any legacy placeholder VVCMC ward rows (e.g. previous official_number rows for Wards 2,5,10,11,15-18,22,23)
      const existingWards = await db
        .select({
          wardId: bvaWards.wardId,
          wardNameEn: bvaWards.wardNameEn,
          assemblyConstituency: bvaWards.assemblyConstituency,
          verificationStatus: bvaWards.verificationStatus
        })
        .from(bvaWards);
      const staticByWardId = new Map(bundle.wards.map((w) => [w.wardId, w]));
      let upgradedAny = false;
      for (const existing of existingWards) {
        const target = staticByWardId.get(existing.wardId);
        if (!target || target.verificationStatus !== 'verified') continue;
        const isPlaceholder =
          existing.verificationStatus === 'official_number' ||
          !existing.assemblyConstituency ||
          existing.wardNameEn.startsWith('VVCMC Municipal Ward ');
        if (isPlaceholder) {
          await db
            .update(bvaWards)
            .set({
              wardNameEn: target.wardNameEn,
              wardNameMr: target.wardNameMr,
              wardNameHi: target.wardNameHi,
              assemblyConstituency: target.assemblyConstituency,
              boundaryVersion: target.boundaryVersion,
              effectiveDate: target.effectiveDate,
              sourceDocument: target.sourceDocument,
              verificationStatus: 'verified',
              updatedAt: new Date()
            })
            .where(eq(bvaWards.wardId, target.wardId));
          upgradedAny = true;
        }
      }
      if (upgradedAny) {
        invalidateLocationReferenceCache();
      }

      await db
        .insert(bvaMunicipalJurisdictions)
        .values(
          bundle.jurisdictions.map((j) => ({
            jurisdictionId: j.jurisdictionId,
            nameEn: j.nameEn,
            nameMr: j.nameMr,
            nameHi: j.nameHi,
            district: j.district,
            state: j.state,
            activeBoundaryVersion: j.activeBoundaryVersion,
            sourceDocument: j.sourceDocument,
            verificationStatus: j.verificationStatus
          }))
        )
        .onConflictDoNothing();

      await db
        .insert(bvaTownsStations)
        .values(
          bundle.towns.map((t) => ({
            townId: t.townId,
            jurisdictionId: t.jurisdictionId,
            nameEn: t.nameEn,
            nameMr: t.nameMr,
            nameHi: t.nameHi,
            cardDisplayLabel: t.cardDisplayLabel,
            sortOrder: t.sortOrder
          }))
        )
        .onConflictDoNothing();

      await db
        .insert(bvaLocalities)
        .values(
          bundle.localities.map((l) => ({
            localityId: l.localityId,
            jurisdictionId: l.jurisdictionId,
            townId: l.townId,
            nameEn: l.nameEn,
            nameMr: l.nameMr,
            nameHi: l.nameHi,
            pinCodesCsv: l.pinCodes.join(','),
            verificationStatus: l.verificationStatus
          }))
        )
        .onConflictDoNothing();

      const aliasRows: Array<{ localityId: string; aliasText: string; normalizedAlias: string }> = [];
      const seenAliasPairs = new Set<string>();
      for (const loc of bundle.localities) {
        for (const aliasText of loc.aliases) {
          const normalizedAlias = normalizeLocationSearchText(aliasText);
          if (!normalizedAlias) continue;
          const pairKey = `${loc.localityId}::${normalizedAlias}`;
          if (seenAliasPairs.has(pairKey)) continue;
          seenAliasPairs.add(pairKey);
          aliasRows.push({
            localityId: loc.localityId,
            aliasText,
            normalizedAlias
          });
        }
      }
      if (aliasRows.length > 0) {
        await db.insert(bvaLocalityAliases).values(aliasRows).onConflictDoNothing();
      }

      if (bundle.wardLocalityRelations.length > 0) {
        await db
          .insert(bvaWardLocalityRelations)
          .values(
            bundle.wardLocalityRelations.map((rel) => ({
              wardId: rel.wardId,
              localityId: rel.localityId,
              boundaryVersion: rel.boundaryVersion,
              matchType: rel.matchType,
              noteEn: rel.noteEn
            }))
          )
          .onConflictDoNothing();
      }

      // Fast pure-SQL idempotent backfill for any legacy members/representatives missing from bva_referral_codes
      // Avoids loading thousands of rows into Node.js memory on Cloud Run cold starts
      await db.execute(sql`
        INSERT INTO bva_referral_codes (
          code, code_format, owner_type, owner_ref_id, owner_display_name,
          jurisdiction_id, assigned_ward_id, assigned_ward_number,
          status, valid_from, expires_at
        )
        SELECT
          m.membership_code,
          CASE
            WHEN m.membership_code ~ '^(?:BJPVV|BVA)-[0-9A-HJKMNP-TV-Z]{5}$' THEN 'BVA-XXXXX'
            ELSE 'LEGACY'
          END,
          'MEMBER',
          m.membership_code,
          m.full_name,
          COALESCE(NULLIF(m.ward_jurisdiction, ''), 'VVCMC'),
          m.residential_ward_id,
          m.residential_ward_number,
          CASE WHEN m.record_status = 'active' THEN 'active' ELSE 'suspended' END,
          TO_CHAR(m.issued_at AT TIME ZONE 'UTC', 'YYYY-MM-DD'),
          NULL
        FROM bva_memberships m
        LEFT JOIN bva_referral_codes rc ON rc.code = m.membership_code
        WHERE rc.code IS NULL
        ON CONFLICT (code) DO NOTHING
      `);

      await db.execute(sql`
        INSERT INTO bva_referral_codes (
          code, code_format, owner_type, owner_ref_id, owner_display_name,
          jurisdiction_id, assigned_ward_id, assigned_ward_number,
          status, valid_from, expires_at
        )
        SELECT
          r.referral_code,
          CASE
            WHEN r.referral_code ~ '^(?:BJPVV|BVA)-[0-9A-HJKMNP-TV-Z]{5}$' THEN 'BVA-XXXXX'
            ELSE 'LEGACY'
          END,
          'WARD_REPRESENTATIVE',
          r.rep_id,
          r.full_name,
          COALESCE(NULLIF(r.jurisdiction, ''), 'VVCMC'),
          r.assigned_ward_id,
          r.assigned_ward_number,
          COALESCE(NULLIF(r.referral_code_status, ''), 'active'),
          COALESCE(NULLIF(r.term_start, ''), '2026-01-17'),
          r.term_end
        FROM bva_representatives r
        LEFT JOIN bva_referral_codes rc ON rc.code = r.referral_code
        WHERE rc.code IS NULL
        ON CONFLICT (code) DO NOTHING
      `);

      seededOnce = true;
    } catch (err) {
      console.error(
        'ensureVerifiedWardsSeeded warning:',
        err instanceof Error ? err.message : 'unknown'
      );
    } finally {
      seedInFlight = null;
    }
  })();

  return seedInFlight;
}

export async function listVerifiedWards(): Promise<VerifiedWardOption[]> {
  if (!isPostgresConfigured()) {
    return getStaticVerifiedWards();
  }
  const now = Date.now();
  if (cachedWards && cachedWards.expiresAt > now) {
    return cachedWards.data;
  }
  await ensureVerifiedWardsSeeded();
  try {
    const rows = await db
      .select({
        wardId: bvaWards.wardId,
        jurisdiction: bvaWards.jurisdiction,
        wardNumber: bvaWards.wardNumber,
        wardNameEn: bvaWards.wardNameEn,
        wardNameMr: bvaWards.wardNameMr,
        wardNameHi: bvaWards.wardNameHi,
        assemblyConstituency: bvaWards.assemblyConstituency,
        boundaryVersion: bvaWards.boundaryVersion,
        effectiveDate: bvaWards.effectiveDate,
        sourceDocument: bvaWards.sourceDocument,
        verificationStatus: bvaWards.verificationStatus
      })
      .from(bvaWards)
      .orderBy(asc(bvaWards.wardNumber));

    const staticWards = getStaticVerifiedWards();
    const seenWardIds = new Set(rows.map((r) => r.wardId));
    const enrichRow = (r: VerifiedWardOption): VerifiedWardOption => {
      const profile = getWardGeoProfileByNumber(r.wardNumber);
      if (!profile) return r;
      return {
        ...r,
        prabhagSamiti: profile.prabhagSamiti,
        prabhagSamitiNameEn: profile.prabhagSamitiName.en,
        prabhagSamitiNameMr: profile.prabhagSamitiName.mr,
        prabhagSamitiNameHi: profile.prabhagSamitiName.hi,
        seatCount: profile.seatCount,
        seatLabels: [...profile.seatLabels],
        pinCodes: [...profile.pinCodes],
        geographicBeltEn: profile.geographicBelt.en,
        geographicBeltMr: profile.geographicBelt.mr,
        geographicBeltHi: profile.geographicBelt.hi
      };
    };
    const result =
      rows.length > 0
        ? [
            ...rows.map(enrichRow),
            ...staticWards.filter((w) => !seenWardIds.has(w.wardId))
          ].sort((a, b) => a.wardNumber - b.wardNumber)
        : staticWards;
    cachedWards = { data: result, expiresAt: Date.now() + REFERENCE_CACHE_TTL_MS };
    return result;
  } catch {
    return getStaticVerifiedWards();
  }
}

export async function getLocationReferenceBundle(): Promise<LocationReferenceBundle> {
  if (!isPostgresConfigured()) {
    return getStaticLocationReferenceBundle();
  }
  const now = Date.now();
  if (cachedLocationBundle && cachedLocationBundle.expiresAt > now) {
    return cachedLocationBundle.data;
  }
  await ensureVerifiedWardsSeeded();
  try {
    const [jurisdictions, towns, localityRows, aliasRows, relationRows, wards] = await Promise.all([
      db.select().from(bvaMunicipalJurisdictions).orderBy(asc(bvaMunicipalJurisdictions.jurisdictionId)),
      db.select().from(bvaTownsStations).orderBy(asc(bvaTownsStations.sortOrder)),
      db.select().from(bvaLocalities).orderBy(asc(bvaLocalities.nameEn)),
      db.select().from(bvaLocalityAliases),
      db.select().from(bvaWardLocalityRelations),
      listVerifiedWards()
    ]);

    if (jurisdictions.length === 0 || towns.length === 0 || localityRows.length === 0) {
      return getStaticLocationReferenceBundle();
    }

    const aliasesByLocality = new Map<string, string[]>();
    for (const a of aliasRows) {
      const list = aliasesByLocality.get(a.localityId) || [];
      list.push(a.aliasText);
      aliasesByLocality.set(a.localityId, list);
    }

    const localities: LocalityOption[] = localityRows.map((l) => ({
      localityId: l.localityId,
      jurisdictionId: l.jurisdictionId,
      townId: l.townId,
      nameEn: l.nameEn,
      nameMr: l.nameMr,
      nameHi: l.nameHi,
      pinCodes: l.pinCodesCsv
        ? l.pinCodesCsv
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean)
        : [],
      aliases: aliasesByLocality.get(l.localityId) || [],
      verificationStatus: l.verificationStatus
    }));

    const wardLocalityRelations: WardLocalityRelationRecord[] = relationRows.map((r) => ({
      wardId: r.wardId,
      localityId: r.localityId,
      boundaryVersion: r.boundaryVersion,
      matchType: r.matchType === 'neighboring' ? 'neighboring' : 'primary',
      noteEn: r.noteEn
    }));

    const staticBundle = getStaticLocationReferenceBundle();
    const seenJurisdictions = new Set(jurisdictions.map((j) => j.jurisdictionId));
    const mergedJurisdictions = [
      ...jurisdictions,
      ...staticBundle.jurisdictions.filter((j) => !seenJurisdictions.has(j.jurisdictionId))
    ];

    const seenTowns = new Set(towns.map((t) => t.townId));
    const mergedTowns = [
      ...towns,
      ...staticBundle.towns.filter((t) => !seenTowns.has(t.townId))
    ].sort((a, b) => a.sortOrder - b.sortOrder);

    const bundle: LocationReferenceBundle = {
      jurisdictions: mergedJurisdictions,
      towns: mergedTowns,
      localities,
      wardLocalityRelations,
      wards
    };
    cachedLocationBundle = { data: bundle, expiresAt: Date.now() + REFERENCE_CACHE_TTL_MS };
    return bundle;
  } catch {
    return getStaticLocationReferenceBundle();
  }
}
