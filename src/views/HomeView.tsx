import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Calendar,
  ExternalLink,
  Landmark,
  MapPin,
  Phone,
  ShieldCheck,
  Users
} from 'lucide-react';
import { Hero } from '../components/Hero';
import { Whistle3DCanvas } from '../components/three/Whistle3DCanvas';
import { DiscoverVasaiVirarExplorer } from '../components/explore/DiscoverVasaiVirarExplorer';
import { NagarsevakDirectory } from '../components/leadership/NagarsevakDirectory';
import { LeaderPortraitFrame } from '../components/leadership/LeaderPortraitFrame';
import { BvaMembershipSection } from '../components/membership/BvaMembershipSection';
import { BvaVideoGallery } from '../components/media/BvaVideoGallery';
import { SectionHeader } from '../components/common/SectionHeader';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';
import { EditorialAttributionLine, ProjectStatusTag } from '../components/common/SourceAttribution';
import { Lang, RouteId, t } from '../data/dossier/types';
import { HISTORICAL_TIMELINE, PARTY_IDENTITY } from '../data/dossier/partyAndHistory';
import {
  PRINCIPAL_LEADERS,
  VASAI_VIRAR_DISTRICT_COMMITTEE
} from '../data/dossier/leadersDossier';
import { DEVELOPMENT_PROJECTS } from '../data/dossier/developmentDossier';
import {
  PALGHAR_ASSEMBLY_2024_RESULTS,
  PALGHAR_LS_2024_SUMMARY,
  VVCMC_2026_RESULT_SUMMARY
} from '../data/dossier/visionAndElections';
import { GOVERNMENT_SCHEMES, GOVERNMENT_SCHEMES_DISCLAIMER } from '../data/dossier/workDossier';
import {
  IMPORTANT_DATES_CALENDAR,
  PALGHAR_EIGHT_TALUKAS
} from '../data/dossier/newsMediaLocalities';
import {
  FEATURED_JANSAMPARK_OFFICE,
  PUBLIC_CIVIC_HELPLINES
} from '../data/dossier/jansamparkOffices';

gsap.registerPlugin(ScrollTrigger);

