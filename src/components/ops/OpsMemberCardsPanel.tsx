import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Download,
  Eye,
  FileText,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  X
} from 'lucide-react';
import { OpsLang, StaffProfile, opsFetch } from './opsApi';
import { MembershipCardPreview } from '../membership/MembershipCardPreview';
import {
  type BulkCardMemberInput,
  type BulkCardPdfProgress,
  type PvcCardSideOption,
  type PvcPdfDpiPreset,
  type PvcPdfLayoutMode,
  buildCardModelFromBatchMember,
  calculateExpectedPdfPageCount,
  generateAndDownloadBulkMemberCardsPdf
} from '../../utils/bulkCardPdf';
import {
  exportMembershipCardPdfBlob,
  triggerBlobDownload
} from '../../utils/membershipCardCanvas';

interface DayBatchRow {
  date: string;
  totalCards: number;
  activeCards: number;
  maleCount: number | null;
  femaleCount: number | null;
  otherCount: number | null;
  wardCount: number;
  wardSummary: string[];
  sampleCodes: string[];
  firstRegisteredAt: string;
  lastRegisteredAt: string;
}

interface CardBatchMemberRow extends BulkCardMemberInput {
  mobileMasked: string;
  gender: string | null;
  genderLabel: string;
  wardId: string | null;
  wardName: string;
  cardStatus: string;
  registrationDate: string;
  registrationTime: string;
}

interface WardOption {
  wardId: string;
  wardNumber: number;
  wardNameEn: string;
  wardNameMr: string;
  jurisdiction: string;
}

interface MemberCardsBatchesResponse {
  summary: {
    totalCards: number;
    activeCards: number;
    totalDays: number;
    wardsRepresented: number;
    maleCount: number | null;
    femaleCount: number | null;
    otherCount: number | null;
    piiAuthorized: boolean;
  };
  dayBatches: DayBatchRow[];
  cards: CardBatchMemberRow[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  wards: WardOption[];
}

interface RenderBatchResponse {
  exportId: string;
  totalMatching: number;
  offset: number;
  limit: number;
  hasMore: boolean;
  piiAuthorized: boolean;
  members: BulkCardMemberInput[];
}

type GenderFilter = 'all' | 'male' | 'female' | 'other';
type DatePreset = 'all' | 'today' | 'yesterday' | 'last7' | 'last30' | 'custom';

function getIstDateStringOffset(daysOffset: number): string {
  const now = new Date(Date.now() + daysOffset * 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Kolkata'
  }).format(now);
}

function formatReadableIstDate(isoDate: string, lang: OpsLang): { primary: string; weekday: string; isToday: boolean } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return { primary: isoDate || '—', weekday: '', isToday: false };
  }
  const todayIst = getIstDateStringOffset(0);
  const dt = new Date(`${isoDate}T12:00:00+05:30`);
  const locale = lang === 'mr' ? 'mr-IN' : 'en-IN';
  try {
    const primary = new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata'
    }).format(dt);
    const weekday = new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      timeZone: 'Asia/Kolkata'
    }).format(dt);
    return { primary, weekday, isToday: isoDate === todayIst };
  } catch {
    return { primary: isoDate, weekday: '', isToday: isoDate === todayIst };
  }
}

interface OpsMemberCardsPanelProps {
  token: string;
  staff: StaffProfile;
  lang: OpsLang;
}

