import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowRight, ExternalLink, RotateCcw, X } from 'lucide-react';
import {
  NATIONAL_MILESTONE_CATEGORY_META,
  NATIONAL_MILESTONES,
  NATIONAL_MILESTONES_COPY,
  NationalMilestoneFilter,
  NationalMilestoneRecord,
  getNationalMilestoneCounts
} from '../../data/dossier/nationalMilestones';
import { Lang, t } from '../../data/dossier/types';
import { MilestoneImageFrame } from './MilestoneImageFrame';

interface MobileWorkMilestonesSectionProps {
  currentLang: Lang;
  onJumpToLocalProjects: () => void;
}

const FILTER_ORDER: readonly NationalMilestoneFilter[] = [
  'all',
  'reforms',
  'landmarks',
  'economy',
  'public-services'
];

/**
 * Full 20-milestone Union Governance Record (2014–2026) tailored specifically for the
 * mobile Work section (`md:hidden`):
 * - Displays all 20 milestones (`01`..`20`) in a compact 2-column grid so 4 works (2x2)
 *   fit comfortably on one mobile screen with a visible "Read more details" button on every card.
 * - Includes category filters with live counts, Reset, keyboard/touch detail bottom sheet,
 *   and a quick jump down to the existing local Vasai–Virar DevelopmentView content below.
 */
