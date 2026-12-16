import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  ChevronRight,
  Download,
  FileSpreadsheet,
  History,
  MapPin,
  Search,
  ShieldCheck,
  Users
} from 'lucide-react';
import { OpsLang, StaffProfile, formatIsoDateTime, opsDownloadFile, opsFetch } from './opsApi';
import { OpsMasterMembersPanel } from './OpsMasterMembersPanel';

interface BjpCorporatorBrief {
  seat: string;
  name: string;
  nameMr: string;
  adminWard?: string;
}

interface MacroSummaryInfo {
  totalPrabhags: number;
  fourMemberPrabhags: number;
  threeMemberPrabhags: number;
  totalSeats: number;
  samitiCount: number;
  bjpCorporatorsCount: number;
  parliamentaryConstituency: string;
}

interface SamitiInfo {
  code: string;
  name: { mr: string; en: string; hi: string };
  coverage: { mr: string; en: string; hi: string };
  prabhags: number[];
}

interface WardDirectoryItem {
  wardId: string;
  wardNumber: number;
  wardNameEn: string;
  wardNameMr: string;
  jurisdiction: string;
  assemblyConstituency: string;
  boundaryVersion: string;
  verificationStatus: string;
  prabhagSamiti?: string;
  prabhagSamitiNameEn?: string;
  prabhagSamitiNameMr?: string;
  geographicBeltEn?: string;
  seatCount?: number;
  seatLabels?: string[];
  pinCodes?: string[];
  bjpCorporatorsCount?: number;
  bjpCorporators?: BjpCorporatorBrief[];
  associatedAreas: string[];
  associatedAreaCount: number;
  totalRegistrations: number;
  activeMemberships: number;
  inactiveMemberships: number;
  newToday: number;
  newYesterday: number;
  newThisWeek: number;
  newThisMonth: number;
  latestRegistrationAt: string | null;
}

interface SuppressedBucket {
  key: string;
  label: string;
  count: number | null;
  displayCount: string;
  percentage: number | null;
  displayPercentage: string;
  suppressed: boolean;
  suppressionReason?: string;
}

interface WardDetailResponse {
  ward: {
    wardId: string;
    wardNumber: number;
    wardNameEn: string;
    wardNameMr: string;
    jurisdiction: string;
    assemblyConstituency: string;
    boundaryVersion: string;
    verificationStatus: string;
    prabhagSamiti?: string;
    prabhagSamitiNameEn?: string;
    prabhagSamitiNameMr?: string;
    geographicBeltEn?: string;
    geographicBeltMr?: string;
    seatCount?: number;
    seatLabels?: string[];
    pinCodes?: string[];
    bjpCorporators?: BjpCorporatorBrief[];
    localCivicHighlights?: Array<{ mr: string; en: string; hi: string }>;
    associatedLocalities: Array<{
      localityId: string;
      nameEn: string;
      nameMr: string;
      pinCode: string;
    }>;
  };
  summary: {
    totalRegistrations: number;
    activeMemberships: number;
    inactiveMemberships: number;
    newToday: number;
    newYesterday: number;
    newThisWeek: number;
    newThisMonth: number;
    latestRegistrationAt: string | null;
    sourceCounts: Record<string, number>;
  };
  registrationHistory: Array<{ date: string; count: number; cumulative: number }>;
  demographicSummary: {
    suppressionThreshold: number;
    privacyNotice: string;
    matchedTotalSuppressed: boolean;
    matchedTotalDisplay: string;
    byAgeBand: SuppressedBucket[];
    byGender: SuppressedBucket[];
    byMotherTongue: SuppressedBucket[];
  };
}

type WardDetailTab = 'overview' | 'members' | 'history' | 'stats' | 'reports';

interface OpsWardDirectoryPanelProps {
  token: string;
  staff: StaffProfile;
  lang: OpsLang;
  selectedWardId: string | null;
  onSelectWard: (wardId: string | null) => void;
}