export const OpsMemberCardsPanel: React.FC<OpsMemberCardsPanelProps> = ({
  token,
  lang
}) => {
  const tr = (en: string, mr: string) => (lang === 'mr' ? mr : en);

  // Filters
  const [wardId, setWardId] = useState<string>('');
  const [gender, setGender] = useState<GenderFilter>('all');
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [focusedDate, setFocusedDate] = useState<string>('');
  const [recordStatus, setRecordStatus] = useState<'active' | 'all'>('active');
  const [searchInput, setSearchInput] = useState<string>('');
  const [appliedSearch, setAppliedSearch] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const pageSize = 24;

  // PVC Print Settings
  const [layoutMode, setLayoutMode] = useState<PvcPdfLayoutMode>('cr80_duplex');
  const [dpiPreset, setDpiPreset] = useState<PvcPdfDpiPreset>('300dpi');
  const [sidesOption, setSidesOption] = useState<PvcCardSideOption>('both');

  // Data state
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [data, setData] = useState<MemberCardsBatchesResponse | null>(null);

  // Download / generation state
  const [generatingLabel, setGeneratingLabel] = useState<string | null>(null);
  const [generatingDateKey, setGeneratingDateKey] = useState<string | null>(null);
  const [progress, setProgress] = useState<BulkCardPdfProgress | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Single-card modal & busy state
  const [previewMember, setPreviewMember] = useState<CardBatchMemberRow | null>(null);
  const [singleBusyCode, setSingleBusyCode] = useState<string | null>(null);

  const fetchBatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    setErrorStatus(null);
    const res = await opsFetch<MemberCardsBatchesResponse>('/v7/member-cards/batches', {
      method: 'POST',
      token,
      body: {
        wardId: wardId || undefined,
        gender,
        date: focusedDate || undefined,
        dateFrom: focusedDate ? undefined : dateFrom || undefined,
        dateTo: focusedDate ? undefined : dateTo || undefined,
        recordStatus,
        search: appliedSearch || undefined,
        page,
        pageSize
      }
    });
    setLoading(false);
    if (!res.ok || !res.data) {
      setData(null);
      setErrorStatus(res.status || null);
      setError(res.message || tr('Unable to load member card batches.', 'सदस्य कार्ड बॅच लोड करता आले नाहीत.'));
      return;
    }
    setData(res.data);
  }, [token, wardId, gender, focusedDate, dateFrom, dateTo, recordStatus, appliedSearch, page, lang]);

  useEffect(() => {
    void fetchBatches();
  }, [fetchBatches]);

  const applyDatePreset = (preset: DatePreset) => {
    setDatePreset(preset);
    setFocusedDate('');
    setPage(1);
    if (preset === 'all') {
      setDateFrom('');
      setDateTo('');
    } else if (preset === 'today') {
      const today = getIstDateStringOffset(0);
      setDateFrom(today);
      setDateTo(today);
    } else if (preset === 'yesterday') {
      const y = getIstDateStringOffset(-1);
      setDateFrom(y);
      setDateTo(y);
    } else if (preset === 'last7') {
      setDateFrom(getIstDateStringOffset(-6));
      setDateTo(getIstDateStringOffset(0));
    } else if (preset === 'last30') {
      setDateFrom(getIstDateStringOffset(-29));
      setDateTo(getIstDateStringOffset(0));
    }
  };

  const resetAllFilters = () => {
    setWardId('');
    setGender('all');
    setDatePreset('all');
    setDateFrom('');
    setDateTo('');
    setFocusedDate('');
    setRecordStatus('active');
    setSearchInput('');
    setAppliedSearch('');
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    wardId || gender !== 'all' || dateFrom || dateTo || focusedDate || recordStatus !== 'active' || appliedSearch
  );

  const selectedWardMeta = useMemo(() => {
    if (!wardId || !data?.wards) return null;
    if (wardId === '__PALGHAR__') return { label: 'Palghar' };
    if (wardId === '__UNASSIGNED__') return { label: 'Unassigned' };
    const found = data.wards.find((w) => w.wardId === wardId);
    return found ? { label: `Ward-${found.wardNumber}` } : null;
  }, [wardId, data?.wards]);

  const genderLabelForFile = useMemo(() => {
    if (gender === 'male') return 'Men';
    if (gender === 'female') return 'Women';
    if (gender === 'other') return 'Other';
    return undefined;
  }, [gender]);

  /**
   * Fetches all matching cards in 500-card chunks from the backend, then renders Front & Back
   * onto PVC-ready PDF file(s) and downloads immediately.
   */
  const runBulkPdfDownload = async (options: { exactDate?: string; label: string }) => {
    if (generatingLabel) return;

    setDownloadError(null);
    setDownloadSuccess(null);
    setGeneratingLabel(options.label);
    setGeneratingDateKey(options.exactDate || '__ALL__');
    setProgress(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const allMembers: BulkCardMemberInput[] = [];
      let offset = 0;
      const chunkLimit = 500;
      let hasMore = true;

      while (hasMore) {
        if (controller.signal.aborted) {
          throw new DOMException('Cancelled by operator.', 'AbortError');
        }
        const batchRes = await opsFetch<RenderBatchResponse>('/v7/member-cards/render-batch', {
          method: 'POST',
          token,
          body: {
            wardId: wardId || undefined,
            gender,
            date: options.exactDate || focusedDate || undefined,
            dateFrom: options.exactDate || focusedDate ? undefined : dateFrom || undefined,
            dateTo: options.exactDate || focusedDate ? undefined : dateTo || undefined,
            recordStatus,
            search: appliedSearch || undefined,
            layout: layoutMode,
            offset,
            limit: chunkLimit
          }
        });

        if (!batchRes.ok || !batchRes.data) {
          throw new Error(batchRes.message || 'Unable to load card print batch from server.');
        }

        allMembers.push(...batchRes.data.members);
        hasMore = Boolean(batchRes.data.hasMore && batchRes.data.members.length > 0);
        offset += batchRes.data.members.length;
      }

      if (allMembers.length === 0) {
        setDownloadError(tr('No member cards match this selection.', 'या निवडीसाठी कोणतेही सदस्य कार्ड उपलब्ध नाहीत.'));
        return;
      }

      const dateLabel =
        options.exactDate ||
        focusedDate ||
        (dateFrom && dateTo
          ? dateFrom === dateTo
            ? dateFrom
            : `${dateFrom}-to-${dateTo}`
          : dateFrom
            ? `from-${dateFrom}`
            : dateTo
              ? `until-${dateTo}`
              : 'All-Dates');

      const result = await generateAndDownloadBulkMemberCardsPdf({
        members: allMembers,
        layout: layoutMode,
        dpi: dpiPreset,
        sides: sidesOption,
        dateLabel,
        wardLabel: selectedWardMeta?.label,
        genderLabel: genderLabelForFile,
        onProgress: (p) => setProgress(p),
        signal: controller.signal
      });

      const fileSummary =
        result.filesDownloaded.length === 1
          ? result.filesDownloaded[0]
          : `${result.filesDownloaded.length} PDF files (${result.filesDownloaded[0]} …)`;

      setDownloadSuccess(
        tr(
          `Downloaded ${fileSummary} — ${result.totalCardsRendered} cards (${result.totalPagesGenerated} print pages, Front & Back ready for PVC printer).`,
          `${fileSummary} डाउनलोड झाले — ${result.totalCardsRendered} कार्ड (${result.totalPagesGenerated} पृष्ठे, PVC प्रिंटरसाठी तयार).`
        )
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setDownloadError(tr('PDF batch generation cancelled.', 'PDF बॅच निर्मिती रद्द केली गेली.'));
      } else {
        setDownloadError(
          err instanceof Error
            ? err.message
            : tr('Failed to generate bulk PVC card PDF.', 'बल्क PVC कार्ड PDF तयार करता आला नाही.')
        );
      }
    } finally {
      abortControllerRef.current = null;
      setGeneratingLabel(null);
      setGeneratingDateKey(null);
    }
  };

  const handleCancelGeneration = () => {
    abortControllerRef.current?.abort();
  };

  const handleSingleCardPdf = async (member: CardBatchMemberRow) => {
    setSingleBusyCode(member.membershipCode);
    setDownloadError(null);
    try {
      const model = buildCardModelFromBatchMember(member);
      const blob = await exportMembershipCardPdfBlob(model);
      triggerBlobDownload(
        blob,
        `${member.membershipCode}-BJP-PVC-Card-v${member.cardVersion || 1}.pdf`
      );
    } catch {
      setDownloadError(
        tr(
          `Could not render PDF for ${member.membershipCode}.`,
          `${member.membershipCode} साठी PDF तयार करता आला नाही.`
        )
      );
    } finally {
      setSingleBusyCode(null);
    }
  };

  const previewCardModel = useMemo(
    () => (previewMember ? buildCardModelFromBatchMember(previewMember) : null),
    [previewMember]
  );

  const totalCards = data?.summary.totalCards ?? 0;
  const expectedAllPages = calculateExpectedPdfPageCount(totalCards, layoutMode, sidesOption);
  const progressPercent =
    progress && progress.totalCards > 0
      ? Math.min(100, Math.round((progress.completedCards / progress.totalCards) * 100))
      : 0;

  return (
    <div className="space-y-6" data-testid="ops-member-cards-panel">
      {/* Page Header + Primary One-Click Download CTA */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#111827] tracking-tight font-marathi">
            {tr('Member Cards — PVC Print Batches', 'सदस्य कार्ड PDF — PVC प्रिंट बॅच')}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {tr(
              'Download day-wise or filtered Front & Back membership card PDFs formatted directly for PVC card printers.',
              'PVC कार्ड प्रिंटरसाठी दिवसनिहाय किंवा फिल्टर केलेले समोर व मागील दोन्ही बाजूंचे एकत्रित PDF एका क्लिकमध्ये डाउनलोड करा.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void fetchBatches()}
            disabled={loading || Boolean(generatingLabel)}
            className="min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{tr('Refresh', 'रीफ्रेश')}</span>
          </button>

          <button
            type="button"
            data-testid="download-all-cards-pdf-btn"
            disabled={loading || totalCards === 0 || Boolean(generatingLabel)}
            onClick={() =>
              void runBulkPdfDownload({
                label: tr(
                  `All ${totalCards} matching cards`,
                  `सर्व ${totalCards} निवडलेली कार्डे`
                )
              })
            }
            className="min-h-[42px] px-4 py-2 rounded-lg bg-[#FF6B00] hover:bg-[#E05D00] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span className="tabular-nums">
              {generatingDateKey === '__ALL__'
                ? tr('Generating PVC PDF…', 'PVC PDF तयार होत आहे…')
                : totalCards > 0
                  ? tr(
                      `Download All ${totalCards} ${totalCards === 1 ? 'Card' : 'Cards'} PDF (${expectedAllPages} ${expectedAllPages === 1 ? 'page' : 'pages'})`,
                      `सर्व ${totalCards} कार्ड PDF डाउनलोड करा (${expectedAllPages} पृष्ठे)`
                    )
                  : tr('Download All Cards PDF', 'सर्व कार्ड PDF डाउनलोड करा')}
            </span>
          </button>
        </div>
      </div>

      {/* PVC Printer Output Format & Quality Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 shrink-0">
              <Printer className="w-4 h-4 text-[#FF6B00]" />
              <span>{tr('PVC Printer Format', 'PVC प्रिंटर फॉरमॅट')}</span>
            </div>
            <div
              role="group"
              aria-label="PVC printer PDF layout"
              className="grid grid-cols-1 sm:inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-full sm:w-auto"
            >
              <button
                type="button"
                data-testid="layout-cr80-duplex"
                onClick={() => setLayoutMode('cr80_duplex')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap text-center cursor-pointer ${
                  layoutMode === 'cr80_duplex'
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tr('PVC Duplex CR80 (85.6 × 54 mm)', 'PVC डुप्लेक्स CR80 (85.6 × 54 mm)')}
              </button>
              <button
                type="button"
                data-testid="layout-a4-sheet"
                onClick={() => setLayoutMode('a4_sheet_10up')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap text-center cursor-pointer ${
                  layoutMode === 'a4_sheet_10up'
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tr('A4 PVC Sheet (10 Cards/Sheet)', 'A4 PVC शीट (10 कार्ड/शीट)')}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="pvc-sides-select" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                {tr('Sides', 'बाजू')}
              </label>
              <select
                id="pvc-sides-select"
                value={sidesOption}
                onChange={(e) => setSidesOption(e.target.value as PvcCardSideOption)}
                className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/40"
              >
                <option value="both">{tr('Front & Back Both (Duplex)', 'समोर व मागील दोन्ही बाजू')}</option>
                <option value="front_only">{tr('Front Side Only', 'फक्त समोरील बाजू')}</option>
                <option value="back_only">{tr('Back Side Only', 'फक्त मागील बाजू')}</option>
              </select>
            </div>

            <div
              role="group"
              aria-label="Print DPI quality"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setDpiPreset('300dpi')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  dpiPreset === '300dpi'
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                300 DPI
              </button>
              <button
                type="button"
                onClick={() => setDpiPreset('600dpi')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  dpiPreset === '600dpi'
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                600 DPI
              </button>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 mt-2.5">
          {layoutMode === 'cr80_duplex'
            ? tr(
                'CR80 Duplex mode outputs alternating Front & Back pages at exact ISO/IEC 7810 ID-1 PVC size (85.60 × 53.98 mm) for Evolis, Zebra, Fargo, Datacard & Magicard printers.',
                'CR80 डुप्लेक्स फॉरमॅटमध्ये प्रत्येक सदस्याचे समोर व मागील पृष्ठ अचूक PVC आकारात (85.60 × 53.98 mm) येते — Evolis, Zebra, Fargo प्रिंटरसाठी थेट प्रिंट करा.'
              )
            : tr(
                'A4 Sheet mode arranges 10 CR80 cards per sheet with crop marks, followed by a horizontally mirrored Backs sheet so flipping along the long edge aligns every Front & Back.',
                'A4 शीट फॉरमॅटमध्ये एका शीटवर 10 CR80 कार्डे कट-मार्क्ससह येतात व पुढील पृष्ठावर मिरर केलेली मागील बाजू येते.'
              )}
        </p>
      </div>

      {/* Filters Bar: Ward + Date Created + Men / Women + Status + Search */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-3.5 items-end">
          {/* Ward Filter */}
          <div className="xl:col-span-3">
            <label
              htmlFor="card-filter-ward"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {tr('Ward Filter', 'प्रभाग निवडा')}
            </label>
            <select
              id="card-filter-ward"
              data-testid="card-filter-ward"
              value={wardId}
              onChange={(e) => {
                setWardId(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/40"
            >
              <option value="">{tr('All Wards (Vasai-Virar & Palghar)', 'सर्व प्रभाग (वसई-विरार व पालघर)')}</option>
              {(data?.wards || []).map((w) => (
                <option key={w.wardId} value={w.wardId}>
                  {lang === 'mr'
                    ? `प्रभाग ${w.wardNumber} — ${w.wardNameMr || w.wardNameEn}`
                    : `Ward ${w.wardNumber} — ${w.wardNameEn}`}
                </option>
              ))}
              <option value="__PALGHAR__">{tr('Palghar District / Rural', 'पालघर जिल्हा / ग्रामीण')}</option>
              <option value="__UNASSIGNED__">{tr('Unassigned Ward', 'प्रभाग नोंद नसलेले')}</option>
            </select>
          </div>

          {/* Gender Filter (All / Men / Women / Other) */}
          <div className="xl:col-span-4">
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              {tr('Gender Filter (Men / Women)', 'लिंग फिल्टर (पुरुष / महिला)')}
            </span>
            <div
              role="group"
              aria-label="Filter cards by gender"
              className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg h-10"
            >
              {(
                [
                  { id: 'all', en: 'All', mr: 'सर्व' },
                  { id: 'male', en: 'Men', mr: 'पुरुष' },
                  { id: 'female', en: 'Women', mr: 'महिला' },
                  { id: 'other', en: 'Other', mr: 'इतर' }
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`card-filter-gender-${opt.id}`}
                  onClick={() => {
                    setGender(opt.id);
                    setPage(1);
                  }}
                  className={`text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    gender === opt.id
                      ? 'bg-[#111827] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'mr' ? opt.mr : opt.en}
                </button>
              ))}
            </div>
          </div>

          {/* Date Created From / To */}
          <div className="xl:col-span-2">
            <label
              htmlFor="card-filter-date-from"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {tr('Date Created (From)', 'नोंदणी तारीख (पासून)')}
            </label>
            <input
              id="card-filter-date-from"
              data-testid="card-filter-date-from"
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setDatePreset(e.target.value || dateTo ? 'custom' : 'all');
                setFocusedDate('');
                setPage(1);
              }}
              className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/40"
            />
          </div>

          <div className="xl:col-span-2">
            <label
              htmlFor="card-filter-date-to"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {tr('Date Created (To)', 'नोंदणी तारीख (पर्यंत)')}
            </label>
            <input
              id="card-filter-date-to"
              data-testid="card-filter-date-to"
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setDatePreset(dateFrom || e.target.value ? 'custom' : 'all');
                setFocusedDate('');
                setPage(1);
              }}
              className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/40"
            />
          </div>

          {/* Card Status */}
          <div className="xl:col-span-1">
            <label
              htmlFor="card-filter-status"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {tr('Status', 'स्थिती')}
            </label>
            <select
              id="card-filter-status"
              value={recordStatus}
              onChange={(e) => {
                setRecordStatus(e.target.value === 'all' ? 'all' : 'active');
                setPage(1);
              }}
              className="w-full h-10 px-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/40"
            >
              <option value="active">{tr('Active', 'सक्रिय')}</option>
              <option value="all">{tr('All', 'सर्व')}</option>
            </select>
          </div>
        </div>

        {/* Second Row: Quick Date Presets + Search + Reset */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 mr-1">
              {tr('Quick Date:', 'झटपट तारीख:')}
            </span>
            {(
              [
                { id: 'all', en: 'All Dates', mr: 'सर्व तारखा' },
                { id: 'today', en: 'Today', mr: 'आज' },
                { id: 'yesterday', en: 'Yesterday', mr: 'काल' },
                { id: 'last7', en: 'Last 7 Days', mr: 'मागील ७ दिवस' },
                { id: 'last30', en: 'Last 30 Days', mr: 'मागील ३० दिवस' }
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                data-testid={`date-preset-${preset.id}`}
                onClick={() => applyDatePreset(preset.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  datePreset === preset.id && !focusedDate
                    ? 'bg-[#FF6B00] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {lang === 'mr' ? preset.mr : preset.en}
              </button>
            ))}

            {focusedDate && (
              <button
                type="button"
                onClick={() => {
                  setFocusedDate('');
                  setPage(1);
                }}
                className="px-2.5 py-1.5 rounded-md text-xs font-semibold bg-[#111827] text-white inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>{tr(`Day: ${focusedDate}`, `दिवस: ${focusedDate}`)}</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAppliedSearch(searchInput.trim());
                setPage(1);
              }}
              className="flex items-center gap-1.5"
            >
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="Search member cards by name, code, or locality"
                  placeholder={tr('Search name, ID, locality…', 'नाव, आयडी, विभाग शोधा…')}
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="h-9 pl-8 pr-3 w-48 sm:w-56 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/40"
                />
              </div>
              <button
                type="submit"
                className="h-9 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                {tr('Filter', 'शोधा')}
              </button>
            </form>

            {hasActiveFilters && (
              <button
                type="button"
                data-testid="card-filter-reset"
                onClick={resetAllFilters}
                className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{tr('Reset', 'रीसेट')}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Compact Tabular Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="px-4 py-3.5">
          <p className="text-xs font-medium text-slate-500">{tr('Matching Member Cards', 'जुळणारी सदस्य कार्डे')}</p>
          <p data-testid="summary-total-cards" className="text-2xl font-extrabold text-[#111827] tabular-nums mt-0.5">
            {loading ? '—' : totalCards.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="text-xs font-medium text-slate-500">{tr('Day-Wise PDF Batches', 'दिवसनिहाय PDF बॅच')}</p>
          <p data-testid="summary-total-days" className="text-2xl font-extrabold text-[#111827] tabular-nums mt-0.5">
            {loading ? '—' : (data?.summary.totalDays ?? 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="text-xs font-medium text-slate-500">
            {layoutMode === 'cr80_duplex'
              ? tr('CR80 Duplex Pages', 'CR80 डुप्लेक्स पृष्ठे')
              : tr('A4 Print Sheets (Pages)', 'A4 प्रिंट पृष्ठे')}
          </p>
          <p className="text-2xl font-extrabold text-[#FF6B00] tabular-nums mt-0.5">
            {loading ? '—' : expectedAllPages.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="text-xs font-medium text-slate-500">{tr('Men / Women Breakdown', 'पुरुष / महिला संख्या')}</p>
          <p className="text-sm font-bold text-[#111827] tabular-nums mt-2" data-testid="summary-gender-breakdown">
            {loading || !data
              ? '—'
              : data.summary.piiAuthorized
                ? `${(data.summary.maleCount ?? 0).toLocaleString('en-IN')} ${tr('Men', 'पुरुष')} · ${(data.summary.femaleCount ?? 0).toLocaleString('en-IN')} ${tr('Women', 'महिला')}${
                    (data.summary.otherCount ?? 0) > 0
                      ? ` · ${data.summary.otherCount} ${tr('Other', 'इतर')}`
                      : ''
                  }`
                : tr('Restricted (PII role required)', 'अधिकृत भूमिका आवश्यक')}
          </p>
        </div>
      </div>

      {/* Live Bulk PDF Generation Progress Bar */}
      {generatingLabel && (
        <div
          role="status"
          data-testid="pdf-generation-progress"
          className="bg-white border border-amber-300 rounded-xl p-4 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#111827]">
              <Printer className="w-4 h-4 text-[#FF6B00] animate-pulse" />
              <span>
                {progress?.phase === 'packaging'
                  ? tr(
                      `Packaging PVC PDF file (Part ${progress.currentPart} of ${progress.totalParts})…`,
                      `PVC PDF फाईल तयार होत आहे (भाग ${progress.currentPart} / ${progress.totalParts})…`
                    )
                  : tr(
                      `Rendering Front & Back cards for ${generatingLabel}…`,
                      `${generatingLabel} साठी समोर व मागील कार्ड रेंडर होत आहे…`
                    )}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {progress && (
                <span className="text-xs font-mono font-bold text-slate-700 tabular-nums">
                  {progress.completedCards}/{progress.totalCards} ({progressPercent}%)
                  {progress.currentCode ? ` · ${progress.currentCode}` : ''}
                </span>
              )}
              <button
                type="button"
                onClick={handleCancelGeneration}
                className="px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                {tr('Cancel', 'रद्द करा')}
              </button>
            </div>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-[#FF6B00] transition-all duration-150"
              style={{ width: `${Math.max(4, progressPercent)}%` }}
            />
          </div>
        </div>
      )}

      {/* Feedback Banners */}
      {downloadSuccess && (
        <div
          role="status"
          data-testid="pdf-download-success"
          className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-start justify-between gap-3 text-xs sm:text-sm text-emerald-900"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#138808] shrink-0 mt-0.5" />
            <span className="font-medium">{downloadSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setDownloadSuccess(null)}
            aria-label="Dismiss notification"
            className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {(downloadError || error) && (
        <div
          role="alert"
          data-testid="member-cards-error-banner"
          className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 flex items-start justify-between gap-3 text-xs sm:text-sm text-rose-900"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1 min-w-0">
              <p className="font-semibold">{downloadError || error}</p>
              {(errorStatus === 404 ||
                (error || '').toLowerCase().includes('api route not found') ||
                (downloadError || '').toLowerCase().includes('api route not found')) && (
                <p className="text-xs text-rose-800/90 leading-relaxed">
                  {tr(
                    'Deployment mismatch: Vercel is proxying requests to a backend revision (CLOUD_RUN_API_URL) that does not yet have /api/ops/v7/member-cards/batches deployed. Redeploy the Cloud Run backend service from the latest commit to resolve this HTTP 404.',
                    'सर्व्हर आवृत्ती जुळत नाही: Vercel प्रॉक्सी जुन्या Cloud Run सर्व्हरकडे जात आहे. कृपया नवीनतम कोडसह Cloud Run सर्व्हिस पुन्हा डिप्लॉय करा.'
                  )}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDownloadError(null);
              setError(null);
              setErrorStatus(null);
            }}
            aria-label="Dismiss error"
            className="text-rose-700 hover:text-rose-950 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* SECTION 1: Day-Wise Registered Member Card PDF Batches */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#111827] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#FF6B00]" />
              <span>{tr('Day-Wise Member Card PDF Files (IST)', 'दिवसनिहाय सदस्य कार्ड PDF फायली (IST)')}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {tr(
                'Each row bundles every matching member registered on that day into one Front & Back PVC-printer-ready PDF.',
                'प्रत्येक ओळीत त्या दिवशी नोंदणी झालेल्या सर्व सदस्यांचे समोर व मागील बाजूचे एकत्रित PVC PDF तयार होते.'
              )}
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {tr(
              `${data?.dayBatches.length ?? 0} ${(data?.dayBatches.length ?? 0) === 1 ? 'day' : 'days'} listed`,
              `${data?.dayBatches.length ?? 0} दिवस`
            )}
          </span>
        </div>

        {loading ? (
          <div className="p-5 space-y-3" aria-label="Loading day-wise batches">
            {[1, 2, 3].map((row) => (
              <div key={row} className="h-12 rounded-lg bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : !data || data.dayBatches.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <CreditCard className="w-8 h-8 text-slate-300 mx-auto" />
            <div>
              <p className="text-sm font-bold text-slate-800">
                {tr('No member cards found for these filters', 'या फिल्टरसाठी कोणतेही सदस्य कार्ड सापडले नाहीत')}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {tr(
                  'Try broadening the Ward, Date Created, or Men/Women filter to view available daily card batches.',
                  'उपलब्ध दिवसनिहाय कार्ड बॅच पाहण्यासाठी प्रभाग, तारीख किंवा पुरुष/महिला फिल्टर बदलून पहा.'
                )}
              </p>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-4 py-2 rounded-lg bg-[#111827] text-white text-xs font-semibold cursor-pointer"
              >
                {tr('Reset All Filters', 'सर्व फिल्टर रीसेट करा')}
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                  <th className="py-2.5 px-4 sm:px-5">{tr('Registration Date', 'नोंदणी तारीख')}</th>
                  <th className="py-2.5 px-4 text-right">{tr('Cards', 'कार्डे')}</th>
                  <th className="py-2.5 px-4">{tr('Men / Women & Wards', 'पुरुष / महिला व प्रभाग')}</th>
                  <th className="py-2.5 px-4 text-right">{tr('Print Pages', 'प्रिंट पृष्ठे')}</th>
                  <th className="py-2.5 px-4 sm:px-5 text-right">{tr('One-Click PVC PDF', 'एका क्लिकमध्ये PDF')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {data.dayBatches.map((day) => {
                  const dateFmt = formatReadableIstDate(day.date, lang);
                  const dayPages = calculateExpectedPdfPageCount(day.totalCards, layoutMode, sidesOption);
                  const isFocused = focusedDate === day.date;
                  const isBusyThisDay = generatingDateKey === day.date;

                  return (
                    <tr
                      key={day.date}
                      data-testid={`day-batch-row-${day.date}`}
                      className={`transition-colors ${
                        isFocused ? 'bg-amber-50/60' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-3 px-4 sm:px-5 whitespace-nowrap">
                        <div className="font-bold text-[#111827] tabular-nums">
                          {dateFmt.primary}
                          {dateFmt.isToday && (
                            <span className="ml-2 text-[11px] font-bold text-[#138808]">
                              · {tr('Today', 'आज')}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                          {dateFmt.weekday ? `${dateFmt.weekday} · ` : ''}
                          {day.date}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <span className="text-sm font-extrabold text-[#111827] tabular-nums">
                          {day.totalCards.toLocaleString('en-IN')}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-slate-600">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums">
                          {day.maleCount !== null && day.femaleCount !== null && (
                            <>
                              <span>
                                {day.maleCount} {tr('Men', 'पुरुष')}
                              </span>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span>
                                {day.femaleCount} {tr('Women', 'महिला')}
                              </span>
                              {(day.otherCount ?? 0) > 0 && (
                                <>
                                  <span aria-hidden="true" className="text-slate-300">
                                    ·
                                  </span>
                                  <span>
                                    {day.otherCount} {tr('Other', 'इतर')}
                                  </span>
                                </>
                              )}
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                            </>
                          )}
                          <span className="text-slate-500">
                            {day.wardSummary.length > 0
                              ? `${day.wardSummary.join(', ')}${day.wardCount > day.wardSummary.length ? ` +${day.wardCount - day.wardSummary.length}` : ''}`
                              : tr(`${day.wardCount} wards`, `${day.wardCount} प्रभाग`)}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap font-mono text-slate-700 tabular-nums">
                        {dayPages.toLocaleString('en-IN')}{' '}
                        <span className="text-slate-400 font-sans">
                          {sidesOption === 'both' ? tr('pages (F+B)', 'पृष्ठे (दोन्ही)') : tr('pages', 'पृष्ठे')}
                        </span>
                      </td>

                      <td className="py-3 px-4 sm:px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setFocusedDate(isFocused ? '' : day.date);
                              setPage(1);
                            }}
                            className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              isFocused
                                ? 'border-[#111827] bg-[#111827] text-white'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {isFocused ? tr('Showing Day', 'निवडलेला दिवस') : tr('View Cards', 'कार्डे पहा')}
                          </button>

                          <button
                            type="button"
                            data-testid={`download-day-pdf-${day.date}`}
                            aria-label={`Download Front and Back PVC PDF for ${day.date}`}
                            disabled={Boolean(generatingLabel)}
                            onClick={() =>
                              void runBulkPdfDownload({
                                exactDate: day.date,
                                label: `${dateFmt.primary} (${day.totalCards} cards)`
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#138808] hover:bg-[#0F6E06] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Download className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {isBusyThisDay
                                ? tr('Building…', 'तयार होत आहे…')
                                : tr('Download Day PDF', 'दिवसाचे PDF')}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* SECTION 2: Matching Member Cards List (Individual Front & Back Preview + Single Card PDF) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#111827] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#111827]" />
              <span>
                {focusedDate
                  ? tr(`Registered Cards on ${focusedDate}`, `${focusedDate} रोजी नोंदणी झालेली कार्डे`)
                  : tr('Matching Member Cards', 'जुळणारी सदस्य कार्डे')}
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {tr(
                'Inspect any member’s exact Front & Back artwork before sending the full batch PDF to your PVC printer.',
                'पूर्ण बॅच PVC प्रिंटरला देण्यापूर्वी कोणत्याही सदस्याचे समोर व मागील कार्ड तपासून पहा.'
              )}
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {tr(
              `Page ${data?.page ?? 1} of ${data?.totalPages ?? 1} · ${totalCards.toLocaleString('en-IN')} total`,
              `पृष्ठ ${data?.page ?? 1} / ${data?.totalPages ?? 1} · एकूण ${totalCards.toLocaleString('en-IN')}`
            )}
          </span>
        </div>

        {loading ? (
          <div className="p-5 space-y-2.5">
            {[1, 2, 3, 4].map((r) => (
              <div key={r} className="h-12 rounded-lg bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : !data || data.cards.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            {tr('No individual cards to display.', 'दाखवण्यासाठी कोणतेही सदस्य कार्ड उपलब्ध नाहीत.')}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                    <th className="py-2.5 px-4 sm:px-5">{tr('Member', 'सदस्य')}</th>
                    <th className="py-2.5 px-4">{tr('Membership ID', 'सदस्य क्रमांक')}</th>
                    <th className="py-2.5 px-4">{tr('Ward & Locality', 'प्रभाग व परिसर')}</th>
                    <th className="py-2.5 px-4">{tr('Gender', 'लिंग')}</th>
                    <th className="py-2.5 px-4">{tr('Registered (IST)', 'नोंदणी (IST)')}</th>
                    <th className="py-2.5 px-4 sm:px-5 text-right">{tr('Card Actions', 'कार्ड कृती')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {data.cards.map((member) => (
                    <tr key={member.membershipCode} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-4 sm:px-5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={member.photoUrl}
                            alt={member.fullName}
                            referrerPolicy="no-referrer"
                            className="w-9 h-10 rounded-md object-cover bg-slate-100 border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-[#111827] truncate max-w-[200px]">
                              {member.fullName}
                            </p>
                            <p className="text-[11px] text-slate-500 tabular-nums">
                              {member.mobileMasked}
                              {member.bloodGroup ? ` · ${member.bloodGroup}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-4 font-mono font-bold text-[#111827] whitespace-nowrap">
                        {member.membershipCode}
                      </td>

                      <td className="py-2.5 px-4 text-slate-700">
                        <span className="font-semibold">
                          {member.residentialWardNumber
                            ? tr(`Ward ${member.residentialWardNumber}`, `प्रभाग ${member.residentialWardNumber}`)
                            : member.wardJurisdiction === 'PALGHAR'
                              ? 'Palghar'
                              : '—'}
                        </span>
                        <span className="text-slate-400 mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-600 truncate inline-block max-w-[160px] align-bottom">
                          {member.locality}
                        </span>
                      </td>

                      <td className="py-2.5 px-4 text-slate-700 whitespace-nowrap">
                        {member.gender === 'male'
                          ? tr('Men', 'पुरुष')
                          : member.gender === 'female'
                            ? tr('Women', 'महिला')
                            : member.genderLabel}
                      </td>

                      <td className="py-2.5 px-4 whitespace-nowrap text-slate-600 tabular-nums">
                        <div className="font-semibold text-slate-800">{member.registrationDate}</div>
                        <div className="text-[11px] text-slate-500">{member.registrationTime}</div>
                      </td>

                      <td className="py-2.5 px-4 sm:px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label={`Preview front and back card for ${member.fullName}`}
                            onClick={() => setPreviewMember(member)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{tr('Preview', 'पहा')}</span>
                          </button>

                          <button
                            type="button"
                            aria-label={`Download PVC PDF for ${member.fullName}`}
                            disabled={singleBusyCode === member.membershipCode || Boolean(generatingLabel)}
                            onClick={() => void handleSingleCardPdf(member)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#111827] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>
                              {singleBusyCode === member.membershipCode
                                ? tr('…', '…')
                                : tr('PDF', 'PDF')}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data.totalPages > 1 && (
              <div className="px-4 sm:px-5 py-3 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-600 tabular-nums">
                  {tr(
                    `Showing page ${data.page} of ${data.totalPages}`,
                    `पृष्ठ ${data.page} / ${data.totalPages}`
                  )}
                </span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>{tr('Previous', 'मागील')}</span>
                  </button>
                  <button
                    type="button"
                    disabled={page >= data.totalPages}
                    onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  >
                    <span>{tr('Next', 'पुढील')}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Front & Back Official Card Preview Modal */}
      {previewMember && previewCardModel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Front and back card preview for ${previewMember.fullName}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/65 backdrop-blur-[2px]"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 sticky top-0 bg-white z-10">
              <div className="min-w-0">
                <h4 className="text-base font-extrabold text-[#111827] truncate">
                  {previewMember.fullName}
                </h4>
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  {previewMember.membershipCode} · {previewMember.registrationDate} ·{' '}
                  {previewMember.residentialWardNumber
                    ? `Ward ${previewMember.residentialWardNumber}`
                    : previewMember.wardJurisdiction}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={singleBusyCode === previewMember.membershipCode}
                  onClick={() => void handleSingleCardPdf(previewMember)}
                  className="px-3.5 py-2 rounded-lg bg-[#FF6B00] hover:bg-[#E05D00] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{tr('Download Front & Back PDF', 'समोर व मागील PDF डाउनलोड करा')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMember(null)}
                  aria-label="Close card preview"
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#F7F9FC]">
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">
                  {tr('Front Side (CR80 · 85.60 × 53.98 mm)', 'समोरील बाजू (CR80 · 85.60 × 53.98 mm)')}
                </p>
                <MembershipCardPreview
                  model={previewCardModel}
                  activeSide="front"
                  compact
                  prefersReducedMotion
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">
                  {tr('Back Side (CR80 · 85.60 × 53.98 mm)', 'मागील बाजू (CR80 · 85.60 × 53.98 mm)')}
                </p>
                <MembershipCardPreview
                  model={previewCardModel}
                  activeSide="back"
                  compact
                  prefersReducedMotion
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
