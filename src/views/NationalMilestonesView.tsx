import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, ExternalLink, RotateCcw, X } from 'lucide-react';
import {
  NATIONAL_MILESTONE_CATEGORY_META,
  NATIONAL_MILESTONES,
  NATIONAL_MILESTONES_COPY,
  NationalMilestoneFilter,
  NationalMilestoneRecord,
  getNationalMilestoneCounts,
  getVisibleMilestonesView
} from '../data/dossier/nationalMilestones';
import { Lang, RouteId, t } from '../data/dossier/types';
import { MilestoneImageFrame } from '../components/milestones/MilestoneImageFrame';

interface NationalMilestonesViewProps {
  currentLang: Lang;
  initialCategory?: string;
  onNavigate?: (route: RouteId, subTab?: string) => void;
}

const FILTER_ORDER: readonly NationalMilestoneFilter[] = [
  'all',
  'reforms',
  'landmarks',
  'economy',
  'public-services'
];

function parseInitialCategory(raw?: string): NationalMilestoneFilter {
  if (
    raw === 'reforms' ||
    raw === 'landmarks' ||
    raw === 'economy' ||
    raw === 'public-services'
  ) {
    return raw;
  }
  return 'all';
}

export const NationalMilestonesView: React.FC<NationalMilestonesViewProps> = ({
  currentLang,
  initialCategory,
  onNavigate
}) => {
  const [activeCategory, setActiveCategory] = useState<NationalMilestoneFilter>(() =>
    parseInitialCategory(initialCategory)
  );
  const [selectedItem, setSelectedItem] = useState<NationalMilestoneRecord | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveCategory(parseInitialCategory(initialCategory));
  }, [initialCategory]);

  const counts = useMemo(() => getNationalMilestoneCounts(NATIONAL_MILESTONES), []);

  const { featuredItem, gridItems } = useMemo(
    () => getVisibleMilestonesView(NATIONAL_MILESTONES, activeCategory),
    [activeCategory]
  );

  const openDetails = (item: NationalMilestoneRecord, triggerEl: HTMLButtonElement | null) => {
    triggerRef.current = triggerEl;
    setSelectedItem(item);
  };

  const closeDetails = () => {
    const previousTrigger = triggerRef.current;
    setSelectedItem(null);
    window.requestAnimationFrame(() => {
      previousTrigger?.focus();
    });
  };

  // Escape key, focus initialization, focus trap, and body scroll lock for detail dialog
  useEffect(() => {
    if (!selectedItem) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDetails();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedItem]);

  return (
    <div className="bva-section" data-testid="national-milestones-page">
      <div className="bva-container space-y-8 sm:space-y-10">
        {/* Page Header */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#E6DFD3]">
          <div className="space-y-2 max-w-3xl">
            <p className="bva-section-eyebrow">
              {t(NATIONAL_MILESTONES_COPY.eyebrow, currentLang)}
            </p>
            <h1 className="bva-section-title">
              {t(NATIONAL_MILESTONES_COPY.title, currentLang)}
            </h1>
            <p className="text-sm sm:text-base text-[#36403A] leading-relaxed max-w-2xl">
              {t(NATIONAL_MILESTONES_COPY.subtitle, currentLang)}
            </p>
          </div>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('development')}
              className="bjp-btn-secondary self-start lg:self-auto text-xs sm:text-sm shrink-0 whitespace-nowrap"
            >
              <span>{t(NATIONAL_MILESTONES_COPY.localProjectsLink, currentLang)}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </header>

        {/* Filter Bar with Live Counts + Clear Reset Action */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label={t(
              {
                en: 'Filter national milestones by category',
                mr: 'श्रेणीनुसार राष्ट्रीय टप्पे फिल्टर करा',
                hi: 'श्रेणी के अनुसार राष्ट्रीय मील के पत्थर फ़िल्टर करें'
              },
              currentLang
            )}
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#EBE4D8]/75 border border-[#E6DFD3]"
          >
            {FILTER_ORDER.map((filterKey) => {
              const isActive = activeCategory === filterKey;
              return (
                <button
                  key={filterKey}
                  type="button"
                  aria-pressed={isActive}
                  data-testid={`milestone-filter-${filterKey}`}
                  onClick={() => setActiveCategory(filterKey)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition-colors duration-200 motion-reduce:transition-none cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#15191D] text-[#FFFDF8] shadow-xs'
                      : 'text-[#3B444B] hover:text-[#15191D] hover:bg-white/60'
                  }`}
                >
                  <span>{t(NATIONAL_MILESTONE_CATEGORY_META[filterKey], currentLang)}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'text-[#FF9933]' : 'text-[#58626B]'
                    }`}
                  >
                    ({counts[filterKey]})
                  </span>
                </button>
              );
            })}
          </div>

          {activeCategory !== 'all' && (
            <button
              type="button"
              data-testid="milestones-filter-reset"
              onClick={() => setActiveCategory('all')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#DCD6CB] bg-white hover:bg-[#FFF4E8] hover:border-[#D46A18] text-xs font-bold text-[#15191D] transition-colors duration-200 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#D46A18]" aria-hidden="true" />
              <span>{t(NATIONAL_MILESTONES_COPY.resetFilter, currentLang)}</span>
            </button>
          )}
        </div>

        {/* Wide Editorial Lead Feature for Item 01 (All View Only — Never Repeated in Grid) */}
        {featuredItem && (
          <section
            aria-labelledby="featured-milestone-01"
            data-testid="milestone-hero-feature"
            className="bjp-glass-card rounded-2xl overflow-hidden border border-[#E6DFD3]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Left: Date, Headline, Concise Summary, Legislative Ceiling Facts */}
              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#58626B] tabular-nums">
                    <span className="font-mono font-bold text-[#9E4706]">
                      {featuredItem.year}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#126B45]">
                      {t(NATIONAL_MILESTONE_CATEGORY_META[featuredItem.category], currentLang)}
                    </span>
                  </div>

                  <h2
                    id="featured-milestone-01"
                    className="font-display text-2xl sm:text-3xl font-extrabold text-[#15191D] leading-tight"
                  >
                    {t(featuredItem.title, currentLang)}
                  </h2>

                  <p className="text-sm sm:text-base text-[#36403A] leading-relaxed">
                    {t(featuredItem.summary, currentLang)}
                  </p>

                  {/* Static legislative facts — never animated up to 850 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="rounded-xl bg-[#FAF9F6] border border-[#E6DFD3] px-4 py-3">
                      <p className="text-sm font-extrabold text-[#15191D] leading-snug">
                        {t(NATIONAL_MILESTONES_COPY.heroFeatureFacts.womenReservation, currentLang)}
                      </p>
                      <p className="text-xs text-[#58626B] mt-1">
                        {t(
                          {
                            en: '2023 women’s reservation law',
                            mr: '२०२३ महिला आरक्षण कायदा',
                            hi: '2023 महिला आरक्षण कानून'
                          },
                          currentLang
                        )}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FAF9F6] border border-[#E6DFD3] px-4 py-3">
                      <p className="text-sm font-extrabold text-[#15191D] leading-snug tabular-nums">
                        {t(NATIONAL_MILESTONES_COPY.heroFeatureFacts.lokSabhaCeiling, currentLang)}
                      </p>
                      <p className="text-xs text-[#58626B] mt-1">
                        {t(NATIONAL_MILESTONES_COPY.heroFeatureFacts.delimitationNote, currentLang)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E6DFD3] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    data-testid="milestone-card-btn-01"
                    onClick={(e) => openDetails(featuredItem, e.currentTarget)}
                    className="bjp-btn-primary text-xs sm:text-sm"
                  >
                    <span>{t(NATIONAL_MILESTONES_COPY.readSummary, currentLang)}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>

                  {featuredItem.verifiedSource && (
                    <a
                      href={featuredItem.verifiedSource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#126B45] hover:text-[#9E4706] transition-colors duration-200"
                    >
                      <span>{t(featuredItem.verifiedSource.label, currentLang)}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              {/* Right: Prioritized 16:9 Archival Photograph (Clean, no text overlay) */}
              <div className="lg:col-span-6 bg-[#FAF8F3] border-t lg:border-t-0 lg:border-l border-[#E6DFD3] flex flex-col justify-between">
                <MilestoneImageFrame
                  src={featuredItem.imageSrc}
                  alt={t(featuredItem.imageAlt, currentLang)}
                  title={t(featuredItem.title, currentLang)}
                  category={featuredItem.category}
                  width={featuredItem.imageWidth}
                  height={featuredItem.imageHeight}
                  priority={true}
                  archivalPhotoYear={featuredItem.archivalPhotoYear}
                  currentLang={currentLang}
                  className="flex-1 flex flex-col"
                />
                <p className="px-4 py-2.5 text-xs text-[#58626B] leading-snug">
                  {t(featuredItem.imageCredit, currentLang)}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Responsive Grid (3 cols desktop, 2 cols tablet, 1 col mobile) */}
        <section
          aria-label={t(
            {
              en: 'National milestone records',
              mr: 'राष्ट्रीय महत्त्वाचे टप्पे यादी',
              hi: 'राष्ट्रीय मील के पत्थर सूची'
            },
            currentLang
          )}
          data-testid="milestones-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch"
        >
          {gridItems.map((item) => (
            <article
              key={item.id}
              data-testid={`milestone-card-${item.number}`}
              className="group bjp-glass-card rounded-2xl overflow-hidden border border-[#E6DFD3] hover:border-[#D46A18]/60 transition-colors duration-200 motion-reduce:transition-none flex flex-col"
            >
              <button
                type="button"
                data-testid={`milestone-card-btn-${item.number}`}
                onClick={(e) => openDetails(item, e.currentTarget)}
                className="flex-1 flex flex-col text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D46A18]"
              >
                <MilestoneImageFrame
                  src={item.imageSrc}
                  alt={t(item.imageAlt, currentLang)}
                  title={t(item.title, currentLang)}
                  category={item.category}
                  width={item.imageWidth}
                  height={item.imageHeight}
                  priority={false}
                  archivalPhotoYear={item.archivalPhotoYear}
                  currentLang={currentLang}
                  imageClassName="group-hover:scale-[1.02]"
                />

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#58626B] tabular-nums">
                      <span className="font-mono font-bold text-[#9E4706]">{item.year}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#126B45]">
                        {t(NATIONAL_MILESTONE_CATEGORY_META[item.category], currentLang)}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-extrabold text-[#15191D] leading-snug group-hover:text-[#9E4706] transition-colors duration-200">
                      {t(item.title, currentLang)}
                    </h3>

                    <p className="text-sm text-[#455059] leading-relaxed line-clamp-3">
                      {t(item.preview, currentLang)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#EBE4D8] flex items-center justify-between gap-2 text-xs font-bold text-[#9E4706]">
                    <span>{t(NATIONAL_MILESTONES_COPY.readSummary, currentLang)}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </button>
            </article>
          ))}
        </section>

        {/* Quiet Editorial Scope Note */}
        <footer className="rounded-2xl bg-[#FAF9F6] border border-[#E6DFD3] px-5 py-4 text-xs text-[#455059] leading-relaxed">
          {t(
            {
              en: 'Scope & attribution note: This page summarises 20 national laws, programmes and events since 2014, keeping parliamentary statutes, Union and state programmes, independent institutions (such as the Supreme Court, RBI and NPCI), and trust-led initiatives clearly distinct. Local Vasai–Virar civic projects are maintained separately under Development Work.',
              mr: 'नोंद व पारदर्शकता: या पृष्ठावर २०१४ पासूनचे २० राष्ट्रीय कायदे, शासकीय कार्यक्रम व राष्ट्रीय घटना सारांशरूपात दिल्या आहेत. यामध्ये संसदीय कायदे, केंद्र व राज्य योजना, स्वतंत्र संस्था (सर्वोच्च न्यायालय, RBI, NPCI) आणि न्यास-नेतृत्वाखालील उपक्रम यांतील फरक स्पष्ट ठेवला आहे. वसई–विरारचे स्थानिक प्रकल्प विकास कार्य विभागात स्वतंत्रपणे ठेवले आहेत.',
              hi: 'दायरा एवं श्रेय टिप्पणी: इस पृष्ठ पर 2014 से 20 राष्ट्रीय कानूनों, कार्यक्रमों और घटनाओं का सारांश प्रस्तुत है, जिसमें संसदीय अधिनियमों, केंद्र व राज्य कार्यक्रमों, स्वतंत्र संस्थाओं (सुप्रीम कोर्ट, RBI, NPCI) तथा ट्रस्ट-संचालित पहल का अंतर स्पष्ट रखा गया है। स्थानीय वसई–विरार परियोजनाएँ विकास कार्य अनुभाग में अलग रखी गई हैं।'
            },
            currentLang
          )}
        </footer>
      </div>

      {/* Keyboard-Accessible Detail Dialog (Desktop) / Mobile Bottom Sheet */}
      {selectedItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-testid="milestone-detail-backdrop"
            onClick={closeDetails}
            className="fixed inset-0 z-[70] bg-[#15191D]/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-6"
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="milestone-dialog-title"
              data-testid="milestone-detail-dialog"
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-2xl max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#FFFDF8] border border-[#E6DFD3] shadow-2xl pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-6"
            >
              {/* Sticky Top Bar inside Dialog/Sheet */}
              <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 bg-[#FFFDF8]/95 backdrop-blur-sm border-b border-[#E6DFD3]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#58626B] tabular-nums">
                  <span className="font-mono font-bold text-[#9E4706]">
                    {selectedItem.year}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#126B45]">
                    {t(NATIONAL_MILESTONE_CATEGORY_META[selectedItem.category], currentLang)}
                  </span>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  data-testid="milestone-dialog-close"
                  onClick={closeDetails}
                  aria-label={t(
                    { en: 'Close details', mr: 'तपशील बंद करा', hi: 'विवरण बंद करें' },
                    currentLang
                  )}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#DCD6CB] bg-white hover:bg-[#FFF4E8] hover:border-[#D46A18] text-[#15191D] transition-colors duration-200 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Clean 16:9 Image */}
              <MilestoneImageFrame
                src={selectedItem.imageSrc}
                alt={t(selectedItem.imageAlt, currentLang)}
                title={t(selectedItem.title, currentLang)}
                category={selectedItem.category}
                width={selectedItem.imageWidth}
                height={selectedItem.imageHeight}
                priority={true}
                archivalPhotoYear={selectedItem.archivalPhotoYear}
                currentLang={currentLang}
              />

              {/* Full Summary, Institutional Attribution & Photo/Source Provenance */}
              <div className="px-5 sm:px-6 pt-5 space-y-5">
                <h2
                  id="milestone-dialog-title"
                  className="font-display text-xl sm:text-2xl font-extrabold text-[#15191D] leading-snug"
                >
                  {t(selectedItem.title, currentLang)}
                </h2>

                <p className="text-sm sm:text-base text-[#1E242B] leading-relaxed">
                  {t(selectedItem.summary, currentLang)}
                </p>

                {selectedItem.number === '01' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#FAF9F6] border border-[#E6DFD3] px-4 py-3">
                      <p className="text-sm font-extrabold text-[#15191D]">
                        {t(NATIONAL_MILESTONES_COPY.heroFeatureFacts.womenReservation, currentLang)}
                      </p>
                      <p className="text-xs text-[#58626B] mt-0.5">
                        {t(
                          {
                            en: '2023 women’s reservation law',
                            mr: '२०२३ महिला आरक्षण कायदा',
                            hi: '2023 महिला आरक्षण कानून'
                          },
                          currentLang
                        )}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FAF9F6] border border-[#E6DFD3] px-4 py-3">
                      <p className="text-sm font-extrabold text-[#15191D] tabular-nums">
                        {t(NATIONAL_MILESTONES_COPY.heroFeatureFacts.lokSabhaCeiling, currentLang)}
                      </p>
                      <p className="text-xs text-[#58626B] mt-0.5">
                        {t(NATIONAL_MILESTONES_COPY.heroFeatureFacts.delimitationNote, currentLang)}
                      </p>
                    </div>
                  </div>
                )}

                <div className="rounded-xl bg-[#FAF9F6] border border-[#E6DFD3] p-4 space-y-1.5">
                  <p className="text-xs font-bold text-[#126B45]">
                    {t(
                      {
                        en: 'Institutional Context',
                        mr: 'संस्थात्मक स्पष्टता',
                        hi: 'संस्थागत संदर्भ'
                      },
                      currentLang
                    )}
                  </p>
                  <p className="text-xs sm:text-sm text-[#36403A] leading-relaxed">
                    {t(selectedItem.institutionalNote, currentLang)}
                  </p>
                </div>

                <dl className="pt-3 border-t border-[#E6DFD3] space-y-3 text-xs">
                  <div>
                    <dt className="font-bold text-[#58626B]">
                      {t(
                        {
                          en: 'Image Credit & Provenance',
                          mr: 'छायाचित्र श्रेय व संदर्भ',
                          hi: 'छायाचित्र श्रेय एवं स्रोत'
                        },
                        currentLang
                      )}
                    </dt>
                    <dd className="mt-0.5 text-[#15191D] font-medium">
                      {t(selectedItem.imageCredit, currentLang)}
                    </dd>
                    <dd className="mt-0.5 text-[#58626B] leading-relaxed">
                      {t(selectedItem.photoProvenanceNote, currentLang)}
                    </dd>
                  </div>

                  {selectedItem.verifiedSource && (
                    <div>
                      <dt className="font-bold text-[#58626B]">
                        {t(
                          {
                            en: 'Verified Official Source',
                            mr: 'प्रमाणित अधिकृत स्रोत',
                            hi: 'सत्यापित आधिकारिक स्रोत'
                          },
                          currentLang
                        )}
                      </dt>
                      <dd className="mt-1">
                        <a
                          href={selectedItem.verifiedSource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-bold text-[#126B45] hover:text-[#9E4706] underline underline-offset-2"
                        >
                          <span>{t(selectedItem.verifiedSource.label, currentLang)}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={closeDetails}
                    className="bjp-btn-secondary text-xs sm:text-sm min-h-[44px]"
                  >
                    {t({ en: 'Close', mr: 'बंद करा', hi: 'बंद करें' }, currentLang)}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
