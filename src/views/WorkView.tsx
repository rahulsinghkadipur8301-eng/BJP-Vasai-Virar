import React, { useMemo, useState } from 'react';
import { ExternalLink, FileText, Info, Search, ShieldCheck, X } from 'lucide-react';
import { SectionHeader } from '../components/common/SectionHeader';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';
import { CautionNoteBox } from '../components/common/SourceAttribution';
import { Lang, t } from '../data/dossier/types';
import {
  GOVERNMENT_SCHEMES,
  GOVERNMENT_SCHEMES_DISCLAIMER,
  GovernmentSchemeRecord,
  PUBLIC_INITIATIVE_CATEGORIES
} from '../data/dossier/workDossier';

interface WorkViewProps {
  currentLang: Lang;
  initialSubTab?: string;
}

export const WorkView: React.FC<WorkViewProps> = ({ currentLang }) => {
  const [levelFilter, setLevelFilter] = useState<'all' | 'central' | 'state'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | GovernmentSchemeRecord['category']>('all');
  const [query, setQuery] = useState('');

  const filteredSchemes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GOVERNMENT_SCHEMES.filter((s) => {
      if (levelFilter !== 'all' && s.level !== levelFilter) return false;
      if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        s.name.en.toLowerCase().includes(q) ||
        s.name.mr.toLowerCase().includes(q) ||
        s.name.hi.toLowerCase().includes(q) ||
        s.overview.en.toLowerCase().includes(q) ||
        s.department.en.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, categoryFilter, query]);

  const categories: { id: 'all' | GovernmentSchemeRecord['category']; label: { mr: string; en: string; hi: string } }[] = [
    { id: 'all', label: { mr: 'सर्व श्रेणी (१४)', en: 'All Categories (14)', hi: 'सभी श्रेणियाँ (14)' } },
    { id: 'housing', label: { mr: 'गृहनिर्माण', en: 'Housing', hi: 'आवास' } },
    { id: 'health', label: { mr: 'आरोग्य', en: 'Healthcare', hi: 'स्वास्थ्य' } },
    { id: 'agriculture', label: { mr: 'कृषी', en: 'Agriculture', hi: 'कृषि' } },
    { id: 'livelihood', label: { mr: 'रोजगार व कौशल्य', en: 'Livelihood', hi: 'आजीविका' } },
    { id: 'water-sanitation', label: { mr: 'पाणी व स्वच्छता', en: 'Water & Sanitation', hi: 'जल व स्वच्छता' } },
    { id: 'social-security', label: { mr: 'सामाजिक सुरक्षा', en: 'Social Security', hi: 'सामाजिक सुरक्षा' } },
    { id: 'citizen-services', label: { mr: 'नागरी सेवा', en: 'Citizen Services', hi: 'नागरिक सेवाएं' } }
  ];

  return (
    <div className="w-full bg-white/60">
      {/* Header */}
      <section className="relative overflow-hidden bg-[#FAF9F5] text-[#111827] bva-section border-b border-[#E5E7EB]">
        <AmbientMotionBackdrop variant="warm" />
        <div className="bva-container relative z-10">
          <SectionHeader
            as="h1"
            eyebrow={
              currentLang === 'mr'
                ? 'शासकीय योजना व जनउपक्रम · १४ केंद्र व राज्य योजना'
                : currentLang === 'hi'
                ? 'सरकारी योजनाएं एवं जन-उपक्रम · 14 योजनाएं'
                : 'GOVERNMENT SCHEMES & PUBLIC INITIATIVES · 14 SCHEMES'
            }
            title={
              currentLang === 'mr'
                ? 'केंद्र व महाराष्ट्र शासन कल्याणकारी योजना मार्गदर्शिका'
                : currentLang === 'hi'
                ? 'केंद्र एवं महाराष्ट्र सरकार की कल्याणकारी योजना निर्देशिका'
                : 'Central & Maharashtra Government Schemes Directory'
            }
            summary={t(GOVERNMENT_SCHEMES_DISCLAIMER, currentLang)}
            className="!pb-0"
          />
        </div>
      </section>

      {/* Independent Eligibility Notice */}
      <section className="bg-white border-b border-[#E5E7EB] py-4">
        <div className="bva-container">
          <div className="rounded-xl border border-[#138808]/35 bg-[#F0FDF4] px-4 py-3 text-xs sm:text-sm text-[#111827] flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#138808] shrink-0 mt-0.5" />
            <p className="font-marathi leading-relaxed">
              {t(GOVERNMENT_SCHEMES_DISCLAIMER, currentLang)}
            </p>
          </div>
        </div>
      </section>

      {/* Searchable & Filterable 14 Government Schemes */}
      <section className="bva-section bg-white border-b border-[#E5E7EB]">
        <div className="bva-container space-y-6">
          <div className="rounded-2xl bg-[#FAF9F5] border border-[#E5E7EB] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  data-testid="schemes-search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    currentLang === 'mr'
                      ? 'योजनेचे नाव किंवा विभाग शोधा (उदा. PMAY, लाडकी बहीण, PM-JAY)...'
                      : 'Search scheme by name or department (e.g. PMAY, PM-JAY, Ladki Bahin)...'
                  }
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-[#CBD5E1] focus:border-[#FF6B00] focus:outline-none text-sm text-[#111827]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#111827] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {(
                  [
                    { id: 'all', label: { mr: 'सर्व (१४)', en: 'All (14)', hi: 'सभी (14)' } },
                    { id: 'central', label: { mr: 'केंद्र शासन', en: 'Central Govt', hi: 'केंद्र सरकार' } },
                    { id: 'state', label: { mr: 'महाराष्ट्र शासन', en: 'Maharashtra Govt', hi: 'महाराष्ट्र सरकार' } }
                  ] as const
                ).map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setLevelFilter(lvl.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer border transition-colors ${
                      levelFilter === lvl.id
                        ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                        : 'bg-white text-[#111827] border-[#E5E7EB]'
                    }`}
                  >
                    {t(lvl.label, currentLang)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                    categoryFilter === cat.id
                      ? 'bg-[#111827] text-white border-[#111827]'
                      : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#FF6B00]/50'
                  }`}
                >
                  {t(cat.label, currentLang)}
                </button>
              ))}
            </div>
          </div>

          <div
            data-testid="schemes-grid"
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            {filteredSchemes.map((scheme) => (
              <article
                key={scheme.id}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-6 flex flex-col justify-between space-y-4 shadow-2xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        scheme.level === 'central'
                          ? 'bg-[#FFF7ED] text-[#B44300] border border-[#FF6B00]/30'
                          : 'bg-[#ECFDF5] text-[#0E6B45] border border-[#138808]/30'
                      }`}
                    >
                      {scheme.level === 'central'
                        ? currentLang === 'mr'
                          ? 'केंद्र शासन योजना'
                          : 'Government of India'
                        : currentLang === 'mr'
                        ? 'महाराष्ट्र शासन योजना'
                        : 'Government of Maharashtra'}
                    </span>
                    <span className="text-[10px] font-mono text-[#64748B]">
                      Verified: {scheme.lastVerified}
                    </span>
                  </div>

                  <h2 className="text-lg font-black text-[#111827] font-marathi leading-snug">
                    {t(scheme.name, currentLang)}
                  </h2>
                  <p className="text-xs font-bold text-[#64748B] font-marathi">
                    {t(scheme.department, currentLang)}
                  </p>
                  <p className="text-xs sm:text-sm text-[#374151] leading-relaxed font-marathi">
                    {t(scheme.overview, currentLang)}
                  </p>

                  <dl className="space-y-2 text-xs bg-[#FAF9F5] border border-[#E5E7EB] rounded-xl p-3.5">
                    <div>
                      <dt className="font-bold text-[#111827]">
                        {currentLang === 'mr' ? 'पात्रता:' : 'Eligibility:'}
                      </dt>
                      <dd className="text-[#475569] font-marathi">{t(scheme.eligibility, currentLang)}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-[#111827]">
                        {currentLang === 'mr' ? 'आवश्यक कागदपत्रे:' : 'Documents:'}
                      </dt>
                      <dd className="text-[#475569] font-marathi">{t(scheme.documents, currentLang)}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-[#111827]">
                        {currentLang === 'mr' ? 'अर्ज प्रक्रिया:' : 'Application Process:'}
                      </dt>
                      <dd className="text-[#475569] font-marathi">{t(scheme.applicationProcess, currentLang)}</dd>
                    </div>
                  </dl>

                  {scheme.portalVerificationNote && (
                    <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 font-marathi">
                      {t(scheme.portalVerificationNote, currentLang)}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#64748B] font-marathi truncate">
                    {t(scheme.helpdesk, currentLang)}
                  </span>
                  {scheme.officialUrl && (
                    <a
                      href={scheme.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-extrabold text-[#B44300] hover:underline shrink-0"
                    >
                      <span>{currentLang === 'mr' ? 'अधिकृत पोर्टल' : 'Official Portal'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 14 Public Initiative Categories (Editable Placeholders — Zero Fabricated Counts) */}
      <section className="bva-section bg-[#FAF9F5]">
        <div className="bva-container space-y-6">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'सार्वजनिक सेवा व सामाजिक उपक्रम · १४ संपादनीय श्रेणी'
                : 'PUBLIC INITIATIVES & COMMUNITY CATEGORIES · 14 EDITABLE SLOTS'
            }
            title={
              currentLang === 'mr'
                ? 'स्थानिक सामाजिक उपक्रमांचे संपादनीय अभिलेख'
                : 'Local Public Initiatives Archive (Editable Slots)'
            }
            summary={
              currentLang === 'mr'
                ? 'प्रमाणित दिनांक, ठिकाणे व आयोजक तपशील उपलब्ध झाल्यावरच येथे नोंदी प्रकाशित केल्या जातील — कोणतेही काल्पनिक शिबिर किंवा लाभार्थी आकडे दाखवलेले नाहीत.'
                : 'Structured category slots awaiting confirmed local dates, venues, and verified documentation — zero fabricated camp or beneficiary numbers.'
            }
          />

          <CautionNoteBox
            title={currentLang === 'mr' ? 'अप्रकाशित / संपादनीय धोरण' : 'Zero-Fabrication Policy'}
            text={
              currentLang === 'mr'
                ? 'कोणत्याही शिबिराचे किंवा कार्यक्रमाचे काल्पनिक आकडे किंवा तारखा येथे नमूद केलेल्या नाहीत.'
                : 'No synthetic event counts, beneficiary totals, or unverified dates are displayed in these 14 categories.'
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PUBLIC_INITIATIVE_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-2"
              >
                <div className="flex items-center gap-2 text-[#B44300]">
                  <FileText className="w-4 h-4 shrink-0" />
                  <h3 className="text-sm font-black text-[#111827] font-marathi">
                    {t(cat.title, currentLang)}
                  </h3>
                </div>
                <p className="text-xs text-[#475569] leading-relaxed font-marathi">
                  {t(cat.description, currentLang)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
