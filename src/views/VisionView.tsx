import React, { useMemo, useState } from 'react';
import { Compass, Filter, Landmark } from 'lucide-react';
import { SectionHeader } from '../components/common/SectionHeader';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';
import {
  CautionNoteBox,
  ProjectStatusTag,
  SourcesDrawer
} from '../components/common/SourceAttribution';
import { Lang, ProjectStatus, t } from '../data/dossier/types';
import {
  FUTURE_PROPOSALS,
  REGIONAL_VISION_TOPICS_18,
  VVCMC_BUDGET_2026_27
} from '../data/dossier/visionAndElections';
import { filterFutureProposals } from '../utils/dossierRules';

interface VisionViewProps {
  currentLang: Lang;
}

export const VisionView: React.FC<VisionViewProps> = ({ currentLang }) => {
  const [pillarFilter, setPillarFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');

  const filtered = useMemo(
    () =>
      filterFutureProposals(FUTURE_PROPOSALS, {
        pillar: pillarFilter,
        status: statusFilter
      }),
    [pillarFilter, statusFilter]
  );

  const pillars = [
    { id: 'all', label: { mr: 'सर्व विषय', en: 'All Sectors', hi: 'सभी क्षेत्र' } },
    { id: 'transport', label: { mr: 'वाहतूक व रेल्वे', en: 'Transport & Rail', hi: 'परिवहन व रेलवे' } },
    { id: 'water', label: { mr: 'पाणी सुरक्षा', en: 'Water Supply', hi: 'जल सुरक्षा' } },
    { id: 'roads', label: { mr: 'रस्ते', en: 'Roads', hi: 'सड़क' } },
    { id: 'healthcare', label: { mr: 'आरोग्य', en: 'Healthcare', hi: 'स्वास्थ्य' } },
    { id: 'drainage', label: { mr: 'पाणी निचरा', en: 'Drainage', hi: 'जल निकासी' } },
    { id: 'environment', label: { mr: 'पर्यावरण', en: 'Environment', hi: 'पर्यावरण' } },
    { id: 'education', label: { mr: 'शिक्षण', en: 'Education', hi: 'शिक्षा' } },
    { id: 'urban', label: { mr: 'शहरी नियोजन', en: 'Urban Planning', hi: 'शहरी नियोजन' } }
  ];

  const statuses: { id: ProjectStatus | 'all'; label: string }[] = [
    { id: 'all', label: 'All Statuses' },
    { id: 'under-construction', label: 'UNDER CONSTRUCTION' },
    { id: 'announced', label: 'ANNOUNCED' },
    { id: 'proposed', label: 'PROPOSED' },
    { id: 'unknown', label: 'PENDING VERIFICATION' }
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
                ? 'प्रादेशिक दृष्टी व नियोजन विषय · १८ विकास क्षेत्रे'
                : currentLang === 'hi'
                ? 'क्षेत्रीय दृष्टिकोण एवं नियोजन विषय · 18 विकास क्षेत्र'
                : 'REGIONAL VISION & PLANNING TOPICS · 18 DEVELOPMENT SECTORS'
            }
            title={
              currentLang === 'mr'
                ? 'वसई–विरार–पालघर प्रादेशिक नियोजन आराखडा'
                : currentLang === 'hi'
                ? 'वसई–विरार–पालघर क्षेत्रीय विकास नियोजन विषय'
                : 'Vasai–Virar–Palghar Regional Planning Priorities'
            }
            summary={t(VVCMC_BUDGET_2026_27.sourceNote, currentLang)}
            className="!pb-0"
          />
        </div>
      </section>

      {/* Neutral Sankalp Patra Pending Banner (Zero Fabricated Promises or Budgets) */}
      <section className="bg-white bva-section border-b border-[#E5E7EB]">
        <div className="bva-container">
          <div className="rounded-2xl bg-[#FFF7ED] border border-[#FF6B00]/30 p-6 sm:p-8 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#B44300] uppercase">
              <Landmark className="w-4 h-4 text-[#FF6B00]" />
              <span>{VVCMC_BUDGET_2026_27.financialYear}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#111827] font-marathi">
              {t(VVCMC_BUDGET_2026_27.totalLabel, currentLang)}
            </h2>
            <p className="text-sm text-[#374151] font-marathi leading-relaxed">
              {t(VVCMC_BUDGET_2026_27.constructionLabel, currentLang)}
            </p>
            <CautionNoteBox text={t(VVCMC_BUDGET_2026_27.sourceNote, currentLang)} />
            <SourcesDrawer sourceIds={VVCMC_BUDGET_2026_27.sourceIds} lang={currentLang} />
          </div>
        </div>
      </section>

      {/* 18 Factual Regional Vision & Planning Topics */}
      <section className="bva-section bg-[#FAF9F5] border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? '१८ प्रादेशिक विकास नियोजन विषय'
                : '18 FACTUAL REGIONAL PLANNING TOPICS'
            }
            title={
              currentLang === 'mr'
                ? 'वसई–विरार–पालघर विकासाचे १८ प्रमुख विषय'
                : 'Eighteen Regional Planning & Civic Focus Areas'
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {REGIONAL_VISION_TOPICS_18.map((topic) => (
              <article
                key={topic.id}
                className="rounded-2xl bg-white border border-[#E5E7EB] p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#B44300]">
                    <Compass className="w-4 h-4 shrink-0" />
                    <h3 className="text-sm sm:text-base font-black text-[#111827] font-marathi">
                      {t(topic.title, currentLang)}
                    </h3>
                  </div>
                  <p className="text-xs text-[#374151] leading-relaxed font-marathi">
                    {t(topic.focusNote, currentLang)}
                  </p>
                </div>
                <p className="text-[11px] font-mono text-[#0E6B45] pt-2 border-t border-[#F1F5F9]">
                  {t(topic.relevantAuthorities, currentLang)}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Filterable Documented Regional Proposals */}
      <section className="bva-section bg-white">
        <div className="bva-container space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E5E7EB]">
            <div className="flex flex-wrap gap-1.5">
              {pillars.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPillarFilter(p.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors border ${
                    pillarFilter === p.id
                      ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                      : 'bg-[#FAF9F5] text-[#374151] border-[#E5E7EB] hover:border-[#FF6B00]/50'
                  }`}
                >
                  {t(p.label, currentLang)}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Filter className="w-4 h-4 text-[#64748B]" />
              <select
                aria-label="Filter by project status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | 'all')}
                className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-xs font-bold text-[#111827]"
              >
                {statuses.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-10 text-center rounded-2xl border border-[#E5E7EB] bg-[#FAF9F5] text-sm text-[#64748B]">
              No items match this filter. Reset filters to view all documented planning topics.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden flex flex-col justify-between"
                >
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-mono font-bold uppercase text-[#B44300]">
                        {t(item.pillarLabel, currentLang)}
                      </span>
                      <ProjectStatusTag status={item.status} lang={currentLang} />
                    </div>
                    <h3 className="text-lg font-black text-[#111827] font-marathi leading-snug">
                      {t(item.title, currentLang)}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#374151] leading-relaxed font-marathi">
                      {t(item.description, currentLang)}
                    </p>
                    <p className="pt-2 text-xs text-[#64748B] border-t border-[#F1F5F9] font-marathi">
                      <strong className="text-[#111827]">Authority:</strong>{' '}
                      {t(item.authority, currentLang)}
                    </p>
                  </div>
                  <div className="px-6 pb-5">
                    <SourcesDrawer sourceIds={item.sourceIds} lang={currentLang} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
