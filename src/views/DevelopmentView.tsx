import React, { useEffect, useState } from 'react';
import {
  Building2,
  Clock,
  ExternalLink,
  Landmark,
  MapPin,
  Newspaper,
  ShieldCheck
} from 'lucide-react';
import { SuryaWater3D } from '../components/three/SuryaWater3D';
import { EditorialPlate } from '../components/common/EditorialPlate';
import { SectionHeader } from '../components/common/SectionHeader';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';
import {
  CautionNoteBox,
  EditorialAttributionLine,
  ProjectStatusTag,
  SourcesDrawer
} from '../components/common/SourceAttribution';
import { Lang, RouteId, t } from '../data/dossier/types';
import { DEVELOPMENT_PROJECTS } from '../data/dossier/developmentDossier';
import { DevelopmentTabs } from '../components/development/DevelopmentTabs';
import { MobileWorkMilestonesSection } from '../components/milestones/MobileWorkMilestonesSection';

interface DevelopmentViewProps {
  currentLang: Lang;
  initialProjectId?: string;
  onNavigate?: (route: RouteId, subTab?: string) => void;
}

export const DevelopmentView: React.FC<DevelopmentViewProps> = ({
  currentLang,
  initialProjectId
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialProjectId && DEVELOPMENT_PROJECTS.some((p) => p.id === initialProjectId)
      ? initialProjectId
      : DEVELOPMENT_PROJECTS[0].id
  );

  useEffect(() => {
    if (initialProjectId && DEVELOPMENT_PROJECTS.some((p) => p.id === initialProjectId)) {
      setSelectedId(initialProjectId);
    }
  }, [initialProjectId]);

  const activeProject =
    DEVELOPMENT_PROJECTS.find((p) => p.id === selectedId) || DEVELOPMENT_PROJECTS[0];

  const handleJumpToLocalProjects = () => {
    const localEl = document.getElementById('development-local-projects-start');
    if (localEl) {
      const top = Math.max(0, localEl.getBoundingClientRect().top + window.scrollY - 68);
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full bg-white/60">
      {/* MOBILE-ONLY FIRST SECTION: Full Union Governance Record · 2014–2026 (All 20 Milestones, 4 Works Per Screen) */}
      <MobileWorkMilestonesSection
        currentLang={currentLang}
        onJumpToLocalProjects={handleJumpToLocalProjects}
      />

      {/* EXISTING PAGE CONTENT (Banner, Project Selector, Active Project Detail, Categorized Tabs) */}
      {/* Banner */}
      <section
        id="development-local-projects-start"
        className="relative overflow-hidden bg-[#FAF9F5] text-[#111827] bva-section border-b border-[#E5E7EB] scroll-mt-20"
      >
        <AmbientMotionBackdrop variant="warm" />
        <div className="bva-container relative z-10">
          <SectionHeader
            as="h1"
            eyebrow={
              currentLang === 'mr'
                ? 'वसई–विरार विकास कार्य व प्रादेशिक पायाभूत सुविधा'
                : currentLang === 'hi'
                ? 'वसई–विरार विकास कार्य एवं क्षेत्रीय अवसंरचना'
                : 'VASAI–VIRAR DEVELOPMENT WORK & REGIONAL INFRASTRUCTURE'
            }
            title={
              currentLang === 'mr'
                ? 'वसई–विरार विकास प्रकल्प व अंमलबजावणी प्राधिकरण'
                : currentLang === 'hi'
                ? 'वसई–विरार विकास परियोजनाएँ एवं कार्यान्वयन प्राधिकरण'
                : 'Vasai–Virar Development Projects & Authority Attribution'
            }
            summary={
              currentLang === 'mr'
                ? 'प्रत्येक प्रकल्पासाठी प्रत्यक्ष अंमलबजावणी यंत्रणा (MMRDA, MRVC, NHSRCL, VVCMC, महाराष्ट्र व केंद्र शासन), सद्यस्थिती व अधिकृत स्रोत स्वतंत्रपणे दर्शवले आहेत.'
                : 'Every regional infrastructure project explicitly identifies its implementing public authority (MMRDA, MRVC, NHSRCL, VVCMC, Government of India/Maharashtra) and current documented status without misattribution.'
            }
            className="!pb-0"
          />
        </div>
      </section>

      {/* Project Selector Strip */}
      <div className="sticky top-[80px] sm:top-[88px] z-30 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
        <div className="bva-container py-3 flex items-center gap-2 overflow-x-auto">
          {DEVELOPMENT_PROJECTS.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => setSelectedId(proj.id)}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 transition-colors border ${
                activeProject.id === proj.id
                  ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                  : 'bg-[#FAF9F5] text-[#111827] border-[#E5E7EB] hover:border-[#FF6B00]/50'
              }`}
            >
              {t(proj.sectorLabel, currentLang)}
            </button>
          ))}
        </div>
      </div>

      {/* Active Project Detail */}
      <section
        id="development-active-project-detail"
        className="bva-section border-b border-[#E5E7EB] scroll-mt-24"
      >
        <div className="bva-container space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <ProjectStatusTag status={activeProject.projectStatus} lang={currentLang} />
              <EditorialAttributionLine status={activeProject.contentStatus} lang={currentLang} />
            </div>

            <h2 className="text-2xl sm:text-4xl font-black text-[#111827] font-marathi leading-tight">
              {t(activeProject.title, currentLang)}
            </h2>

            <p className="text-base text-[#374151] leading-relaxed max-w-4xl font-marathi">
              {t(activeProject.shortSummary, currentLang)}
            </p>
          </div>

          {activeProject.has3DViewer && <SuryaWater3D lang={currentLang} />}

          {/* Key Facts Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeProject.keyFacts.map((fact, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] p-4 space-y-1"
              >
                <p className="text-[11px] font-mono uppercase text-[#64748B]">
                  {t(fact.label, currentLang)}
                </p>
                <p className="text-sm font-black text-[#111827] leading-snug font-marathi">
                  {t(fact.value, currentLang)}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
                <h3 className="text-lg font-black text-[#111827] font-marathi">
                  {currentLang === 'mr'
                    ? 'अंमलबजावणी प्राधिकरण, निधी व भौगोलिक व्याप्ती'
                    : 'Implementing Authority, Funding & Coverage'}
                </h3>

                <dl className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Building2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-1" />
                    <div>
                      <dt className="text-xs font-mono uppercase text-[#64748B]">Implementing Authority</dt>
                      <dd className="font-bold text-[#111827] mt-0.5 font-marathi">
                        {t(activeProject.implementingAuthority, currentLang)}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Landmark className="w-4 h-4 text-[#138808] shrink-0 mt-1" />
                    <div>
                      <dt className="text-xs font-mono uppercase text-[#64748B]">Funding / Governance</dt>
                      <dd className="font-bold text-[#111827] mt-0.5 font-marathi">
                        {t(activeProject.fundingAuthority, currentLang)}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-[#B44300] shrink-0 mt-1" />
                    <div>
                      <dt className="text-xs font-mono uppercase text-[#64748B]">Public Policy / Representative Context</dt>
                      <dd className="text-[#374151] mt-0.5 font-marathi">
                        {t(activeProject.politicalAssociation, currentLang)}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0 mt-1" />
                    <div>
                      <dt className="text-xs font-mono uppercase text-[#64748B]">Geographic Coverage</dt>
                      <dd className="text-[#374151] mt-0.5 font-marathi">{t(activeProject.location, currentLang)}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#0E6B45] shrink-0 mt-1" />
                    <div>
                      <dt className="text-xs font-mono uppercase text-[#64748B]">Timeline / Period</dt>
                      <dd className="font-mono text-xs font-bold text-[#111827] mt-0.5">
                        {activeProject.period}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-2.5">
                <h3 className="text-lg font-black text-[#111827] font-marathi">
                  {currentLang === 'mr' ? 'ऐतिहासिक पार्श्वभूमी व संदर्भ' : 'Project Background'}
                </h3>
                <p className="text-sm text-[#374151] leading-relaxed font-marathi">
                  {t(activeProject.historicalBackground, currentLang)}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <figure className="rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#FAF9F5] shadow-sm">
                {activeProject.imageSrc ? (
                  <div className="relative w-full aspect-[16/10] overflow-hidden bg-[#FAF9F5]">
                    <img
                      src={activeProject.imageSrc}
                      data-testid="dev-active-project-image"
                      alt={t(activeProject.imageCaption, currentLang)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <EditorialPlate
                    eyebrow={`${activeProject.projectStatus.toUpperCase()} · ${t(activeProject.sectorLabel, currentLang)}`}
                    title={t(activeProject.title, currentLang)}
                    meta={activeProject.period}
                    note={
                      currentLang === 'mr'
                        ? 'अधिकृत शासकीय प्रकल्प नोंद — संबंधित प्राधिकरण पोर्टलवर सद्यस्थिती तपासावी.'
                        : 'Documented public infrastructure record — verify live status on the implementing agency portal.'
                    }
                    variant="saffron"
                    icon="landmark"
                    className="h-56"
                  />
                )}
                <figcaption className="px-4 py-3 text-xs text-[#64748B] bg-white border-t border-[#E5E7EB] leading-relaxed font-marathi">
                  {t(activeProject.imageCaption, currentLang)}
                </figcaption>
              </figure>

              {activeProject.newsLinks && activeProject.newsLinks.length > 0 && (
                <div className="rounded-2xl border border-[#FF6B00]/30 bg-[#FAF9F5] p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Newspaper className="w-4 h-4 text-[#FF6B00]" />
                    <h3 className="text-sm font-extrabold text-[#111827] font-marathi">
                      {currentLang === 'mr' ? 'अधिकृत संदर्भ व वृत्तदुवे' : 'Verified Reference Links'}
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {activeProject.newsLinks.map((news, idx) => (
                      <a
                        key={`${activeProject.id}-news-${idx}`}
                        href={news.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start justify-between gap-3 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#FF6B00] p-3 transition-colors"
                      >
                        <div className="min-w-0 space-y-1">
                          <span className="inline-block px-2 py-0.5 rounded bg-[#FFF7ED] text-[#B44300] text-[10px] font-extrabold uppercase">
                            {news.outlet}
                          </span>
                          <p className="text-xs font-bold text-[#111827] group-hover:text-[#B44300] font-marathi">
                            {t(news.headline, currentLang)}
                          </p>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-[#64748B] shrink-0 mt-1" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <CautionNoteBox
                title={currentLang === 'mr' ? 'प्राधिकरण श्रेय स्पष्टीकरण' : 'Authority Attribution Notice'}
                text={t(activeProject.cautionNote, currentLang)}
              />

              <div className="rounded-2xl border border-[#E5E7EB] p-5 bg-white">
                <SourcesDrawer sourceIds={activeProject.sourceIds} lang={currentLang} defaultOpen={true} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categorized Development Work Tabs (Completed & Opened vs Proposed & In Progress) */}
      <section className="py-14 sm:py-18 bg-[#FAF9F6]">
        <div className="bva-container">
          <DevelopmentTabs currentLang={currentLang} />
        </div>
      </section>
    </div>
  );
};
