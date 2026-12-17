import { asc, sql } from 'drizzle-orm';
import { db, isPostgresConfigured } from '../db/index.ts';
import {
  bvaLocalities,
  bvaLocalityAliases,
  bvaMunicipalJurisdictions,
  bvaTownsStations,
  bvaWardLocalityRelations,
  bvaWards
} from '../db/schema.ts';
import { getWardGeoProfileByNumber } from '../data/dossier/wardProfiles.ts';
import {
  getStaticJurisdictions,
  getStaticLocationReferenceBundle,
  getStaticTowns,
  getStaticVerifiedWards
} from '../utils/staticLocationBundle.ts';
import {
  type LocalityOption,
  type LocationReferenceBundle,
  type WardLocalityRelationRecord,
  type WardReferenceOption,
  normalizeLocationSearchText
} from '../utils/wardSuggestionRules.ts';

export {
  getStaticJurisdictions,
  getStaticLocationReferenceBundle,
  getStaticTowns,
  getStaticVerifiedWards
};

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

/**
 * Idempotently seeds and syncs:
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
        .onConflictDoUpdate({
          target: bvaWards.wardId,
          set: {
            jurisdiction: sql`excluded.jurisdiction`,
            wardNumber: sql`excluded.ward_number`,
            wardNameEn: sql`excluded.ward_name_en`,
            wardNameMr: sql`excluded.ward_name_mr`,
            wardNameHi: sql`excluded.ward_name_hi`,
            assemblyConstituency: sql`excluded.assembly_constituency`,
            boundaryVersion: sql`excluded.boundary_version`,
            effectiveDate: sql`excluded.effective_date`,
            sourceDocument: sql`excluded.source_document`,
            verificationStatus: sql`excluded.verification_status`,
            updatedAt: new Date()
          }
        });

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
        .onConflictDoUpdate({
          target: bvaMunicipalJurisdictions.jurisdictionId,
          set: {
            nameEn: sql`excluded.name_en`,
            nameMr: sql`excluded.name_mr`,
            nameHi: sql`excluded.name_hi`,
            district: sql`excluded.district`,
            state: sql`excluded.state`,
            activeBoundaryVersion: sql`excluded.active_boundary_version`,
            sourceDocument: sql`excluded.source_document`,
            verificationStatus: sql`excluded.verification_status`,
            updatedAt: new Date()
          }
        });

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
        .onConflictDoUpdate({
          target: bvaTownsStations.townId,
          set: {
            jurisdictionId: sql`excluded.jurisdiction_id`,
            nameEn: sql`excluded.name_en`,
            nameMr: sql`excluded.name_mr`,
            nameHi: sql`excluded.name_hi`,
            cardDisplayLabel: sql`excluded.card_display_label`,
            sortOrder: sql`excluded.sort_order`,
            updatedAt: new Date()
          }
        });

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
        .onConflictDoUpdate({
          target: bvaLocalities.localityId,
          set: {
            jurisdictionId: sql`excluded.jurisdiction_id`,
            townId: sql`excluded.town_id`,
            nameEn: sql`excluded.name_en`,
            nameMr: sql`excluded.name_mr`,
            nameHi: sql`excluded.name_hi`,
            pinCodesCsv: sql`excluded.pin_codes_csv`,
            verificationStatus: sql`excluded.verification_status`,
            updatedAt: new Date()
          }
        });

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
          .onConflictDoUpdate({
            target: [
              bvaWardLocalityRelations.wardId,
              bvaWardLocalityRelations.localityId,
              bvaWardLocalityRelations.boundaryVersion
            ],
            set: {
              matchType: sql`excluded.match_type`,
              noteEn: sql`excluded.note_en`
            }
          });
      }

      invalidateLocationReferenceCache();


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
