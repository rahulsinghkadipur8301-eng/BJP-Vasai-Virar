import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Building2, ChevronDown, ChevronUp, Info, MapPin, Search, Users, X } from 'lucide-react';
import {
  ADMIN_WARD_DISTRIBUTION,
  AdminWardCode,
  ALL_ADMIN_WARDS,
  BJP_NAGARSEVAKS_2026
} from '../../data/dossier/nagarsevaks2026';
import { Lang } from '../../data/dossier/types';

const ADMIN_WARD_COUNT_MAP: Record<AdminWardCode, number> = ADMIN_WARD_DISTRIBUTION.reduce(
  (acc, item) => {
    acc[item.ward] = item.count;
    return acc;
  },
  {} as Record<AdminWardCode, number>
);
import {
  countFullSweepWards,
  filterNagarsevaks,
  formatLocalizedSeatLabel,
  getDistinctNagarsevakWards,
  getLocalizedNagarsevakName
} from '../../utils/nagarsevakRules';

gsap.registerPlugin(ScrollTrigger);

interface NagarsevakDirectoryProps {
  currentLang: Lang;
  /** Compact homepage preview shows top 12 cards by default with instant "Show All 43" expansion & full search across all 43 */
  compact?: boolean;
  onOpenFullPage?: () => void;
}