export const MobileWorkMilestonesSection: React.FC<MobileWorkMilestonesSectionProps> = ({
  currentLang,
  onJumpToLocalProjects
}) => {
  const [activeCategory, setActiveCategory] = useState<NationalMilestoneFilter>('all');
  const [selectedItem, setSelectedItem] = useState<NationalMilestoneRecord | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const filterStripRef = useRef<HTMLDivElement | null>(null);

  const counts = useMemo(() => getNationalMilestoneCounts(NATIONAL_MILESTONES), []);

  const visibleItems = useMemo(() => {
    if (activeCategory === 'all') return NATIONAL_MILESTONES;
    return NATIONAL_MILESTONES.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const openDetails = (item: NationalMilestoneRecord, triggerEl: HTMLButtonElement | null) => {
    triggerRef.current = triggerEl;
    setSelectedItem(item);
  };

  const closeDetails = () => {
    setSelectedItem(null);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  };

  useEffect(() => {
    if (!selectedItem) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDetails();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedItem]);

  return (
    <section
      aria-labelledby="mobile-work-milestones-heading"
      data-testid="mobile-work-first-screen"
      className="md:hidden bg-[#FAF8F3] border-b border-[#E6DFD3] px-2.5 pt-2 pb-5 space-y-2"
    >
      {/* Compact Editorial Header */}
      <header className="space-y-0.5">
        <div className="flex items-center justify-between gap-1.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.03em] text-[#B8520A] whitespace-nowrap">
            {t(NATIONAL_MILESTONES_COPY.eyebrow, currentLang)}
          </p>
          <button
            type="button"
            data-testid="mobile-jump-local-projects"
            onClick={onJumpToLocalProjects}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFFDF8] border border-[#DDD5C7] text-[10px] font-bold text-[#126B45] active:bg-[#F3EDE2] cursor-pointer shrink-0"
          >
            <span>
              {t(
                {
                  en: 'Vasai–Virar Work',
                  mr: 'वसई–विरार कामे',
                  hi: 'वसई–विरार कार्य'
                },
                currentLang
              )}
            </span>
            <ArrowDown className="w-2.5 h-2.5" aria-hidden="true" />
          </button>
        </div>

        <h1
          id="mobile-work-milestones-heading"
          className="font-display text-[17px] font-extrabold text-[#15191D] leading-tight"
        >
          {t(NATIONAL_MILESTONES_COPY.title, currentLang)}
        </h1>

        <p className="text-[11px] text-[#455059] leading-tight line-clamp-1">
          {t(NATIONAL_MILESTONES_COPY.subtitle, currentLang)}
        </p>
      </header>

      {/* Compact Filter Strip with Live Counts + Reset */}
      <div
        ref={filterStripRef}
        role="group"
        aria-label={t(
          {
            en: 'Filter national milestones by category',
            mr: 'श्रेणीनुसार राष्ट्रीय टप्पे फिल्टर करा',
            hi: 'श्रेणी के अनुसार राष्ट्रीय मील के पत्थर फ़िल्टर करें'
          },
          currentLang
        )}
        className="flex items-center gap-1.5 overflow-x-auto pb-0.5 -mx-0.5 px-0.5"
      >
        {FILTER_ORDER.map((filterKey) => {
          const isActive = activeCategory === filterKey;
          const label = NATIONAL_MILESTONE_CATEGORY_META[filterKey];
          const count = counts[filterKey];
          return (
            <button
              key={filterKey}
              type="button"
              aria-pressed={isActive}
              data-testid={`mobile-milestone-filter-${filterKey}`}
              onClick={() => setActiveCategory(filterKey)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#15191D] text-[#FFFDF8] border-[#15191D]'
                  : 'bg-[#FFFDF8] text-[#2F373D] border-[#DDD5C7] active:border-[#D46A18]'
              }`}
            >
              <span>{t(label, currentLang)}</span>
              <span
                className={`font-mono text-[9.5px] tabular-nums ${
                  isActive ? 'text-[#FFAD5C]' : 'text-[#58626B]'
                }`}
              >
                ({count})
              </span>
            </button>
          );
        })}

        {activeCategory !== 'all' && (
          <button
            type="button"
            data-testid="mobile-milestone-filter-reset"
            onClick={() => {
              setActiveCategory('all');
              if (filterStripRef.current) {
                filterStripRef.current.scrollLeft = 0;
              }
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-bold text-[#9E4706] bg-[#FFF4E8] border border-[#FF9933]/40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-2.5 h-2.5" aria-hidden="true" />
            <span>{t(NATIONAL_MILESTONES_COPY.resetFilter, currentLang)}</span>
          </button>
        )}
      </div>

      {/* ALL 20 MILESTONES — 2x2 Grid (4 Works Visible Per Mobile Screen) */}
      <div
        data-testid="mobile-work-milestones-grid"
        className="grid grid-cols-2 gap-2 items-stretch"
      >
        {visibleItems.map((item, idx) => {
          const catLabel = NATIONAL_MILESTONE_CATEGORY_META[item.category];
          return (
            <article
              key={item.id}
              data-testid={`mobile-milestone-card-${item.number}`}
              className={`rounded-xl overflow-hidden bg-[#FFFDF8] border flex flex-col ${
                item.number === '01'
                  ? 'border-[#E87722]/65 shadow-xs'
                  : 'border-[#E6DFD3]'
              }`}
            >
              {/* Clean 2:1 Photo — Zero Text Over Image */}
              <MilestoneImageFrame
                src={item.imageSrc}
                alt={t(item.imageAlt, currentLang)}
                title={t(item.title, currentLang)}
                category={item.category}
                archivalPhotoYear={item.archivalPhotoYear}
                currentLang={currentLang}
                priority={idx < 4}
                compactCaption={true}
              />

              {/* Compact Scannable Body + Visible "Read details" Button */}
              <div className="p-1.5 flex-1 flex flex-col justify-between gap-1">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-x-1 text-[9.5px] font-semibold text-[#58626B] tabular-nums leading-tight whitespace-nowrap overflow-hidden">
                    <span className="font-mono font-bold text-[#9E4706] shrink-0">{item.year}</span>
                    <span aria-hidden="true" className="shrink-0">·</span>
                    <span className="text-[#126B45] truncate">{t(catLabel, currentLang)}</span>
                  </div>

                  <h2 className="font-display text-[11.5px] font-extrabold text-[#15191D] leading-tight line-clamp-2 min-h-[2.3em]">
                    {t(item.title, currentLang)}
                  </h2>

                  <p className="text-[10px] text-[#455059] leading-tight line-clamp-1">
                    {t(item.preview, currentLang)}
                  </p>
                </div>

                <div className="pt-1 border-t border-[#EBE4D8]">
                  <button
                    type="button"
                    data-testid={`mobile-milestone-read-btn-${item.number}`}
                    onClick={(e) => openDetails(item, e.currentTarget)}
                    className="w-full inline-flex items-center justify-between gap-1 px-2 py-1 rounded-lg bg-[#FAF5EC] hover:bg-[#FFF0DC] active:bg-[#FFE5C2] border border-[#E6D5BD] text-[10.5px] font-extrabold text-[#9E4706] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E87722]"
                  >
                    <span className="truncate">
                      {t(NATIONAL_MILESTONES_COPY.readSummary, currentLang)}
                    </span>
                    <ArrowRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Clear Section Transition Cue into Local Vasai–Virar Work Below */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onJumpToLocalProjects}
          className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#DDD5C7] text-left cursor-pointer active:bg-[#F3EDE2]"
        >
          <div className="min-w-0">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#126B45]">
              {t(
                {
                  en: 'Continue Below · Local Regional Work',
                  mr: 'खाली पुढे पहा · स्थानिक प्रादेशिक विकास कार्य',
                  hi: 'नीचे देखें · स्थानीय क्षेत्रीय विकास कार्य'
                },
                currentLang
              )}
            </p>
            <p className="font-display text-xs font-extrabold text-[#15191D] truncate">
              {t(
                {
                  en: 'Vasai–Virar Development Projects & Civic Works',
                  mr: 'वसई–विरार विकास प्रकल्प व नागरी कामे',
                  hi: 'वसई–विरार विकास परियोजनाएँ एवं नागरिक कार्य'
                },
                currentLang
              )}
            </p>
          </div>
          <ArrowDown className="w-4 h-4 text-[#126B45] shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile Detail Bottom Sheet Modal (Portal) */}
      {selectedItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-testid="mobile-milestone-detail-backdrop"
            className="fixed inset-0 z-[70] bg-[#15191D]/65 backdrop-blur-xs flex items-end justify-center p-0"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeDetails();
            }}
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-milestone-dialog-title"
              data-testid="mobile-milestone-detail-dialog"
              className="w-full max-h-[88dvh] bg-[#FFFDF8] rounded-t-3xl border-t border-[#E6DFD3] shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Sticky Header */}
              <div className="px-4 py-3 border-b border-[#E6DFD3] bg-[#FAF9F6] flex items-center justify-between gap-3 shrink-0">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-[#58626B] tabular-nums min-w-0">
                  <span className="font-mono font-bold text-[#9E4706]">{selectedItem.year}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#126B45]">
                    {t(NATIONAL_MILESTONE_CATEGORY_META[selectedItem.category], currentLang)}
                  </span>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  data-testid="mobile-milestone-dialog-close"
                  onClick={closeDetails}
                  aria-label={t(
                    {
                      en: 'Close milestone details',
                      mr: 'तपशील बंद करा',
                      hi: 'विवरण बंद करें'
                    },
                    currentLang
                  )}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white border border-[#DDD5C7] text-[#15191D] active:bg-[#FDF3E7] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Sheet Body */}
              <div className="overflow-y-auto flex-1 pb-[calc(28px+env(safe-area-inset-bottom,0px))]">
                <MilestoneImageFrame
                  src={selectedItem.imageSrc}
                  alt={t(selectedItem.imageAlt, currentLang)}
                  title={t(selectedItem.title, currentLang)}
                  category={selectedItem.category}
                  archivalPhotoYear={selectedItem.archivalPhotoYear}
                  currentLang={currentLang}
                />

                <div className="px-4 pt-4 space-y-4">
                  <h2
                    id="mobile-milestone-dialog-title"
                    className="font-display text-lg font-extrabold text-[#15191D] leading-snug"
                  >
                    {t(selectedItem.title, currentLang)}
                  </h2>

                  <p className="text-sm text-[#1E242B] leading-relaxed">
                    {t(selectedItem.summary, currentLang)}
                  </p>

                  {selectedItem.number === '01' && (
                    <div className="grid grid-cols-1 gap-2.5">
                      <div className="rounded-xl bg-[#FAF9F6] border border-[#E6DFD3] px-3.5 py-2.5">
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
                      <div className="rounded-xl bg-[#FAF9F6] border border-[#E6DFD3] px-3.5 py-2.5">
                        <p className="text-sm font-extrabold text-[#15191D] tabular-nums">
                          {t(NATIONAL_MILESTONES_COPY.heroFeatureFacts.lokSabhaCeiling, currentLang)}
                        </p>
                        <p className="text-xs text-[#58626B] mt-0.5">
                          {t(NATIONAL_MILESTONES_COPY.heroFeatureFacts.delimitationNote, currentLang)}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="rounded-xl bg-[#FAF9F6] border border-[#E6DFD3] p-3.5 space-y-1">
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
                    <p className="text-xs text-[#36403A] leading-relaxed">
                      {t(selectedItem.institutionalNote, currentLang)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E6DFD3] space-y-2 text-xs text-[#58626B]">
                    <div>
                      <span className="font-semibold text-[#15191D]">
                        {t(
                          {
                            en: 'Photo credit',
                            mr: 'छायाचित्र श्रेय',
                            hi: 'फ़ोटो श्रेय'
                          },
                          currentLang
                        )}:{' '}
                      </span>
                      <span>{t(selectedItem.imageCredit, currentLang)}</span>
                    </div>
                    <p className="leading-relaxed">
                      {t(selectedItem.photoProvenanceNote, currentLang)}
                    </p>

                    {selectedItem.verifiedSource && (
                      <div className="pt-1.5">
                        <a
                          href={selectedItem.verifiedSource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF9F6] border border-[#126B45]/35 text-xs font-bold text-[#126B45]"
                        >
                          <span>{t(selectedItem.verifiedSource.label, currentLang)}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};