export const OpsWardDirectoryPanel: React.FC<OpsWardDirectoryPanelProps> = ({
  token,
  staff,
  lang,
  selectedWardId,
  onSelectWard
}) => {
  const tr = (en: string, mr: string) => (lang === 'mr' ? mr : en);
  const [wards, setWards] = useState<WardDirectoryItem[]>([]);
  const [macroSummary, setMacroSummary] = useState<MacroSummaryInfo | null>(null);
  const [samitis, setSamitis] = useState<SamitiInfo[]>([]);
  const [istToday, setIstToday] = useState('');
  const [dirLoading, setDirLoading] = useState(true);
  const [dirError, setDirError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [samitiFilter, setSamitiFilter] = useState<string>('ALL');
  const [constituencyFilter, setConstituencyFilter] = useState<string>('ALL');
  const [sortField, setSortField] = useState<'wardNumber' | 'totalRegistrations' | 'newToday'>('wardNumber');

  // Ward Detail state
  const [detail, setDetail] = useState<WardDetailResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<WardDetailTab>('overview');
  const [exporting, setExporting] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const canListMembers = staff.permissions.includes('members:list');
  const canExportMembers = staff.permissions.includes('members:export');
  const canSeeDemographics = staff.permissions.includes('analytics:demographics');

  useEffect(() => {
    let active = true;
    const loadDir = async () => {
      setDirLoading(true);
      setDirError(null);
      const res = await opsFetch<{
        istToday: string;
        macroSummary?: MacroSummaryInfo;
        samitis?: SamitiInfo[];
        wards: WardDirectoryItem[];
      }>('/v7/wards/directory', {
        token
      });
      if (!active) return;
      setDirLoading(false);
      if (!res.ok || !res.data) {
        setDirError(res.message || 'Unable to load Ward Directory.');
        return;
      }
      setWards(res.data.wards);
      setMacroSummary(res.data.macroSummary ?? null);
      setSamitis(res.data.samitis ?? []);
      setIstToday(res.data.istToday);
    };
    void loadDir();
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (!selectedWardId) {
      setDetail(null);
      return;
    }
    let active = true;
    const loadDetail = async () => {
      setDetailLoading(true);
      setDetailError(null);
      setActiveTab('overview');
      const res = await opsFetch<WardDetailResponse>(
        `/v7/wards/${encodeURIComponent(selectedWardId)}/detail`,
        { token }
      );
      if (!active) return;
      setDetailLoading(false);
      if (!res.ok || !res.data) {
        setDetailError(res.message || 'Unable to load Ward details.');
        return;
      }
      setDetail(res.data);
    };
    void loadDetail();
    return () => {
      active = false;
    };
  }, [selectedWardId, token]);

  const filteredWards = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = wards.filter((w) => {
      if (samitiFilter !== 'ALL' && w.prabhagSamiti !== samitiFilter) return false;
      if (constituencyFilter !== 'ALL' && w.assemblyConstituency !== constituencyFilter) return false;
      if (!q) return true;
      return (
        w.wardId.toLowerCase().includes(q) ||
        String(w.wardNumber).includes(q) ||
        w.wardNameEn.toLowerCase().includes(q) ||
        w.wardNameMr.toLowerCase().includes(q) ||
        (w.prabhagSamiti || '').toLowerCase() === q ||
        `samiti ${(w.prabhagSamiti || '').toLowerCase()}`.includes(q) ||
        w.assemblyConstituency.toLowerCase().includes(q) ||
        (w.pinCodes || []).some((pin) => pin.includes(q)) ||
        (w.bjpCorporators || []).some((c) => c.name.toLowerCase().includes(q) || c.seat.toLowerCase() === q) ||
        w.associatedAreas.some((a) => a.toLowerCase().includes(q))
      );
    });
    return [...list].sort((a, b) => {
      if (sortField === 'totalRegistrations') return b.totalRegistrations - a.totalRegistrations;
      if (sortField === 'newToday') return b.newToday - a.newToday;
      return a.wardNumber - b.wardNumber;
    });
  }, [wards, search, samitiFilter, constituencyFilter, sortField]);

  const handleWardExport = async (kind: 'members-xlsx' | 'members-csv' | 'demo-xlsx' | 'demo-pdf') => {
    if (!selectedWardId) return;
    setExporting(kind);
    setExportNotice(null);
    let res: { ok: boolean; exportId?: string; message?: string };
    if (kind === 'members-xlsx' || kind === 'members-csv') {
      const format = kind === 'members-xlsx' ? 'xlsx' : 'csv';
      res = await opsDownloadFile('/v7/members/export', {
        token,
        body: {
          format,
          wardId: selectedWardId,
          purpose: `Ward ${selectedWardId} member register report`
        },
        fallbackFilename: `bva-${selectedWardId}-members.${format}`
      });
    } else {
      const format = kind === 'demo-pdf' ? 'pdf' : 'xlsx';
      res = await opsDownloadFile('/v7/analytics/demographics/export', {
        token,
        body: {
          format,
          wardId: selectedWardId,
          purpose: `Ward ${selectedWardId} aggregate demographic summary`
        },
        fallbackFilename: `bva-${selectedWardId}-demographics.${format}`
      });
    }
    setExporting(null);
    setExportNotice(
      res.ok ? `Downloaded ward report (${res.exportId || 'audited'}).` : res.message || 'Export failed.'
    );
  };

  // =========================================================================
  // DEDICATED WARD DETAIL VIEW (/ops/wards/:wardId)
  // =========================================================================
  if (selectedWardId) {
    const wardTitle = detail
      ? `Ward ${String(detail.ward.wardNumber).padStart(2, '0')} · ${detail.ward.wardNameEn}`
      : selectedWardId;

    return (
      <div data-testid="ops-ward-detail-view" className="space-y-4">
        {/* Back Button + Breadcrumbs */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                data-testid="ops-ward-back-btn"
                onClick={() => onSelectWard(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#10285D] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {tr('Back to Ward Directory', 'प्रभाग निर्देशिकेत परत जा')}
              </button>
              <nav className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
                <button
                  type="button"
                  onClick={() => onSelectWard(null)}
                  className="hover:text-[#073997] font-semibold cursor-pointer"
                >
                  {tr('Ward Directory', 'प्रभाग निर्देशिका')}
                </button>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                <span className="font-bold text-[#10285D] truncate">{wardTitle}</span>
              </nav>
            </div>

            {detail && (
              <span className="text-[11px] font-mono text-slate-500">
                {detail.ward.jurisdiction} ·{' '}
                {detail.ward.prabhagSamiti ? `Samiti ${detail.ward.prabhagSamiti} · ` : ''}
                {detail.ward.assemblyConstituency} · {detail.ward.boundaryVersion}
              </span>
            )}
          </div>

          {detail && (
            <div>
              <h2 className="text-lg font-extrabold text-[#10285D] font-marathi">
                {lang === 'mr' && detail.ward.wardNameMr
                  ? `प्रभाग ${detail.ward.wardNumber} · ${detail.ward.wardNameMr}`
                  : wardTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {detail.ward.associatedLocalities.map((l) => l.nameEn).join(', ') || 'Verified VVCMC electoral ward'}
              </p>
            </div>
          )}

          {/* 5 Sub-Tabs */}
          <div className="flex items-center gap-1 border-t border-slate-100 pt-3 overflow-x-auto">
            {(
              [
                { id: 'overview', label: tr('Overview', 'आढावा'), icon: MapPin, show: true },
                { id: 'members', label: tr('Member Records', 'सदस्य नोंदी'), icon: Users, show: canListMembers },
                { id: 'history', label: tr('Registration History', 'नोंदणी इतिहास'), icon: History, show: true },
                { id: 'stats', label: tr('Statistics (Suppressed)', 'आकडेवारी'), icon: BarChart3, show: true },
                { id: 'reports', label: tr('Reports', 'अहवाल'), icon: FileSpreadsheet, show: canExportMembers || canSeeDemographics }
              ] as Array<{ id: WardDetailTab; label: string; icon: React.ComponentType<{ className?: string }>; show: boolean }>
            )
              .filter((t) => t.show)
              .map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#073997] text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-[#10285D]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t.label}
                  </button>
                );
              })}
          </div>
        </div>

        {detailLoading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
            Loading ward metrics and records...
          </div>
        ) : detailError || !detail ? (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-5 text-xs font-semibold text-rose-800">
            {detailError || 'Ward not found.'}
          </div>
        ) : (
          <>
            {/* WARD OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  {[
                    { label: 'Total Members', val: detail.summary.totalRegistrations, accent: 'text-[#073997]' },
                    { label: 'Active', val: detail.summary.activeMemberships, accent: 'text-emerald-700' },
                    { label: 'Inactive/Revoked', val: detail.summary.inactiveMemberships, accent: 'text-rose-700' },
                    { label: 'New Today', val: detail.summary.newToday, accent: 'text-[#10285D]' },
                    { label: 'Yesterday', val: detail.summary.newYesterday, accent: 'text-slate-700' },
                    { label: 'This Week', val: detail.summary.newThisWeek, accent: 'text-slate-700' },
                    { label: 'This Month', val: detail.summary.newThisMonth, accent: 'text-slate-700' }
                  ].map((k) => (
                    <div key={k.label} className="bg-white border border-slate-200 rounded-xl p-3.5">
                      <p className="text-[11px] font-bold text-slate-500">{k.label}</p>
                      <p className={`text-2xl font-extrabold tabular-nums mt-1 ${k.accent}`}>
                        {k.val.toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                    <p className="text-[11px] font-bold text-slate-500">{tr('Prabhag Samiti', 'प्रभाग समिती')}</p>
                    <p className="text-xs font-extrabold text-[#10285D] mt-1">
                      {lang === 'mr' && detail.ward.prabhagSamitiNameMr
                        ? detail.ward.prabhagSamitiNameMr
                        : detail.ward.prabhagSamitiNameEn || `Samiti ${detail.ward.prabhagSamiti || '—'}`}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                    <p className="text-[11px] font-bold text-slate-500">{tr('Electoral Seats', 'प्रभाग जागा')}</p>
                    <p className="text-xs font-mono font-extrabold text-[#073997] mt-1">
                      {detail.ward.seatCount || 4} Seats ({detail.ward.seatLabels?.join(', ') || '—'})
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                    <p className="text-[11px] font-bold text-slate-500">{tr('PIN Codes Covered', 'पिन कोड')}</p>
                    <p className="text-xs font-mono font-extrabold text-[#10285D] mt-1">
                      {detail.ward.pinCodes?.join(', ') || '—'}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                    <p className="text-[11px] font-bold text-slate-500">{tr('Geographic Belt', 'भौगोलिक पट्टा')}</p>
                    <p className="text-xs font-bold text-slate-700 mt-1">
                      {lang === 'mr' && detail.ward.geographicBeltMr
                        ? detail.ward.geographicBeltMr
                        : detail.ward.geographicBeltEn || detail.ward.assemblyConstituency}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                    <h3 className="text-xs font-extrabold uppercase text-[#10285D]">
                      {tr(
                        `BJP Elected Corporators (${detail.ward.bjpCorporators?.length ?? 0}/${detail.ward.seatCount || 4} Seats)`,
                        `भाजप निर्वाचित नगरसेवक (${detail.ward.bjpCorporators?.length ?? 0}/${detail.ward.seatCount || 4} जागा)`
                      )}
                    </h3>
                    {detail.ward.bjpCorporators && detail.ward.bjpCorporators.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {detail.ward.bjpCorporators.map((c) => (
                          <div
                            key={c.seat}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-orange-50/70 border border-orange-200"
                          >
                            <span className="font-semibold text-[#15243A] truncate">
                              {lang === 'mr' && c.nameMr ? c.nameMr : c.name}
                            </span>
                            <span className="font-mono text-[11px] font-extrabold text-[#B44300] shrink-0">
                              {c.seat}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        {tr(
                          'Organization booth & ward membership coverage active in this Prabhag.',
                          'या प्रभागात भाजप संघटनात्मक व प्रभाग सदस्यता कार्य सक्रिय आहे.'
                        )}
                      </p>
                    )}

                    {detail.ward.localCivicHighlights && detail.ward.localCivicHighlights.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 space-y-1">
                        <p className="text-[11px] font-extrabold uppercase text-slate-500">
                          {tr('Civic Development Focus', 'नागरी विकास प्राधान्य')}
                        </p>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600">
                          {detail.ward.localCivicHighlights.map((hl, idx) => (
                            <li key={idx}>{lang === 'mr' ? hl.mr : hl.en}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                      <h3 className="text-xs font-extrabold uppercase text-[#10285D]">
                        Associated Verified Localities ({detail.ward.associatedLocalities.length})
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {detail.ward.associatedLocalities.map((loc) => (
                          <span
                            key={loc.localityId}
                            className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700"
                          >
                            {loc.nameEn} {loc.pinCode ? `(${loc.pinCode})` : ''}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                      <h3 className="text-xs font-extrabold uppercase text-[#10285D]">
                        Enrollment Source Breakdown
                      </h3>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {Object.entries(detail.summary.sourceCounts).map(([src, cnt]) => (
                          <div key={src} className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200">
                            <span className="font-semibold text-slate-600">{src}</span>
                            <span className="font-mono font-extrabold text-[#10285D] tabular-nums">{cnt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* WARD MEMBER RECORDS TAB — Reuses OpsMasterMembersPanel preserving filters/pagination */}
            {activeTab === 'members' && canListMembers && (
              <OpsMasterMembersPanel
                token={token}
                staff={staff}
                lang={lang}
                lockedWardId={detail.ward.wardId}
                lockedWardLabel={wardTitle}
              />
            )}

            {/* WARD REGISTRATION HISTORY TAB */}
            {activeTab === 'history' && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <h3 className="text-xs font-extrabold uppercase text-[#10285D]">
                  Date-Wise Ward Registration History (Asia/Kolkata IST)
                </h3>
                {detail.registrationHistory.length === 0 ? (
                  <p className="text-xs text-slate-500">No registrations recorded in this ward yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-left text-[11px] font-bold text-slate-500">
                          <th className="py-2 pr-4">Date (IST)</th>
                          <th className="py-2 pr-4 text-right">New Registrations</th>
                          <th className="py-2 text-right">Cumulative Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {[...detail.registrationHistory].reverse().map((row) => (
                          <tr key={row.date}>
                            <td className="py-2 pr-4 font-mono font-semibold text-slate-700">{row.date}</td>
                            <td className="py-2 pr-4 text-right font-bold text-[#073997] tabular-nums">+{row.count}</td>
                            <td className="py-2 text-right font-bold text-[#10285D] tabular-nums">{row.cumulative}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* WARD PRIVACY-PRESERVING STATISTICS TAB */}
            {activeTab === 'stats' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
                  <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Privacy-Protected Ward Aggregate Statistics (Threshold &lt;{detail.demographicSummary.suppressionThreshold})</p>
                    <p className="text-[11px] text-amber-900 mt-0.5">{detail.demographicSummary.privacyNotice}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {[
                    { title: 'Age Band Breakdown', rows: detail.demographicSummary.byAgeBand },
                    { title: 'Gender Breakdown', rows: detail.demographicSummary.byGender },
                    { title: 'Mother Tongue Breakdown', rows: detail.demographicSummary.byMotherTongue }
                  ].map((sec) => (
                    <div key={sec.title} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                      <h4 className="text-xs font-extrabold uppercase text-[#10285D]">{sec.title}</h4>
                      <div className="divide-y divide-slate-100 text-xs">
                        {sec.rows.map((b) => (
                          <div key={b.key} className="py-2 flex items-center justify-between gap-2">
                            <span className="font-medium text-slate-700 truncate">{b.label}</span>
                            <span
                              className={`font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                                b.suppressed ? 'text-amber-700' : 'text-[#10285D]'
                              }`}
                            >
                              {b.displayCount} {!b.suppressed && `(${b.displayPercentage})`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* WARD REPORTS TAB */}
            {activeTab === 'reports' && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-extrabold text-[#10285D]">Audited Ward Reports</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Every export is recorded in the Export Audit Log with staff identity, timestamp, and filter scope.
                  </p>
                </div>

                {exportNotice && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                    {exportNotice}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {canExportMembers && (
                    <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                      <h4 className="text-xs font-extrabold uppercase text-[#10285D]">
                        Ward Operational Member Register
                      </h4>
                      <p className="text-xs text-slate-600">
                        Exports authorized operational member fields for {wardTitle}. Formula-injection sanitized, UTF-8 Marathi/Hindi/Gujarati safe.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={exporting !== null}
                          onClick={() => void handleWardExport('members-xlsx')}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#073997] text-white text-xs font-bold cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download Excel (.xlsx)
                        </button>
                        <button
                          type="button"
                          disabled={exporting !== null}
                          onClick={() => void handleWardExport('members-csv')}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download CSV (.csv)
                        </button>
                      </div>
                    </div>
                  )}

                  {canSeeDemographics && (
                    <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                      <h4 className="text-xs font-extrabold uppercase text-[#10285D]">
                        Ward Aggregate Demographic Report (Zero PII)
                      </h4>
                      <p className="text-xs text-slate-600">
                        Exports suppressed aggregate age, gender, and mother tongue counts (&lt;5 cells masked) for {wardTitle}.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={exporting !== null}
                          onClick={() => void handleWardExport('demo-xlsx')}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#10285D] text-white text-xs font-bold cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download Excel (.xlsx)
                        </button>
                        <button
                          type="button"
                          disabled={exporting !== null}
                          onClick={() => void handleWardExport('demo-pdf')}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download Summary PDF
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // =========================================================================
  // CLICKABLE WARD DIRECTORY TABLE VIEW
  // =========================================================================
  return (
    <div data-testid="ops-ward-directory" className="space-y-4">
      {macroSummary && (
        <div
          data-testid="ops-vvcmc-macro-strip"
          className="grid grid-cols-2 sm:grid-cols-5 gap-3"
        >
          <div className="bg-white border border-slate-200 rounded-xl p-3">
            <p className="text-[11px] font-bold text-slate-500">{tr('VVCMC Prabhags', 'एकूण प्रभाग')}</p>
            <p className="text-lg font-extrabold text-[#10285D] tabular-nums mt-0.5">
              {macroSummary.totalPrabhags} <span className="text-[11px] font-semibold text-slate-500">(28×4 + 1×3)</span>
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3">
            <p className="text-[11px] font-bold text-slate-500">{tr('Total Corporator Seats', 'एकूण प्रभाग जागा')}</p>
            <p className="text-lg font-extrabold text-[#073997] tabular-nums mt-0.5">
              {macroSummary.totalSeats} <span className="text-[11px] font-semibold text-slate-500">VVCMC</span>
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3">
            <p className="text-[11px] font-bold text-slate-500">{tr('Prabhag Samitis', 'प्रभाग समित्या')}</p>
            <p className="text-lg font-extrabold text-[#10285D] tabular-nums mt-0.5">
              {macroSummary.samitiCount} <span className="text-[11px] font-semibold text-slate-500">(A – I)</span>
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3">
            <p className="text-[11px] font-bold text-slate-500">{tr('Elected BJP Corporators', 'भाजप नगरसेवक')}</p>
            <p className="text-lg font-extrabold text-[#B44300] tabular-nums mt-0.5">
              {macroSummary.bjpCorporatorsCount} <span className="text-[11px] font-semibold text-slate-500">BJP</span>
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-3 col-span-2 sm:col-span-1">
            <p className="text-[11px] font-bold text-slate-500">{tr('Lok Sabha & Assembly', 'लोकसभा व विधानसभा')}</p>
            <p className="text-xs font-extrabold text-slate-800 mt-1">
              {macroSummary.parliamentaryConstituency} · 132 &amp; 133
            </p>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-[#10285D]">
            {tr('Verified Prabhag & Ward Directory (Clickable)', 'प्रमाणित प्रभाग निर्देशिका')}
          </h2>
          <p className="text-xs text-slate-500">
            {tr(
              `Click any of the ${wards.length || 29} Prabhags to view Samiti coverage, seats, BJP corporators, member register & reports · IST: ${istToday || '—'}`,
              `कोणत्याही प्रभागावर क्लिक करून प्रभाग समिती, जागा, भाजप नगरसेवक आणि सदस्य नोंदवही पहा.`
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              data-testid="ops-ward-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tr('Ward, locality, PIN, BJP corporator...', 'प्रभाग, परिसर, पिन, नगरसेवक...')}
              className="h-9 pl-9 pr-3 rounded-lg border border-slate-300 text-xs bg-white w-56"
            />
          </div>
          <select
            data-testid="ops-ward-samiti-filter"
            value={samitiFilter}
            onChange={(e) => setSamitiFilter(e.target.value)}
            className="h-9 px-2.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 bg-white"
          >
            <option value="ALL">{tr('All Samitis (A–I)', 'सर्व समित्या (A–I)')}</option>
            {(samitis.length > 0
              ? samitis.map((s) => ({ code: s.code, label: `Samiti ${s.code} (${s.prabhags.length})` }))
              : ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map((c) => ({ code: c, label: `Samiti ${c}` }))
            ).map((s) => (
              <option key={s.code} value={s.code}>
                {s.label}
              </option>
            ))}
          </select>
          <select
            data-testid="ops-ward-constituency-filter"
            value={constituencyFilter}
            onChange={(e) => setConstituencyFilter(e.target.value)}
            className="h-9 px-2.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 bg-white"
          >
            <option value="ALL">{tr('All Vidhan Sabhas', 'सर्व विधानसभा')}</option>
            <option value="133-Vasai">133-Vasai</option>
            <option value="132-Nalasopara">132-Nalasopara</option>
          </select>
          <select
            value={sortField}
            onChange={(e) => setSortField(e.target.value as 'wardNumber' | 'totalRegistrations' | 'newToday')}
            className="h-9 px-2.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 bg-white"
          >
            <option value="wardNumber">Sort: Ward Number</option>
            <option value="totalRegistrations">Sort: Highest Total</option>
            <option value="newToday">Sort: Most Active Today</option>
          </select>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {dirError && (
          <div className="p-4 text-xs font-semibold text-rose-700 bg-rose-50">{dirError}</div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-3 py-2.5 text-left">Prabhag</th>
                <th className="px-3 py-2.5 text-left">Ward Name, Samiti &amp; PINs</th>
                <th className="px-3 py-2.5 text-center">Seats</th>
                <th className="px-3 py-2.5 text-center">BJP</th>
                <th className="px-3 py-2.5 text-right">Total</th>
                <th className="px-3 py-2.5 text-right">Active</th>
                <th className="px-3 py-2.5 text-right">Today</th>
                <th className="px-3 py-2.5 text-right">This Week</th>
                <th className="px-3 py-2.5 text-left">Latest Reg.</th>
                <th className="px-3 py-2.5 text-right">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dirLoading ? (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-slate-500">
                    Loading verified wards...
                  </td>
                </tr>
              ) : filteredWards.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-slate-500">
                    No wards match your filter.
                  </td>
                </tr>
              ) : (
                filteredWards.map((w) => (
                  <tr
                    key={w.wardId}
                    data-testid={`ops-ward-row-${w.wardNumber}`}
                    onClick={() => onSelectWard(w.wardId)}
                    className="hover:bg-blue-50/50 cursor-pointer transition-colors"
                  >
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className="font-mono font-extrabold text-[#073997]">
                        W{String(w.wardNumber).padStart(2, '0')}
                      </span>
                      {w.prabhagSamiti && (
                        <p className="text-[10.5px] font-bold text-slate-500">Samiti {w.prabhagSamiti}</p>
                      )}
                    </td>
                    <td className="px-3 py-2.5 min-w-[240px]">
                      <p className="font-bold text-[#15243A]">
                        {lang === 'mr' && w.wardNameMr ? w.wardNameMr : w.wardNameEn}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate max-w-[340px]">
                        {w.assemblyConstituency}
                        {w.pinCodes && w.pinCodes.length > 0 ? ` · ${w.pinCodes.join(', ')}` : ''}
                        {w.associatedAreas.length > 0 ? ` · ${w.associatedAreas.slice(0, 3).join(', ')}` : ''}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono font-semibold text-slate-700 whitespace-nowrap">
                      {w.seatCount ?? (w.wardNumber === 29 ? 3 : 4)}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono font-bold whitespace-nowrap">
                      {(w.bjpCorporatorsCount ?? 0) > 0 ? (
                        <span className="px-2 py-0.5 rounded bg-orange-50 text-[#B44300] border border-orange-200">
                          {w.bjpCorporatorsCount}/{w.seatCount ?? (w.wardNumber === 29 ? 3 : 4)}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-extrabold text-[#10285D] tabular-nums">
                      {w.totalRegistrations.toLocaleString('en-IN')}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-emerald-700 tabular-nums">
                      {w.activeMemberships.toLocaleString('en-IN')}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{w.newToday}</td>
                    <td className="px-3 py-2.5 text-right text-slate-600 tabular-nums">{w.newThisWeek}</td>
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap tabular-nums">
                      {formatIsoDateTime(w.latestRegistrationAt)}
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white text-[11px] font-bold text-[#073997]">
                        View <ChevronRight className="w-3 h-3" />
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
