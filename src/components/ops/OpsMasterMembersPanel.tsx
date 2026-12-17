import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Columns,
  Download,
  Filter,
  RefreshCw,
  Search,
  SlidersHorizontal
} from 'lucide-react';
import { MOTHER_TONGUE_OPTIONS } from '../../utils/membershipRules';
import { OpsLang, StaffProfile, formatIsoDateTime, opsDownloadFile, opsFetch } from './opsApi';
import {
  OpsFilterBuilder,
  UiFilterGroup,
  countFilterConditions,
  createEmptyFilterGroup,
  serializeFilterTreeForApi
} from './OpsFilterBuilder';
import { OpsMemberProfileDrawer } from './OpsMemberProfileDrawer';

interface MemberTableRow {
  membershipCode: string;
  fullName: string;
  photoUrl: string;
  mobileNumber?: string | null;
  mobileMasked: string;
  dateOfBirth: string;
  age: number | null;
  bloodGroup?: string | null;
  gender: string;
  motherTongue: string;
  isVoter?: boolean | null;
  isVoterDisplay?: string;
  address: string;
  pinCode: string;
  wardId: string | null;
  wardNumber: number | null;
  wardName: string;
  locality: string;
  stationTown: string;
  cardLanguage: string;
  issuedAt: string;
  registrationDate: string;
  registrationTime: string;
  recordStatus: string;
  primaryEnrollmentSource: string;
  referralCodeUsed: string;
  cardVersion: number;
  cardStatus: string;
  correctionStatus: string;
  updatedAt: string;
}

interface QueryResponse {
  items: MemberTableRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  filterSummary: string;
  piiAuthorized: boolean;
  databasePersistent?: boolean;
  databaseProvider?: string;
}

const ALL_TABLE_COLUMNS: Array<{
  key: string;
  label: string;
  sortKey?: string;
  defaultOn?: boolean;
  piiOnly?: boolean;
}> = [
  { key: 'photo', label: 'Photo', defaultOn: true },
  { key: 'membershipCode', label: 'Membership ID', sortKey: 'membershipCode', defaultOn: true },
  { key: 'fullName', label: 'Full Name', sortKey: 'fullName', defaultOn: true },
  { key: 'bloodGroup', label: 'Blood Group', sortKey: 'bloodGroup', defaultOn: true },
  { key: 'mobileMasked', label: 'Mobile Number', defaultOn: true },
  { key: 'ward', label: 'Ward', sortKey: 'wardNumber', defaultOn: true },
  { key: 'locality', label: 'Locality', sortKey: 'locality', defaultOn: true },
  { key: 'age', label: 'Age', piiOnly: true, defaultOn: false },
  { key: 'gender', label: 'Gender', piiOnly: true, defaultOn: false },
  { key: 'motherTongue', label: 'Mother Tongue', piiOnly: true, defaultOn: false },
  { key: 'isVoter', label: 'Voter Status', piiOnly: true, defaultOn: false },
  { key: 'pinCode', label: 'PIN', defaultOn: false },
  { key: 'cardLanguage', label: 'Card Lang', defaultOn: false },
  { key: 'issuedAt', label: 'Registered (IST)', sortKey: 'issuedAt', defaultOn: true },
  { key: 'recordStatus', label: 'Status', sortKey: 'recordStatus', defaultOn: true },
  { key: 'cardStatus', label: 'Card', defaultOn: true },
  { key: 'primaryEnrollmentSource', label: 'Source', defaultOn: false },
  { key: 'correctionStatus', label: 'Correction', defaultOn: false }
];

const DEFAULT_COLUMNS = ALL_TABLE_COLUMNS.filter((c) => c.defaultOn).map((c) => c.key);

type VoterFilterChoice = 'all' | 'yes' | 'no' | 'not_provided';
type GenderFilterChoice = 'all' | 'male' | 'female' | 'both_mf' | 'other' | 'not_provided';
type QuickDemographicPreset =
  | 'all'
  | 'male_35plus'
  | 'female_35plus'
  | 'both_35plus'
  | 'women_marathi'
  | 'both_35plus_marathi'
  | 'both_35plus_hindi'
  | 'voters'
  | 'non_voters'
  | 'custom';

interface DemographicQuickFilters {
  voter: VoterFilterChoice;
  gender: GenderFilterChoice;
  ageMin: string;
  ageMax: string;
  motherTongues: string[];
}

const EMPTY_DEMO_FILTERS: DemographicQuickFilters = {
  voter: 'all',
  gender: 'all',
  ageMin: '',
  ageMax: '',
  motherTongues: []
};

function hasActiveDemographicFilters(d: DemographicQuickFilters): boolean {
  return (
    d.voter !== 'all' ||
    d.gender !== 'all' ||
    d.ageMin.trim() !== '' ||
    d.ageMax.trim() !== '' ||
    d.motherTongues.length > 0
  );
}

