import express from 'express';
import { SQL, and, asc, count, desc, eq, gte, ilike, isNull, lte, ne, or, sql } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  bvaExportAuditLogs,
  bvaMemberships,
  bvaWards
} from '../db/schema.ts';
import {
  buildPublicMembershipQrUrl,
  formatGenderLabel,
  normalizeBloodGroupCode,
  normalizeGenderCode
} from '../utils/membershipRules.ts';
import { buildSignedPhotoRouteUrl } from './membershipSecurity.ts';
import { generateEntityId, maskMobileLast4 } from './opsCrypto.ts';
import { hasPermission } from './opsRbac.ts';
import { type OpsRequest, type OpsV7Dependencies } from './opsV7Shared.ts';

const MAX_RENDER_BATCH_CARDS = 500;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function toDateSafe(d: Date | string | null | undefined): Date | null {
  if (!d) return null;
  if (d instanceof Date) return Number.isNaN(d.getTime()) ? null : d;
  const parsed = new Date(d);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toIsoStringSafe(d: Date | string | null | undefined): string {
  const parsed = toDateSafe(d);
  return parsed ? parsed.toISOString() : '';
}

export function formatIstCalendarDate(d: Date | string | null | undefined): string {
  const parsed = toDateSafe(d);
  if (!parsed) return '';
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Kolkata'
  }).format(parsed);
}

function formatIstDisplayTime(d: Date | string | null | undefined): string {
  const parsed = toDateSafe(d);
  if (!parsed) return '';
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata'
  }).format(parsed);
}

export type CardBatchGenderFilter = 'all' | 'male' | 'female' | 'other';
export type CardBatchStatusFilter = 'active' | 'all';

interface ParsedBatchFilters {
  wardId: string;
  dateFrom: string;
  dateTo: string;
  exactDate: string;
  gender: CardBatchGenderFilter;
  recordStatus: CardBatchStatusFilter;
  search: string;
}

function parseBatchFilters(body: Record<string, unknown>): ParsedBatchFilters {
  const wardId = typeof body.wardId === 'string' ? body.wardId.trim().slice(0, 64) : '';
  const rawFrom = typeof body.dateFrom === 'string' ? body.dateFrom.trim() : '';
  const rawTo = typeof body.dateTo === 'string' ? body.dateTo.trim() : '';
  const rawExact = typeof body.date === 'string' ? body.date.trim() : '';
  const dateFrom = ISO_DATE_RE.test(rawFrom) ? rawFrom : '';
  const dateTo = ISO_DATE_RE.test(rawTo) ? rawTo : '';
  const exactDate = ISO_DATE_RE.test(rawExact) ? rawExact : '';

  const rawGender = typeof body.gender === 'string' ? body.gender.trim().toLowerCase() : 'all';
  const gender: CardBatchGenderFilter =
    rawGender === 'male' || rawGender === 'female' || rawGender === 'other' ? rawGender : 'all';

  const recordStatus: CardBatchStatusFilter =
    body.recordStatus === 'all' ? 'all' : 'active';

  const search = typeof body.search === 'string' ? body.search.trim().slice(0, 80) : '';

  return { wardId, dateFrom, dateTo, exactDate, gender, recordStatus, search };
}

