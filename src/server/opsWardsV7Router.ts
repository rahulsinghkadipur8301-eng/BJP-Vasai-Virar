import express from 'express';
import { asc, eq, sql } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  bvaLocalities,
  bvaMemberships,
  bvaWardLocalityRelations,
  bvaWards
} from '../db/schema.ts';
import { getIstDateKey } from '../utils/membershipRules.ts';
import {
  type FilterableMemberSnapshot,
  computeSuppressedDemographicReport
} from './filterEngine.ts';
import { ensureVerifiedWardsSeeded } from './wardSeed.ts';
import { type OpsRequest, type OpsV7Dependencies, getIstRangeBoundaries } from './opsV7Shared.ts';
import {
  PRABHAG_SAMITI_DIRECTORY,
  VVCMC_MACRO_SUMMARY,
  getWardGeoProfileByNumber
} from '../data/dossier/wardProfiles.ts';
import { BJP_NAGARSEVAKS_2026 } from '../data/dossier/nagarsevaks2026.ts';

export function createOpsWardsV7Router(deps: OpsV7Dependencies): express.Router {
  const router = express.Router();

  // 1. ADVANCED CLICKABLE WARD DIRECTORY (Every verified ward + Today/Yesterday/Week/Month/Total/Active/Inactive/Latest)
  router.get(
    '/wards/directory',
    deps.requireVerifiedStaff,
    deps.requirePermission('wards:read'),
    async (_req: OpsRequest, res) => {
      try {
        await ensureVerifiedWardsSeeded();
        const bounds = getIstRangeBoundaries();

        const [wards, relations, localities, memberStats] = await Promise.all([
          db.select().from(bvaWards).orderBy(asc(bvaWards.wardNumber)),
          db.select().from(bvaWardLocalityRelations),
          db.select().from(bvaLocalities),
          db
            .select({
              wardId: bvaMemberships.residentialWardId,
              totalRegistrations: sql<number>`COUNT(*)::int`,
              activeMemberships: sql<number>`COUNT(*) FILTER (WHERE ${bvaMemberships.recordStatus} = 'active')::int`,
              inactiveMemberships: sql<number>`COUNT(*) FILTER (WHERE ${bvaMemberships.recordStatus} != 'active')::int`,
              newToday: sql<number>`COUNT(*) FILTER (WHERE ${bvaMemberships.issuedAt} >= ${bounds.todayStartUtc})::int`,
              newYesterday: sql<number>`COUNT(*) FILTER (WHERE ${bvaMemberships.issuedAt} >= ${bounds.yesterdayStartUtc} AND ${bvaMemberships.issuedAt} < ${bounds.todayStartUtc})::int`,
              newThisWeek: sql<number>`COUNT(*) FILTER (WHERE ${bvaMemberships.issuedAt} >= ${bounds.thisWeekStartUtc})::int`,
              newThisMonth: sql<number>`COUNT(*) FILTER (WHERE ${bvaMemberships.issuedAt} >= ${bounds.currentMonthStartUtc})::int`,
              latestRegistrationAt: sql<string | null>`MAX(${bvaMemberships.issuedAt})::text`
            })
            .from(bvaMemberships)
            .groupBy(bvaMemberships.residentialWardId)
        ]);

        const locMap = new Map(localities.map((l) => [l.localityId, l.nameEn]));
        const areasByWard = new Map<string, string[]>();
        for (const rel of relations) {
          const name = locMap.get(rel.localityId);
          if (!name) continue;
          const list = areasByWard.get(rel.wardId) || [];
          if (!list.includes(name)) list.push(name);
          areasByWard.set(rel.wardId, list);
        }

        const statsByWard = new Map(memberStats.map((s) => [s.wardId || '', s]));
        const bjpByWard = new Map<number, Array<{ seat: string; name: string; nameMr: string }>>();
        for (const c of BJP_NAGARSEVAKS_2026) {
          const list = bjpByWard.get(c.wardNumber) || [];
          list.push({ seat: c.seat, name: c.name, nameMr: c.localizedName.mr });
          bjpByWard.set(c.wardNumber, list);
        }

        const directory = wards.map((w) => {
          const st = statsByWard.get(w.wardId);
          const areas = areasByWard.get(w.wardId) || [];
          const profile = getWardGeoProfileByNumber(w.wardNumber);
          const bjpCorporators = bjpByWard.get(w.wardNumber) || [];
          return {
            wardId: w.wardId,
            wardNumber: w.wardNumber,
            wardNameEn: w.wardNameEn,
            wardNameMr: w.wardNameMr,
            jurisdiction: w.jurisdiction,
            assemblyConstituency: w.assemblyConstituency || profile?.constituency || '',
            boundaryVersion: w.boundaryVersion,
            verificationStatus: w.verificationStatus,
            prabhagSamiti: profile?.prabhagSamiti || '',
            prabhagSamitiNameEn: profile?.prabhagSamitiName.en || '',
            prabhagSamitiNameMr: profile?.prabhagSamitiName.mr || '',
            geographicBeltEn: profile?.geographicBelt.en || '',
            seatCount: profile?.seatCount ?? (w.wardNumber === 29 ? 3 : 4),
            seatLabels: profile ? [...profile.seatLabels] : [],
            pinCodes: profile ? [...profile.pinCodes] : [],
            bjpCorporatorsCount: bjpCorporators.length,
            bjpCorporators,
            associatedAreas: areas.slice(0, 6),
            associatedAreaCount: areas.length,
            totalRegistrations: Number(st?.totalRegistrations ?? 0),
            activeMemberships: Number(st?.activeMemberships ?? 0),
            inactiveMemberships: Number(st?.inactiveMemberships ?? 0),
            newToday: Number(st?.newToday ?? 0),
            newYesterday: Number(st?.newYesterday ?? 0),
            newThisWeek: Number(st?.newThisWeek ?? 0),
            newThisMonth: Number(st?.newThisMonth ?? 0),
            latestRegistrationAt: st?.latestRegistrationAt
              ? new Date(st.latestRegistrationAt).toISOString()
              : null
          };
        });

        return res.status(200).json({
          istToday: bounds.istToday,
          macroSummary: VVCMC_MACRO_SUMMARY,
          samitis: PRABHAG_SAMITI_DIRECTORY,
          wards: directory
        });
      } catch (err) {
        console.error('GET /v7/wards/directory failed:', err);
        return res.status(503).json({
          code: 'WARDS_DIRECTORY_UNAVAILABLE',
          message: 'Unable to load Ward Directory right now.'
        });
      }
    }
  );

  // 2. DEDICATED WARD DETAIL (/ops/wards/:wardId — Overview, Registration History, Privacy-Preserving Stats)
  router.get(
    '/wards/:wardId/detail',
    deps.requireVerifiedStaff,
    deps.requirePermission('wards:read'),
    async (req: OpsRequest, res) => {
      const wardId = String(req.params.wardId || '').trim();
      try {
        await ensureVerifiedWardsSeeded();
        const wardRows = await db
          .select()
          .from(bvaWards)
          .where(eq(bvaWards.wardId, wardId))
          .limit(1);
        const ward = wardRows[0];
        if (!ward) {
          return res.status(404).json({ code: 'WARD_NOT_FOUND', message: 'Verified ward not found.' });
        }

        const bounds = getIstRangeBoundaries();
        const [relations, localities, wardMembers] = await Promise.all([
          db
            .select()
            .from(bvaWardLocalityRelations)
            .where(eq(bvaWardLocalityRelations.wardId, wardId)),
          db.select().from(bvaLocalities),
          db
            .select({
              membershipCode: bvaMemberships.membershipCode,
              fullName: bvaMemberships.fullName,
              residentialWardId: bvaMemberships.residentialWardId,
              residentialWardNumber: bvaMemberships.residentialWardNumber,
              locality: bvaMemberships.locality,
              stationTown: bvaMemberships.stationTown,
              pinCode: bvaMemberships.pinCode,
              recordStatus: bvaMemberships.recordStatus,
              cardStatus: bvaMemberships.cardStatus,
              correctionStatus: bvaMemberships.correctionStatus,
              cardLanguage: bvaMemberships.cardLanguage,
              primaryEnrollmentSource: bvaMemberships.primaryEnrollmentSource,
              issuedAt: bvaMemberships.issuedAt,
              dateOfBirth: bvaMemberships.dateOfBirth,
              gender: bvaMemberships.gender,
              motherTongue: bvaMemberships.motherTongue
            })
            .from(bvaMemberships)
            .where(eq(bvaMemberships.residentialWardId, wardId))
        ]);

        const locMap = new Map(localities.map((l) => [l.localityId, l]));
        const associatedLocalities = relations
          .map((r) => locMap.get(r.localityId))
          .filter(Boolean)
          .map((l) => ({
            localityId: l!.localityId,
            nameEn: l!.nameEn,
            nameMr: l!.nameMr,
            pinCode: l!.pinCodesCsv || ''
          }));

        let activeMemberships = 0;
        let inactiveMemberships = 0;
        let newToday = 0;
        let newYesterday = 0;
        let newThisWeek = 0;
        let newThisMonth = 0;
        let latestRegistrationAt: Date | null = null;
        const dailyCounts = new Map<string, number>();
        const sourceCounts: Record<string, number> = {
          DIRECT: 0,
          WARD_REPRESENTATIVE: 0,
          MEMBER_REFERRAL: 0,
          NAMED_PERSON_REFERRAL: 0
        };

        for (const m of wardMembers) {
          if (m.recordStatus === 'active') activeMemberships++;
          else inactiveMemberships++;

          const t = m.issuedAt.getTime();
          if (t >= bounds.todayStartUtc.getTime()) newToday++;
          if (t >= bounds.yesterdayStartUtc.getTime() && t < bounds.todayStartUtc.getTime()) newYesterday++;
          if (t >= bounds.thisWeekStartUtc.getTime()) newThisWeek++;
          if (t >= bounds.currentMonthStartUtc.getTime()) newThisMonth++;
          if (!latestRegistrationAt || t > latestRegistrationAt.getTime()) latestRegistrationAt = m.issuedAt;

          const dayKey = getIstDateKey(m.issuedAt);
          if (dayKey) dailyCounts.set(dayKey, (dailyCounts.get(dayKey) || 0) + 1);
          sourceCounts[m.primaryEnrollmentSource] = (sourceCounts[m.primaryEnrollmentSource] || 0) + 1;
        }

        // Last 30 days IST daily series
        const registrationHistory: Array<{ date: string; count: number; cumulative: number }> = [];
        const sortedDays = Array.from(dailyCounts.keys()).sort();
        let running = 0;
        for (const d of sortedDays) {
          const c = dailyCounts.get(d) || 0;
          running += c;
          registrationHistory.push({ date: d, count: c, cumulative: running });
        }

        // Privacy-preserving demographic aggregate summary for this ward (zero PII, <5 suppression!)
        const snapshots: FilterableMemberSnapshot[] = wardMembers.map((m) => ({
          membershipCode: m.membershipCode,
          fullName: m.fullName,
          wardId: m.residentialWardId,
          wardNumber: m.residentialWardNumber,
          locality: m.locality,
          stationTown: m.stationTown,
          pinCode: m.pinCode,
          recordStatus: m.recordStatus,
          cardStatus: m.cardStatus,
          correctionStatus: m.correctionStatus,
          cardLanguage: m.cardLanguage,
          primaryEnrollmentSource: m.primaryEnrollmentSource,
          issuedAt: m.issuedAt,
          dateOfBirth: m.dateOfBirth,
          gender: m.gender,
          motherTongue: m.motherTongue
        }));

        const demographicSummary = computeSuppressedDemographicReport({
          records: snapshots,
          filterSummary: `Ward ${ward.wardNumber} — ${ward.wardNameEn}`
        });

        const profile = getWardGeoProfileByNumber(ward.wardNumber);
        const bjpCorporators = BJP_NAGARSEVAKS_2026.filter((c) => c.wardNumber === ward.wardNumber).map(
          (c) => ({
            seat: c.seat,
            name: c.name,
            nameMr: c.localizedName.mr,
            adminWard: c.adminWard
          })
        );

        return res.status(200).json({
          ward: {
            wardId: ward.wardId,
            wardNumber: ward.wardNumber,
            wardNameEn: ward.wardNameEn,
            wardNameMr: ward.wardNameMr,
            jurisdiction: ward.jurisdiction,
            assemblyConstituency: ward.assemblyConstituency || profile?.constituency || '',
            boundaryVersion: ward.boundaryVersion,
            verificationStatus: ward.verificationStatus,
            prabhagSamiti: profile?.prabhagSamiti || '',
            prabhagSamitiNameEn: profile?.prabhagSamitiName.en || '',
            prabhagSamitiNameMr: profile?.prabhagSamitiName.mr || '',
            geographicBeltEn: profile?.geographicBelt.en || '',
            geographicBeltMr: profile?.geographicBelt.mr || '',
            seatCount: profile?.seatCount ?? (ward.wardNumber === 29 ? 3 : 4),
            seatLabels: profile ? [...profile.seatLabels] : [],
            pinCodes: profile ? [...profile.pinCodes] : [],
            bjpCorporators,
            localCivicHighlights: profile ? profile.localCivicHighlights : [],
            associatedLocalities
          },
          summary: {
            totalRegistrations: wardMembers.length,
            activeMemberships,
            inactiveMemberships,
            newToday,
            newYesterday,
            newThisWeek,
            newThisMonth,
            latestRegistrationAt: latestRegistrationAt ? latestRegistrationAt.toISOString() : null,
            sourceCounts
          },
          registrationHistory: registrationHistory.slice(-60),
          demographicSummary
        });
      } catch (err) {
        console.error('GET /v7/wards/:wardId/detail failed:', err);
        return res.status(503).json({
          code: 'WARD_DETAIL_UNAVAILABLE',
          message: 'Unable to load ward details right now.'
        });
      }
    }
  );

  return router;
}
