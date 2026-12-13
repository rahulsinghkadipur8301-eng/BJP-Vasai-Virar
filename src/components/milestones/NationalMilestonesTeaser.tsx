import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  NATIONAL_MILESTONE_CATEGORY_META,
  NATIONAL_MILESTONES,
  NATIONAL_MILESTONES_COPY,
  NationalMilestoneCategory,
  getNationalMilestoneCounts
} from '../../data/dossier/nationalMilestones';
import { Lang, t } from '../../data/dossier/types';
import { MilestoneImageFrame } from './MilestoneImageFrame';

interface NationalMilestonesTeaserProps {
  currentLang: Lang;
  variant: 'homepage' | 'leadership';
  onOpenMilestonesPage: (category?: NationalMilestoneCategory) => void;
}

const CATEGORY_ORDER: readonly NationalMilestoneCategory[] = [
  'reforms',
  'landmarks',
  'economy',
  'public-services'
];

export const NationalMilestonesTeaser: React.FC<NationalMilestonesTeaserProps> = ({
  currentLang,
  variant,
  onOpenMilestonesPage
}) => {
  const featured = NATIONAL_MILESTONES[0];
  const counts = getNationalMilestoneCounts(NATIONAL_MILESTONES);
  const isHomepage = variant === 'homepage';

  return (
    <div
      data-testid={`national-milestones-teaser-${variant}`}
      className="space-y-6"
    >
      {/* Header matching existing site section headers */}
      {isHomepage ? (
        <header className="bva-section-header">
          <p className="bva-section-eyebrow">
            {t(NATIONAL_MILESTONES_COPY.eyebrow, currentLang)}
          </p>
          <h2 id="heading-national-milestones" className="bva-section-title mt-1.5">
            {t(NATIONAL_MILESTONES_COPY.title, currentLang)}
          </h2>
          <p className="bva-section-summary mt-2.5">
            {t(NATIONAL_MILESTONES_COPY.subtitle, currentLang)}
          </p>
          <button
            type="button"
            data-testid="homepage-milestones-cta"
            onClick={() => onOpenMilestonesPage()}
            className="bjp-btn-primary text-xs sm:text-sm mt-4"
          >
            <span>{t(NATIONAL_MILESTONES_COPY.viewAllCta, currentLang)}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </header>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="bva-section-eyebrow">
              {t(NATIONAL_MILESTONES_COPY.eyebrow, currentLang)}
            </p>
            <h2
              id="leadership-national-milestones-heading"
              className="font-display text-2xl sm:text-3xl font-extrabold text-[#15191D]"
            >
              {t(NATIONAL_MILESTONES_COPY.title, currentLang)}
            </h2>
            <p className="text-sm text-[#455059] leading-relaxed">
              {t(NATIONAL_MILESTONES_COPY.subtitle, currentLang)}
            </p>
          </div>
          <button
            type="button"
            data-testid="leadership-milestones-cta"
            onClick={() => onOpenMilestonesPage()}
            className="bjp-btn-primary self-start sm:self-auto text-xs sm:text-sm shrink-0"
          >
            <span>{t(NATIONAL_MILESTONES_COPY.viewAllCta, currentLang)}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Compact Editorial Lead Teaser Card for Item 01 + Quick Category Directory */}
      <article className="bjp-glass-card rounded-2xl overflow-hidden border border-[#E6DFD3]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Date, Headline, Concise Explanation & Key Legislative Facts */}
          <div className="lg:col-span-7 p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#58626B] tabular-nums">
                <span className="font-mono font-bold text-[#9E4706]">{featured.year}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#126B45]">
                  {t(NATIONAL_MILESTONE_CATEGORY_META[featured.category], currentLang)}
                </span>
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#15191D] leading-snug">
                {t(featured.title, currentLang)}
              </h3>

              <p className="text-sm text-[#36403A] leading-relaxed">
                {t(featured.preview, currentLang)}
              </p>

              {/* Static factual figures (no count-up animation) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-[#FAF9F6] border border-[#E6DFD3] px-3.5 py-2.5">
                  <p className="text-sm font-extrabold text-[#15191D] leading-snug">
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
                  <p className="text-sm font-extrabold text-[#15191D] leading-snug tabular-nums">
                    {t(NATIONAL_MILESTONES_COPY.heroFeatureFacts.lokSabhaCeiling, currentLang)}
                  </p>
                  <p className="text-xs text-[#58626B] mt-0.5">
                    {t(NATIONAL_MILESTONES_COPY.heroFeatureFacts.delimitationNote, currentLang)}
                  </p>
                </div>
              </div>
            </div>

            {/* Category Jump Strip + Direct Page Redirect */}
            <div className="pt-4 border-t border-[#E6DFD3] flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label={t(
                  {
                    en: 'Browse milestone categories',
                    mr: 'श्रेणीनुसार टप्पे पहा',
                    hi: 'श्रेणी के अनुसार मील के पत्थर देखें'
                  },
                  currentLang
                )}
              >
                {CATEGORY_ORDER.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onOpenMilestonesPage(cat)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl bg-[#FAF9F6] hover:bg-[#FFF4E8] border border-[#E6DFD3] hover:border-[#D46A18] text-xs font-bold text-[#15191D] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                  >
                    <span>{t(NATIONAL_MILESTONE_CATEGORY_META[cat], currentLang)}</span>
                    <span className="font-mono text-[11px] text-[#126B45] tabular-nums">
                      ({counts[cat]})
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onOpenMilestonesPage()}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#9E4706] hover:text-[#15191D] transition-colors duration-200 cursor-pointer whitespace-nowrap"
              >
                <span>
                  {t(
                    {
                      en: 'Open full 20-milestone record',
                      mr: 'संपूर्ण २० टप्पे पहा',
                      hi: 'सभी 20 अभिलेख खोलें'
                    },
                    currentLang
                  )}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right: 16:9 Archival Photograph (Clean, no text overlay) */}
          <div className="lg:col-span-5 bg-[#FAF8F3] lg:border-l border-t lg:border-t-0 border-[#E6DFD3] flex flex-col justify-between">
            <MilestoneImageFrame
              src={featured.imageSrc}
              alt={t(featured.imageAlt, currentLang)}
              title={t(featured.title, currentLang)}
              category={featured.category}
              width={featured.imageWidth}
              height={featured.imageHeight}
              archivalPhotoYear={featured.archivalPhotoYear}
              currentLang={currentLang}
              className="flex-1 flex flex-col"
            />
            <p className="px-4 py-2.5 text-[11px] text-[#58626B] leading-snug">
              {t(featured.imageCredit, currentLang)}
            </p>
          </div>
        </div>
      </article>
    </div>
  );
};
