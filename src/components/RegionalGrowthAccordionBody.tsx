import React from 'react';
import {
  REGIONAL_GROWTH_ACCORDION_LABELS,
  getRegionalImpactStats,
  getSamitiWardBeneficiaryBreakdown,
  pickLocalizedText
} from '../utils/regionalGrowthMetrics';
import type { Lang } from '../data/dossier/types';

interface RegionalGrowthAccordionBodyProps {
  currentLang: Lang;
  variant: 'desktop' | 'mobile';
}

const IMPACT_STATS = getRegionalImpactStats();
const SAMITI_ROWS = getSamitiWardBeneficiaryBreakdown();

export const RegionalGrowthAccordionBody: React.FC<RegionalGrowthAccordionBodyProps> = ({
  currentLang,
  variant
}) => {
  const isDesktop = variant === 'desktop';

  return (
    <div
      data-accordion-ignore="true"
      className="text-left space-y-2.5 border-t border-[#15191D]/12 pt-2.5"
    >
      {/* Verified Impact Stats (2x2 Compact Grid) */}
      <div>
        <p className="text-[9.5px] font-extrabold uppercase tracking-[0.11em] text-[#8F3A04] mb-1.5">
          {pickLocalizedText(REGIONAL_GROWTH_ACCORDION_LABELS.sectionMetricsHeading, currentLang)}
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {IMPACT_STATS.map((stat, idx) => (
            <div
              key={stat.id}
              data-testid={`impact-metric-${stat.id}-${variant}`}
              className="rounded-xl bg-[#FFFDF8]/78 border border-[#E6DFD3]/90 px-2 py-1.5 shadow-[0_2px_8px_-4px_rgba(21,25,29,0.08)]"
            >
              <p
                className={`font-display font-extrabold tabular-nums leading-tight ${
                  idx % 2 === 0 ? 'text-[#B8520A]' : 'text-[#0E5E3B]'
                } ${isDesktop ? 'text-[12px]' : 'text-[11.5px]'}`}
              >
                {pickLocalizedText(stat.value, currentLang)}
              </p>
              <p className="text-[9.5px] font-bold text-[#15191D] leading-tight mt-0.5">
                {pickLocalizedText(stat.label, currentLang)}
              </p>
              <p className="text-[8.5px] font-medium text-[#47535D] leading-tight mt-0.5 line-clamp-1">
                {pickLocalizedText(stat.detail, currentLang)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Ward-Level / Prabhag Samiti Beneficiary & Representation Breakdown */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
          <p className="text-[9.5px] font-extrabold uppercase tracking-[0.1em] text-[#0A4D30]">
            {pickLocalizedText(REGIONAL_GROWTH_ACCORDION_LABELS.sectionWardsHeading, currentLang)}
          </p>
        </div>

        <p className="text-[9px] font-semibold text-[#3B444B] bg-[#ECF6F1]/85 border border-[#126B45]/20 rounded-lg px-2 py-1 mb-1.5">
          {pickLocalizedText(REGIONAL_GROWTH_ACCORDION_LABELS.waterShareBadge, currentLang)}
        </p>

        <div
          data-testid={`ward-beneficiary-list-${variant}`}
          className={`overflow-y-auto overscroll-contain space-y-1 pr-1 ${
            isDesktop ? 'max-h-[100px]' : 'max-h-[132px]'
          }`}
        >
          {SAMITI_ROWS.map((row) => (
            <div
              key={row.code}
              data-testid={`samiti-row-${row.code}-${variant}`}
              className="flex items-center justify-between gap-2 rounded-lg bg-[#FFFDF8]/72 border border-[#E6DFD3]/80 px-2 py-1 text-[10px]"
            >
              <div className="min-w-0 flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center justify-center w-4 h-4 rounded-md text-[9px] font-extrabold shrink-0 ${
                    row.bjpCorporators > 0
                      ? 'bg-[#FF9933]/25 text-[#8F3A04] border border-[#FF9933]/45'
                      : 'bg-[#E6DFD3]/65 text-[#3B444B] border border-[#D4CBB9]'
                  }`}
                >
                  {row.code}
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-[#15191D] truncate leading-tight">
                    {pickLocalizedText(row.shortArea, currentLang)}
                  </p>
                  <p className="text-[8.5px] font-semibold text-[#58626B] truncate leading-tight">
                    {row.prabhagRangeLabel}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right tabular-nums leading-tight">
                <p className="font-extrabold text-[#15191D] text-[9.5px]">
                  {row.totalWardSeats}{' '}
                  <span className="font-semibold text-[#47535D]">
                    {pickLocalizedText(REGIONAL_GROWTH_ACCORDION_LABELS.seatsUnit, currentLang)}
                  </span>
                </p>
                {row.bjpCorporators > 0 && (
                  <p className="text-[8.5px] font-extrabold text-[#0E5E3B]">
                    {row.bjpCorporators}{' '}
                    {pickLocalizedText(REGIONAL_GROWTH_ACCORDION_LABELS.bjpSeatsUnit, currentLang)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
