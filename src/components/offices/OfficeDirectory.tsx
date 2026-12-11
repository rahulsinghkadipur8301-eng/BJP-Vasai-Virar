import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Search
} from 'lucide-react';
import { Lang, LocalizedText, t } from '../../data/dossier/types';
import {
  BjpOfficeArea,
  BjpOfficeRecord,
  FEATURED_REPRESENTATIVE_OFFICES,
  LOCAL_OFFICE_RECORDS,
  VERIFICATION_STATUS_LABELS,
  buildOfficeDirectionsUrl,
  buildOfficeMapsUrl,
  filterBjpOffices
} from '../../data/dossier/bjpOfficesV2';

const AREA_FILTER_OPTIONS: readonly { id: BjpOfficeArea; label: LocalizedText }[] = [
  { id: 'all', label: { mr: 'सर्व क्षेत्रे', en: 'All Areas', hi: 'सभी क्षेत्र' } },
  { id: 'vasai', label: { mr: 'वसई', en: 'Vasai', hi: 'वसई' } },
  { id: 'virar', label: { mr: 'विरार', en: 'Virar', hi: 'विरार' } },
  { id: 'nalasopara', label: { mr: 'नालासोपारा', en: 'Nalasopara', hi: 'नालासोपारा' } },
  { id: 'palghar', label: { mr: 'पालघर', en: 'Palghar', hi: 'पालघर' } }
];

const STATUS_BADGE_STYLES: Record<BjpOfficeRecord['verificationStatus'], string> = {
  verified: 'bg-[#ECF6F1] text-[#126B45] border-[#126B45]/25',
  'map-listed': 'bg-[#FFF4E8] text-[#B8520A] border-[#FF9933]/35',
  'published-address': 'bg-[#F0F4F8] text-[#15253C] border-[#15253C]/20',
  unverified: 'bg-[#F7F1E5] text-[#7A541F] border-[#C8A66E]/45'
};

interface OfficeDirectoryProps {
  currentLang: Lang;
  mode?: 'homepage' | 'full';
  onOpenFullPage?: () => void;
  compactHeader?: boolean;
}

const HOMEPAGE_AREA_TILES: ReadonlyArray<{
  code: string;
  area: LocalizedText;
  detail: LocalizedText;
  accent: string;
}> = [
  {
    code: '01',
    area: { mr: 'वसई व नायगाव', en: 'Vasai & Naigaon', hi: 'वसई एवं नायगांव' },
    detail: { mr: '५ स्थानिक + १ आमदार कार्यालय', en: '5 Local + 1 MLA Office', hi: '5 स्थानीय + 1 विधायक कार्यालय' },
    accent: 'text-[#126B45]'
  },
  {
    code: '02',
    area: { mr: 'विरार पूर्व व पश्चिम', en: 'Virar East & West', hi: 'विरार पूर्व एवं पश्चिम' },
    detail: { mr: '८ स्थानिक कार्यालय नोंदी', en: '8 Local Office Records', hi: '8 स्थानीय कार्यालय अभिलेख' },
    accent: 'text-[#B8520A]'
  },
  {
    code: '03',
    area: { mr: 'नालासोपारा पूर्व व पश्चिम', en: 'Nalasopara East & West', hi: 'नालासोपारा पूर्व एवं पश्चिम' },
    detail: { mr: '४ स्थानिक + १ आमदार कार्यालय', en: '4 Local + 1 MLA Office', hi: '4 स्थानीय + 1 विधायक कार्यालय' },
    accent: 'text-[#15253C]'
  },
  {
    code: '04',
    area: { mr: 'पालघर जिल्हा', en: 'Palghar District', hi: 'पालघर जिला' },
    detail: { mr: '३ स्थानिक + १ खासदार कार्यालय', en: '3 Local + 1 MP Office', hi: '3 स्थानीय + 1 सांसद कार्यालय' },
    accent: 'text-[#126B45]'
  }
];

/**
 * BJP Offices & Jan Sampark Kendras Directory:
 * - mode="homepage": Showcases ONLY the 3 Featured Representative Offices (MP Dr. Savara, MLA Rajan Naik,
 *   MLA Sneha Dube Pandit) followed by the architectural summary banner redirecting to the full Offices page.
 * - mode="full": Complete directory of all 3 featured + 20 local office records with area filters & search.
 */