interface HomeViewProps {
  currentLang: Lang;
  onNavigate: (route: RouteId, subTab?: string, sourceSectionId?: string) => void;
  onJumpToNagarsevakRoster?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ currentLang, onNavigate }) => {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.bva-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true
            }
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const kpiCards = [
    {
      value: '1',
      year: 'June 2024',
      label: { mr: 'पालघर लोकसभा खासदार', en: 'Palghar Lok Sabha MP', hi: 'पालघर लोकसभा सांसद' },
      source: 'ECI 2024 · Dr. Hemant Savara',
      route: 'elections' as RouteId
    },
    {
      value: '3 / 6',
      year: 'Nov 2024',
      label: { mr: 'पालघर जिल्ह्यातील भाजप आमदार', en: 'BJP MLAs in Palghar District', hi: 'पालघर जिले में भाजपा विधायक' },
      source: 'ECI 2024 · Vasai, Nalasopara, Vikramgad',
      route: 'leadership' as RouteId
    },
    {
      value: '43',
      year: 'Jan 2026',
      label: { mr: 'VVCMC भाजप नगरसेवक', en: 'BJP VVCMC Corporators', hi: 'VVCMC भाजपा नगरसेवक' },
      source: 'SEC Jan 2026 · 37.39% Seat Share',
      route: 'elections' as RouteId
    },
    {
      value: '29',
      year: 'VVCMC',
      label: { mr: 'महापालिका निवडणूक प्रभाग', en: 'Electoral Wards (VVCMC)', hi: 'नगर निगम चुनावी प्रभाग' },
      source: 'vs. 9 Admin Wards (A–I)',
      route: 'elections' as RouteId
    },
    {
      value: '115',
      year: 'Jan 2026',
      label: { mr: 'एकूण VVCMC महापालिका जागा', en: 'Total VVCMC Municipal Seats', hi: 'कुल VVCMC नगर निगम सीटें' },
      source: 'Majority Threshold: 58 Seats',
      route: 'elections' as RouteId
    },
    {
      value: '2',
      year: 'Org Units',
      label: { mr: 'स्वतंत्र संघटनात्मक जिल्हे', en: 'Separate Org. Districts', hi: 'पृथक संगठनात्मक जिले' },
      source: 'BJP Vasai-Virar & BJP Palghar',
      route: 'leadership' as RouteId
    },
    {
      value: '8',
      year: 'District',
      label: { mr: 'पालघर जिल्ह्यातील तालुके', en: 'Palghar District Talukas', hi: 'पालघर जिले की तहसीलें' },
      source: 'palghar.gov.in',
      route: 'explore' as RouteId
    }
  ];

  const featuredLeaders = PRINCIPAL_LEADERS.slice(0, 4);
  const featuredTimeline = HISTORICAL_TIMELINE.filter((m) =>
    ['bjs-1951', 'bjp-1980', 'palghar-ls-2024', 'maha-assembly-2024', 'vvcmc-2026'].includes(m.id)
  );
  const featuredSchemes = GOVERNMENT_SCHEMES.slice(0, 6);

  return (
    <div ref={rootRef} className="w-full bg-transparent">
      {/* 1. HERO: BJP Vasai Virar Palghar with Real User-Provided Leadership Portraits */}
      <Hero
        currentLang={currentLang}
        onExploreLeadership={() => onNavigate('leadership', undefined, 'hero')}
        onExploreElections={() => onNavigate('elections', undefined, 'hero')}
        onExploreRegion={() => onNavigate('explore', undefined, 'hero')}
        onExploreHistory={() => onNavigate('about', undefined, 'hero')}
      />

      {/* 2. ABOUT BJP VASAI VIRAR PALGHAR + 3D LOTUS + 7 FACTUAL KPI CARDS */}
      <section
        id="about"
        className="bva-section bg-[#FAF9F5]/85 border-b border-[#E5E7EB]"
      >
        <AmbientMotionBackdrop variant="warm" />
        <div className="bva-container relative z-10 space-y-8">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'पक्षाची ओळख व प्रादेशिक वास्तव'
                : currentLang === 'hi'
                ? 'पार्टी परिचय एवं क्षेत्रीय अभिलेख'
                : 'PARTY IDENTITY & REGIONAL FACT SUMMARY'
            }
            title={t(PARTY_IDENTITY.fullName, currentLang)}
            summary={t(PARTY_IDENTITY.introParagraph, currentLang)}
          />

          <div className="bva-reveal grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            {/* Interactive 3D BJP Lotus */}
            <div className="lg:col-span-5 rounded-3xl border border-[#FF6B00]/22 bg-white shadow-sm overflow-hidden">
              <div className="h-[290px] sm:h-[320px] w-full flex items-center justify-center bg-gradient-to-b from-[#FFF7ED] via-[#FAF9F5] to-[#ECFDF5]/60">
                <Whistle3DCanvas lang={currentLang} variant="about" className="!w-[260px] !h-[260px] sm:!w-[300px] sm:!h-[300px]" />
              </div>
              <div className="px-5 py-3.5 border-t border-[#E5E7EB] bg-[#FAF9F5] flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#B44300] font-marathi">
                  {t(PARTY_IDENTITY.symbol, currentLang)}
                </span>
                <span className="font-mono text-[11px] text-[#64748B]">
                  {t(PARTY_IDENTITY.registrationDate, currentLang)}
                </span>
              </div>
            </div>

            {/* Institutional Facts & Dual-District Clarity */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PARTY_IDENTITY.historicalDistinctions.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-2 shadow-2xs"
                  >
                    <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0E6B45]">
                      0{idx + 1} · {currentLang === 'mr' ? 'संघटनात्मक स्पष्टता' : 'Structural Clarity'}
                    </p>
                    <h3 className="text-base font-black text-[#111827] font-marathi leading-snug">
                      {t(item.title, currentLang)}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#374151] leading-relaxed font-marathi">
                      {t(item.body, currentLang)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-[#FF6B00]/30 bg-[#FFF7ED] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs text-[#1E293B]">
                  <ShieldCheck className="w-4 h-4 text-[#B44300] shrink-0 mt-0.5" />
                  <p className="leading-relaxed font-marathi">
                    {t(PARTY_IDENTITY.conceptDisclosure, currentLang)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('about', undefined, 'about')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  <span>
                    {currentLang === 'mr'
                      ? 'इतिहास व स्थापना पहा'
                      : currentLang === 'hi'
                      ? 'इतिहास व स्थापना देखें'
                      : 'About & History'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 7 Factual Regional KPI Cards */}
          <div
            data-testid="home-kpi-strip"
            className="bva-reveal grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3"
          >
            {kpiCards.map((kpi, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onNavigate(kpi.route, undefined, 'about')}
                className="text-left rounded-2xl bg-white hover:bg-[#FFF7ED] border border-[#E5E7EB] hover:border-[#FF6B00]/55 p-4 flex flex-col justify-between gap-2 transition-all cursor-pointer shadow-2xs"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-mono font-bold uppercase text-[#0E6B45]">
                    {kpi.year}
                  </span>
                </div>
                <div>
                  <p className="text-2xl sm:text-[26px] font-black text-[#FF6B00] font-display tabular-nums leading-none">
                    {kpi.value}
                  </p>
                  <p className="mt-1.5 text-xs font-extrabold text-[#111827] font-marathi leading-snug">
                    {t(kpi.label, currentLang)}
                  </p>
                </div>
                <p className="text-[10px] text-[#64748B] font-mono leading-tight border-t border-[#F1F5F9] pt-1.5">
                  {kpi.source}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. REGIONAL LEADERSHIP & DUAL-DISTRICT ORGANISATION */}
      <section
        id="leadership"
        className="bva-section bg-white border-b border-[#E5E7EB]"
      >
        <div className="bva-container space-y-8">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'प्रादेशिक नेतृत्व व दोन स्वतंत्र संघटनात्मक जिल्हे'
                : currentLang === 'hi'
                ? 'क्षेत्रीय नेतृत्व एवं दो पृथक जिला संगठन'
                : 'REGIONAL LEADERSHIP & DUAL-DISTRICT ORGANISATION'
            }
            title={
              currentLang === 'mr'
                ? 'पालघर खासदार, आमदार व जिल्हाध्यक्ष'
                : currentLang === 'hi'
                ? 'पालघर सांसद, विधायक एवं जिला अध्यक्ष'
                : 'Elected Representatives & District Presidents'
            }
            summary={
              currentLang === 'mr'
                ? 'पालघर जिल्ह्याचे खासदार डॉ. हेमंत सावरा, तीन भाजप आमदार, भाजप वसई–विरार जिल्हा कार्यकारिणी (२२ सदस्य) व स्वतंत्र भाजप पालघर जिल्हा संघटना.'
                : currentLang === 'hi'
                ? 'पालघर सांसद डॉ. हेमंत सावरा, तीन भाजपा विधायक, भाजपा वसई–विरार जिला कार्यकारिणी (22 सदस्य) एवं स्वतंत्र भाजपा पालघर जिला संगठन।'
                : 'MP Dr. Hemant Savara, three Palghar district MLAs, BJP Vasai-Virar District Executive (22 members, 13 Aug 2025) and separate BJP Palghar District organisation.'
            }
          />

          <div className="bva-reveal grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredLeaders.map((leader) => (
              <article
                key={leader.id}
                className="group rounded-2xl border border-[#E5E7EB] hover:border-[#FF6B00]/55 bg-white overflow-hidden flex flex-col justify-between shadow-2xs transition-all"
              >
                <div>
                  <LeaderPortraitFrame
                    leaderId={leader.id}
                    src={leader.portraitSrc}
                    alt={t(leader.name, currentLang)}
                    kicker={leader.constituency ? t(leader.constituency, currentLang) : undefined}
                    title={t(leader.name, currentLang)}
                    heightClass="h-64"
                    pendingLabel={
                      currentLang === 'mr'
                        ? 'अधिकृत छायाचित्र प्रलंबित'
                        : currentLang === 'hi'
                        ? 'आधिकारिक चित्र प्रतीक्षित'
                        : 'Official Portrait Pending'
                    }
                  />
                  <div className="p-4 space-y-2">
                    <p className="text-xs font-extrabold text-[#B44300] font-marathi">
                      {t(leader.designation, currentLang)}
                    </p>
                    <p className="text-xs text-[#374151] leading-relaxed line-clamp-3 font-marathi">
                      {t(leader.summary, currentLang)}
                    </p>
                  </div>
                </div>
                <div className="px-4 py-3 border-t border-[#F1F5F9] bg-[#FAF9F5]">
                  <button
                    type="button"
                    onClick={() => onNavigate('leadership', leader.id, 'leadership')}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B44300] hover:text-[#111827] cursor-pointer"
                  >
                    <span>
                      {currentLang === 'mr'
                        ? 'संपूर्ण परिचय पहा'
                        : currentLang === 'hi'
                        ? 'पूर्ण प्रोफ़ाइल देखें'
                        : 'View Full Profile'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Dual-District Separation Spotlight */}
          <div className="bva-reveal grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-[#FF6B00]/30 bg-[#FFF7ED]/70 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#B44300]">
                  ORGANISATIONAL DISTRICT 1 · 13 AUG 2025
                </span>
                <h3 className="text-xl font-black text-[#111827] font-marathi">
                  {currentLang === 'mr'
                    ? 'भाजप वसई–विरार जिल्हा कार्यकारिणी'
                    : currentLang === 'hi'
                    ? 'भाजपा वसई–विरार जिला कार्यकारिणी'
                    : 'BJP Vasai-Virar District Executive'}
                </h3>
                <p className="text-xs sm:text-sm text-[#374151] leading-relaxed font-marathi">
                  {currentLang === 'mr'
                    ? `अध्यक्ष: प्रज्ञा कमलाकर पाटील · ${VASAI_VIRAR_DISTRICT_COMMITTEE.length} सदस्यांची कार्यकारिणी (१ अध्यक्ष, ८ उपाध्यक्ष, ३ सरचिटणीस, ९ चिटणीस, १ कोषाध्यक्ष).`
                    : currentLang === 'hi'
                    ? `अध्यक्ष: प्रज्ञा कमलाकर पाटिल · ${VASAI_VIRAR_DISTRICT_COMMITTEE.length} सदस्यीय कार्यकारिणी।`
                    : `President: Pragya Kamlakar Patil · ${VASAI_VIRAR_DISTRICT_COMMITTEE.length}-member committee (1 President, 8 VPs, 3 General Secretaries, 9 Secretaries, 1 Treasurer).`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('leadership', 'vasai-virar-committee', 'leadership')}
                className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs font-extrabold cursor-pointer transition-colors"
              >
                <span>
                  {currentLang === 'mr' ? 'सर्व २२ पदाधिकारी पहा' : 'View All 22 Office Bearers'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#138808]/30 bg-[#ECFDF5]/60 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0E6B45]">
                  ORGANISATIONAL DISTRICT 2 · SEPARATE ENTITY
                </span>
                <h3 className="text-xl font-black text-[#111827] font-marathi">
                  {currentLang === 'mr'
                    ? 'भाजप पालघर जिल्हा कार्यकारिणी'
                    : currentLang === 'hi'
                    ? 'भाजपा पालघर जिला कार्यकारिणी'
                    : 'BJP Palghar District Executive'}
                </h3>
                <p className="text-xs sm:text-sm text-[#374151] leading-relaxed font-marathi">
                  {currentLang === 'mr'
                    ? 'अध्यक्ष: भरतसिंग राजपूत · स्वतंत्र संघटनात्मक जिल्हा. संपूर्ण कार्यकारिणी व मंडल याद्या अधिकृत जिल्हा पुष्टीपर्यंत संपादनीय स्वरूपात ठेवल्या आहेत.'
                    : currentLang === 'hi'
                    ? 'अध्यक्ष: भरतसिंह राजपूत · स्वतंत्र संगठनात्मक जिला। शेष कार्यकारिणी सूची आधिकारिक पुष्टि हेतु संपादनीय रखी गई है।'
                    : 'President: Bharatsing Rajput · Independent organisational district kept strictly separate from Vasai-Virar. Full executive & mandal slots remain editable pending confirmation.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('leadership', 'palghar-committee', 'leadership')}
                className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#138808] hover:bg-[#0E6B45] text-white text-xs font-extrabold cursor-pointer transition-colors"
              >
                <span>
                  {currentLang === 'mr' ? 'संघटनात्मक संरचना पहा' : 'View District Structure'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 43 BJP VVCMC Corporators Compact Searchable Directory */}
          <div className="bva-reveal">
            <NagarsevakDirectory
              currentLang={currentLang}
              compact={true}
              onOpenFullPage={() => onNavigate('elections', 'nagarsevaks', 'leadership')}
            />
          </div>
        </div>
      </section>

      {/* 4. ELECTIONS DASHBOARD PREVIEW (2026 VVCMC + 2024 LS & ASSEMBLY) */}
      <section
        id="elections"
        className="bva-section bg-[#FAF9F5]/85 border-b border-[#E5E7EB]"
      >
        <div className="bva-container space-y-8">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'निवडणूक नोंदी व लोकशाही जनादेश · २०२४–२०२६'
                : currentLang === 'hi'
                ? 'चुनाव अभिलेख एवं जनादेश · 2024–2026'
                : 'VERIFIED ELECTION RECORDS · 2024–2026'
            }
            title={
              currentLang === 'mr'
                ? 'लोकसभा, विधानसभा आणि VVCMC महापालिका निकाल'
                : currentLang === 'hi'
                ? 'लोकसभा, विधानसभा एवं VVCMC नगर निगम परिणाम'
                : 'Lok Sabha, Maharashtra Assembly & VVCMC Results'
            }
          />

          <div className="bva-reveal grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Jan 2026 VVCMC Municipal Result */}
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold uppercase text-[#B44300]">
                  JAN 2026 · VVCMC (115 SEATS)
                </span>
                <BarChart3 className="w-4 h-4 text-[#FF6B00]" />
              </div>
              <h3 className="text-lg font-black text-[#111827] font-marathi">
                {currentLang === 'mr'
                  ? 'वसई–विरार महानगरपालिका निकाल'
                  : 'VVCMC Municipal Corporation'}
              </h3>
              <div className="space-y-2.5">
                {VVCMC_2026_RESULT_SUMMARY.partyBreakdown.map((row) => (
                  <div key={row.party} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#111827] font-marathi">
                        {t(row.partyLocalized, currentLang)}
                      </span>
                      <span className="font-mono tabular-nums text-[#374151]">
                        {row.seats} ({row.seatSharePct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(3, row.seatSharePct)}%`,
                          backgroundColor: row.color
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-[#64748B] font-marathi">
                {t(VVCMC_2026_RESULT_SUMMARY.sourceNote, currentLang)}
              </p>
            </div>

            {/* June 2024 Palghar Lok Sabha */}
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <span className="text-[11px] font-mono font-bold uppercase text-[#0E6B45]">
                  JUNE 2024 · 22-PALGHAR (ST) LOK SABHA
                </span>
                <h3 className="text-lg font-black text-[#111827] font-marathi">
                  {t(PALGHAR_LS_2024_SUMMARY.electedCandidate, currentLang)}
                </h3>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl bg-[#FFF7ED] border border-[#FF6B00]/25 p-3">
                    <p className="text-[10px] font-mono uppercase text-[#64748B]">Votes Polled</p>
                    <p className="text-lg font-black text-[#B44300] tabular-nums">
                      {PALGHAR_LS_2024_SUMMARY.seedVotesFormatted}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#ECFDF5] border border-[#138808]/25 p-3">
                    <p className="text-[10px] font-mono uppercase text-[#64748B]">Victory Margin</p>
                    <p className="text-lg font-black text-[#0E6B45] tabular-nums">
                      +{PALGHAR_LS_2024_SUMMARY.seedVictoryMarginFormatted}
                    </p>
                  </div>
                </div>
                <p className="text-xs font-bold text-[#374151] tabular-nums">
                  {currentLang === 'mr'
                    ? `मतदान टक्केवारी: ${PALGHAR_LS_2024_SUMMARY.seedVoteSharePct}% · १८ वी लोकसभा (भाजप)`
                    : `Vote Share: ${PALGHAR_LS_2024_SUMMARY.seedVoteSharePct}% · 18th Lok Sabha (BJP)`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('elections', undefined, 'elections')}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B44300] hover:underline cursor-pointer"
              >
                <span>{currentLang === 'mr' ? 'पूर्ण निवडणूक डॅशबोर्ड पहा' : 'Open Full Elections Dashboard'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Nov 2024 Palghar District 6 Assembly Seats */}
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-6 space-y-3">
              <span className="text-[11px] font-mono font-bold uppercase text-[#B44300]">
                NOV 2024 · 6 PALGHAR ASSEMBLY SEATS
              </span>
              <h3 className="text-lg font-black text-[#111827] font-marathi">
                {currentLang === 'mr' ? 'पालघर जिल्हा विधानसभा (भाजप ३ / ६)' : 'Palghar District Assembly (BJP 3 / 6)'}
              </h3>
              <ul className="divide-y divide-[#F1F5F9] text-xs">
                {PALGHAR_ASSEMBLY_2024_RESULTS.map((row) => (
                  <li key={row.constituencyNumber} className="py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-extrabold text-[#111827] font-marathi truncate">
                        {row.constituencyNumber} · {t(row.constituencyName, currentLang)}
                      </p>
                      <p className="text-[11px] text-[#64748B] font-marathi truncate">
                        {t(row.electedMla, currentLang)}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${
                        row.isBjp
                          ? 'bg-[#FF6B00] text-white'
                          : 'bg-[#F1F5F9] text-[#475569]'
                      }`}
                    >
                      {row.party}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. HISTORICAL TIMELINE PREVIEW (1951 – JAN 2026) */}
      <section className="bva-section bg-white border-b border-[#E5E7EB]">
        <div className="bva-container space-y-7">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'ऐतिहासिक कालक्रम · १९५१ ते जानेवारी २०२६'
                : 'HISTORICAL TIMELINE · 1951 TO JAN 2026'
            }
            title={
              currentLang === 'mr'
                ? 'जनसंघ ते वसई–विरार–पालघरमधील भाजपचा प्रवास'
                : 'From Bharatiya Jana Sangh to Vasai–Virar–Palghar'
            }
          />

          <div className="bva-reveal grid grid-cols-1 md:grid-cols-5 gap-4">
            {featuredTimeline.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F5] p-4 flex flex-col justify-between gap-2"
              >
                <div className="space-y-1.5">
                  <span className="inline-block px-2 py-0.5 rounded bg-[#FF6B00]/12 text-[#B44300] font-mono text-[11px] font-extrabold">
                    {item.year}
                  </span>
                  <h3 className="text-sm font-black text-[#111827] font-marathi leading-snug">
                    {t(item.title, currentLang)}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed line-clamp-4 font-marathi">
                    {t(item.summary, currentLang)}
                  </p>
                </div>
                <p className="text-[10px] font-mono text-[#64748B]">{item.exactDate}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => onNavigate('about', undefined, 'timeline')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111827] hover:bg-[#FF6B00] text-white text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-colors"
            >
              <span>
                {currentLang === 'mr'
                  ? 'सर्व १० ऐतिहासिक टप्पे व संस्थापक परिचय पहा'
                  : 'Explore All 10 Milestones & Founders'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. REGIONAL INFRASTRUCTURE & AUTHORITY ATTRIBUTION PREVIEW */}
      <section className="bva-section bg-[#FAF9F5]/85 border-b border-[#E5E7EB]">
        <div className="bva-container space-y-7">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'प्रादेशिक पायाभूत सुविधा · अंमलबजावणी प्राधिकरणांसह'
                : 'REGIONAL INFRASTRUCTURE · WITH IMPLEMENTING AUTHORITIES'
            }
            title={
              currentLang === 'mr'
                ? 'सूर्य पाणीपुरवठा, रेल्वे चौपदरीकरण व बुलेट ट्रेन प्रकल्प'
                : 'Surya Water, Virar–Dahanu Quadrupling & HSR Corridors'
            }
          />

          <div className="bva-reveal grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {DEVELOPMENT_PROJECTS.map((proj) => (
              <article
                key={proj.id}
                className="rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#FF6B00]/50 p-5 flex flex-col justify-between gap-4 transition-all"
              >
                <div className="space-y-2.5">
                  <ProjectStatusTag status={proj.projectStatus} lang={currentLang} />
                  <h3 className="text-base font-black text-[#111827] font-marathi leading-snug">
                    {t(proj.title, currentLang)}
                  </h3>
                  <p className="text-xs text-[#374151] leading-relaxed line-clamp-3 font-marathi">
                    {t(proj.shortSummary, currentLang)}
                  </p>
                  <p className="text-[11px] font-bold text-[#0E6B45] flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t(proj.implementingAuthority, currentLang)}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('development', proj.id, 'development')}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B44300] hover:underline cursor-pointer"
                >
                  <span>{currentLang === 'mr' ? 'प्रकल्प तपशील पहा' : 'View Project Record'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. GOVERNMENT SCHEMES DIRECTORY PREVIEW */}
      <section className="bva-section bg-white border-b border-[#E5E7EB]">
        <div className="bva-container space-y-7">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'केंद्र व महाराष्ट्र शासन कल्याणकारी योजना · १४ योजना'
                : 'CENTRAL & MAHARASHTRA GOVERNMENT SCHEMES · 14 PROGRAMMES'
            }
            title={
              currentLang === 'mr'
                ? 'नागरिकांसाठी अधिकृत शासकीय योजना मार्गदर्शिका'
                : 'Public Government Schemes Reference Directory'
            }
            summary={t(GOVERNMENT_SCHEMES_DISCLAIMER, currentLang)}
          />

          <div className="bva-reveal grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredSchemes.map((scheme) => (
              <div
                key={scheme.id}
                className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F5] p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                      scheme.level === 'central'
                        ? 'bg-[#FF6B00]/12 text-[#B44300]'
                        : 'bg-[#138808]/12 text-[#0E6B45]'
                    }`}
                  >
                    {scheme.level === 'central' ? 'Central Govt.' : 'Govt. of Maharashtra'}
                  </span>
                  <h3 className="text-base font-black text-[#111827] font-marathi">
                    {t(scheme.name, currentLang)}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed line-clamp-2 font-marathi">
                    {t(scheme.overview, currentLang)}
                  </p>
                </div>
                {scheme.officialUrl ? (
                  <a
                    href={scheme.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-[#B44300] hover:underline"
                  >
                    <span>{currentLang === 'mr' ? 'अधिकृत शासकीय पोर्टल' : 'Official Government Portal'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-[11px] font-mono text-[#64748B]">
                    {t(scheme.department, currentLang)}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => onNavigate('work', undefined, 'schemes')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-colors"
            >
              <span>
                {currentLang === 'mr'
                  ? 'सर्व १४ शासकीय योजना व जनउपक्रम पहा'
                  : 'Open All 14 Government Schemes & Initiatives'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 8. REGIONAL VIDEO GALLERY (4 Research Links + 2 Reserved Slots) */}
      <BvaVideoGallery
        currentLang={currentLang}
        variant="homepage"
        onOpenMediaPage={() => onNavigate('media', undefined, 'home-videos')}
      />

      {/* 9. EXPLORE VASAI-VIRAR-PALGHAR (63 Destinations + 8 Palghar Talukas + Google Maps) */}
      <section
        id="explore-vasai-virar"
        className="bva-section bg-white border-y border-[#E5E7EB]"
      >
        <div className="bva-container space-y-6">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'वसई–विरार–पालघर दर्शन · ६३ स्थळे व ८ तालुके'
                : 'EXPLORE VASAI–VIRAR–PALGHAR · 63 DESTINATIONS & 8 TALUKAS'
            }
            title={
              currentLang === 'mr'
                ? 'ऐतिहासिक किल्ले, मंदिरे, समुद्रकिनारे आणि पालघर जिल्हा'
                : 'Heritage Forts, Temples, Beaches & Palghar District'
            }
          />
          <div className="flex flex-wrap items-center justify-center gap-2 pb-2">
            {PALGHAR_EIGHT_TALUKAS.map((taluka, idx) => (
              <span
                key={idx}
                className="px-3 py-1 rounded-lg bg-[#FAF9F5] border border-[#E5E7EB] text-xs font-bold text-[#1E293B] font-marathi"
              >
                {t(taluka, currentLang)}
              </span>
            ))}
          </div>
          <DiscoverVasaiVirarExplorer
            currentLang={currentLang}
            mode="embedded"
            onOpenFullPage={() => onNavigate('explore', undefined, 'explore-vasai-virar')}
          />
        </div>
      </section>

      {/* 10. COMMEMORATIVE DATES CALENDAR PREVIEW */}
      <section className="bva-section bg-[#FAF9F5]/85 border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'वार्षिक स्मृती व राष्ट्रीय दिनदर्शिका · ११ प्रमुख दिवस'
                : 'ANNUAL COMMEMORATIVE & NATIONAL OBSERVANCES'
            }
            title={
              currentLang === 'mr'
                ? 'महत्त्वाचे पक्षीय व राष्ट्रीय दिन'
                : 'Important Annual Commemorative Dates'
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {IMPORTANT_DATES_CALENDAR.slice(0, 8).map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-white border border-[#E5E7EB] p-4 flex items-start gap-3"
              >
                <Calendar className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-mono font-extrabold text-[#B44300]">
                    {t(item.dateLabel, currentLang)}
                  </p>
                  <p className="text-xs font-bold text-[#111827] font-marathi mt-0.5 leading-snug">
                    {t(item.occasion, currentLang)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => onNavigate('news', undefined, 'calendar')}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B44300] hover:underline cursor-pointer"
            >
              <span>
                {currentLang === 'mr'
                  ? 'सर्व ११ दिवस व वृत्तसंग्रह पहा'
                  : 'View All 11 Observances & Newsroom'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 11. SAMPLE MEMBERSHIP PREVIEW & OFFICIAL BJP.ORG LINK */}
      <BvaMembershipSection currentLang={currentLang} />

      {/* 12. JANSAMPARK OFFICE & PUBLIC CIVIC HELPLINES SPOTLIGHT */}
      <section className="bva-section bg-white border-t border-[#E5E7EB]">
        <div className="bva-container grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-3xl border border-[#FF6B00]/28 bg-[#FAF9F5] p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#B44300] uppercase">
                <MapPin className="w-4 h-4 text-[#FF6B00]" />
                <span>{t(FEATURED_JANSAMPARK_OFFICE.officeType, currentLang)}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-[#111827] font-marathi">
                {t(FEATURED_JANSAMPARK_OFFICE.name, currentLang)}
              </h3>
              <p className="text-sm text-[#374151] leading-relaxed font-marathi">
                {t(FEATURED_JANSAMPARK_OFFICE.address, currentLang)}
              </p>
              <p className="text-xs font-bold text-[#0E6B45]">
                {t(FEATURED_JANSAMPARK_OFFICE.phoneNote, currentLang)}
              </p>
              <EditorialAttributionLine status="verified" lang={currentLang} extra="Inaugurated 16 June 2025" />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={FEATURED_JANSAMPARK_OFFICE.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs font-extrabold transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Google Maps</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('jansampark-karyalay', undefined, 'home-office')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#FFF7ED] text-[#111827] border border-[#E5E7EB] text-xs font-extrabold cursor-pointer transition-colors"
              >
                <span>
                  {currentLang === 'mr'
                    ? 'सर्व जनसंपर्क कार्यालये व नकाशा'
                    : 'All Offices & Directory'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-[#138808]/28 bg-[#F0FDF4]/55 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#0E6B45] uppercase">
              <Phone className="w-4 h-4 text-[#138808]" />
              <span>
                {currentLang === 'mr'
                  ? 'सार्वजनिक नागरी व आपत्कालीन हेल्पलाइन (स्वतंत्र)'
                  : 'PUBLIC CIVIC & EMERGENCY HELPLINES (SEPARATE)'}
              </span>
            </div>
            <ul className="divide-y divide-[#138808]/15 text-xs">
              {PUBLIC_CIVIC_HELPLINES.map((h) => (
                <li key={h.id} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="font-semibold text-[#111827] font-marathi">
                    {t(h.department, currentLang)}
                  </span>
                  <span className="font-mono font-black text-[#0E6B45] shrink-0 tabular-nums">
                    {h.contact}
                  </span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onNavigate('contact', undefined, 'home-helplines')}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0E6B45] hover:underline cursor-pointer"
            >
              <span>
                {currentLang === 'mr'
                  ? 'अधिकृत पोर्टल्स, कायदेशीर माहिती व FAQ पहा'
                  : 'Official Portals, Legal & FAQ'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
