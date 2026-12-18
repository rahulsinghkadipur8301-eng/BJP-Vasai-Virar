import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, BookOpen, ExternalLink, Landmark, ShieldCheck } from 'lucide-react';
import { Lotus3D } from '../components/bjp3d/Lotus3D';
import { SectionHeader } from '../components/common/SectionHeader';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';
import {
  CautionNoteBox,
  EditorialAttributionLine,
  SourcesDrawer
} from '../components/common/SourceAttribution';
import { Lang, RouteId, TimelineMilestone, t } from '../data/dossier/types';
import {
  HISTORICAL_FOUNDERS,
  HISTORICAL_TIMELINE,
  PARTY_CONSTITUTION_OVERVIEW,
  PARTY_IDENTITY
} from '../data/dossier/partyAndHistory';
import mookerjeePortrait from '../Dr. Syama Prasad Mookerjee.png';
import upadhyayaPortrait from '../Pandit Deendayal Upadhyaya.png';
import vajpayeePortrait from '../Bharat Ratna Atal Bihari Vajpayee.png';
import advaniPortrait from '../Bharat Ratna Lal Krishna Advani.png';

interface AboutHistoryViewProps {
  currentLang: Lang;
  onNavigate: (route: RouteId) => void;
}

const FOUNDER_PORTRAIT_MAP: Record<string, string> = {
  'syama-prasad-mookerjee': mookerjeePortrait,
  'deendayal-upadhyaya': upadhyayaPortrait,
  'atal-bihari-vajpayee': vajpayeePortrait,
  'lal-krishna-advani': advaniPortrait
};

const FOUNDER_ROMAN_NUMERALS = ['I', 'II', 'III', 'IV'] as const;

