import express from 'express';
import { SQL, and, asc, desc, eq, ilike, isNull, or } from 'drizzle-orm';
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

function matchesGenderFilter(
  rawGender: string | null | undefined,
  filter: CardBatchGenderFilter
): boolean {
  if (filter === 'all') return true;
  const normalized = normalizeGenderCode(rawGender);
  if (filter === 'male') return normalized === 'male';
  if (filter === 'female') return normalized === 'female';
  // 'other' covers non_binary, self_describe, prefer_not_to_say, or unspecified
  return normalized !== 'male' && normalized !== 'female';
}

function matchesDateRange(
  istDate: string,
  filters: Pick<ParsedBatchFilters, 'exactDate' | 'dateFrom' | 'dateTo'>
): boolean {
  if (!istDate) return false;
  if (filters.exactDate) return istDate === filters.exactDate;
  if (filters.dateFrom && istDate < filters.dateFrom) return false;
  if (filters.dateTo && istDate > filters.dateTo) return false;
  return true;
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

        const [rawRows, allWards] = await Promise.all([
          db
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
            .orderBy(desc(bvaMemberships.issuedAt), desc(bvaMemberships.id)),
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

        const wardMap = new Map(allWards.map((w) => [w.wardId, w]));

        // Apply IST calendar-day date filtering & gender filtering consistently
        const filteredRows = rawRows.filter((row) => {
          const istDate = formatIstCalendarDate(row.issuedAt);
          if (!matchesDateRange(istDate, filters)) return false;
          if (!matchesGenderFilter(row.gender, filters.gender)) return false;
          return true;
        });

        // Group into day-wise batches (newest IST date first)
        interface DayAccumulator {
          date: string;
          totalCards: number;
          activeCards: number;
          maleCount: number;
          femaleCount: number;
          otherCount: number;
          wardNumbers: Set<number>;
          wardLabels: Set<string>;
          firstRegisteredAt: string;
          lastRegisteredAt: string;
          sampleCodes: string[];
        }
        const dayMap = new Map<string, DayAccumulator>();
        let totalMale = 0;
        let totalFemale = 0;
        let totalOther = 0;
        let totalActive = 0;
        const matchedWards = new Set<string>();

        for (const row of filteredRows) {
          const istDate = formatIstCalendarDate(row.issuedAt) || 'Unknown';
          const normalizedGender = normalizeGenderCode(row.gender);
          const isMale = normalizedGender === 'male';
          const isFemale = normalizedGender === 'female';
          if (isMale) totalMale += 1;
          else if (isFemale) totalFemale += 1;
          else totalOther += 1;

          if (row.recordStatus === 'active') totalActive += 1;
          if (row.residentialWardId) matchedWards.add(row.residentialWardId);

          let bucket = dayMap.get(istDate);
          if (!bucket) {
            bucket = {
              date: istDate,
              totalCards: 0,
              activeCards: 0,
              maleCount: 0,
              femaleCount: 0,
              otherCount: 0,
              wardNumbers: new Set<number>(),
              wardLabels: new Set<string>(),
              firstRegisteredAt: toIsoStringSafe(row.issuedAt),
              lastRegisteredAt: toIsoStringSafe(row.issuedAt),
              sampleCodes: []
            };
            dayMap.set(istDate, bucket);
          }

          bucket.totalCards += 1;
          if (row.recordStatus === 'active') bucket.activeCards += 1;
          if (isMale) bucket.maleCount += 1;
          else if (isFemale) bucket.femaleCount += 1;
          else bucket.otherCount += 1;

          if (row.residentialWardNumber !== null && row.residentialWardNumber !== undefined) {
            bucket.wardNumbers.add(row.residentialWardNumber);
            bucket.wardLabels.add(`W-${row.residentialWardNumber}`);
          } else if (row.wardJurisdiction === 'PALGHAR') {
            bucket.wardLabels.add('Palghar');
          }

          const iso = toIsoStringSafe(row.issuedAt);
          if (iso && (!bucket.firstRegisteredAt || iso < bucket.firstRegisteredAt)) {
            bucket.firstRegisteredAt = iso;
          }
          if (iso && (!bucket.lastRegisteredAt || iso > bucket.lastRegisteredAt)) {
            bucket.lastRegisteredAt = iso;
          }
          if (bucket.sampleCodes.length < 4) {
            bucket.sampleCodes.push(row.membershipCode);
          }
        }

        const dayBatches = Array.from(dayMap.values())
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((d) => ({
            date: d.date,
            totalCards: d.totalCards,
            activeCards: d.activeCards,
            maleCount: canSeePii ? d.maleCount : null,
            femaleCount: canSeePii ? d.femaleCount : null,
            otherCount: canSeePii ? d.otherCount : null,
            wardCount: d.wardLabels.size,
            wardSummary: Array.from(d.wardNumbers)
              .sort((a, b) => a - b)
              .slice(0, 6)
              .map((n) => `Ward ${n}`),
            sampleCodes: d.sampleCodes,
            firstRegisteredAt: d.firstRegisteredAt,
            lastRegisteredAt: d.lastRegisteredAt
          }));

        // Paginated preview cards (includes card-renderable fields so admin can preview Front & Back instantly)
        const total = filteredRows.length;
        const totalPages = Math.max(1, Math.ceil(total / pageSize));
        const safePage = Math.min(page, totalPages);
        const slice = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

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
            wardsRepresented: matchedWards.size,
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
        const rawRows = await db
          .select({
            id: bvaMemberships.id,
            membershipCode: bvaMemberships.membershipCode,
            fullName: bvaMemberships.fullName,
            dateOfBirth: bvaMemberships.dateOfBirth,
            bloodGroup: bvaMemberships.bloodGroup,
            gender: bvaMemberships.gender,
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
          .orderBy(desc(bvaMemberships.issuedAt), desc(bvaMemberships.id));

        const filteredRows = rawRows.filter((row) => {
          const istDate = formatIstCalendarDate(row.issuedAt);
          if (!matchesDateRange(istDate, filters)) return false;
          if (!matchesGenderFilter(row.gender, filters.gender)) return false;
          return true;
        });

        const totalMatching = filteredRows.length;
        const batchSlice = filteredRows.slice(offset, offset + limit);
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