function compileCombinedFilterTreeForApi(
  baseTree: UiFilterGroup,
  demo: DemographicQuickFilters,
  canSeePii: boolean
): Record<string, unknown> {
  const serializedBase = serializeFilterTreeForApi(baseTree);
  if (!canSeePii || !hasActiveDemographicFilters(demo)) {
    return serializedBase;
  }

  const extraConditions: Array<Record<string, unknown>> = [];

  if (demo.voter === 'yes') {
    extraConditions.push({ type: 'condition', field: 'isVoter', operator: 'eq', value: 'true' });
  } else if (demo.voter === 'no') {
    extraConditions.push({ type: 'condition', field: 'isVoter', operator: 'eq', value: 'false' });
  } else if (demo.voter === 'not_provided') {
    extraConditions.push({ type: 'condition', field: 'isVoter', operator: 'is_empty' });
  }

  if (demo.gender === 'male') {
    extraConditions.push({ type: 'condition', field: 'gender', operator: 'eq', value: 'male' });
  } else if (demo.gender === 'female') {
    extraConditions.push({ type: 'condition', field: 'gender', operator: 'eq', value: 'female' });
  } else if (demo.gender === 'both_mf') {
    extraConditions.push({
      type: 'condition',
      field: 'gender',
      operator: 'in',
      value: ['male', 'female']
    });
  } else if (demo.gender === 'other') {
    extraConditions.push({
      type: 'condition',
      field: 'gender',
      operator: 'in',
      value: ['non_binary', 'self_describe', 'prefer_not_to_say']
    });
  } else if (demo.gender === 'not_provided') {
    extraConditions.push({ type: 'condition', field: 'gender', operator: 'is_empty' });
  }

  const minAgeNum = demo.ageMin.trim() !== '' ? Number(demo.ageMin) : null;
  const maxAgeNum = demo.ageMax.trim() !== '' ? Number(demo.ageMax) : null;
  if (
    minAgeNum !== null &&
    maxAgeNum !== null &&
    !Number.isNaN(minAgeNum) &&
    !Number.isNaN(maxAgeNum) &&
    minAgeNum <= maxAgeNum
  ) {
    extraConditions.push({
      type: 'condition',
      field: 'age',
      operator: 'between',
      value: [minAgeNum, maxAgeNum]
    });
  } else if (minAgeNum !== null && !Number.isNaN(minAgeNum)) {
    extraConditions.push({ type: 'condition', field: 'age', operator: 'gte', value: minAgeNum });
  } else if (maxAgeNum !== null && !Number.isNaN(maxAgeNum)) {
    extraConditions.push({ type: 'condition', field: 'age', operator: 'lte', value: maxAgeNum });
  }

  if (demo.motherTongues.length === 1) {
    extraConditions.push({
      type: 'condition',
      field: 'motherTongue',
      operator: 'eq',
      value: demo.motherTongues[0]
    });
  } else if (demo.motherTongues.length > 1) {
    extraConditions.push({
      type: 'condition',
      field: 'motherTongue',
      operator: 'in',
      value: demo.motherTongues
    });
  }

  const baseChildren = Array.isArray(serializedBase.children) ? serializedBase.children : [];
  if (baseChildren.length === 0) {
    return {
      type: 'group',
      combinator: 'AND',
      children: extraConditions
    };
  }

  return {
    type: 'group',
    combinator: 'AND',
    children: [serializedBase, ...extraConditions]
  };
}

interface OpsMasterMembersPanelProps {
  token: string;
  staff: StaffProfile;
  lang: OpsLang;
  lockedWardId?: string;
  lockedWardLabel?: string;
}