export const AboutHistoryView: React.FC<AboutHistoryViewProps> = ({ currentLang, onNavigate }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [eraFilter, setEraFilter] = useState<'all' | TimelineMilestone['era']>('all');

  const filteredTimeline =
    eraFilter === 'all'
      ? HISTORICAL_TIMELINE
      : HISTORICAL_TIMELINE.filter((m) => m.era === eraFilter);

  const eraTabs: { id: 'all' | TimelineMilestone['era']; label: { mr: string; en: string; hi: string } }[] = [
    {
      id: 'all',
      label: { mr: 'संपूर्ण प्रवास (१० टप्पे)', en: 'Full Journey (10)', hi: 'संपूर्ण यात्रा (10)' }
    },
    {
      id: 'pre-registration',
      label: { mr: '१९५१ (जनसंघ)', en: '1951 (Jana Sangh)', hi: '1951 (जनसंघ)' }
    },
    {
      id: 'formation',
      label: { mr: '१९८०–२०२३ (स्थापना व जिल्हा)', en: '1980–2023 (Foundation & Palghar)', hi: '1980–2023 (स्थापना व जिला)' }
    },
    {
      id: 'assembly',
      label: { mr: '२०२४ (लोकसभा व विधानसभा)', en: '2024 (LS & Assembly)', hi: '2024 (लोकसभा व विधानसभा)' }
    },
    {
      id: 'recent',
      label: { mr: '२०२५–२०२६ (संघटन व VVCMC)', en: '2025–2026 (Organisation & VVCMC)', hi: '2025–2026 (संगठन व VVCMC)' }
    }
  ];

  const ledgerRows = [
    {
      label: { mr: 'पक्षाचे नाव', en: 'Party Name', hi: 'दल का नाम' },
      value: t(PARTY_IDENTITY.partyName, currentLang)
    },
    {
      label: { mr: 'स्थापना दिनांक', en: 'Foundation Date', hi: 'स्थापना तिथि' },
      value: t(PARTY_IDENTITY.registrationDate, currentLang)
    },
    {
      label: { mr: 'निवडणूक चिन्ह', en: 'Election Symbol', hi: 'चुनाव चिह्न' },
      value: t(PARTY_IDENTITY.symbol, currentLang)
    },
    {
      label: { mr: 'निवडणूक आयोग दर्जा', en: 'ECI Status', hi: 'निर्वाचन आयोग स्थिति' },
      value: t(PARTY_IDENTITY.registrationStatus, currentLang)
    },
    {
      label: { mr: 'घोषित विचारधारा', en: 'Stated Philosophy', hi: 'घोषित सिद्धांत' },
      value: t(PARTY_IDENTITY.philosophy, currentLang)
    },
    {
      label: { mr: 'प्रादेशिक कार्यक्षेत्र', en: 'Regional Scope', hi: 'क्षेत्रीय कार्यक्षेत्र' },
      value: t(PARTY_IDENTITY.regionAssociation, currentLang)
    }
  ];

  return (
    <div className="w-full bg-[#FAF9F5]">
      {/* Archival Masthead Banner */}
      <section className="relative overflow-hidden bg-[#FAF9F5] text-[#111827] bva-section border-b border-[#DDD5C7]">
        <AmbientMotionBackdrop variant="warm" />
        <div className="bva-container relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-[#DDD5C7] text-[11px] font-mono uppercase tracking-[0.16em] text-[#5C5346]">
            <span>
              {currentLang === 'mr'
                ? 'ऐतिहासिक दस्तऐवज · १९५१–२०२६'
                : currentLang === 'hi'
                ? 'ऐतिहासिक अभिलेख · 1951–2026'
                : 'ARCHIVAL DOSSIER · 1951–2026'}
            </span>
            <span>
              {currentLang === 'mr'
                ? 'वसई–विरार जिल्हा · पालघर जिल्हा'
                : currentLang === 'hi'
                ? 'वसई–विरार जिला · पालघर जिला'
                : 'VASAI–VIRAR · PALGHAR DISTRICTS'}
            </span>
          </div>

          <SectionHeader
            as="h1"
            eyebrow={
              currentLang === 'mr'
                ? 'पक्षाचा इतिहास व विचारधारा · १९५१–२०२६'
                : currentLang === 'hi'
                ? 'पार्टी इतिहास एवं विचारधारा · 1951–2026'
                : 'ABOUT BJP & HISTORICAL TIMELINE · 1951–2026'
            }
            title={t(PARTY_IDENTITY.fullName, currentLang)}
            summary={t(PARTY_IDENTITY.registeredSpellingNote, currentLang)}
            className="!pb-0"
          />
        </div>
      </section>

      {/* 01 · Party Identity Ledger & Interactive 3D Lotus Emblem */}
      <section className="bva-section border-b border-[#DDD5C7] bg-white">
        <div className="bva-container grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 7 Cols: Party Identity & Principles Ledger */}
          <div className="lg:col-span-7 space-y-6">
            <div className="pb-4 border-b border-[#E6DFD3]">
              <p className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#B44300]">
                01 /{' '}
                {currentLang === 'mr'
                  ? 'संघटनात्मक ओळख'
                  : currentLang === 'hi'
                  ? 'संगठनात्मक परिचय'
                  : 'PARTY IDENTITY LEDGER'}
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-black text-[#111827] font-marathi tracking-tight">
                {currentLang === 'mr'
                  ? 'पक्ष ओळख व घोषित तत्त्वे'
                  : currentLang === 'hi'
                  ? 'पार्टी परिचय एवं घोषित सिद्धांत'
                  : 'Party Identity & Stated Principles'}
              </h2>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[#E6DFD3] rounded-2xl overflow-hidden bg-[#FCFBF7]">
              {ledgerRows.map((item) => (
                <div
                  key={item.label.en}
                  className="p-4 sm:p-5 border-r border-b border-[#E6DFD3] space-y-1.5"
                >
                  <dt className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#645B4E]">
                    {t(item.label, currentLang)}
                  </dt>
                  <dd className="text-sm font-extrabold text-[#15191D] font-marathi leading-snug">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Editorial Pull-Line Callout */}
            <div className="rounded-2xl border border-[#E87722]/30 bg-[#FFF9F2] px-5 py-5 space-y-1.5">
              <p className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#B44300]">
                {currentLang === 'mr'
                  ? 'प्रस्तावित पोर्टल ओळख वाक्य'
                  : currentLang === 'hi'
                  ? 'प्रस्तावित पोर्टल परिचय वाक्य'
                  : 'PROPOSED PORTAL IDENTITY LINE'}
              </p>
              <p className="text-lg sm:text-xl font-black text-[#15191D] font-marathi">
                {t(PARTY_IDENTITY.proposedIdentityLine, currentLang)}
              </p>
              <p className="text-xs text-[#645B4E] font-marathi">
                {t(PARTY_IDENTITY.proposedIdentityDisclaimer, currentLang)}
              </p>
            </div>

            <CautionNoteBox
              title={
                currentLang === 'mr'
                  ? 'अस्वीकरण व पारदर्शकता'
                  : currentLang === 'hi'
                  ? 'गैर-आधिकारिक पोर्टल सूचना'
                  : 'Non-Official Portal Notice'
              }
              text={t(PARTY_IDENTITY.conceptDisclosure, currentLang)}
            />

            <SourcesDrawer sourceIds={['bjp-official', 'bjp-library', 'eci-india']} lang={currentLang} />
          </div>

          {/* Right 5 Cols: Interactive 3D Lotus Emblem + Party Constitution */}
          <div className="lg:col-span-5 space-y-5">
            <div data-testid="about-lotus-3d-wrap">
              <Lotus3D currentLang={currentLang} prefersReducedMotion={prefersReducedMotion} />
              <p className="mt-2 px-2 text-xs text-[#58626B] font-marathi">
                {currentLang === 'mr'
                  ? 'कमळ (Lotus) — भारतीय जनता पक्षाचे निवडणूक चिन्ह (परस्परसंवादी 3D नमुना).'
                  : currentLang === 'hi'
                  ? 'कमल (Lotus) — भारतीय जनता पार्टी का चुनाव चिह्न (इंटरैक्टिव 3D मॉडल)।'
                  : 'Lotus (Kamal) — Bharatiya Janata Party election symbol (interactive 3D model).'}
              </p>
            </div>

            {/* Party Constitution Monograph */}
            <div className="rounded-3xl border border-[#126B45]/25 bg-[#F4FAF6] p-6 space-y-3.5">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold text-[#0E6B45] uppercase tracking-[0.14em]">
                <BookOpen className="w-4 h-4 text-[#126B45]" aria-hidden="true" />
                <span>
                  {currentLang === 'mr'
                    ? 'पक्ष घटना आढावा'
                    : currentLang === 'hi'
                    ? 'दल संविधान अवलोकन'
                    : 'PARTY CONSTITUTION OVERVIEW'}
                </span>
              </div>
              <h3 className="text-lg font-black text-[#111827] font-marathi leading-snug">
                {t(PARTY_CONSTITUTION_OVERVIEW.title, currentLang)}
              </h3>
              <p className="text-xs sm:text-sm text-[#374151] leading-relaxed font-marathi">
                {t(PARTY_CONSTITUTION_OVERVIEW.summary, currentLang)}
              </p>
              <ul className="space-y-2 pt-1 text-xs text-[#1E293B]">
                {PARTY_CONSTITUTION_OVERVIEW.statedPillars.map((pillar, idx) => (
                  <li key={idx} className="flex items-start gap-2 font-marathi">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#126B45] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{t(pillar, currentLang)}</span>
                  </li>
                ))}
              </ul>
              <a
                href={PARTY_CONSTITUTION_OVERVIEW.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0E6B45] hover:underline pt-1"
              >
                <span>BJP Digital Library (library.bjp.org)</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · Historical Founders & Ideological Pioneers (Equal B&W Archival Portrait Gallery) */}
      <section className="bva-section bg-[#F7F4EE] border-b border-[#DDD5C7]">
        <div className="bva-container space-y-8">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? '०२ · ऐतिहासिक संस्थापक व विचारप्रवर्तक'
                : currentLang === 'hi'
                ? '02 · ऐतिहासिक संस्थापक एवं विचारक'
                : '02 · HISTORICAL FOUNDERS & PIONEERS'
            }
            title={
              currentLang === 'mr'
                ? 'भारतीय जनसंघ व भाजपचे संस्थापक नेते'
                : currentLang === 'hi'
                ? 'भारतीय जनसंघ एवं भाजपा के संस्थापक नेता'
                : 'Founding Leaders of Bharatiya Jana Sangh & BJP'
            }
          />

          <div
            data-testid="historical-founders-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch"
          >
            {HISTORICAL_FOUNDERS.map((founder, idx) => {
              const portraitSrc = FOUNDER_PORTRAIT_MAP[founder.id];
              const numeral = FOUNDER_ROMAN_NUMERALS[idx] || String(idx + 1);
              return (
                <motion.article
                  key={founder.id}
                  data-testid={`founder-card-${founder.id}`}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.48,
                    delay: prefersReducedMotion ? 0 : idx * 0.08,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  whileHover={prefersReducedMotion ? undefined : { y: -5 }}
                  className="group h-full flex flex-col justify-between rounded-2xl bg-white border border-[#DDD5C7] hover:border-[#C5601A]/60 shadow-[0_14px_30px_-24px_rgba(21,25,29,0.22)] hover:shadow-[0_22px_40px_-22px_rgba(180,67,0,0.22)] transition-[border-color,box-shadow] duration-200 overflow-hidden"
                >
                  <div className="flex flex-col flex-1">
                    {/* Equal-dimension Archival Black & White Portrait Frame */}
                    <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#EBE7DF] border-b border-[#E6DFD3] shrink-0">
                      {portraitSrc ? (
                        <img
                          src={portraitSrc}
                          alt={t(founder.name, currentLang)}
                          loading="eager"
                          decoding="async"
                          className="w-full h-full object-cover object-top grayscale contrast-[1.1] brightness-[0.98] transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#8C8275]">
                          <Landmark className="w-10 h-10" aria-hidden="true" />
                        </div>
                      )}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 via-black/10 to-transparent"
                      />
                      <span className="pointer-events-none absolute bottom-2.5 left-3 font-mono text-[11px] font-bold tracking-[0.18em] text-white/95 drop-shadow-xs">
                        {numeral} · {founder.lifespan}
                      </span>
                    </div>

                    {/* Equal-rhythm Editorial Caption & Bio Body */}
                    <div className="p-5 flex-1 flex flex-col space-y-2.5">
                      <h3 className="text-base font-black text-[#111827] font-marathi leading-snug min-h-[2.75rem]">
                        {t(founder.name, currentLang)}
                      </h3>
                      <p className="text-xs font-bold text-[#B44300] font-marathi leading-snug min-h-[2.5rem]">
                        {t(founder.role, currentLang)}
                      </p>
                      <p className="text-xs text-[#3F4650] leading-relaxed font-marathi pt-1 border-t border-[#F1EDE5] flex-1">
                        {t(founder.summary, currentLang)}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-4 pt-1 mt-auto">
                    <SourcesDrawer sourceIds={founder.sourceIds} lang={currentLang} />
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 03 · 10-Milestone Historical Timeline (1951–Jan 2026) */}
      <section className="bva-section bg-white">
        <div className="bva-container space-y-8">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? '०३ · ऐतिहासिक कालक्रम · १९५१–२०२६'
                : currentLang === 'hi'
                ? '03 · ऐतिहासिक कालक्रम · 1951–2026'
                : '03 · HISTORICAL TIMELINE · 1951–2026'
            }
            title={
              currentLang === 'mr'
                ? '१० प्रमाणित ऐतिहासिक टप्पे'
                : currentLang === 'hi'
                ? '10 प्रमाणित ऐतिहासिक पड़ाव'
                : 'Ten Verified Historical Milestones'
            }
          >
            <div className="flex flex-wrap justify-center gap-2">
              {eraTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEraFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors border ${
                    eraFilter === tab.id
                      ? 'bg-[#B44300] text-white border-[#B44300] shadow-xs'
                      : 'bg-[#FAF9F5] text-[#111827] border-[#DDD5C7] hover:border-[#B44300]/50'
                  }`}
                >
                  {t(tab.label, currentLang)}
                </button>
              ))}
            </div>
          </SectionHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredTimeline.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.36,
                  delay: prefersReducedMotion ? 0 : Math.min(idx * 0.04, 0.24),
                  ease: [0.22, 1, 0.36, 1]
                }}
                className="rounded-2xl border border-[#DDD5C7] bg-[#FAF9F5] p-6 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap border-b border-[#E6DFD3] pb-2.5">
                    <span className="font-mono text-sm font-black tracking-wide text-[#B44300]">
                      {item.year}
                    </span>
                    <span className="text-[11px] font-mono text-[#645B4E]">{item.exactDate}</span>
                  </div>
                  <EditorialAttributionLine status={item.contentStatus} lang={currentLang} />
                  <h3 className="text-lg font-black text-[#111827] font-marathi leading-snug">
                    {t(item.title, currentLang)}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#374151] leading-relaxed font-marathi">
                    {t(item.summary, currentLang)}
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  {item.relatedRoute && (
                    <button
                      type="button"
                      onClick={() => onNavigate(item.relatedRoute!)}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#B44300] hover:underline cursor-pointer"
                    >
                      <span>
                        {currentLang === 'mr'
                          ? 'संबंधित विभाग उघडा'
                          : currentLang === 'hi'
                          ? 'संबंधित अनुभाग खोलें'
                          : 'Open Related Section'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <SourcesDrawer sourceIds={item.sourceIds} lang={currentLang} />
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
