import React, { useState } from 'react';
import { ArrowRight, BookOpen, ExternalLink, Landmark, ShieldCheck } from 'lucide-react';
import { Whistle3DCanvas } from '../components/three/Whistle3DCanvas';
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

interface AboutHistoryViewProps {
  currentLang: Lang;
  onNavigate: (route: RouteId) => void;
}

export const AboutHistoryView: React.FC<AboutHistoryViewProps> = ({ currentLang, onNavigate }) => {
  const [eraFilter, setEraFilter] = useState<'all' | TimelineMilestone['era']>('all');

  const filteredTimeline =
    eraFilter === 'all'
      ? HISTORICAL_TIMELINE
      : HISTORICAL_TIMELINE.filter((m) => m.era === eraFilter);

  const eraTabs: { id: 'all' | TimelineMilestone['era']; label: { mr: string; en: string; hi: string } }[] = [
    { id: 'all', label: { mr: 'संपूर्ण प्रवास (१० टप्पे)', en: 'Full Journey (10)', hi: 'संपूर्ण यात्रा (10)' } },
    { id: 'pre-registration', label: { mr: '१९५१–१९७७ (जनसंघ)', en: '1951–1977 (Jana Sangh)', hi: '1951–1977 (जनसंघ)' } },
    { id: 'formation', label: { mr: '१९८०–२०१९ (स्थापना व विस्तार)', en: '1980–2019 (BJP Growth)', hi: '1980–2019 (भाजपा विस्तार)' } },
    { id: 'recent', label: { mr: '२०२४–२०२६ (पालघर व VVCMC)', en: '2024–2026 (Palghar & VVCMC)', hi: '2024–2026 (पालघर व VVCMC)' } }
  ];

  return (
    <div className="w-full bg-white/60">
      {/* Banner */}
      <section className="relative overflow-hidden bg-[#FAF9F5] text-[#111827] bva-section border-b border-[#E5E7EB]">
        <AmbientMotionBackdrop variant="warm" />
        <div className="bva-container relative z-10">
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

      {/* Party Identity + 3D Lotus Emblem */}
      <section className="bva-section border-b border-[#E5E7EB] bg-white">
        <div className="bva-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-black text-[#111827] font-marathi">
              {currentLang === 'mr'
                ? 'पक्ष ओळख व घोषित तत्त्वे'
                : currentLang === 'hi'
                ? 'पार्टी परिचय एवं घोषित सिद्धांत'
                : 'Party Identity & Stated Principles'}
            </h2>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Party Name', value: t(PARTY_IDENTITY.partyName, currentLang) },
                { label: 'Foundation Date', value: t(PARTY_IDENTITY.registrationDate, currentLang) },
                { label: 'Election Symbol', value: t(PARTY_IDENTITY.symbol, currentLang) },
                { label: 'ECI Status', value: t(PARTY_IDENTITY.registrationStatus, currentLang) },
                { label: 'Stated Philosophy', value: t(PARTY_IDENTITY.philosophy, currentLang) },
                { label: 'Regional Scope', value: t(PARTY_IDENTITY.regionAssociation, currentLang) }
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] p-4 space-y-1"
                >
                  <dt className="text-[11px] font-mono uppercase tracking-wider text-[#64748B]">
                    {item.label}
                  </dt>
                  <dd className="text-sm font-bold text-[#111827] font-marathi">{item.value}</dd>
                </div>
              ))}
            </dl>

            <div className="rounded-2xl border border-[#FF6B00]/28 bg-[#FFF7ED] p-5 space-y-2">
              <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#B44300]">
                {currentLang === 'mr' ? 'प्रस्तावित पोर्टल ओळख वाक्य' : 'PROPOSED PORTAL IDENTITY LINE'}
              </p>
              <p className="text-lg font-black text-[#111827] font-marathi">
                {t(PARTY_IDENTITY.proposedIdentityLine, currentLang)}
              </p>
              <p className="text-xs text-[#64748B] font-marathi">
                {t(PARTY_IDENTITY.proposedIdentityDisclaimer, currentLang)}
              </p>
            </div>

            <CautionNoteBox
              title={currentLang === 'mr' ? 'अस्वीकरण व पारदर्शकता' : 'Non-Official Portal Notice'}
              text={t(PARTY_IDENTITY.conceptDisclosure, currentLang)}
            />

            <SourcesDrawer sourceIds={['bjp-official', 'bjp-library', 'eci-india']} lang={currentLang} />
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl border border-[#FF6B00]/25 bg-white overflow-hidden shadow-sm">
              <div className="h-[310px] w-full flex items-center justify-center bg-gradient-to-b from-[#FFF7ED] via-[#FAF9F5] to-[#ECFDF5]/60">
                <Whistle3DCanvas lang={currentLang} variant="about" className="!w-[270px] !h-[270px]" />
              </div>
              <div className="p-4 border-t border-[#E5E7EB] bg-[#FAF9F5] text-xs text-[#374151] font-marathi">
                {currentLang === 'mr'
                  ? 'कमळ (Lotus) — भारतीय जनता पक्षाचे निवडणूक चिन्ह (3D परस्परसंवादी नमुना).'
                  : 'Lotus (Kamal) — Bharatiya Janata Party election symbol (interactive 3D model).'}
              </div>
            </div>

            {/* Party Constitution Overview */}
            <div className="rounded-2xl border border-[#138808]/28 bg-[#F0FDF4]/55 p-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#0E6B45] uppercase">
                <BookOpen className="w-4 h-4 text-[#138808]" />
                <span>{currentLang === 'mr' ? 'पक्ष घटना आढावा' : 'PARTY CONSTITUTION OVERVIEW'}</span>
              </div>
              <h3 className="text-lg font-black text-[#111827] font-marathi">
                {t(PARTY_CONSTITUTION_OVERVIEW.title, currentLang)}
              </h3>
              <p className="text-xs sm:text-sm text-[#374151] leading-relaxed font-marathi">
                {t(PARTY_CONSTITUTION_OVERVIEW.summary, currentLang)}
              </p>
              <ul className="space-y-1.5 text-xs text-[#1E293B]">
                {PARTY_CONSTITUTION_OVERVIEW.statedPillars.map((pillar, idx) => (
                  <li key={idx} className="flex items-start gap-2 font-marathi">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#138808] shrink-0 mt-0.5" />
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
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Historical Founders & Ideological Pioneers */}
      <section className="bva-section bg-[#FAF9F5] border-b border-[#E5E7EB]">
        <div className="bva-container space-y-7">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'ऐतिहासिक संस्थापक व विचारप्रवर्तक'
                : 'HISTORICAL FOUNDERS & PIONEERS'
            }
            title={
              currentLang === 'mr'
                ? 'भारतीय जनसंघ व भाजपचे संस्थापक नेते'
                : 'Founding Leaders of Bharatiya Jana Sangh & BJP'
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HISTORICAL_FOUNDERS.map((founder) => (
              <article
                key={founder.id}
                className="rounded-2xl bg-white border border-[#E5E7EB] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Landmark className="w-4 h-4 text-[#FF6B00]" />
                    <span className="text-[11px] font-mono font-bold text-[#64748B]">
                      {founder.lifespan}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-[#111827] font-marathi">
                    {t(founder.name, currentLang)}
                  </h3>
                  <p className="text-xs font-bold text-[#B44300] font-marathi">
                    {t(founder.role, currentLang)}
                  </p>
                  <p className="text-xs text-[#374151] leading-relaxed font-marathi">
                    {t(founder.summary, currentLang)}
                  </p>
                </div>
                <SourcesDrawer sourceIds={founder.sourceIds} lang={currentLang} />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 10-Milestone Historical Timeline (1951–Jan 2026) */}
      <section className="bva-section bg-white">
        <div className="bva-container space-y-7">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'ऐतिहासिक कालक्रम · १९५१–२०२६'
                : 'HISTORICAL TIMELINE · 1951–2026'
            }
            title={
              currentLang === 'mr'
                ? '१० प्रमाणित ऐतिहासिक टप्पे'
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
                      ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                      : 'bg-[#FAF9F5] text-[#111827] border-[#E5E7EB] hover:border-[#FF6B00]/50'
                  }`}
                >
                  {t(tab.label, currentLang)}
                </button>
              ))}
            </div>
          </SectionHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredTimeline.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F5] p-6 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded bg-[#FF6B00] text-white font-mono text-xs font-black">
                      {item.year}
                    </span>
                    <span className="text-[11px] font-mono text-[#64748B]">{item.exactDate}</span>
                  </div>
                  <EditorialAttributionLine status={item.contentStatus} lang={currentLang} />
                  <h3 className="text-lg font-black text-[#111827] font-marathi">
                    {t(item.title, currentLang)}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#374151] leading-relaxed font-marathi">
                    {t(item.summary, currentLang)}
                  </p>
                </div>

                <div className="space-y-2">
                  {item.relatedRoute && (
                    <button
                      type="button"
                      onClick={() => onNavigate(item.relatedRoute!)}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#B44300] hover:underline cursor-pointer"
                    >
                      <span>{currentLang === 'mr' ? 'संबंधित विभाग उघडा' : 'Open Related Section'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <SourcesDrawer sourceIds={item.sourceIds} lang={currentLang} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