export const OpsMasterMembersPanel: React.FC<OpsMasterMembersPanelProps> = ({
  token,
  staff,
  lang,
  lockedWardId,
  lockedWardLabel
}) => {
  const tr = (en: string, mr: string) => (lang === 'mr' ? mr : en);
  const canExport = staff.permissions.includes('members:export');
  const canSeePii = staff.permissions.includes('members:reveal_pii');
  const canEditDetails = staff.permissions.includes('members:edit_details');

  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sortBy, setSortBy] = useState('issuedAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterTree, setFilterTree] = useState<UiFilterGroup>(createEmptyFilterGroup);
  const [appliedFilterTree, setAppliedFilterTree] = useState<UiFilterGroup>(createEmptyFilterGroup);
  const [demoFilters, setDemoFilters] = useState<DemographicQuickFilters>(EMPTY_DEMO_FILTERS);
  const [activeDemoPreset, setActiveDemoPreset] = useState<QuickDemographicPreset>('all');
  const [visibleColumns, setVisibleColumns] = useState<string[]>(DEFAULT_COLUMNS);
  const [columnsMenuOpen, setColumnsMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<QueryResponse | null>(null);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);

  // Quick legacy mobile backfill modal state
  const [quickMobileRow, setQuickMobileRow] = useState<{
    membershipCode: string;
    fullName: string;
    mobileMasked: string;
  } | null>(null);
  const [quickMobileInput, setQuickMobileInput] = useState('');
  const [quickMobileBusy, setQuickMobileBusy] = useState(false);
  const [quickMobileError, setQuickMobileError] = useState<string | null>(null);

  // Export dialog state
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'xlsx' | 'csv'>('xlsx');
  const [exportPurpose, setExportPurpose] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState<string | null>(null);

  const demoFilterActive = canSeePii && hasActiveDemographicFilters(demoFilters);

  const applyDemographicQuickChange = (
    next: DemographicQuickFilters,
    preset: QuickDemographicPreset = 'custom'
  ) => {
    setDemoFilters(next);
    setActiveDemoPreset(preset);
    setPage(1);
    if (canSeePii && hasActiveDemographicFilters(next)) {
      setVisibleColumns((prev) => {
        const needed = ['age', 'gender', 'motherTongue', 'isVoter'];
        const missing = needed.filter((k) => !prev.includes(k));
        return missing.length > 0 ? [...prev, ...missing] : prev;
      });
    }
  };

  const applyDemoPreset = (preset: QuickDemographicPreset) => {
    if (preset === 'all') {
      applyDemographicQuickChange(EMPTY_DEMO_FILTERS, 'all');
      return;
    }
    if (preset === 'male_35plus') {
      applyDemographicQuickChange({ voter: 'all', gender: 'male', ageMin: '35', ageMax: '', motherTongues: [] }, preset);
    } else if (preset === 'female_35plus') {
      applyDemographicQuickChange({ voter: 'all', gender: 'female', ageMin: '35', ageMax: '', motherTongues: [] }, preset);
    } else if (preset === 'both_35plus') {
      applyDemographicQuickChange({ voter: 'all', gender: 'both_mf', ageMin: '35', ageMax: '', motherTongues: [] }, preset);
    } else if (preset === 'women_marathi') {
      applyDemographicQuickChange({ voter: 'all', gender: 'female', ageMin: '', ageMax: '', motherTongues: ['marathi'] }, preset);
    } else if (preset === 'both_35plus_marathi') {
      applyDemographicQuickChange({ voter: 'all', gender: 'both_mf', ageMin: '35', ageMax: '', motherTongues: ['marathi'] }, preset);
    } else if (preset === 'both_35plus_hindi') {
      applyDemographicQuickChange({ voter: 'all', gender: 'both_mf', ageMin: '35', ageMax: '', motherTongues: ['hindi'] }, preset);
    } else if (preset === 'voters') {
      applyDemographicQuickChange({ voter: 'yes', gender: 'all', ageMin: '', ageMax: '', motherTongues: [] }, preset);
    } else if (preset === 'non_voters') {
      applyDemographicQuickChange({ voter: 'no', gender: 'all', ageMin: '', ageMax: '', motherTongues: [] }, preset);
    }
  };

  const runQuery = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await opsFetch<QueryResponse>('/v7/members/query', {
      method: 'POST',
      token,
      body: {
        page,
        pageSize,
        search: appliedSearch,
        wardId: lockedWardId || undefined,
        sortBy,
        sortDir,
        filterTree: compileCombinedFilterTreeForApi(appliedFilterTree, demoFilters, canSeePii)
      }
    });
    setLoading(false);
    if (!res.ok || !res.data) {
      setError(res.message || 'Unable to load membership records.');
      return;
    }
    setData(res.data);
  }, [token, page, pageSize, appliedSearch, lockedWardId, sortBy, sortDir, appliedFilterTree, demoFilters, canSeePii]);

  useEffect(() => {
    void runQuery();
  }, [runQuery]);

  const handleSort = (key?: string) => {
    if (!key) return;
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('desc');
    }
    setPage(1);
  };

  const toggleColumn = (key: string) => {
    setVisibleColumns((prev) =>
      prev.includes(key) ? (prev.length > 2 ? prev.filter((k) => k !== key) : prev) : [...prev, key]
    );
  };

  const handleExport = async () => {
    setExporting(true);
    setExportMsg(null);
    const piiAllowed = staff.permissions.includes('members:reveal_pii');
    const exportCols = [
      'membershipCode',
      'fullName',
      'bloodGroup',
      piiAllowed ? 'mobileNumber' : 'mobileMasked',
      ...(piiAllowed ? ['age', 'gender', 'motherTongue', 'isVoter'] : []),
      'wardNumber',
      'wardName',
      'locality',
      'stationTown',
      'pinCode',
      'cardLanguage',
      'registrationDate',
      'registrationTime',
      'recordStatus',
      'cardStatus',
      'cardVersion',
      'primaryEnrollmentSource',
      'correctionStatus'
    ];
    const res = await opsDownloadFile('/v7/members/export', {
      token,
      body: {
        format: exportFormat,
        search: appliedSearch,
        wardId: lockedWardId || undefined,
        filterTree: compileCombinedFilterTreeForApi(appliedFilterTree, demoFilters, piiAllowed),
        columns: exportCols,
        purpose: exportPurpose.trim() || 'Operational membership register export'
      },
      fallbackFilename: `bva-members.${exportFormat}`
    });
    setExporting(false);
    if (res.ok) {
      setExportMsg(`Export downloaded (${res.exportId || 'audited'}).`);
      setExportOpen(false);
    } else {
      setExportMsg(res.message || 'Export failed.');
    }
  };

  const handleSaveQuickMobile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickMobileRow) return;
    const digits = quickMobileInput.replace(/\D+/g, '');
    if (digits.length !== 10 || !/^[6-9]/.test(digits)) {
      setQuickMobileError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setQuickMobileBusy(true);
    setQuickMobileError(null);
    const res = await opsFetch(`/v7/members/${encodeURIComponent(quickMobileRow.membershipCode)}/edit`, {
      method: 'PATCH',
      token,
      body: {
        mobileNumber: digits,
        reason: 'Updated full 10-digit mobile number for legacy membership record'
      }
    });
    setQuickMobileBusy(false);
    if (!res.ok) {
      setQuickMobileError(res.message || 'Unable to save mobile number.');
      return;
    }
    setQuickMobileRow(null);
    setQuickMobileInput('');
    void runQuery();
  };

  const activeFilterCount = countFilterConditions(appliedFilterTree);

  return (
    <div className="space-y-4">
      {/* Toolbar Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#10285D]">
              {lockedWardLabel
                ? `${lockedWardLabel} — ${tr('Member Records', 'सदस्य नोंदी')}`
                : tr('Master Membership Directory', 'मुख्य सदस्य नोंदवही')}
            </h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {data
                ? `${data.total.toLocaleString('en-IN')} matching records · Filter: ${data.filterSummary}`
                : tr('Loading records...', 'नोंदी लोड होत आहेत...')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void runQuery()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              {tr('Refresh', 'ताजे करा')}
            </button>

            <button
              type="button"
              onClick={() => setFilterOpen((o) => !o)}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-bold cursor-pointer ${
                activeFilterCount > 0 || filterOpen
                  ? 'border-[#073997] bg-[#073997]/5 text-[#073997]'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              {tr('Filters', 'फिल्टर')}
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-[#073997] text-white text-[10px] font-extrabold tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setColumnsMenuOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <Columns className="w-3.5 h-3.5" />
                {tr('Columns', 'स्तंभ')}
              </button>
              {columnsMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-52 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-30 space-y-1">
                  {ALL_TABLE_COLUMNS.filter((c) => !c.piiOnly || canSeePii).map((c) => (
                    <label
                      key={c.key}
                      className="flex items-center gap-2 px-2 py-1 rounded hover:bg-slate-50 text-xs font-medium cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={visibleColumns.includes(c.key)}
                        onChange={() => toggleColumn(c.key)}
                      />
                      <span>{c.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {canExport && (
              <button
                type="button"
                onClick={() => setExportOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#10285D] hover:bg-[#073997] text-xs font-bold text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {tr('Export', 'निर्यात')}
              </button>
            )}
          </div>
        </div>

        {/* Search & Page Size Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setAppliedSearch(search.trim());
            setPage(1);
          }}
          className="flex flex-wrap items-center gap-2.5"
        >
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tr(
                'Search by Membership ID (BVA-...), Mobile Number, Full Name, Locality, Town, or PIN...',
                'सदस्यत्व क्रमांक, मोबाईल क्रमांक, नाव, परिसर किंवा पिन कोड शोधा...'
              )}
              className="w-full min-h-[44px] sm:min-h-[38px] pl-9 pr-3 rounded-xl sm:rounded-lg border border-slate-300 text-base sm:text-xs bg-white"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] sm:min-h-[38px] px-4 rounded-xl sm:rounded-lg bg-[#073997] hover:bg-[#10285D] text-xs font-bold text-white cursor-pointer"
          >
            {tr('Search', 'शोधा')}
          </button>
          {appliedSearch && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setAppliedSearch('');
                setPage(1);
              }}
              className="min-h-[44px] sm:min-h-[38px] px-3 rounded-xl sm:rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Reset
            </button>
          )}
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="min-h-[44px] sm:min-h-[38px] px-3 rounded-xl sm:rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 bg-white"
          >
            <option value={15}>15 / page</option>
            <option value={25}>25 / page</option>
            <option value={50}>50 / page</option>
            <option value={100}>100 / page</option>
          </select>
        </form>

        {/* Audited Export Bar */}
        {exportOpen && canExport && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex flex-wrap items-center gap-2.5 text-xs">
            <SlidersHorizontal className="w-4 h-4 text-[#073997]" />
            <span className="font-bold text-[#10285D]">Audited Operational Export:</span>
            <select
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value as 'xlsx' | 'csv')}
              className="min-h-[42px] sm:min-h-[34px] px-2.5 rounded-lg border border-slate-300 bg-white font-semibold"
            >
              <option value="xlsx">Excel Workbook (.xlsx)</option>
              <option value="csv">UTF-8 CSV (.csv)</option>
            </select>
            <input
              type="text"
              value={exportPurpose}
              onChange={(e) => setExportPurpose(e.target.value)}
              placeholder="Purpose (logged in export audit trail)..."
              className="min-h-[42px] sm:min-h-[34px] flex-1 min-w-[200px] px-3 rounded-lg border border-slate-300 bg-white text-base sm:text-xs"
            />
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleExport()}
              className="min-h-[42px] sm:min-h-[34px] px-4 rounded-lg bg-[#073997] text-white font-bold disabled:opacity-50 cursor-pointer"
            >
              {exporting ? 'Generating...' : `Download ${exportFormat.toUpperCase()}`}
            </button>
          </div>
        )}

        {exportMsg && (
          <p className="text-xs font-semibold text-emerald-700">{exportMsg}</p>
        )}

        {/* Quick Demographic, Age, Voter & Mother Tongue Filters (PII-Authorized Roles) */}
        {canSeePii ? (
          <div
            data-testid="ops-master-demographic-filters"
            className="pt-3 border-t border-slate-100 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#10285D]">
                {tr(
                  'Quick Segment Filters (Age · Voter · Gender · Mother Tongue)',
                  'झटपट विभाग फिल्टर (वय · मतदार · लिंग · मातृभाषा)'
                )}
              </span>
              {demoFilterActive && (
                <button
                  type="button"
                  data-testid="demo-filter-clear-btn"
                  onClick={() => applyDemoPreset('all')}
                  className="text-[11px] font-bold text-[#073997] hover:underline cursor-pointer"
                >
                  {tr('Clear Quick Filters', 'झटपट फिल्टर काढा')}
                </button>
              )}
            </div>

            {/* One-Click Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', en: 'All Members', mr: 'सर्व सदस्य' },
                  { id: 'male_35plus', en: 'Male 35+', mr: 'पुरुष ३५+' },
                  { id: 'female_35plus', en: 'Female 35+', mr: 'महिला ३५+' },
                  { id: 'both_35plus', en: 'Both (M & F) 35+', mr: 'दोन्ही (पु व म) ३५+' },
                  { id: 'women_marathi', en: 'Women Speaking Marathi', mr: 'मराठी भाषिक महिला' },
                  { id: 'both_35plus_marathi', en: 'Both (M & F) 35+ · Marathi', mr: 'दोन्ही ३५+ · मराठी' },
                  { id: 'both_35plus_hindi', en: 'Both (M & F) 35+ · Hindi', mr: 'दोन्ही ३५+ · हिंदी' },
                  { id: 'voters', en: 'Registered Voters', mr: 'नोंदणीकृत मतदार' },
                  { id: 'non_voters', en: 'Non-Voters', mr: 'मतदार नाहीत' }
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-testid={`demo-preset-${p.id}`}
                  onClick={() => applyDemoPreset(p.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                    activeDemoPreset === p.id
                      ? 'bg-[#073997] border-[#073997] text-white shadow-xs'
                      : 'bg-[#FAF9F5] border-slate-300 text-[#10285D] hover:border-[#073997]'
                  }`}
                >
                  {lang === 'mr' ? p.mr : p.en}
                </button>
              ))}
            </div>

            {/* Composable Controls Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5 text-xs">
              {/* Voter Status */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 space-y-1">
                <label
                  htmlFor="demo-filter-voter"
                  className="block text-[10.5px] font-bold uppercase tracking-wide text-slate-600"
                >
                  {tr('Voter Status', 'मतदार स्थिती')}
                </label>
                <select
                  id="demo-filter-voter"
                  data-testid="demo-filter-voter"
                  value={demoFilters.voter}
                  onChange={(e) =>
                    applyDemographicQuickChange({
                      ...demoFilters,
                      voter: e.target.value as VoterFilterChoice
                    })
                  }
                  className="w-full h-8 px-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-[#15243A]"
                >
                  <option value="all">{tr('All (Voter & Non-Voter)', 'सर्व')}</option>
                  <option value="yes">{tr('Registered Voter (Yes)', 'नोंदणीकृत मतदार (होय)')}</option>
                  <option value="no">{tr('Non-Voter (No)', 'मतदार नाही (नाही)')}</option>
                  <option value="not_provided">{tr('Not Provided / Unspecified', 'नमूद नाही')}</option>
                </select>
              </div>

              {/* Gender */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 space-y-1">
                <label
                  htmlFor="demo-filter-gender"
                  className="block text-[10.5px] font-bold uppercase tracking-wide text-slate-600"
                >
                  {tr('Gender', 'लिंग')}
                </label>
                <select
                  id="demo-filter-gender"
                  data-testid="demo-filter-gender"
                  value={demoFilters.gender}
                  onChange={(e) =>
                    applyDemographicQuickChange({
                      ...demoFilters,
                      gender: e.target.value as GenderFilterChoice
                    })
                  }
                  className="w-full h-8 px-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-[#15243A]"
                >
                  <option value="all">{tr('All Genders', 'सर्व')}</option>
                  <option value="male">{tr('Male Only', 'फक्त पुरुष')}</option>
                  <option value="female">{tr('Female Only', 'फक्त महिला')}</option>
                  <option value="both_mf">{tr('Both (Male & Female)', 'दोन्ही (पुरुष व महिला)')}</option>
                  <option value="other">{tr('Non-Binary / Other', 'इतर')}</option>
                  <option value="not_provided">{tr('Not Provided', 'नमूद नाही')}</option>
                </select>
              </div>

              {/* Age Cutoff + Range */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10.5px] font-bold uppercase tracking-wide text-slate-600">
                    {tr('Age (Years)', 'वय (वर्षे)')}
                  </span>
                  <div className="flex items-center gap-1">
                    {(['18', '25', '35', '45', '60'] as const).map((cutoff) => (
                      <button
                        key={cutoff}
                        type="button"
                        data-testid={`demo-age-${cutoff}plus`}
                        onClick={() =>
                          applyDemographicQuickChange({
                            ...demoFilters,
                            ageMin: demoFilters.ageMin === cutoff && !demoFilters.ageMax ? '' : cutoff,
                            ageMax: ''
                          })
                        }
                        className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold cursor-pointer ${
                          demoFilters.ageMin === cutoff && !demoFilters.ageMax
                            ? 'bg-[#073997] text-white'
                            : 'bg-white border border-slate-300 text-slate-700 hover:border-[#073997]'
                        }`}
                      >
                        {cutoff}+
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={0}
                    max={120}
                    aria-label="Minimum age"
                    data-testid="demo-age-min"
                    value={demoFilters.ageMin}
                    onChange={(e) =>
                      applyDemographicQuickChange({ ...demoFilters, ageMin: e.target.value })
                    }
                    placeholder="Min age"
                    className="w-1/2 h-8 px-2 rounded-md border border-slate-300 bg-white text-xs tabular-nums"
                  />
                  <span className="text-slate-400">–</span>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    aria-label="Maximum age"
                    data-testid="demo-age-max"
                    value={demoFilters.ageMax}
                    onChange={(e) =>
                      applyDemographicQuickChange({ ...demoFilters, ageMax: e.target.value })
                    }
                    placeholder="Max age"
                    className="w-1/2 h-8 px-2 rounded-md border border-slate-300 bg-white text-xs tabular-nums"
                  />
                </div>
              </div>

              {/* Mother Tongue Multi-Select Pills */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 space-y-1">
                <span className="block text-[10.5px] font-bold uppercase tracking-wide text-slate-600">
                  {tr('Mother Tongue', 'मातृभाषा')}
                </span>
                <div className="flex flex-wrap gap-1">
                  {MOTHER_TONGUE_OPTIONS.filter((m) =>
                    ['marathi', 'hindi', 'gujarati', 'konkani', 'urdu', 'english', 'other'].includes(m.value)
                  ).map((m) => {
                    const active = demoFilters.motherTongues.includes(m.value);
                    return (
                      <button
                        key={m.value}
                        type="button"
                        data-testid={`demo-mt-${m.value}`}
                        onClick={() => {
                          const nextList = active
                            ? demoFilters.motherTongues.filter((v) => v !== m.value)
                            : [...demoFilters.motherTongues, m.value];
                          applyDemographicQuickChange({ ...demoFilters, motherTongues: nextList });
                        }}
                        className={`px-2 py-0.5 rounded text-[10.5px] font-bold border cursor-pointer ${
                          active
                            ? 'bg-[#073997] border-[#073997] text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-[#073997]'
                        }`}
                      >
                        {lang === 'mr' ? m.mr : m.en}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="pt-2 border-t border-slate-100 text-[11px] text-slate-500">
            {tr(
              'Individual age, voter status, gender, and mother tongue filters are restricted to PII-authorized roles.',
              'वय, मतदार स्थिती, लिंग आणि मातृभाषा फिल्टर केवळ अधिकृत PII भूमिकांसाठी उपलब्ध आहेत.'
            )}
          </p>
        )}
      </div>

      {/* Multi-Condition Operational Filter Builder */}
      {filterOpen && (
        <OpsFilterBuilder
          token={token}
          lang={lang}
          mode="operational"
          allowDemographicFields={canSeePii}
          scope={lockedWardId ? 'ward' : 'members'}
          value={filterTree}
          onChange={setFilterTree}
          activeColumns={visibleColumns}
          onRestoreColumns={(cols) => setVisibleColumns(cols)}
          errorMessage={error}
          onApply={() => {
            setAppliedFilterTree(filterTree);
            setPage(1);
          }}
          onClear={() => {
            const empty = createEmptyFilterGroup();
            setFilterTree(empty);
            setAppliedFilterTree(empty);
            setDemoFilters(EMPTY_DEMO_FILTERS);
            setActiveDemoPreset('all');
            setPage(1);
          }}
        />
      )}

      {/* Responsive Records Directory: Touch Cards on Mobile (< md) + Full Spreadsheet Table on Tablet/Desktop (>= md) */}
      <div className="bg-white border border-slate-200 rounded-2xl md:rounded-xl overflow-hidden">
        {error && !filterOpen && (
          <div className="p-4 text-xs font-semibold text-rose-700 bg-rose-50 border-b border-rose-200">
            {error}
          </div>
        )}

        {data && data.databasePersistent === false && (
          <div
            role="alert"
            data-testid="ops-members-temp-db-warning"
            className="px-4 py-3 text-xs text-amber-950 bg-amber-50 border-b border-amber-200 flex items-start gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              {tr(
                'Temporary serverless storage is active on this Vercel deployment. To view and retain real member registrations across cold starts, set DATABASE_URL (Neon/Supabase/Vercel Postgres) or CLOUD_RUN_API_URL in Vercel Environment Variables and redeploy.',
                'या Vercel सर्व्हरवर सध्या तात्पुरता डेटाबेस सक्रिय आहे. सदस्य नोंदी कायमस्वरूपी जतन करण्यासाठी Vercel Environment Variables मध्ये DATABASE_URL किंवा CLOUD_RUN_API_URL जोडून री-डिप्लॉय करा.'
              )}
            </span>
          </div>
        )}

        {/* MOBILE CARD LIST (< md) — Zero Horizontal Squeezing, Full Tap-to-Open Member Drawer */}
        <div className="md:hidden divide-y divide-slate-100" data-testid="ops-mobile-member-cards">
          {loading ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              Loading membership directory...
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              {appliedSearch || activeFilterCount > 0 || lockedWardId
                ? tr(
                    'No membership records match your active search or filters.',
                    'तुमच्या शोध किंवा फिल्टरशी जुळणाऱ्या सदस्य नोंदी आढळल्या नाहीत.'
                  )
                : tr(
                    'No membership registrations are stored in this database yet.',
                    'या डेटाबेसमध्ये अजून कोणतीही सदस्य नोंदणी नाही.'
                  )}
            </div>
          ) : (
            data.items.map((row) => (
              <button
                key={row.membershipCode}
                type="button"
                onClick={() => setSelectedCode(row.membershipCode)}
                className="w-full p-4 text-left flex items-start gap-3.5 hover:bg-blue-50/40 active:bg-blue-50/70 transition-colors cursor-pointer"
              >
                <img
                  src={row.photoUrl}
                  alt={row.fullName}
                  className="w-12 h-14 object-cover rounded-lg border border-slate-200 bg-slate-100 shrink-0"
                  loading="lazy"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-extrabold text-[#15243A] leading-snug truncate">
                      {row.fullName}
                    </p>
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase shrink-0 ${
                        row.recordStatus === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : row.recordStatus === 'revoked'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {row.recordStatus}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
                    <span className="font-mono font-extrabold text-[#073997]">
                      {row.membershipCode}
                    </span>
                    {row.bloodGroup && (
                      <span className="px-1.5 py-0.5 rounded bg-red-50 border border-red-200 text-[10px] font-extrabold text-red-700">
                        {row.bloodGroup}
                      </span>
                    )}
                    <span className="font-bold text-slate-600 tabular-nums">
                      {row.wardNumber !== null ? `Ward ${String(row.wardNumber).padStart(2, '0')}` : 'Ward —'}
                    </span>
                    <span className="font-mono font-semibold text-[#15243A] tabular-nums">
                      {row.mobileNumber || row.mobileMasked}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 truncate">
                    {row.locality}
                    {row.pinCode ? ` · ${row.pinCode}` : ''}
                    {canSeePii && row.age !== null ? ` · ${row.age} yrs` : ''}
                    {canSeePii && row.gender && row.gender !== 'Restricted' ? ` · ${row.gender}` : ''}
                    {canSeePii && row.motherTongue && row.motherTongue !== 'Restricted'
                      ? ` · ${row.motherTongue}`
                      : ''}
                    {canSeePii && row.isVoterDisplay && row.isVoterDisplay !== 'Restricted'
                      ? ` · ${row.isVoterDisplay}`
                      : ''}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>

        {/* DESKTOP & TABLET SPREADSHEET TABLE (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wide text-slate-600">
              <tr>
                {ALL_TABLE_COLUMNS.filter(
                  (c) => (!c.piiOnly || canSeePii) && visibleColumns.includes(c.key)
                ).map((col) => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.sortKey)}
                    className={`px-3 py-2.5 text-left whitespace-nowrap ${
                      col.sortKey ? 'cursor-pointer hover:text-[#073997] select-none' : ''
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {col.sortKey && sortBy === col.sortKey && (
                        sortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />
                      )}
                    </span>
                  </th>
                ))}
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={visibleColumns.length + 1} className="px-4 py-10 text-center text-slate-500">
                    Loading membership directory...
                  </td>
                </tr>
              ) : !data || data.items.length === 0 ? (
                <tr>
                  <td colSpan={visibleColumns.length + 1} className="px-4 py-10 text-center text-slate-500">
                    {appliedSearch || activeFilterCount > 0 || lockedWardId
                      ? tr(
                          'No membership records match your active search or filters.',
                          'तुमच्या शोध किंवा फिल्टरशी जुळणाऱ्या सदस्य नोंदी आढळल्या नाहीत.'
                        )
                      : tr(
                          'No membership registrations are stored in this database yet.',
                          'या डेटाबेसमध्ये अजून कोणतीही सदस्य नोंदणी नाही.'
                        )}
                  </td>
                </tr>
              ) : (
                data.items.map((row) => (
                  <tr
                    key={row.membershipCode}
                    onClick={() => setSelectedCode(row.membershipCode)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  >
                    {visibleColumns.includes('photo') && (
                      <td className="px-3 py-2">
                        <img
                          src={row.photoUrl}
                          alt={row.fullName}
                          className="w-8 h-9 object-cover rounded border border-slate-200 bg-slate-100"
                          loading="lazy"
                        />
                      </td>
                    )}
                    {visibleColumns.includes('membershipCode') && (
                      <td className="px-3 py-2 font-mono font-extrabold text-[#073997] whitespace-nowrap">
                        {row.membershipCode}
                      </td>
                    )}
                    {visibleColumns.includes('fullName') && (
                      <td className="px-3 py-2 font-bold text-[#15243A] max-w-[200px] truncate">
                        {row.fullName}
                      </td>
                    )}
                    {visibleColumns.includes('bloodGroup') && (
                      <td className="px-3 py-2 whitespace-nowrap">
                        {row.bloodGroup ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-[11px] font-extrabold">
                            {row.bloodGroup}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    )}
                    {visibleColumns.includes('mobileMasked') && (
                      <td
                        data-testid={`ops-row-mobile-${row.membershipCode}`}
                        className="px-3 py-2 font-mono font-semibold text-[#15243A] whitespace-nowrap tabular-nums"
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <span>{row.mobileNumber || row.mobileMasked}</span>
                          {!row.mobileNumber && canSeePii && canEditDetails && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setQuickMobileRow({
                                  membershipCode: row.membershipCode,
                                  fullName: row.fullName,
                                  mobileMasked: row.mobileMasked
                                });
                                setQuickMobileInput('');
                                setQuickMobileError(null);
                              }}
                              className="px-1.5 py-0.5 rounded border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[10px] font-sans font-bold text-[#073997] cursor-pointer"
                            >
                              Set full
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                    {visibleColumns.includes('ward') && (
                      <td className="px-3 py-2 whitespace-nowrap tabular-nums text-slate-700">
                        {row.wardNumber !== null ? `W${String(row.wardNumber).padStart(2, '0')}` : '—'}
                      </td>
                    )}
                    {visibleColumns.includes('locality') && (
                      <td className="px-3 py-2 text-slate-700 max-w-[180px] truncate">
                        {row.locality}
                      </td>
                    )}
                    {canSeePii && visibleColumns.includes('age') && (
                      <td className="px-3 py-2 tabular-nums text-slate-700 whitespace-nowrap">
                        {row.age !== null ? `${row.age} yrs` : '—'}
                      </td>
                    )}
                    {canSeePii && visibleColumns.includes('gender') && (
                      <td className="px-3 py-2 text-slate-700 whitespace-nowrap">
                        {row.gender || '—'}
                      </td>
                    )}
                    {canSeePii && visibleColumns.includes('motherTongue') && (
                      <td className="px-3 py-2 text-slate-700 whitespace-nowrap">
                        {row.motherTongue || '—'}
                      </td>
                    )}
                    {canSeePii && visibleColumns.includes('isVoter') && (
                      <td className="px-3 py-2 whitespace-nowrap">
                        {row.isVoter === true ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10.5px] font-bold">
                            Voter (Yes)
                          </span>
                        ) : row.isVoter === false ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10.5px] font-bold">
                            Non-Voter
                          </span>
                        ) : (
                          <span className="text-slate-400">Not provided</span>
                        )}
                      </td>
                    )}
                    {visibleColumns.includes('pinCode') && (
                      <td className="px-3 py-2 font-mono text-slate-600 whitespace-nowrap">
                        {row.pinCode || '—'}
                      </td>
                    )}
                    {visibleColumns.includes('cardLanguage') && (
                      <td className="px-3 py-2 uppercase font-semibold text-slate-600">
                        {row.cardLanguage}
                      </td>
                    )}
                    {visibleColumns.includes('issuedAt') && (
                      <td className="px-3 py-2 tabular-nums text-slate-600 whitespace-nowrap">
                        {formatIsoDateTime(row.issuedAt)}
                      </td>
                    )}
                    {visibleColumns.includes('recordStatus') && (
                      <td className="px-3 py-2 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            row.recordStatus === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : row.recordStatus === 'revoked'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {row.recordStatus}
                        </span>
                      </td>
                    )}
                    {visibleColumns.includes('cardStatus') && (
                      <td className="px-3 py-2 whitespace-nowrap text-slate-700 tabular-nums">
                        {row.cardStatus} · v{row.cardVersion}
                      </td>
                    )}
                    {visibleColumns.includes('primaryEnrollmentSource') && (
                      <td className="px-3 py-2 text-slate-600 whitespace-nowrap">
                        {row.primaryEnrollmentSource}
                      </td>
                    )}
                    {visibleColumns.includes('correctionStatus') && (
                      <td className="px-3 py-2 text-slate-600 whitespace-nowrap">
                        {row.correctionStatus}
                      </td>
                    )}
                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCode(row.membershipCode);
                        }}
                        className="px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:border-[#073997] hover:text-[#073997] text-[11px] font-bold cursor-pointer"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {data && (
          <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <span className="text-slate-600 tabular-nums">
              Page <strong>{data.page}</strong> of <strong>{data.totalPages}</strong> · Total{' '}
              <strong>{data.total.toLocaleString('en-IN')}</strong> records
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 min-h-[42px] sm:min-h-[34px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 font-bold cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                className="inline-flex items-center gap-1 min-h-[42px] sm:min-h-[34px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 font-bold cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quick Legacy Mobile Number Modal */}
      {quickMobileRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => void handleSaveQuickMobile(e)}
            className="bg-white border border-slate-200 rounded-xl max-w-sm w-full p-5 space-y-3 text-xs shadow-xl"
          >
            <div>
              <h3 className="text-sm font-extrabold text-[#10285D]">
                Set Full 10-Digit Mobile Number
              </h3>
              <p className="text-slate-600 mt-1">
                <strong>{quickMobileRow.fullName}</strong> ({quickMobileRow.membershipCode}) · Last 4 on record:{' '}
                <span className="font-mono font-bold">{quickMobileRow.mobileMasked}</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Older records created before encrypted mobile storage only retained a one-way hash and the last 4 digits. Saving the 10-digit number here stores it securely and displays it across all admin views.
              </p>
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">10-Digit Mobile Number</label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                autoFocus
                required
                value={quickMobileInput}
                onChange={(e) => setQuickMobileInput(e.target.value.replace(/\D+/g, '').slice(0, 10))}
                placeholder="98XXXXXXXX"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm focus:border-[#073997] focus:outline-none"
              />
            </div>
            {quickMobileError && (
              <p className="text-rose-700 font-semibold">{quickMobileError}</p>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setQuickMobileRow(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={quickMobileBusy || quickMobileInput.length !== 10}
                className="px-3.5 py-1.5 rounded-lg bg-[#073997] hover:bg-[#10285D] text-white font-bold disabled:opacity-50 cursor-pointer"
              >
                {quickMobileBusy ? 'Saving...' : 'Save Mobile Number'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Member Profile Drawer — Preserves table search, filters & page on close! */}
      {selectedCode && (
        <OpsMemberProfileDrawer
          membershipCode={selectedCode}
          token={token}
          staff={staff}
          lang={lang}
          onClose={() => setSelectedCode(null)}
          onMemberUpdated={() => void runQuery()}
        />
      )}
    </div>
  );
};
