import React, { useMemo, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import {
  ArrowRight,
  ExternalLink,
  Search,
  ShieldCheck,
  Users
} from 'lucide-react';
import { Lang, RouteId, t } from '../../data/dossier/types';
import {
  PALGHAR_LS_2024_SUMMARY,
  VVCMC_2026_RESULT_SUMMARY
} from '../../data/dossier/visionAndElections';
import {
  BJP_NAGARSEVAKS_2026,
  type AdminWardCode
} from '../../data/dossier/nagarsevaks2026';
import { filterCorporators } from '../../utils/representativeSearch';
import { Lotus3D } from '../bjp3d/Lotus3D';

interface ElectionResultsSectionProps {
  currentLang: Lang;
  prefersReducedMotion?: boolean;
  onNavigate: (route: RouteId, subTab?: string, sourceSectionId?: string) => void;
}

const ADMIN_WARD_CODES: readonly (AdminWardCode | 'all')[] = [
  'all',
  'A',
  'B',
  'D',
  'E',
  'F',
  'G',
  'H'
];

/**
 * Phase 8 — Election Results & Interactive 3D Lotus Section:
 * - Left Panel: Interactive 3D BJP Lotus ("Party Symbol: Lotus (कमळ)")
 * - Right Panel: 2026 VVCMC Electoral Tally (43/115 seats across 29 wards — explicitly NOT a majority)
 *   + 3 verified stat cards (2024 Palghar Lok Sabha, 2024 Vasai & Nalasopara Assembly, 2026 VVCMC)
 * - Below: Searchable, filterable 43 BJP Elected Corporator Roster + Explore Complete Election Records CTA
 */
export const ElectionResultsSection: React.FC<ElectionResultsSectionProps> = ({
  currentLang,
  prefersReducedMotion = false,
  onNavigate
}) => {
  const [wardFilter, setWardFilter] = useState<AdminWardCode | 'all'>('all');
  const [query, setQuery] = useState('');
  const [showAllRoster, setShowAllRoster] = useState(false);
  const rosterScrollRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: rosterScrollProgress } = useScroll({
    container: rosterScrollRef
  });
  const smoothRosterProgress = useSpring(rosterScrollProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.002
  });

  const filteredCorporators = useMemo(
    () =>
      filterCorporators(BJP_NAGARSEVAKS_2026, {
        adminWard: wardFilter,
        query,
        lang: currentLang
      }),
    [wardFilter, query, currentLang]
  );

  const visibleCorporators = showAllRoster
    ? filteredCorporators
    : filteredCorporators.slice(0, 12);

  return (
    <div className="space-y-10">
      {/* Centered Section Header */}
      <header className="bva-section-header">
        <p className="bva-section-eyebrow">
          {t(
            {
              mr: 'निवडणूक नोंदी व पक्ष चिन्ह · ३D कमळ',
              en: 'Electoral Records & Party Symbol · 3D Lotus',
              hi: 'चुनावी अभिलेख एवं पार्टी चिह्न · 3D कमल'
            },
            currentLang
          )}
        </p>
        <h2 id="heading-elections-lotus" className="bva-section-title mt-1.5">
          {t(
            {
              mr: 'निवडणूक निकाल आणि कमळ चिन्ह',
              en: 'Election Results & The Lotus Symbol',
              hi: 'चुनाव परिणाम और कमल चिह्न'
            },
            currentLang
          )}
        </h2>
        <p className="bva-section-summary mt-2.5">
          {t(
            {
              mr: '२०२४ पालघर लोकसभा, २०२४ वसई व नालासोपारा विधानसभा आणि २०२६ VVCMC महापालिका निवडणुकांचे अधिकृत आकडे व ४३ नगरसेवकांची सूची.',
              en: 'Official 2024 Lok Sabha, 2024 Assembly, and January 2026 VVCMC municipal records alongside the interactive two-sided BJP Lotus.',
              hi: '2024 पालघर लोकसभा, 2024 विधानसभा और जनवरी 2026 VVCMC नगर निगम के आधिकारिक परिणाम एवं 43 निर्वाचित पार्षदों की सूची।'
            },
            currentLang
          )}
        </p>

        <button
          type="button"
          onClick={() => onNavigate('elections', undefined, 'home-elections')}
          className="bjp-btn-secondary text-xs sm:text-sm mt-4"
        >
          <span>
            {t(
              {
                mr: 'संपूर्ण निवडणूक अभिलेख पहा',
                en: 'Explore Complete Election Records',
                hi: 'संपूर्ण चुनाव अभिलेख देखें'
              },
              currentLang
            )}
          </span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </header>

      {/* Two Side-by-Side Glass Panels: Left 3D Lotus | Right Electoral Records */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
        {/* LEFT PANEL: Interactive 3D Lotus */}
        <div className="lg:col-span-5">
          <Lotus3D currentLang={currentLang} prefersReducedMotion={prefersReducedMotion} />
        </div>

        {/* RIGHT PANEL: Electoral Records & 3 Stat Cards */}
        <div className="lg:col-span-7 bjp-glass-card rounded-3xl p-5 sm:p-7 flex flex-col justify-between gap-6">
          {/* 2026 VVCMC Featured Electoral Breakdown */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#126B45]">
                  {t(
                    {
                      mr: 'जानेवारी २०२६ · महापालिका निवडणूक निकाल',
                      en: 'January 2026 · VVCMC Municipal Election',
                      hi: 'जनवरी 2026 · VVCMC नगर निगम चुनाव'
                    },
                    currentLang
                  )}
                </p>
                <h3 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#15191D]">
                  {t(
                    {
                      mr: 'वसई–विरार महापालिका: भाजप ४३ / ११५ जागा',
                      en: 'VVCMC Tally: 43 BJP Seats of 115 Total',
                      hi: 'VVCMC परिणाम: 115 में से 43 भाजपा सीटें'
                    },
                    currentLang
                  )}
                </h3>
              </div>
              <span className="font-mono text-xs font-bold px-3 py-1.5 rounded-xl bg-[#FFF4E8] border border-[#FF9933]/40 text-[#B8520A]">
                {VVCMC_2026_RESULT_SUMMARY.bjpSeats} / {VVCMC_2026_RESULT_SUMMARY.totalMunicipalSeats} ·{' '}
                {VVCMC_2026_RESULT_SUMMARY.totalElectoralWards}{' '}
                {t({ mr: 'प्रभाग', en: 'Wards', hi: 'वार्ड' }, currentLang)}
              </span>
            </div>

            {/* Proportional Factual Bar (never describes 43/115 as a majority) */}
            <div className="space-y-2.5">
              <div className="w-full h-3 rounded-full overflow-hidden bg-[#EBE4D8] flex">
                {VVCMC_2026_RESULT_SUMMARY.partyBreakdown.map((row) => (
                  <div
                    key={row.party}
                    style={{
                      width: `${(row.seats / VVCMC_2026_RESULT_SUMMARY.totalMunicipalSeats) * 100}%`,
                      backgroundColor: row.party.includes('Bharatiya') ? '#FF9933' : row.color
                    }}
                    title={`${row.party}: ${row.seats} seats`}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {VVCMC_2026_RESULT_SUMMARY.partyBreakdown.map((row) => (
                  <div
                    key={row.party}
                    className="px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E6DFD3]"
                  >
                    <p className="text-[11px] font-semibold text-[#58626B] truncate">
                      {t(row.partyLocalized, currentLang)}
                    </p>
                    <p className="mt-0.5 font-mono text-base font-extrabold text-[#15191D] tabular-nums">
                      {row.seats}{' '}
                      <span className="text-[11px] font-normal text-[#58626B]">
                        ({row.seatSharePct}%)
                      </span>
                    </p>
                  </div>
                ))}
              </div>

              <p className="text-xs text-[#58626B] leading-relaxed">
                {t(
                  {
                    mr: 'तथ्यात्मक नोंद: एकूण ११५ जागांपैकी बहुमताचा आकडा ५८ आहे. भाजपने ४३ जागा (३७.३९%) जिंकून प्रमुख विरोधी पक्ष म्हणून स्थान मिळवले. स्रोत: महाराष्ट्र राज्य निवडणूक आयोग (SEC) २०२५–२६ अंतिम पक्षनिहाय स्थिती.',
                    en: 'Factual record: Majority threshold in the 115-seat house is 58. BJP won 43 seats (37.39% seat share across 29 wards) as the principal opposition bloc. Source: Maharashtra SEC final party-wise position (2025–26).',
                    hi: 'तथ्यात्मक अभिलेख: 115 सीटों वाले सदन में बहुमत का आंकड़ा 58 है। भाजपा ने 29 वार्डों में 43 सीटें (37.39%) जीतीं। स्रोत: महाराष्ट्र राज्य निर्वाचन आयोग (2025–26)।'
                  },
                  currentLang
                )}
              </p>
            </div>
          </div>

          {/* 2024 MLA Assembly & Lok Sabha Dedicated Result Cards */}
          <div className="space-y-3 pt-4 border-t border-[#E6DFD3]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B8520A]">
                {t(
                  {
                    mr: '२०२४ विधानसभा (MLA) व लोकसभा (MP) निवडणूक निकाल',
                    en: '2024 Assembly (MLA) & Lok Sabha (MP) Verified Results',
                    hi: '2024 विधानसभा (MLA) एवं लोकसभा (MP) सत्यापित परिणाम'
                  },
                  currentLang
                )}
              </p>
              <span className="text-[11px] font-semibold text-[#58626B]">ECI Official Tally</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* 132-Nalasopara Assembly (2024 MLA) */}
              <article
                data-testid="election-card-mla-nalasopara"
                className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6DFD3] border-t-[3px] border-t-[#E87722] flex flex-col justify-between gap-2"
              >
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#B8520A]">
                    {t(
                      { mr: 'नोव्हें २०२४ · १३२-नालासोपारा MLA', en: 'Nov 2024 · 132-Nalasopara MLA', hi: 'नवंबर 2024 · 132-नालासोपारा MLA' },
                      currentLang
                    )}
                  </p>
                  <h4 className="mt-1 font-display text-sm font-extrabold text-[#15191D]">
                    {t(
                      { mr: 'राजन बाळकृष्ण नाईक (भाजप)', en: 'Rajan Balkrishna Naik (BJP)', hi: 'राजन बालकृष्ण नाईक (भाजपा)' },
                      currentLang
                    )}
                  </h4>
                  <p className="mt-2 font-mono text-lg font-extrabold text-[#126B45] tabular-nums">
                    1,65,113
                  </p>
                  <p className="text-[11px] text-[#455059] leading-snug">
                    {t(
                      {
                        mr: 'विजयी मताधिक्य: +३६,८७५ मते',
                        en: 'Winning margin: +36,875 votes',
                        hi: 'विजयी अंतर: +36,875 मत'
                      },
                      currentLang
                    )}
                  </p>
                </div>
                <a
                  href="https://results.eci.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#126B45] hover:text-[#B8520A] pt-1"
                >
                  <span>ECI Results</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </article>

              {/* 133-Vasai Assembly (2024 MLA) */}
              <article
                data-testid="election-card-mla-vasai"
                className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6DFD3] border-t-[3px] border-t-[#126B45] flex flex-col justify-between gap-2"
              >
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#126B45]">
                    {t(
                      { mr: 'नोव्हें २०२४ · १३३-वसई MLA', en: 'Nov 2024 · 133-Vasai MLA', hi: 'नवंबर 2024 · 133-वसई MLA' },
                      currentLang
                    )}
                  </p>
                  <h4 className="mt-1 font-display text-sm font-extrabold text-[#15191D]">
                    {t(
                      { mr: 'स्नेहा दुबे पंडित (भाजप)', en: 'Sneha Dube Pandit (BJP)', hi: 'स्नेहा दुबे पंडित (भाजपा)' },
                      currentLang
                    )}
                  </h4>
                  <p className="mt-2 font-mono text-lg font-extrabold text-[#126B45] tabular-nums">
                    77,553
                  </p>
                  <p className="text-[11px] text-[#455059] leading-snug">
                    {t(
                      {
                        mr: 'विजयी मताधिक्य: +३,१५३ मते',
                        en: 'Winning margin: +3,153 votes',
                        hi: 'विजयी अंतर: +3,153 मत'
                      },
                      currentLang
                    )}
                  </p>
                </div>
                <a
                  href="https://results.eci.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#126B45] hover:text-[#B8520A] pt-1"
                >
                  <span>ECI Results</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </article>

              {/* 22-Palghar (ST) Lok Sabha (2024 MP) */}
              <article
                data-testid="election-card-mp-palghar"
                className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6DFD3] border-t-[3px] border-t-[#15253C] flex flex-col justify-between gap-2"
              >
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#15253C]">
                    {t(
                      { mr: 'जून २०२४ · २२-पालघर (अ.ज.) MP', en: 'June 2024 · 22-Palghar (ST) MP', hi: 'जून 2024 · 22-पालघर (अ.ज.) MP' },
                      currentLang
                    )}
                  </p>
                  <h4 className="mt-1 font-display text-sm font-extrabold text-[#15191D]">
                    {t(PALGHAR_LS_2024_SUMMARY.electedCandidate, currentLang)}
                  </h4>
                  <p className="mt-2 font-mono text-lg font-extrabold text-[#126B45] tabular-nums">
                    {PALGHAR_LS_2024_SUMMARY.seedVotesFormatted}
                  </p>
                  <p className="text-[11px] text-[#455059] leading-snug">
                    {t(
                      {
                        mr: `विजयी मताधिक्य: +${PALGHAR_LS_2024_SUMMARY.seedVictoryMarginFormatted} मते`,
                        en: `Winning margin: +${PALGHAR_LS_2024_SUMMARY.seedVictoryMarginFormatted} votes`,
                        hi: `विजयी अंतर: +${PALGHAR_LS_2024_SUMMARY.seedVictoryMarginFormatted} मत`
                      },
                      currentLang
                    )}
                  </p>
                </div>
                <a
                  href="https://results.eci.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#126B45] hover:text-[#B8520A] pt-1"
                >
                  <span>ECI Results</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </article>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================
          BJP ELECTED CORPORATORS ROSTER (43 VVCMC CORPORATORS)
         ================================================================ */}
      <div
        id="home-corporator-roster"
        className="bjp-glass-card rounded-3xl p-5 sm:p-7 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#E6DFD3]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#126B45] inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {t(
                  {
                    mr: 'वसई–विरार शहर महानगरपालिका · २०२६ निवडणूक यादी',
                    en: 'VVCMC 2026 Municipal Roster · 43 BJP Corporators',
                    hi: 'VVCMC 2026 नगर निगम सूची · 43 भाजपा पार्षद'
                  },
                  currentLang
                )}
              </span>
            </p>
            <h3 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#15191D]">
              {t(
                {
                  mr: 'भाजप निर्वाचित नगरसेवक निर्देशिका (४३)',
                  en: 'BJP Elected Corporators Directory (43)',
                  hi: 'भाजपा निर्वाचित पार्षद निर्देशिका (43)'
                },
                currentLang
              )}
            </h3>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-[#58626B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              data-testid="corporator-roster-search"
              aria-label={t(
                {
                  mr: 'नगरसेवक नाव, प्रभाग किंवा जागा शोधा',
                  en: 'Search corporator name, ward, or seat ID',
                  hi: 'पार्षद का नाम, वार्ड या सीट खोजें'
                },
                currentLang
              )}
              placeholder={t(
                {
                  mr: 'नाव, प्रभाग 11, जागा 15A शोधा...',
                  en: 'Search name, Ward 11, Seat 15A...',
                  hi: 'नाम, वार्ड 11, सीट 15A खोजें...'
                },
                currentLang
              )}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#DDD5C7] text-sm text-[#15191D] placeholder:text-[#78828B] focus:outline-none focus:border-[#126B45]"
            />
          </div>
        </div>

        {/* Admin Ward Filter Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by Admin Ward">
            {ADMIN_WARD_CODES.map((code) => {
              const active = wardFilter === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setWardFilter(code);
                    setShowAllRoster(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer min-h-[34px] ${
                    active
                      ? 'bg-[#126B45] text-[#FFFDF8] border-[#126B45]'
                      : 'bg-[#FFFDF8] text-[#3B444B] border-[#E6DFD3] hover:border-[#126B45]'
                  }`}
                >
                  {code === 'all'
                    ? t({ mr: 'सर्व प्रभाग (४३)', en: 'All Wards (43)', hi: 'सभी वार्ड (43)' }, currentLang)
                    : `${t({ mr: 'प्रभाग', en: 'Ward', hi: 'वार्ड' }, currentLang)} ${code}`}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-xs font-semibold text-[#58626B]">
            {filteredCorporators.length}{' '}
            {t({ mr: 'नगरसेवक', en: 'corporators shown', hi: 'पार्षद' }, currentLang)}
          </span>
        </div>

        {/* Live Scroll Progress Ribbon for Ward Member Roster */}
        <div className="space-y-2">
          <div className="h-[3px] w-full rounded-full bg-[#EBE4D8] overflow-hidden" aria-hidden="true">
            <motion.div
              data-testid="roster-scroll-progress"
              style={{ scaleX: prefersReducedMotion ? 1 : smoothRosterProgress, transformOrigin: '0% 50%' }}
              className="h-full w-full bg-gradient-to-r from-[#CC4900] via-[#FF9933] to-[#094F2D]"
            />
          </div>

          {/* Smooth Scroll-Animated Ward Member / Corporator Grid */}
          <div
            ref={rosterScrollRef}
            data-testid="corporator-roster-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1 nagarsevak-scroll-area"
          >
            {visibleCorporators.map((corp, idx) => (
              <motion.div
                key={corp.seat}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ root: rosterScrollRef, once: false, amount: 0.15 }}
                transition={{
                  duration: 0.32,
                  delay: Math.min(idx % 6, 5) * 0.035,
                  ease: [0.22, 1, 0.36, 1]
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E6DFD3] hover:border-[#CC4900]/55 hover:shadow-[0_10px_22px_-16px_rgba(21,25,29,0.2)] transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[#15191D] truncate">
                    {t(corp.localizedName, currentLang)}
                  </p>
                  <p className="mt-0.5 text-xs text-[#58626B]">
                    {t({ mr: 'प्रशासकीय प्रभाग', en: 'Admin Ward', hi: 'प्रशासनिक वार्ड' }, currentLang)}{' '}
                    <span className="font-bold text-[#126B45]">{corp.adminWard}</span> ·{' '}
                    {t({ mr: 'प्रभाग क्र.', en: 'Ward', hi: 'वार्ड' }, currentLang)} {corp.wardNumber}
                  </p>
                </div>
                <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#FFF4E8] border border-[#FF9933]/35 text-[#B8520A] shrink-0">
                  {corp.seat}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="pt-3 border-t border-[#E6DFD3] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#58626B]">
            <ShieldCheck className="w-4 h-4 text-[#126B45] shrink-0" aria-hidden="true" />
            <span>
              {t(
                {
                  mr: 'स्रोत: महाराष्ट्र राज्य निवडणूक आयोग (SEC) व VVCMC २०२६ अभिलेख',
                  en: 'Source: Maharashtra SEC & VVCMC 2026 Records',
                  hi: 'स्रोत: महाराष्ट्र राज्य निर्वाचन आयोग (SEC) एवं VVCMC 2026 अभिलेख'
                },
                currentLang
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {filteredCorporators.length > 12 && (
              <button
                type="button"
                onClick={() => setShowAllRoster((prev) => !prev)}
                className="bjp-btn-secondary text-xs min-h-[38px] px-3.5"
              >
                {showAllRoster
                  ? t({ mr: 'कमी पहा', en: 'Show Top 12', hi: 'कम दिखाएं' }, currentLang)
                  : t(
                      {
                        mr: `सर्व ${filteredCorporators.length} नगरसेवक पहा`,
                        en: `Show All ${filteredCorporators.length}`,
                        hi: `सभी ${filteredCorporators.length} देखें`
                      },
                      currentLang
                    )}
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('elections', 'nagarsevaks', 'home-elections')}
              className="bjp-btn-forest text-xs min-h-[38px] px-4"
            >
              <span>
                {t(
                  {
                    mr: 'संपूर्ण निवडणूक अभिलेख',
                    en: 'Explore Complete Election Records',
                    hi: 'संपूर्ण चुनाव अभिलेख'
                  },
                  currentLang
                )}
              </span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