export const OfficeDirectory: React.FC<OfficeDirectoryProps> = ({
  currentLang,
  mode = 'full',
  onOpenFullPage
}) => {
  const isHomepageMode = mode === 'homepage';
  const prefersReduced = Boolean(useReducedMotion());
  const [areaFilter, setAreaFilter] = useState<BjpOfficeArea>('all');
  const [query, setQuery] = useState('');
  const [showAllLocalMobile, setShowAllLocalMobile] = useState(false);

  const isFiltered = areaFilter !== 'all' || query.trim().length > 0;

  const { featuredMatches, localMatches } = useMemo(
    () => filterBjpOffices({ area: areaFilter, query }),
    [areaFilter, query]
  );

  // Featured Representative Offices stay visible at the top in default view;
  // when filtering or searching, only matching featured representatives are shown (never duplicated).
  const displayedFeatured = isFiltered ? featuredMatches : [...FEATURED_REPRESENTATIVE_OFFICES];
  const totalDisplayed = displayedFeatured.length + localMatches.length;

  const renderOfficeCard = (office: BjpOfficeRecord, idx: number, isFeaturedCard = false) => {
    const mapsUrl = buildOfficeMapsUrl(office);
    const directionsUrl = buildOfficeDirectionsUrl(office);
    const statusLabel = VERIFICATION_STATUS_LABELS[office.verificationStatus];

    return (
      <motion.article
        key={office.id}
        data-testid={`office-card-${office.id}`}
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.36, delay: Math.min(idx, 5) * 0.04, ease: [0.22, 1, 0.36, 1] }}
        className={`bjp-glass-card rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#D7C7AE] transition-all ${
          isFeaturedCard ? 'border-t-[3px] border-t-[#FF9933]' : ''
        }`}
      >
        <div className="space-y-3">
          {/* Top Status & Area Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.11em] text-[#126B45]">
              <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t(office.areaBadge, currentLang)}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10.5px] font-bold border ${
                STATUS_BADGE_STYLES[office.verificationStatus]
              }`}
            >
              {office.verificationStatus === 'verified' ? (
                <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
              ) : office.verificationStatus === 'unverified' ? (
                <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
              ) : null}
              <span>{t(statusLabel, currentLang)}</span>
            </span>
          </div>

          {/* Representative Header (for Featured 3) or Local Office Title */}
          <div>
            {office.representativeName && (
              <p className="text-xs font-bold text-[#B8520A]">
                {t(office.representativeName, currentLang)}
                {office.roleLabel ? ` · ${t(office.roleLabel, currentLang)}` : ''}
              </p>
            )}
            <h3 className="bjp-card-title mt-0.5">
              {office.recordNumber ? (
                <span className="font-mono text-xs text-[#9E4706] mr-1.5">
                  #{String(office.recordNumber).padStart(2, '0')}
                </span>
              ) : null}
              {t(office.title, currentLang)}
            </h3>
          </div>

          {/* Address + Plus Code + Contact Block */}
          <div className="p-3 sm:p-3.5 rounded-2xl bg-[#FAF9F6]/90 border border-[#E6DFD3] space-y-2 text-xs sm:text-[13px] text-[#3F4952]">
            <div className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#E87722] shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-relaxed">
                {t(office.address, currentLang)}
                {office.plusCode && (
                  <span className="ml-1.5 font-mono text-[11px] font-semibold text-[#15253C]">
                    ({office.plusCode})
                  </span>
                )}
              </span>
            </div>

            {office.phone && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
                <a
                  href={`tel:+91${office.phone.replace(/\D/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-bold text-[#126B45] hover:text-[#B8520A]"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="font-mono">{office.phone}</span>
                </a>
                {office.email && (
                  <a
                    href={`mailto:${office.email}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#15253C] hover:text-[#B8520A] break-all"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{office.email}</span>
                  </a>
                )}
              </div>
            )}

            {office.verificationNote && (
              <p className="text-[11.5px] font-medium text-[#7A541F] pt-1 border-t border-[#EBE4D8]">
                {t(office.verificationNote, currentLang)}
              </p>
            )}

            {office.duplicateNote && (
              <p className="text-[11.5px] font-medium text-[#58626B] pt-1 border-t border-[#EBE4D8]">
                {t(office.duplicateNote, currentLang)}
              </p>
            )}

            {office.confirmBeforeVisiting && !office.callToConfirmHint && (
              <p className="text-[11px] font-bold text-[#7A541F]">
                {t(
                  {
                    mr: 'भेटीपूर्वी स्थानाची खात्री करा',
                    en: 'Confirm location before visiting',
                    hi: 'भेंट से पूर्व स्थान की पुष्टि करें'
                  },
                  currentLang
                )}
              </p>
            )}
          </div>

          {/* Public Sources */}
          {office.sources && office.sources.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#58626B]">
              <span className="font-semibold">
                {t({ mr: 'स्रोत:', en: 'Sources:', hi: 'स्रोत:' }, currentLang)}
              </span>
              {office.sources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#126B45] hover:text-[#B8520A]"
                >
                  <span>{src.label}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Action Row: Maps Link + Optional Verified Directions / Call-to-Confirm Notice */}
        <div className="pt-3 border-t border-[#EBE4D8] flex flex-wrap items-center gap-2">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`office-map-link-${office.id}`}
            className={`${
              isFeaturedCard ? 'bjp-btn-primary' : 'bjp-btn-secondary'
            } text-xs px-3.5 min-h-[40px] flex-1 sm:flex-initial`}
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t(office.mapButtonLabel, currentLang)}</span>
          </a>

          {directionsUrl && (
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`office-directions-${office.id}`}
              className="bjp-btn-forest text-xs px-3.5 min-h-[40px] flex-1 sm:flex-initial"
            >
              <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {t({ mr: 'दिशानिर्देश', en: 'Directions', hi: 'दिशा-निर्देश' }, currentLang)}
              </span>
            </a>
          )}

          {office.callToConfirmHint && (
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#7A541F] bg-[#F7F1E5] border border-[#C8A66E]/40 rounded-xl px-3 py-2">
              <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t(office.callToConfirmHint, currentLang)}</span>
            </span>
          )}
        </div>
      </motion.article>
    );
  };

  return (
    <div className="space-y-7">
      {/* Centered Section Header */}
      <header className="bva-section-header">
        <p className="bva-section-eyebrow">
          {t(
            {
              mr: 'लोकप्रतिनिधी व स्थानिक संपर्क केंद्रे · वसई–विरार व पालघर',
              en: 'Publicly Identified Offices · Vasai–Virar & Palghar',
              hi: 'सार्वजनिक रूप से चिह्नित कार्यालय · वसई–विरार एवं पालघर'
            },
            currentLang
          )}
        </p>
        <h2 id="heading-jansampark-offices" className="bva-section-title mt-1.5">
          {t(
            {
              mr: 'भाजप कार्यालये आणि जनसंपर्क केंद्रे',
              en: 'BJP Offices & Jan Sampark Kendras',
              hi: 'भाजपा कार्यालय एवं जनसंपर्क केंद्र'
            },
            currentLang
          )}
        </h2>
        <p className="bva-section-summary mt-2.5">
          {t(
            {
              mr: 'वसई, विरार, नालासोपारा आणि पालघरमधील ३ प्रमुख लोकप्रतिनिधी कार्यालये व २० सार्वजनिकरीत्या नोंदवलेल्या स्थानिक कार्यालयांची पडताळणी स्थितीसह निर्देशिका.',
              en: 'A transparent directory of 3 featured representative offices and 20 publicly identified local office records across Vasai, Virar, Nalasopara, and Palghar — with honest verification labels before you visit.',
              hi: 'वसई, विरार, नालासोपारा एवं पालघर में 3 प्रमुख जनप्रतिनिधि कार्यालयों और 20 सार्वजनिक रूप से चिह्नित स्थानीय कार्यालयों की सत्यापन स्थिति सहित निर्देशिका।'
            },
            currentLang
          )}
        </p>
        {!isHomepageMode && onOpenFullPage && (
          <button
            type="button"
            onClick={onOpenFullPage}
            className="bjp-btn-secondary text-xs sm:text-sm mt-4"
          >
            <MapPin className="w-4 h-4 text-[#E87722]" aria-hidden="true" />
            <span>
              {t(
                {
                  mr: 'संपूर्ण कार्यालय पृष्ठ उघडा',
                  en: 'Open Dedicated Offices View',
                  hi: 'समर्पित कार्यालय पृष्ठ खोलें'
                },
                currentLang
              )}
            </span>
          </button>
        )}
      </header>

      {/* Area Filter Bar + Live Search (Full Offices Page ONLY) */}
      {!isHomepageMode && (
      <div className="bjp-glass-card rounded-2xl p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center justify-center lg:justify-start gap-1.5"
            role="group"
            aria-label="Filter BJP offices by area"
          >
            {AREA_FILTER_OPTIONS.map((opt) => {
              const active = areaFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`office-filter-${opt.id}`}
                  onClick={() => {
                    setAreaFilter(opt.id);
                    setShowAllLocalMobile(false);
                  }}
                  aria-pressed={active}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer min-h-[38px] border ${
                    active
                      ? 'bg-[#126B45] text-[#FFFDF8] border-[#126B45]'
                      : 'bg-[#FFFDF8] text-[#3B444B] border-[#E6DFD3] hover:border-[#126B45]'
                  }`}
                >
                  {t(opt.label, currentLang)}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="w-4 h-4 text-[#58626B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              data-testid="office-search-input"
              aria-label={t(
                {
                  mr: 'कार्यालय, प्रतिनिधी किंवा परिसर शोधा',
                  en: 'Search office, representative, locality, or Plus Code',
                  hi: 'कार्यालय, प्रतिनिधि या क्षेत्र खोजें'
                },
                currentLang
              )}
              placeholder={t(
                {
                  mr: 'वसई, विरार, नालासोपारा, पालघर किंवा नाव शोधा...',
                  en: 'Search Vasai, Virar, Nalasopara, Palghar, or name...',
                  hi: 'वसई, विरार, नालासोपारा, पालघर या नाम खोजें...'
                },
                currentLang
              )}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#DDD5C7] text-sm text-[#15191D] placeholder:text-[#78828B] focus:outline-none focus:border-[#126B45]"
            />
          </div>
        </div>
      </div>
      )}

      {/* SECTION A: 3 Featured Representative Offices (Always visible at top; filtered cleanly without duplication) */}
      {displayedFeatured.length > 0 && (
        <div className="space-y-3.5" data-testid="featured-representative-offices">
          <div className="flex items-center justify-between gap-2 px-1">
            <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] text-[#B8520A]">
              {t(
                {
                  mr: 'प्रमुख लोकप्रतिनिधी कार्यालये (खासदार व आमदार)',
                  en: 'Featured Representative Offices (MP & MLAs)',
                  hi: 'प्रमुख जनप्रतिनिधि कार्यालय (सांसद एवं विधायक)'
                },
                currentLang
              )}
            </h3>
            <span className="font-mono text-xs font-semibold text-[#58626B]">
              {displayedFeatured.length}
            </span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
            {displayedFeatured.map((office, idx) => renderOfficeCard(office, idx, true))}
          </div>
        </div>
      )}

      {/* HOMEPAGE SUMMARY BANNER CARD: Redirects to full 23-office page (modeled on user reference layout) */}
      {isHomepageMode && (
        <div
          data-testid="homepage-offices-summary-banner"
          className="bjp-glass-card rounded-3xl p-5 sm:p-7 lg:p-8 border border-[#E6DFD3] bg-[#FFFDF8]/92 shadow-[0_22px_50px_-28px_rgba(21,25,29,0.16)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Info & Action Column */}
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B8520A]">
                  {t(
                    {
                      mr: 'संपूर्ण प्रादेशिक कार्यालय निर्देशिका · वसई–विरार व पालघर',
                      en: 'COMPLETE REGIONAL DIRECTORY · VASAI–VIRAR & PALGHAR',
                      hi: 'संपूर्ण क्षेत्रीय कार्यालय निर्देशिका · वसई–विरार एवं पालघर'
                    },
                    currentLang
                  )}
                </p>
                <h3 className="font-display text-2xl sm:text-[1.75rem] font-extrabold text-[#15191D] tracking-[-0.02em] leading-[1.18]">
                  {t(
                    {
                      mr: 'सर्व २३ भाजप कार्यालये आणि जनसंपर्क केंद्रे एका ठिकाणी पहा',
                      en: 'Explore All 23 BJP Offices & Jan Sampark Kendras',
                      hi: 'सभी 23 भाजपा कार्यालय एवं जनसंपर्क केंद्र एक साथ देखें'
                    },
                    currentLang
                  )}
                </h3>
                <p className="text-sm text-[#455059] leading-relaxed max-w-2xl">
                  {t(
                    {
                      mr: 'वरील ३ प्रमुख लोकप्रतिनिधी कार्यालयांव्यतिरिक्त वसई, नायगाव, विरार, नालासोपारा व पालघरमधील २० स्थानिक कार्यालयांचे पत्ते, Plus Codes, नकाशे व सत्यापन स्थिती पुढील स्वतंत्र पृष्ठावर उपलब्ध आहे.',
                      en: 'Alongside the 3 representative offices above, browse all 20 publicly identified local BJP offices across Vasai, Naigaon, Virar, Nalasopara, and Palghar with search, area filters, Plus Codes, and verification badges.',
                      hi: 'उपरोक्त 3 प्रमुख जनप्रतिनिधि कार्यालयों के अलावा वसई, विरार, नालासोपारा और पालघर के सभी 20 स्थानीय कार्यालयों के पते, Plus Codes, मानचित्र व सत्यापन स्थिति अगले पृष्ठ पर देखें।'
                    },
                    currentLang
                  )}
                </p>
              </div>

              {/* Clean Metric Summary Strip */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 pb-2 border-y border-[#EBE4D8]">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-extrabold text-[#B8520A] tabular-nums">03</span>
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#58626B]">
                    {t({ mr: 'लोकप्रतिनिधी कार्यालये', en: 'Rep Offices', hi: 'प्रतिनिधि कार्यालय' }, currentLang)}
                  </span>
                </div>
                <div className="h-5 w-px bg-[#DED6C8] hidden sm:block" aria-hidden="true" />
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-extrabold text-[#126B45] tabular-nums">20</span>
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#58626B]">
                    {t({ mr: 'स्थानिक कार्यालये', en: 'Local Offices', hi: 'स्थानीय कार्यालय' }, currentLang)}
                  </span>
                </div>
                <div className="h-5 w-px bg-[#DED6C8] hidden sm:block" aria-hidden="true" />
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-extrabold text-[#15253C] tabular-nums">04</span>
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#58626B]">
                    {t({ mr: 'प्रमुख क्षेत्रे', en: 'Areas Covered', hi: 'प्रमुख क्षेत्र' }, currentLang)}
                  </span>
                </div>
              </div>

              {/* Primary Dark-Navy CTA + Secondary Verified Directions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {onOpenFullPage && (
                  <button
                    type="button"
                    data-testid="homepage-open-all-offices-btn"
                    onClick={onOpenFullPage}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#15253C] hover:bg-[#0F1B2D] text-[#FFFDF8] text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.11em] shadow-[0_12px_28px_-14px_rgba(21,37,60,0.65)] transition-all cursor-pointer min-h-[46px]"
                  >
                    <span>
                      {t(
                        {
                          mr: 'सर्व २३ कार्यालये उघडा',
                          en: 'OPEN ALL 23 OFFICES',
                          hi: 'सभी 23 कार्यालय खोलें'
                        },
                        currentLang
                      )}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0 text-[#FF9933]" aria-hidden="true" />
                  </button>
                )}

                <a
                  href={buildOfficeDirectionsUrl(FEATURED_REPRESENTATIVE_OFFICES[2]) || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bjp-btn-secondary text-xs sm:text-[13px] px-4 min-h-[46px]"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#126B45] shrink-0" aria-hidden="true" />
                  <span>
                    {t(
                      {
                        mr: 'सत्यापित कार्यालय दिशानिर्देश',
                        en: 'Verified Office Directions',
                        hi: 'सत्यापित कार्यालय दिशा-निर्देश'
                      },
                      currentLang
                    )}
                  </span>
                </a>
              </div>
            </div>

            {/* Right 2x2 Architectural Area Breakdown Grid (01..04) */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {HOMEPAGE_AREA_TILES.map((tile) => (
                <button
                  key={tile.code}
                  type="button"
                  onClick={() => onOpenFullPage?.()}
                  className="group text-left p-4 rounded-2xl bg-[#FAF9F6] hover:bg-[#FFFDF8] border border-[#E6DFD3] hover:border-[#126B45]/45 transition-all cursor-pointer flex flex-col justify-between gap-2.5 min-h-[112px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-mono text-xs font-extrabold ${tile.accent}`}>
                      {tile.code}
                    </span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#78828B] group-hover:text-[#15253C] group-hover:translate-x-0.5 transition-all"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <p className="font-display text-sm font-extrabold text-[#15191D] leading-snug">
                      {t(tile.area, currentLang)}
                    </p>
                    <p className="mt-0.5 text-[11.5px] font-medium text-[#58626B] leading-snug">
                      {t(tile.detail, currentLang)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION B: 20 Local Office Records (Full Offices Page ONLY) */}
      {!isHomepageMode && localMatches.length > 0 && (
        <div className="space-y-3.5" data-testid="local-office-records">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em] text-[#126B45]">
              {t(
                {
                  mr: `सार्वजनिकरीत्या नोंदवलेली स्थानिक कार्यालये (${localMatches.length} / ${LOCAL_OFFICE_RECORDS.length})`,
                  en: `Publicly Identified Local Office Records (${localMatches.length} of ${LOCAL_OFFICE_RECORDS.length})`,
                  hi: `सार्वजनिक रूप से चिह्नित स्थानीय कार्यालय (${localMatches.length} / ${LOCAL_OFFICE_RECORDS.length})`
                },
                currentLang
              )}
            </h3>
            <span className="text-[11px] font-medium text-[#58626B]">
              {t(
                {
                  mr: 'केवळ सत्यापित स्थानांसाठी दिशानिर्देश उपलब्ध',
                  en: 'Turn-by-turn directions shown only for verified visitor pins',
                  hi: 'दिशा-निर्देश केवल सत्यापित कार्यालय पिन हेतु उपलब्ध'
                },
                currentLang
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
            {localMatches.map((office, idx) => {
              const hiddenOnCompactMobile = !showAllLocalMobile && !isFiltered && idx >= 4;
              return (
                <div
                  key={office.id}
                  className={hiddenOnCompactMobile ? 'hidden md:flex flex-col' : 'flex flex-col'}
                >
                  {renderOfficeCard(office, idx, false)}
                </div>
              );
            })}
          </div>

          {!isFiltered && localMatches.length > 4 && (
            <div className="flex justify-center md:hidden pt-1">
              <button
                type="button"
                data-testid="offices-mobile-toggle"
                onClick={() => setShowAllLocalMobile((prev) => !prev)}
                className="bjp-btn-secondary text-xs min-h-[42px] px-5"
              >
                <span>
                  {showAllLocalMobile
                    ? t({ mr: 'कमी कार्यालये पहा', en: 'Show fewer offices', hi: 'कम कार्यालय देखें' }, currentLang)
                    : t(
                        {
                          mr: `सर्व ${localMatches.length} स्थानिक कार्यालये पहा`,
                          en: `Show all ${localMatches.length} local records`,
                          hi: `सभी ${localMatches.length} स्थानीय कार्यालय देखें`
                        },
                        currentLang
                      )}
                </span>
                {showAllLocalMobile ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Empty Search Fallback */}
      {!isHomepageMode && totalDisplayed === 0 && (
        <div className="bjp-glass-card rounded-2xl p-6 text-center space-y-2.5">
          <p className="text-sm font-bold text-[#15191D]">
            {t(
              {
                mr: 'या शोधाशी जुळणारे कोणतेही कार्यालय आढळले नाही.',
                en: 'No matching offices found for your current search.',
                hi: 'आपकी खोज से मेल खाने वाला कोई कार्यालय नहीं मिला।'
              },
              currentLang
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              setAreaFilter('all');
              setQuery('');
            }}
            className="bjp-btn-secondary text-xs min-h-[38px]"
          >
            {t({ mr: 'सर्व कार्यालये पहा', en: 'Reset Filters', hi: 'फ़िल्टर रीसेट करें' }, currentLang)}
          </button>
        </div>
      )}
    </div>
  );
};