function buildSqlWhereClause(filters: ParsedBatchFilters): SQL | undefined {
  const conditions: SQL[] = [];

  if (filters.recordStatus === 'active') {
    conditions.push(eq(bvaMemberships.recordStatus, 'active'));
  }

  if (filters.wardId === '__PALGHAR__') {
    conditions.push(eq(bvaMemberships.wardJurisdiction, 'PALGHAR'));
  } else if (filters.wardId === '__UNASSIGNED__') {
    conditions.push(isNull(bvaMemberships.residentialWardId));
  } else if (filters.wardId) {
    conditions.push(eq(bvaMemberships.residentialWardId, filters.wardId));
  }

  // Push IST calendar-day date filtering directly into PostgreSQL index range scans
  if (filters.exactDate) {
    conditions.push(gte(bvaMemberships.issuedAt, new Date(`${filters.exactDate}T00:00:00.000+05:30`)));
    conditions.push(lte(bvaMemberships.issuedAt, new Date(`${filters.exactDate}T23:59:59.999+05:30`)));
  } else {
    if (filters.dateFrom) {
      conditions.push(gte(bvaMemberships.issuedAt, new Date(`${filters.dateFrom}T00:00:00.000+05:30`)));
    }
    if (filters.dateTo) {
      conditions.push(lte(bvaMemberships.issuedAt, new Date(`${filters.dateTo}T23:59:59.999+05:30`)));
    }
  }

  // Push gender filter directly into PostgreSQL WHERE clause
  if (filters.gender === 'male') {
    conditions.push(eq(bvaMemberships.gender, 'male'));
  } else if (filters.gender === 'female') {
    conditions.push(eq(bvaMemberships.gender, 'female'));
  } else if (filters.gender === 'other') {
    conditions.push(
      or(
        isNull(bvaMemberships.gender),
        and(ne(bvaMemberships.gender, 'male'), ne(bvaMemberships.gender, 'female'))
      )!
    );
  }

  if (filters.search) {
    const pattern = `%${filters.search.replace(/[%_\\]/g, (m: string) => `\\${m}`)}%`;
    const digitsOnly = filters.search.replace(/\D+/g, '');
    const mobileLast4Pattern =
      digitsOnly.length >= 4 && digitsOnly.length <= 12
        ? `%${digitsOnly.slice(-4)}%`
        : pattern;
    const searchCond = or(
      ilike(bvaMemberships.membershipCode, pattern),
      ilike(bvaMemberships.fullName, pattern),
      ilike(bvaMemberships.locality, pattern),
      ilike(bvaMemberships.stationTown, pattern),
      ilike(bvaMemberships.pinCode, pattern),
      ilike(bvaMemberships.mobileLast4, mobileLast4Pattern)
    );
    if (searchCond) conditions.push(searchCond);
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

export function createOpsMemberCardsRouter(deps: OpsV7Dependencies): express.Router {
  const router = express.Router();

  const requireCardBatchAccess: express.RequestHandler = (req, res, next) => {
    const staff = (req as OpsRequest).staff;
    if (!staff) {
      return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Staff session required.' });
    }
    const allowed =
      hasPermission(staff.role, 'members:list') ||
      hasPermission(staff.role, 'members:card_qr_ops') ||
      hasPermission(staff.role, 'members:export');
    if (!allowed) {
      return res.status(403).json({
        code: 'FORBIDDEN',
        message: 'Your staff role does not have permission to access Member Card print batches.'
      });
    }
    return next();
  };

  /**
   * 1. DAY-WISE MEMBER CARD BATCHES + FILTERED PREVIEW LIST
   * Supports Ward, Date Created (IST range or single day), Gender (Men/Women/Other), Status, Search.
   */
  router.post(
    '/member-cards/batches',
    express.json({ limit: '32kb' }),
    deps.requireVerifiedStaff,
    requireCardBatchAccess,
    async (req: OpsRequest, res) => {
      const staff = req.staff!;
      const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
      const filters = parseBatchFilters(body);
      const page = Math.max(1, Number(body.page) || 1);
      const pageSize = Math.min(100, Math.max(10, Number(body.pageSize) || 24));
      const canSeePii = hasPermission(staff.role, 'members:reveal_pii');

      try {
        const whereClause = buildSqlWhereClause(filters);
        const istDayExpr = sql<string>`TO_CHAR((${bvaMemberships.issuedAt} AT TIME ZONE 'Asia/Kolkata'), 'YYYY-MM-DD')`;

        const [summaryRows, dayAggRows, allWards] = await Promise.all([
          db
            .select({
              totalCards: sql<number>`COUNT(*)::int`,
              activeCards: sql<number>`COUNT(*) FILTER (WHERE ${bvaMemberships.recordStatus} = 'active')::int`,
              maleCount: sql<number>`COUNT(*) FILTER (WHERE LOWER(COALESCE(${bvaMemberships.gender}, '')) = 'male')::int`,
              femaleCount: sql<number>`COUNT(*) FILTER (WHERE LOWER(COALESCE(${bvaMemberships.gender}, '')) = 'female')::int`,
              otherCount: sql<number>`COUNT(*) FILTER (WHERE LOWER(COALESCE(${bvaMemberships.gender}, '')) NOT IN ('male', 'female'))::int`,
              wardsRepresented: sql<number>`COUNT(DISTINCT ${bvaMemberships.residentialWardId}) FILTER (WHERE ${bvaMemberships.residentialWardId} IS NOT NULL)::int`
            })
            .from(bvaMemberships)
            .where(whereClause),
          db
            .select({
              date: istDayExpr,
              totalCards: sql<number>`COUNT(*)::int`,
              activeCards: sql<number>`COUNT(*) FILTER (WHERE ${bvaMemberships.recordStatus} = 'active')::int`,
              maleCount: sql<number>`COUNT(*) FILTER (WHERE LOWER(COALESCE(${bvaMemberships.gender}, '')) = 'male')::int`,
              femaleCount: sql<number>`COUNT(*) FILTER (WHERE LOWER(COALESCE(${bvaMemberships.gender}, '')) = 'female')::int`,
              otherCount: sql<number>`COUNT(*) FILTER (WHERE LOWER(COALESCE(${bvaMemberships.gender}, '')) NOT IN ('male', 'female'))::int`,
              wardNumbersJson: sql<string>`COALESCE(json_agg(DISTINCT ${bvaMemberships.residentialWardNumber}) FILTER (WHERE ${bvaMemberships.residentialWardNumber} IS NOT NULL), '[]')::text`,
              hasPalgharFallback: sql<boolean>`BOOL_OR(${bvaMemberships.residentialWardNumber} IS NULL AND ${bvaMemberships.wardJurisdiction} = 'PALGHAR')`,
              sampleCodesJson: sql<string>`COALESCE((ARRAY_AGG(${bvaMemberships.membershipCode} ORDER BY ${bvaMemberships.issuedAt} DESC, ${bvaMemberships.id} DESC))[1:4], '{}')::text`,
              firstRegisteredAt: sql<string | null>`MIN(${bvaMemberships.issuedAt})::text`,
              lastRegisteredAt: sql<string | null>`MAX(${bvaMemberships.issuedAt})::text`
            })
            .from(bvaMemberships)
            .where(whereClause)
            .groupBy(istDayExpr)
            .orderBy(desc(istDayExpr))
            .limit(365),
          db
            .select({
              wardId: bvaWards.wardId,
              wardNumber: bvaWards.wardNumber,
              wardNameEn: bvaWards.wardNameEn,
              wardNameMr: bvaWards.wardNameMr,
              jurisdiction: bvaWards.jurisdiction
            })
            .from(bvaWards)
            .orderBy(asc(bvaWards.wardNumber))
        ]);

        const summaryRow = summaryRows[0];
        const total = Number(summaryRow?.totalCards ?? 0);
        const totalActive = Number(summaryRow?.activeCards ?? 0);
        const totalMale = Number(summaryRow?.maleCount ?? 0);
        const totalFemale = Number(summaryRow?.femaleCount ?? 0);
        const totalOther = Number(summaryRow?.otherCount ?? 0);
        const wardsRepresented = Number(summaryRow?.wardsRepresented ?? 0);

        const totalPages = Math.max(1, Math.ceil(total / pageSize));
        const safePage = Math.min(page, totalPages);

        const slice =
          total > 0
            ? await db
                .select({
                  id: bvaMemberships.id,
                  membershipCode: bvaMemberships.membershipCode,
                  fullName: bvaMemberships.fullName,
                  mobileLast4: bvaMemberships.mobileLast4,
                  dateOfBirth: bvaMemberships.dateOfBirth,
                  bloodGroup: bvaMemberships.bloodGroup,
                  gender: bvaMemberships.gender,
                  genderSelfDescribe: bvaMemberships.genderSelfDescribe,
                  address: bvaMemberships.address,
                  pinCode: bvaMemberships.pinCode,
                  stationTown: bvaMemberships.stationTown,
                  locality: bvaMemberships.locality,
                  residentialWardId: bvaMemberships.residentialWardId,
                  residentialWardNumber: bvaMemberships.residentialWardNumber,
                  wardJurisdiction: bvaMemberships.wardJurisdiction,
                  cardLanguage: bvaMemberships.cardLanguage,
                  photoObjectKey: bvaMemberships.photoObjectKey,
                  recordStatus: bvaMemberships.recordStatus,
                  cardVersion: bvaMemberships.cardVersion,
                  cardStatus: bvaMemberships.cardStatus,
                  issuedAt: bvaMemberships.issuedAt
                })
                .from(bvaMemberships)
                .where(whereClause)
                .orderBy(desc(bvaMemberships.issuedAt), desc(bvaMemberships.id))
                .limit(pageSize)
                .offset((safePage - 1) * pageSize)
            : [];

        const wardMap = new Map(allWards.map((w) => [w.wardId, w]));

        const parsePgIntArrayJson = (raw: string | null | undefined): number[] => {
          if (!raw) return [];
          try {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed)
              ? parsed.map((n) => Number(n)).filter((n) => Number.isInteger(n)).sort((a, b) => a - b)
              : [];
          } catch {
            return [];
          }
        };

        const parsePgTextArray = (raw: string | null | undefined): string[] => {
          if (!raw) return [];
          const trimmed = raw.trim();
          if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) return [];
          const inner = trimmed.slice(1, -1);
          if (!inner) return [];
          return inner
            .split(',')
            .map((s) => s.trim().replace(/^"|"$/g, ''))
            .filter(Boolean);
        };

        const dayBatches = dayAggRows.map((d) => {
          const wardNums = parsePgIntArrayJson(d.wardNumbersJson);
          const wardCount = wardNums.length + (d.hasPalgharFallback ? 1 : 0);
          return {
            date: d.date || 'Unknown',
            totalCards: Number(d.totalCards ?? 0),
            activeCards: Number(d.activeCards ?? 0),
            maleCount: canSeePii ? Number(d.maleCount ?? 0) : null,
            femaleCount: canSeePii ? Number(d.femaleCount ?? 0) : null,
            otherCount: canSeePii ? Number(d.otherCount ?? 0) : null,
            wardCount,
            wardSummary: wardNums.slice(0, 6).map((n) => `Ward ${n}`),
            sampleCodes: parsePgTextArray(d.sampleCodesJson),
            firstRegisteredAt: toIsoStringSafe(d.firstRegisteredAt),
            lastRegisteredAt: toIsoStringSafe(d.lastRegisteredAt)
          };
        });

        const publicOrigin = deps.resolvePublicOrigin(req);
        const cards = slice.map((r) => {
          const wardMeta = r.residentialWardId ? wardMap.get(r.residentialWardId) : null;
          return {
            membershipCode: r.membershipCode,
            fullName: r.fullName,
            photoUrl: buildSignedPhotoRouteUrl(r.photoObjectKey, { scope: 'staff' }),
            mobileMasked: maskMobileLast4(r.mobileLast4),
            bloodGroup: normalizeBloodGroupCode(r.bloodGroup),
            gender: canSeePii ? normalizeGenderCode(r.gender) : null,
            genderLabel: canSeePii
              ? formatGenderLabel(r.gender, r.genderSelfDescribe, 'en')
              : 'Restricted',
            dateOfBirth: canSeePii ? r.dateOfBirth : '',
            address: canSeePii ? r.address : '',
            pinCode: r.pinCode || '',
            locality: r.locality,
            stationTown: r.stationTown || r.locality,
            wardId: r.residentialWardId,
            residentialWardNumber: r.residentialWardNumber,
            wardName: wardMeta?.wardNameEn || '',
            wardJurisdiction: r.wardJurisdiction || 'VVCMC',
            cardLanguage: r.cardLanguage || 'mr',
            cardVersion: r.cardVersion,
            cardStatus: r.cardStatus,
            recordStatus: r.recordStatus,
            issuedAt: toIsoStringSafe(r.issuedAt),
            registrationDate: formatIstCalendarDate(r.issuedAt),
            registrationTime: formatIstDisplayTime(r.issuedAt),
            qrUrl: buildPublicMembershipQrUrl(publicOrigin, r.membershipCode),
            piiAuthorized: canSeePii
          };
        });

        return res.status(200).json({
          summary: {
            totalCards: total,
            activeCards: totalActive,
            totalDays: dayBatches.length,
            wardsRepresented,
            maleCount: canSeePii ? totalMale : null,
            femaleCount: canSeePii ? totalFemale : null,
            otherCount: canSeePii ? totalOther : null,
            piiAuthorized: canSeePii
          },
          dayBatches,
          cards,
          page: safePage,
          pageSize,
          total,
          totalPages,
          wards: allWards.map((w) => ({
            wardId: w.wardId,
            wardNumber: w.wardNumber,
            wardNameEn: w.wardNameEn,
            wardNameMr: w.wardNameMr,
            jurisdiction: w.jurisdiction
          }))
        });
      } catch (err) {
        console.error('POST /v7/member-cards/batches failed:', err);
        return res.status(503).json({
          code: 'MEMBER_CARDS_BATCH_FAILED',
          message: 'Unable to load day-wise member card batches right now.'
        });
      }
    }
  );

  /**
   * 2. FETCH FULL CARD-READY BATCH FOR ONE-CLICK BULK PVC PDF GENERATION
   * Supports either a single IST day (`date: "YYYY-MM-DD"`) or the full filtered set
   * (Ward + Date Range + Gender + Status), with pagination/chunking up to 500 cards per request.
   */
  router.post(
    '/member-cards/render-batch',
    express.json({ limit: '32kb' }),
    deps.requireVerifiedStaff,
    requireCardBatchAccess,
    async (req: OpsRequest, res) => {
      const staff = req.staff!;
      const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
      const filters = parseBatchFilters(body);
      const offset = Math.max(0, Number(body.offset) || 0);
      const limit = Math.min(MAX_RENDER_BATCH_CARDS, Math.max(1, Number(body.limit) || MAX_RENDER_BATCH_CARDS));
      const layoutMode = body.layout === 'a4_sheet_10up' ? 'a4_sheet_10up' : 'cr80_duplex';
      const canSeePii = hasPermission(staff.role, 'members:reveal_pii');

      try {
        const whereClause = buildSqlWhereClause(filters);
        const [countRows, batchSlice] = await Promise.all([
          db.select({ total: count() }).from(bvaMemberships).where(whereClause),
          db
            .select({
              id: bvaMemberships.id,
              membershipCode: bvaMemberships.membershipCode,
              fullName: bvaMemberships.fullName,
              dateOfBirth: bvaMemberships.dateOfBirth,
              bloodGroup: bvaMemberships.bloodGroup,
              address: bvaMemberships.address,
              pinCode: bvaMemberships.pinCode,
              stationTown: bvaMemberships.stationTown,
              locality: bvaMemberships.locality,
              residentialWardId: bvaMemberships.residentialWardId,
              residentialWardNumber: bvaMemberships.residentialWardNumber,
              wardJurisdiction: bvaMemberships.wardJurisdiction,
              cardLanguage: bvaMemberships.cardLanguage,
              photoObjectKey: bvaMemberships.photoObjectKey,
              recordStatus: bvaMemberships.recordStatus,
              cardVersion: bvaMemberships.cardVersion,
              issuedAt: bvaMemberships.issuedAt
            })
            .from(bvaMemberships)
            .where(whereClause)
            .orderBy(desc(bvaMemberships.issuedAt), desc(bvaMemberships.id))
            .limit(limit)
            .offset(offset)
        ]);

        const totalMatching = Number(countRows[0]?.total ?? 0);
        const publicOrigin = deps.resolvePublicOrigin(req);

        // Card artwork payload strictly omits gender & motherTongue to preserve the card privacy invariant
        const members = batchSlice.map((r) => ({
          membershipCode: r.membershipCode,
          fullName: r.fullName,
          bloodGroup: normalizeBloodGroupCode(r.bloodGroup),
          locality: r.locality,
          stationTown: r.stationTown || r.locality,
          residentialWardNumber: r.residentialWardNumber,
          wardJurisdiction: r.wardJurisdiction || 'VVCMC',
          cardLanguage: r.cardLanguage || 'mr',
          photoUrl: buildSignedPhotoRouteUrl(r.photoObjectKey, { scope: 'staff' }),
          issuedAt: toIsoStringSafe(r.issuedAt),
          qrUrl: buildPublicMembershipQrUrl(publicOrigin, r.membershipCode),
          recordStatus: r.recordStatus,
          dateOfBirth: canSeePii ? r.dateOfBirth : '',
          address: canSeePii ? r.address : '',
          pinCode: r.pinCode || '',
          cardVersion: r.cardVersion,
          piiAuthorized: canSeePii
        }));

        // Log audited PVC card batch export on the first chunk (offset === 0)
        const exportId = generateEntityId('PVC');
        if (offset === 0 && members.length > 0) {
          const reportTitle = filters.exactDate
            ? `PVC Member Cards Batch (${filters.exactDate})`
            : 'PVC Member Cards Filtered Batch';
          try {
            await db.insert(bvaExportAuditLogs).values({
              exportId,
              exportCategory: 'pvc_member_cards_pdf',
              format: 'pdf',
              reportTitle,
              filterSummaryJson: JSON.stringify({
                date: filters.exactDate || null,
                dateFrom: filters.dateFrom || null,
                dateTo: filters.dateTo || null,
                wardId: filters.wardId || null,
                gender: filters.gender,
                recordStatus: filters.recordStatus,
                layout: layoutMode
              }),
              selectedColumnsJson: JSON.stringify(['front', 'back']),
              recordCount: totalMatching,
              purpose: 'PVC Card Printer Bulk PDF Batch',
              staffEmail: staff.email,
              staffRole: staff.role,
              requestId: exportId
            });
          } catch {
            // Non-blocking audit log safeguard if table is read-only in a limited test fixture
          }

          await deps.writeAuditLog({
            staffEmail: staff.email,
            staffRole: staff.role,
            actionType: 'MEMBER_CARDS_BULK_PDF_EXPORT',
            targetRef: filters.exactDate || filters.wardId || 'ALL_MATCHING',
            outcome: 'allowed',
            reasonOrCase: `PVC print batch (${layoutMode})`,
            metadata: {
              exportId,
              totalMatching,
              returnedCount: members.length,
              filters
            },
            clientIp: deps.getClientIp(req)
          });
        }

        return res.status(200).json({
          exportId,
          totalMatching,
          offset,
          limit,
          hasMore: offset + members.length < totalMatching,
          piiAuthorized: canSeePii,
          members
        });
      } catch (err) {
        console.error('POST /v7/member-cards/render-batch failed:', err);
        return res.status(503).json({
          code: 'RENDER_BATCH_FAILED',
          message: 'Unable to prepare member card print batch right now.'
        });
      }
    }
  );

  return router;
}