export const NagarsevakDirectory: React.FC<NagarsevakDirectoryProps> = ({
  currentLang,
  compact = false,
  onOpenFullPage
}) => {
  const [query, setQuery] = useState('');
  const [selectedWard, setSelectedWard] = useState<number | 'all'>('all');
  const [selectedAdminWard, setSelectedAdminWard] = useState<AdminWardCode | 'all'>('all');
  const [expanded, setExpanded] = useState(!compact);
  const [activeScrollWard, setActiveScrollWard] = useState<number | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const wardStripRef = useRef<HTMLDivElement | null>(null);

  const wards = useMemo(() => getDistinctNagarsevakWards(BJP_NAGARSEVAKS_2026), []);
  const fullSweepWards = useMemo(() => countFullSweepWards(BJP_NAGARSEVAKS_2026), []);

  const filtered = useMemo(
    () =>
      filterNagarsevaks(BJP_NAGARSEVAKS_2026, {
        query,
        ward: selectedWard,
        adminWard: selectedAdminWard
      }),
    [query, selectedWard, selectedAdminWard]
  );

  const isFiltering =
    query.trim().length > 0 || selectedWard !== 'all' || selectedAdminWard !== 'all';
  const showAllCards = expanded || isFiltering;
  const visibleRecords = showAllCards ? filtered : filtered.slice(0, 12);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [expanded, selectedWard, selectedAdminWard, query, visibleRecords.length]);

  useEffect(() => {
    if (
      selectedWard !== 'all' ||
      selectedAdminWard !== 'all' ||
      query.trim().length > 0 ||
      visibleRecords.length === 0
    ) {
      setActiveScrollWard(selectedWard === 'all' ? null : selectedWard);
      return;
    }

    let rafId: number | null = null;
    const syncVisibleWard = () => {
      rafId = null;
      const rootEl = rootRef.current;
      if (!rootEl) return;
      const rootRect = rootEl.getBoundingClientRect();
      if (rootRect.bottom < 120 || rootRect.top > window.innerHeight - 100) {
        setActiveScrollWard(null);
        return;
      }

      const cards = rootEl.querySelectorAll<HTMLElement>('[data-nagarsevak-ward]');
      const readingLine = window.innerWidth < 640 ? 185 : 220;
      let bestWard: number | null = null;
      let bestDist = Number.POSITIVE_INFINITY;

      for (let i = 0; i < cards.length; i++) {
        const rect = cards[i].getBoundingClientRect();
        if (rect.bottom < 80 || rect.top > window.innerHeight) continue;
        const dist = Math.abs(rect.top - readingLine);
        if (dist < bestDist) {
          bestDist = dist;
          bestWard = Number(cards[i].getAttribute('data-nagarsevak-ward'));
        }
      }

      if (bestWard !== null) {
        setActiveScrollWard((prev) => (prev === bestWard ? prev : bestWard));
      }
    };

    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncVisibleWard);
    };

    syncVisibleWard();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    return () => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [selectedWard, selectedAdminWard, query, visibleRecords.length]);

  useEffect(() => {
    if (!activeScrollWard || !wardStripRef.current) return;
    const strip = wardStripRef.current;
    const activeChip = strip.querySelector<HTMLElement>(
      `[data-testid="nagarsevak-ward-${activeScrollWard}"]`
    );
    if (!activeChip) return;
    const targetLeft =
      activeChip.offsetLeft - strip.clientWidth / 2 + activeChip.clientWidth / 2;
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeScrollWard]);

  const handleToggleExpand = () => {
    setExpanded((prev) => {
      const next = !prev;
      if (!next && rootRef.current) {
        const top = Math.max(
          0,
          rootRef.current.getBoundingClientRect().top + window.scrollY - 92
        );
        window.scrollTo({ top, behavior: 'smooth' });
      }
      return next;
    });
  };

  return (
    <div
      ref={rootRef}
      id="nagarsevak-roster"
      data-testid="nagarsevak-directory"
      data-lang={currentLang}
      className="scroll-mt-24 sm:scroll-mt-28 rounded-3xl bg-[#FAF9F5] border border-[#FF6B00]/22 shadow-[0_12px_32px_rgba(17,24,39,0.06)]"
    >
      {/* Top Saffron-Green Accent Bar */}
      <div
        aria-hidden="true"
        className="h-[4px] w-full rounded-t-3xl bg-gradient-to-r from-[#FF6B00] via-[#D4A000] to-[#138808]"
      />

      <div className="p-4 sm:p-6 space-y-4">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 pb-3.5 border-b border-[#E5E7EB]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#B44300] font-display">
              <Users className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
              <span>
                {currentLang === 'mr'
                  ? `वसई–विरार महानगरपालिका (जानेवारी २०२६) · ${BJP_NAGARSEVAKS_2026.length} भाजपा नगरसेवक`
                  : currentLang === 'hi'
                  ? `वसई–विरार नगर निगम (जनवरी 2026) · ${BJP_NAGARSEVAKS_2026.length} भाजपा नगरसेवक`
                  : `VVCMC ELECTED ROSTER (JAN 2026) · ${BJP_NAGARSEVAKS_2026.length} BJP CORPORATORS`}
              </span>
            </div>
            <h3 className="text-lg sm:text-2xl font-black text-[#111827] font-marathi leading-snug">
              {currentLang === 'mr'
                ? 'भारतीय जनता पक्ष — ४३ विजयी नगरसेवक यादी (प्रभाग व प्रभाग समिती अ–आय)'
                : currentLang === 'hi'
                ? 'भारतीय जनता पार्टी — 43 विजयी नगरसेवक सूची (प्रभाग एवं प्रशासनिक वार्ड A–I)'
                : 'Bharatiya Janata Party — 43 Elected VVCMC Corporators'}
            </h3>
          </div>

          {/* Summary KPI Badges */}
          <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2">
            <div className="rounded-xl bg-white border border-[#E5E7EB] px-2.5 sm:px-3 py-1.5 text-center">
              <p className="text-sm sm:text-base font-black text-[#FF6B00] font-display tabular-nums leading-none">
                {BJP_NAGARSEVAKS_2026.length}
              </p>
              <p className="text-[10px] font-semibold text-[#64748B] mt-0.5 leading-tight">
                {currentLang === 'mr' ? 'भाजपा नगरसेवक' : currentLang === 'hi' ? 'भाजपा नगरसेवक' : 'BJP Seats'}
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E7EB] px-2.5 sm:px-3 py-1.5 text-center">
              <p className="text-sm sm:text-base font-black text-[#111827] font-display tabular-nums leading-none">
                {wards.length}
              </p>
              <p className="text-[10px] font-semibold text-[#64748B] mt-0.5 leading-tight">
                {currentLang === 'mr' ? 'निवडणूक प्रभाग' : currentLang === 'hi' ? 'चुनावी प्रभाग' : 'Electoral Wards'}
              </p>
            </div>
            <div className="rounded-xl bg-[#ECFDF5] border border-[#138808]/35 px-2.5 sm:px-3 py-1.5 text-center">
              <p className="text-sm sm:text-base font-black text-[#0E6B45] font-display tabular-nums leading-none">
                {fullSweepWards}
              </p>
              <p className="text-[10px] font-semibold text-[#0E6B45] mt-0.5 leading-tight">
                {currentLang === 'mr' ? '४/४ प्रभाग' : currentLang === 'hi' ? '4/4 प्रभाग' : '4/4 Sweeps'}
              </p>
            </div>
          </div>
        </div>

        {/* Electoral vs Administrative Ward Clarity Note */}
        <div className="rounded-xl bg-white border border-[#E5E7EB] px-3.5 py-2.5 text-xs text-[#374151] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
          <p className="leading-relaxed font-marathi">
            {currentLang === 'mr'
              ? 'स्पष्टीकरण: वसई–विरार महानगरपालिकेत २९ निवडणूक प्रभाग (११५ जागा) आहेत आणि प्रशासकीय कामकाजासाठी ९ प्रभाग समित्या (प्रभाग समिती A ते I) आहेत. खाली दोन्ही प्रकारे शोध घेता येतो.'
              : currentLang === 'hi'
              ? 'स्पष्टीकरण: वसई–विरार नगर निगम में 29 चुनावी प्रभाग (115 सीटें) और प्रशासनिक कार्य हेतु 9 प्रभाग समितियाँ (वार्ड A से I) हैं। नीचे दोनों आधारों पर फ़िल्टर उपलब्ध है।'
              : 'Distinction: VVCMC comprises 29 Electoral Wards (115 municipal seats) grouped into 9 Administrative Wards (Ward Committees A through I). Filter by either below.'}
          </p>
        </div>

        {/* Administrative Ward A-I Distribution Filter Bar */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            <Building2 className="w-3.5 h-3.5 text-[#138808]" />
            <span>
              {currentLang === 'mr'
                ? 'प्रशासकीय प्रभाग समिती निहाय विभागणी (A ते I)'
                : currentLang === 'hi'
                ? 'प्रशासनिक प्रभाग समिति अनुसार वितरण (A से I)'
                : 'Administrative Ward Committee Distribution (A–I)'}
            </span>
          </div>
          <div
            role="group"
            aria-label="Filter by Administrative Ward Committee A to I"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar sm:flex-wrap"
          >
            <button
              type="button"
              data-testid="admin-ward-all"
              onClick={() => setSelectedAdminWard('all')}
              aria-pressed={selectedAdminWard === 'all'}
              className={`px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                selectedAdminWard === 'all'
                  ? 'bg-[#138808] text-white border-[#138808]'
                  : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#138808]/50'
              }`}
            >
              {currentLang === 'mr' ? 'सर्व A–I (४३)' : currentLang === 'hi' ? 'सभी A–I (43)' : 'All A–I (43)'}
            </button>
            {ALL_ADMIN_WARDS.map((code) => {
              const count = ADMIN_WARD_COUNT_MAP[code] ?? 0;
              const isSelected = selectedAdminWard === code;
              return (
                <button
                  key={code}
                  type="button"
                  data-testid={`admin-ward-${code}`}
                  onClick={() => {
                    setSelectedAdminWard(code);
                    setSelectedWard('all');
                  }}
                  aria-pressed={isSelected}
                  className={`px-2.5 py-1.5 min-h-[38px] rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer border tabular-nums transition-colors ${
                    isSelected
                      ? 'bg-[#111827] text-white border-[#111827]'
                      : count === 0
                      ? 'bg-[#F8FAFC] text-[#94A3B8] border-[#E5E7EB] hover:border-[#CBD5E1]'
                      : 'bg-white text-[#1E293B] border-[#E5E7EB] hover:border-[#FF6B00]/50'
                  }`}
                >
                  {code} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticky Scroll-Synced Search & Electoral Ward Filter Bar */}
        <div
          data-testid="nagarsevak-sticky-controls"
          className="sticky top-[56px] sm:top-[72px] z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2.5 bg-[#FAF9F5]/96 backdrop-blur-md border-y border-[#E5E7EB] space-y-2.5"
        >
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                data-testid="nagarsevak-search-input"
                aria-label={
                  currentLang === 'mr'
                    ? 'नगरसेवक नाव, जागा किंवा प्रभाग क्रमांक शोधा'
                    : currentLang === 'hi'
                    ? 'नगरसेवक नाम, सीट या प्रभाग संख्या खोजें'
                    : 'Search Corporator by name, seat, or ward number'
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  currentLang === 'mr'
                    ? 'नाव, जागा (2A, 23D) किंवा प्रभाग शोधा...'
                    : currentLang === 'hi'
                    ? 'नाम, सीट (2A, 23D) या प्रभाग खोजें...'
                    : 'Search name, seat (2A, 23D), or ward...'
                }
                className="w-full pl-10 pr-10 py-2.5 min-h-[46px] rounded-xl bg-white border border-[#CBD5E1] focus:border-[#FF6B00] focus:outline-none text-base sm:text-sm text-[#111827] placeholder:text-[#64748B]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#111827] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2">
              {activeScrollWard !== null && selectedWard === 'all' && selectedAdminWard === 'all' && !query && (
                <span
                  data-testid="nagarsevak-active-scroll-ward"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF7ED] border border-[#FF6B00]/40 text-xs font-extrabold text-[#B44300] tabular-nums"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
                  <span>
                    {currentLang === 'en' ? `Ward ${activeScrollWard}` : `प्रभाग ${activeScrollWard}`}
                  </span>
                </span>
              )}
              <span
                data-testid="nagarsevak-result-count"
                className="text-xs font-bold text-[#64748B] tabular-nums"
              >
                {currentLang === 'mr'
                  ? `${visibleRecords.length} / ${filtered.length} नगरसेवक`
                  : currentLang === 'hi'
                  ? `${visibleRecords.length} / ${filtered.length} नगरसेवक`
                  : `Showing ${visibleRecords.length} of ${filtered.length}`}
              </span>
            </div>
          </div>

          {/* Scroll-Synced Electoral Ward Filter Strip */}
          <div
            ref={wardStripRef}
            role="group"
            aria-label="Filter Corporators by Electoral Ward"
            className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar sm:flex-wrap"
          >
            <button
              type="button"
              data-testid="nagarsevak-ward-all"
              onClick={() => setSelectedWard('all')}
              aria-pressed={selectedWard === 'all'}
              className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                selectedWard === 'all'
                  ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                  : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#FF6B00]/45'
              }`}
            >
              {currentLang === 'mr'
                ? 'सर्व निवडणूक प्रभाग (४३)'
                : currentLang === 'hi'
                ? 'सभी चुनावी प्रभाग (43)'
                : 'All Electoral Wards (43)'}
            </button>
            {wards.map((ward) => {
              const isSelected = selectedWard === ward;
              const isScrollSynced =
                selectedWard === 'all' &&
                selectedAdminWard === 'all' &&
                activeScrollWard === ward &&
                !query;
              return (
                <button
                  key={ward}
                  type="button"
                  data-testid={`nagarsevak-ward-${ward}`}
                  data-scroll-active={isScrollSynced ? 'true' : 'false'}
                  onClick={() => {
                    setSelectedWard(ward);
                    setSelectedAdminWard('all');
                  }}
                  aria-pressed={isSelected}
                  className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 border tabular-nums ${
                    isSelected
                      ? 'bg-[#111827] text-white border-[#111827]'
                      : isScrollSynced
                      ? 'bg-[#FFF7ED] text-[#B44300] border-[#FF6B00] ring-1 ring-[#FF6B00]/40'
                      : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#FF6B00]/45'
                  }`}
                >
                  {currentLang === 'en' ? `W-${ward}` : `प्रभाग ${ward}`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty State (e.g. Admin Wards C or I with 0 BJP seats, or no search match) */}
        {visibleRecords.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-8 text-center space-y-2">
            <p className="text-sm font-bold text-[#111827] font-marathi">
              {selectedAdminWard !== 'all' && (ADMIN_WARD_COUNT_MAP[selectedAdminWard] ?? 0) === 0
                ? currentLang === 'mr'
                  ? `प्रशासकीय प्रभाग समिती ${selectedAdminWard} मध्ये जानेवारी २०२६ निवडणुकीत भाजपाची ० जागा आहे.`
                  : currentLang === 'hi'
                  ? `प्रशासनिक वार्ड समिति ${selectedAdminWard} में जनवरी 2026 चुनाव में भाजपा की 0 सीटें हैं।`
                  : `Administrative Ward Committee ${selectedAdminWard} recorded 0 BJP seats in the Jan 2026 VVCMC election.`
                : currentLang === 'mr'
                ? 'जुळणारे नगरसेवक नाव सापडले नाही.'
                : currentLang === 'hi'
                ? 'कोई मिलता-जुलता नगरसेवक नहीं मिला।'
                : 'No matching BJP Corporator found.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedWard('all');
                setSelectedAdminWard('all');
              }}
              className="px-4 py-2 min-h-[40px] rounded-lg bg-[#FFF7ED] border border-[#FF6B00]/40 text-xs font-extrabold text-[#B44300] hover:bg-[#FF6B00] hover:text-white cursor-pointer transition-colors"
            >
              {currentLang === 'mr'
                ? 'फिल्टर रीसेट करा'
                : currentLang === 'hi'
                ? 'फ़िल्टर रीसेट करें'
                : 'Reset search & filters'}
            </button>
          </div>
        ) : (
          <div
            data-testid="nagarsevak-cards-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3"
          >
            {visibleRecords.map((rec) => {
              const displayName = getLocalizedNagarsevakName(rec, currentLang);
              const seatMeta = formatLocalizedSeatLabel(rec, currentLang);
              return (
                <article
                  key={rec.seat}
                  data-testid={`nagarsevak-card-${rec.seat}`}
                  data-nagarsevak-ward={rec.wardNumber}
                  data-admin-ward={rec.adminWard}
                  className="group rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#FF6B00]/55 hover:shadow-[0_6px_18px_rgba(255,107,0,0.08)] px-3.5 py-3 flex items-center gap-3 transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#FFF7ED] group-hover:bg-[#FF6B00] border border-[#FF6B00]/35 flex flex-col items-center justify-center shrink-0 transition-colors">
                    <span className="text-xs font-black font-mono text-[#B44300] group-hover:text-white leading-none tabular-nums">
                      {rec.seat}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-[#0E6B45] group-hover:text-white/90 leading-none mt-1">
                      {rec.adminWard ? `AW-${rec.adminWard}` : `#${rec.srNo}`}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[13.5px] sm:text-[14px] font-extrabold text-[#111827] leading-snug break-words ${
                        currentLang === 'en' ? 'font-sans' : 'font-marathi'
                      }`}
                    >
                      {displayName}
                    </p>
                    <p className="text-[11px] font-semibold text-[#64748B] mt-0.5 leading-tight">
                      {seatMeta}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Footer Expand / Full Page Controls */}
        {(compact && !isFiltering && filtered.length > 12) || onOpenFullPage ? (
          <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            {compact && !isFiltering && filtered.length > 12 && (
              <button
                type="button"
                data-testid="nagarsevak-toggle-all"
                onClick={handleToggleExpand}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-colors"
              >
                {expanded ? (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    <span>
                      {currentLang === 'mr'
                        ? 'संक्षिप्त यादी दाखवा'
                        : currentLang === 'hi'
                        ? 'संक्षिप्त सूची देखें'
                        : 'Show Compact List'}
                    </span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    <span>
                      {currentLang === 'mr'
                        ? `सर्व ${filtered.length} भाजपा नगरसेवक पहा`
                        : currentLang === 'hi'
                        ? `सभी ${filtered.length} भाजपा नगरसेवक देखें`
                        : `Show All ${filtered.length} BJP Corporators`}
                    </span>
                  </>
                )}
              </button>
            )}

            {onOpenFullPage && (
              <button
                type="button"
                onClick={onOpenFullPage}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-white hover:bg-[#FFF7ED] text-[#B44300] border border-[#FF6B00]/30 text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-colors sm:ml-auto"
              >
                <span>
                  {currentLang === 'mr'
                    ? 'पूर्ण निवडणूक पृष्ठ उघडा'
                    : currentLang === 'hi'
                    ? 'संपूर्ण चुनाव पृष्ठ खोलें'
                    : 'Open Full Elections Dashboard'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
