import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Info,
  Landmark,
  ShieldCheck,
  X
} from 'lucide-react';
import { Lang, LocalizedText, t } from '../../data/dossier/types';
import { GovernmentSchemeCardData, SchemeJurisdiction } from '../../data/dossier/schemesV2';

interface GovernmentSchemesSectionProps {
  sectionId: string;
  jurisdiction: SchemeJurisdiction;
  eyebrow: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  schemes: readonly GovernmentSchemeCardData[];
  currentLang: Lang;
  tinted?: boolean;
}

/**
 * Reusable Government Schemes Section (used for both 8 National & 8 Maharashtra schemes):
 * - Centered .bva-section-header with consistent typography scale
 * - Strictly equal-sized 4x2 desktop grid (grid-cols-1 sm:grid-cols-2 lg:grid-cols-4)
 * - Compact mobile presentation (shows first 4 cards initially with Show All 8 toggle for fast mobile scroll)
 * - Direct official gov.in portal links + accessible detail modal
 * - Clear statutory notice confirming public welfare schemes are completely independent of BJP membership
 */
export const GovernmentSchemesSection: React.FC<GovernmentSchemesSectionProps> = ({
  sectionId,
  jurisdiction,
  eyebrow,
  title,
  summary,
  schemes,
  currentLang,
  tinted = false
}) => {
  const prefersReduced = Boolean(useReducedMotion());
  const [selectedScheme, setSelectedScheme] = useState<GovernmentSchemeCardData | null>(null);
  const [showAllMobile, setShowAllMobile] = useState(false);

  const isNational = jurisdiction === 'national';

  return (
    <section
      id={sectionId}
      data-testid={sectionId}
      aria-labelledby={`heading-${sectionId}`}
      className={`bva-section border-t border-[#E6DFD3]/85 scroll-mt-24 ${
        tinted ? 'bg-[#F5F2EB]/45' : ''
      }`}
    >
      <div className="bva-container space-y-7">
        {/* Centered Header */}
        <header className="bva-section-header">
          <p className="bva-section-eyebrow">{t(eyebrow, currentLang)}</p>
          <h2 id={`heading-${sectionId}`} className="bva-section-title mt-1.5">
            {t(title, currentLang)}
          </h2>
          <p className="bva-section-summary mt-2.5">{t(summary, currentLang)}</p>

          {/* Clear Public-Welfare Independence Notice */}
          <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFDF8]/90 border border-[#E6DFD3] text-[11.5px] font-semibold text-[#3F4952]">
            <ShieldCheck className="w-4 h-4 text-[#126B45] shrink-0" aria-hidden="true" />
            <span>
              {t(
                {
                  mr: 'सर्व शासकीय योजना सार्वजनिक असून भाजप सदस्यत्वापासून पूर्णपणे स्वतंत्र आहेत.',
                  en: 'All government welfare schemes are public entitlements and completely independent of BJP membership.',
                  hi: 'सभी सरकारी कल्याणकारी योजनाएँ सार्वजनिक हैं और भाजपा सदस्यता से पूर्णतः स्वतंत्र हैं।'
                },
                currentLang
              )}
            </span>
          </div>
        </header>

        {/* 8 Strictly Equal-Sized Scheme Cards (4x2 on Desktop, 2-col Tablet, Expandable Compact Mobile) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
          {schemes.map((scheme, idx) => {
            const hiddenOnCompactMobile = !showAllMobile && idx >= 4;
            return (
              <motion.article
                key={scheme.id}
                data-testid={`scheme-card-${scheme.id}`}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.01 }}
                transition={{
                  duration: 0.24,
                  delay: (idx % 4) * 0.03,
                  ease: [0.22, 1, 0.36, 1]
                }}
                className={`${
                  hiddenOnCompactMobile ? 'hidden sm:flex' : 'flex'
                } group bjp-glass-card rounded-2xl sm:rounded-3xl overflow-hidden flex-col justify-between border-t-[3px] ${
                  isNational ? 'border-t-[#FF9933]' : 'border-t-[#126B45]'
                } hover:border-[#D7C7AE] transition-all h-full`}
              >
                {/* Integrated Compact Visual Strip (preserves exact vertical space occupancy) */}
                <div className="relative h-[86px] w-full overflow-hidden bg-[#EAE2D4] border-b border-[#E6DFD3] shrink-0">
                  <img
                    src={scheme.imageSrc}
                    alt={t(scheme.title, currentLang)}
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    data-testid={`scheme-img-${scheme.id}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#15191D]/72 via-[#15191D]/18 to-transparent" />
                  <div className="absolute bottom-2 inset-x-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFFDF8]/92 text-[10px] font-bold uppercase tracking-[0.11em] text-[#15191D] shadow-xs">
                      <Landmark
                        className={`w-3 h-3 shrink-0 ${
                          isNational ? 'text-[#B8520A]' : 'text-[#126B45]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate max-w-[130px]">{t(scheme.category, currentLang)}</span>
                    </span>
                    <span className="font-mono text-[10px] font-extrabold text-[#FFFDF8]/95 bg-[#15191D]/55 px-1.5 py-0.5 rounded">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                </div>

                {/* Compact Balanced Card Content */}
                <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <h3 className="bjp-card-title text-[15px] leading-snug line-clamp-2 min-h-[2.5em]">
                      {t(scheme.title, currentLang)}
                    </h3>

                    <p className="text-[11px] font-semibold text-[#58626B] line-clamp-1">
                      {t(scheme.ministryOrDept, currentLang)}
                    </p>

                    <p className="bjp-card-summary text-[12.5px] leading-snug line-clamp-2">
                      {t(scheme.summary, currentLang)}
                    </p>
                  </div>

                  {/* Official Portal + Details Actions */}
                  <div className="pt-2.5 border-t border-[#EBE4D8] flex items-center justify-between gap-2">
                    <a
                      href={scheme.officialPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`scheme-portal-${scheme.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#126B45] hover:text-[#B8520A] transition-colors truncate"
                    >
                      <span className="truncate">{scheme.officialPortalLabel}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setSelectedScheme(scheme)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] border border-[#E6DFD3] hover:border-[#126B45] text-[11px] font-bold text-[#15191D] cursor-pointer shrink-0"
                    >
                      <Info className="w-3 h-3 text-[#E87722]" aria-hidden="true" />
                      <span>{t({ mr: 'माहिती', en: 'Details', hi: 'विवरण' }, currentLang)}</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Mobile Expand Button so 8-card sections stay compact on mobile */}
        {schemes.length > 4 && (
          <div className="flex justify-center sm:hidden">
            <button
              type="button"
              data-testid={`${sectionId}-mobile-toggle`}
              onClick={() => setShowAllMobile((prev) => !prev)}
              className="bjp-btn-secondary text-xs min-h-[42px] px-5"
            >
              <span>
                {showAllMobile
                  ? t({ mr: 'कमी योजना पहा', en: 'Show fewer schemes', hi: 'कम योजनाएँ देखें' }, currentLang)
                  : t(
                      {
                        mr: `सर्व ${schemes.length} योजना पहा`,
                        en: `Show all ${schemes.length} schemes`,
                        hi: `सभी ${schemes.length} योजनाएँ देखें`
                      },
                      currentLang
                    )}
              </span>
              {showAllMobile ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Accessible Scheme Detail Modal */}
      {selectedScheme &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="scheme-detail-modal-title"
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#15191D]/55 backdrop-blur-sm"
            onClick={() => setSelectedScheme(null)}
          >
            <div
              className="w-full max-w-lg rounded-3xl bg-[#FFFDF8] border border-[#E6DFD3] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-36 sm:h-40 w-full bg-[#EAE2D4] shrink-0">
                <img
                  src={selectedScheme.imageSrc}
                  alt={t(selectedScheme.title, currentLang)}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#15191D]/65 via-transparent to-transparent" />
                <button
                  type="button"
                  onClick={() => setSelectedScheme(null)}
                  aria-label="Close scheme details"
                  className="absolute top-3 right-3 w-10 h-10 rounded-xl bg-[#FFFDF8]/92 border border-[#DDD5C7] flex items-center justify-center text-[#15191D] hover:bg-[#FAF9F6] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 sm:p-7 space-y-4 overflow-y-auto">
                <div className="pb-3 border-b border-[#E6DFD3]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B8520A]">
                    {t(selectedScheme.category, currentLang)} ·{' '}
                    {selectedScheme.jurisdiction === 'national'
                      ? t({ mr: 'भारत सरकार', en: 'Government of India', hi: 'भारत सरकार' }, currentLang)
                      : t({ mr: 'महाराष्ट्र शासन', en: 'Government of Maharashtra', hi: 'महाराष्ट्र शासन' }, currentLang)}
                  </p>
                  <h3
                    id="scheme-detail-modal-title"
                    className="mt-1 font-display text-xl font-extrabold text-[#15191D]"
                  >
                    {t(selectedScheme.title, currentLang)}
                  </h3>
                </div>

              <div className="space-y-3 text-sm text-[#3F4952]">
                <p className="text-xs font-bold text-[#126B45]">
                  {t(selectedScheme.ministryOrDept, currentLang)}
                </p>
                <p className="leading-relaxed">{t(selectedScheme.summary, currentLang)}</p>
                <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E6DFD3] text-xs leading-relaxed">
                  <p className="font-bold text-[#15191D] mb-1">
                    {t(
                      {
                        mr: 'पात्रता व अधिकृत अर्ज माहिती',
                        en: 'Eligibility & Official Application Guidance',
                        hi: 'पात्रता एवं आधिकारिक आवेदन मार्गदर्शन'
                      },
                      currentLang
                    )}
                  </p>
                  <p>{t(selectedScheme.eligibilityOverview, currentLang)}</p>
                </div>
                <p className="text-[11.5px] text-[#58626B]">
                  {t(
                    {
                      mr: 'नोंद: शासकीय कल्याणकारी योजनांचे अर्ज व पात्रता थेट संबंधित सरकारी पोर्टलवरच निश्चित केली जाते; याचा भाजप सदस्यत्वाशी कोणताही संबंध नाही.',
                      en: 'Note: Eligibility and applications are administered exclusively via official government portals and are completely independent of BJP membership.',
                      hi: 'नोट: पात्रता एवं आवेदन केवल आधिकारिक सरकारी पोर्टलों पर संचालित होते हैं और भाजपा सदस्यता से पूर्णतः स्वतंत्र हैं।'
                    },
                    currentLang
                  )}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E6DFD3] flex flex-wrap gap-2.5">
                <a
                  href={selectedScheme.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bjp-btn-primary text-xs flex-1"
                >
                  <span>
                    {t(
                      {
                        mr: `अधिकृत पोर्टल उघडा (${selectedScheme.officialPortalLabel})`,
                        en: `Open Official Portal (${selectedScheme.officialPortalLabel})`,
                        hi: `आधिकारिक पोर्टल खोलें (${selectedScheme.officialPortalLabel})`
                      },
                      currentLang
                    )}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};
