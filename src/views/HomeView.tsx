import React, { Suspense, useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Landmark,
  PhoneCall
} from 'lucide-react';
import { Hero } from '../components/Hero';
import { LeaderCard, PRIMARY_REGIONAL_LEADERS } from '../components/leadership/LeaderCard';
import {
  MAHARASHTRA_GOVERNMENT_SCHEMES,
  NATIONAL_GOVERNMENT_SCHEMES
} from '../data/dossier/schemesV2';
import { Lang, RouteId, t } from '../data/dossier/types';
import { PUBLIC_CIVIC_HELPLINES } from '../data/dossier/jansamparkOffices';
import { VASAI_VIRAR_DESTINATIONS } from '../data/destinations';
import { lazyWithRetry } from '../utils/lazyWithRetry';

const OfficeDirectory = lazyWithRetry(() =>
  import('../components/offices/OfficeDirectory').then((m) => ({ default: m.OfficeDirectory }))
);
const ElectionResultsSection = lazyWithRetry(() =>
  import('../components/elections/ElectionResultsSection').then((m) => ({
    default: m.ElectionResultsSection
  }))
);
const NationalMilestonesTeaser = lazyWithRetry(() =>
  import('../components/milestones/NationalMilestonesTeaser').then((m) => ({
    default: m.NationalMilestonesTeaser
  }))
);
const DevelopmentTabs = lazyWithRetry(() =>
  import('../components/development/DevelopmentTabs').then((m) => ({
    default: m.DevelopmentTabs
  }))
);
const BvaMembershipSection = lazyWithRetry(() =>
  import('../components/membership/BvaMembershipSection').then((m) => ({
    default: m.BvaMembershipSection
  }))
);
const GovernmentSchemesSection = lazyWithRetry(() =>
  import('../components/schemes/GovernmentSchemesSection').then((m) => ({
    default: m.GovernmentSchemesSection
  }))
);
const DiscoverVasaiVirarExplorer = lazyWithRetry(() =>
  import('../components/explore/DiscoverVasaiVirarExplorer').then((m) => ({
    default: m.DiscoverVasaiVirarExplorer
  }))
);

interface HomeViewProps {
  currentLang: Lang;
  onNavigate: (route: RouteId, subTab?: string, sourceSectionId?: string) => void;
  onJumpToNagarsevakRoster?: () => void;
}

/**
 * Unified BJP Vasai–Virar–Palghar Homepage:
 * 1. Hero (clean stage over continuous frosted-glass Palghar map backdrop)
 * 2. National & State Leadership (National & Maharashtra Guidance — 4 equal-size cards)
 * 3. Regional Elected Leadership (Dr. Hemant Vishnu Savara, Rajan Naik, Sneha Dubey-Pandit — ward directory removed)
 * 4. BJP Offices & Jan Sampark Kendras (3 Featured Representative Offices + 20 Local Office Records)
 * 5. Election Results & Interactive Two-Sided 3D Lotus
 * 6. Development Work in Vasai–Virar (4-Project 2x2 Visual Showcase + Completed / Proposed Tabs)
 * 7. Digital Membership & QR Identity Card (Full working inline registration, offline saved card & verification)
 * 8. National Government Schemes (8 Equal Cards)
 * 9. Maharashtra Government Schemes (8 Equal Cards)
 * 10. Civic Helplines & Public Resources
 */
export const HomeView: React.FC<HomeViewProps> = ({ currentLang, onNavigate }) => {
  const prefersReduced = Boolean(useReducedMotion());
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktopViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    const offset = window.innerWidth < 640 ? 68 : 80;
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
    window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const sectionFallback = (
    <div className="bva-container py-12">
      <div className="h-44 rounded-3xl bg-[#F3EDE2]/65 border border-[#E6DFD3]" />
    </div>
  );

  return (
    <div className="relative overflow-x-clip flex-1 min-h-0 flex flex-col md:block">
      {/* ============================================================
          01 · HERO STAGE (4-VIDEO AUTOPLAY MOSAIC + FULL-SCREEN MOBILE / 3-ZONE DESKTOP)
         ============================================================ */}
      <Hero
        currentLang={currentLang}
        onNavigate={onNavigate}
        onScrollToSection={scrollToSection}
      />

      {/* DESKTOP & TABLET FULL EDITORIAL HOMEPAGE SECTIONS (md+) — Mobile homepage mounts Hero only */}
      {isDesktopViewport && (
      <div className="hidden md:block">
      {/* ============================================================
          02 · REGIONAL ELECTED LEADERSHIP (Savara · Rajan Balkrishna Naik · Sneha Dube Pandit)
         ============================================================ */}
      <section
        id="home-leadership"
        aria-labelledby="heading-regional-leadership"
        className="bva-section border-b border-[#E6DFD3]/85 scroll-mt-24"
      >
        <div className="bva-container space-y-8">
          <header className="bva-section-header">
            <p className="bva-section-eyebrow">
              {t(
                {
                  mr: 'वसई–विरार व पालघर · लोकप्रतिनिधी',
                  en: 'Elected Representatives · Vasai–Virar & Palghar',
                  hi: 'वसई–विरार एवं पालघर · जनप्रतिनिधि'
                },
                currentLang
              )}
            </p>
            <h2 id="heading-regional-leadership" className="bva-section-title mt-1.5">
              {t(
                {
                  mr: 'आमचे लोकप्रतिनिधी नेतृत्व',
                  en: 'Regional Elected Leadership',
                  hi: 'हमारा क्षेत्रीय निर्वाचित नेतृत्व'
                },
                currentLang
              )}
            </h2>
            <p className="bva-section-summary mt-2.5">
              {t(
                {
                  mr: 'पालघर लोकसभा खासदार, नालासोपारा विधानसभा आमदार आणि वसई विधानसभा आमदार — वसई–विरार व पालघरमधील जनसेवेचे प्रमुख नेतृत्व.',
                  en: 'Representing 22-Palghar Lok Sabha, 132-Nalasopara Assembly, and 133-Vasai Assembly with direct citizen contact across Vasai–Virar.',
                  hi: 'पालघर लोकसभा सांसद, नालासोपारा विधायक और वसई विधायक — वसई–विरार एवं पालघर का जनसेवा नेतृत्व।'
                },
                currentLang
              )}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('leadership', undefined, 'home-leadership')}
              className="bjp-btn-secondary text-xs sm:text-sm mt-4"
            >
              <span>
                {t(
                  {
                    mr: 'संपूर्ण नेतृत्व व कार्यकारिणी',
                    en: 'Full Leadership & Executive',
                    hi: 'संपूर्ण नेतृत्व एवं कार्यकारिणी'
                  },
                  currentLang
                )}
              </span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </header>

          {/* 3 Uniform 4:5 Glassmorphism Leader Cards in Exact Order: Savara, Naik, Dubey-Pandit */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-7 items-stretch">
            {PRIMARY_REGIONAL_LEADERS.map((leader, idx) => (
              <LeaderCard
                key={leader.id}
                leader={leader}
                currentLang={currentLang}
                index={idx}
                onOpenProfile={(leaderId) => onNavigate('leadership', leaderId, 'home-leadership')}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          04 · BJP OFFICES & JAN SAMPARK KENDRAS (3 FEATURED + 20 LOCAL)
         ============================================================ */}
      <section
        id="home-offices"
        aria-labelledby="heading-jansampark-offices"
        className="bva-section bg-[#F5F2EB]/45 border-b border-[#E6DFD3]/85 scroll-mt-24 [content-visibility:auto] [contain-intrinsic-size:1px_640px]"
      >
        <div className="bva-container">
          <Suspense fallback={sectionFallback}>
            <OfficeDirectory
              currentLang={currentLang}
              mode="homepage"
              onOpenFullPage={() => onNavigate('jansampark-karyalay', undefined, 'home-offices')}
            />
          </Suspense>
        </div>
      </section>

      {/* ============================================================
          05 · ELECTION RESULTS & INTERACTIVE TWO-SIDED 3D LOTUS
         ============================================================ */}
      <section
        id="home-elections"
        aria-labelledby="heading-elections-lotus"
        className="bva-section border-b border-[#E6DFD3]/85 scroll-mt-24 [content-visibility:auto] [contain-intrinsic-size:1px_760px]"
      >
        <div className="bva-container">
          <Suspense fallback={sectionFallback}>
            <ElectionResultsSection
              currentLang={currentLang}
              prefersReducedMotion={prefersReduced}
              onNavigate={onNavigate}
            />
          </Suspense>
        </div>
      </section>

      {/* ============================================================
          05B · NATIONAL MILESTONES SINCE 2014 (COMPACT TEASER -> DEDICATED PAGE)
         ============================================================ */}
      <section
        id="home-national-milestones"
        aria-labelledby="heading-national-milestones"
        className="bva-section bg-white/45 border-b border-[#E6DFD3]/85 scroll-mt-24 [content-visibility:auto] [contain-intrinsic-size:1px_520px]"
      >
        <div className="bva-container">
          <Suspense fallback={sectionFallback}>
            <NationalMilestonesTeaser
              currentLang={currentLang}
              variant="homepage"
              onOpenMilestonesPage={(category) =>
                onNavigate('national-milestones', category, 'home-national-milestones')
              }
            />
          </Suspense>
        </div>
      </section>

      {/* ============================================================
          06 · DEVELOPMENT WORK IN VASAI–VIRAR (4-PROJECT SHOWCASE + TABS)
         ============================================================ */}
      <section
        id="home-development"
        aria-labelledby="heading-development-work"
        className="bva-section bg-[#F5F2EB]/45 border-b border-[#E6DFD3]/85 scroll-mt-24 [content-visibility:auto] [contain-intrinsic-size:1px_640px]"
      >
        <div className="bva-container">
          <Suspense fallback={sectionFallback}>
            <DevelopmentTabs
              currentLang={currentLang}
              onOpenFullDossier={() => onNavigate('development', undefined, 'home-development')}
            />
          </Suspense>
        </div>
      </section>

      {/* ============================================================
          07 · INLINE DIGITAL MEMBERSHIP & QR IDENTITY CARD
         ============================================================ */}
      <section
        id="home-membership"
        data-testid="home-membership"
        aria-labelledby="heading-digital-membership"
        className="bva-section border-b border-[#E6DFD3]/85 scroll-mt-24 [content-visibility:auto] [contain-intrinsic-size:1px_760px]"
      >
        <div className="bva-container space-y-7">
          <header className="bva-section-header">
            <p className="bva-section-eyebrow">
              {t(
                {
                  mr: 'वसई–विरार स्थानिक संघटनात्मक ओळखपत्र',
                  en: 'Local Organisational Initiative · Vasai–Virar',
                  hi: 'वसई–विरार स्थानीय संगठनात्मक पहचान पत्र'
                },
                currentLang
              )}
            </p>
            <h2 id="heading-digital-membership" className="bva-section-title mt-1.5">
              {t(
                {
                  mr: 'डिजिटल सदस्यत्व व QR ओळखपत्र',
                  en: 'Digital Membership & QR Identity Card',
                  hi: 'डिजिटल सदस्यता एवं QR पहचान पत्र'
                },
                currentLang
              )}
            </h2>
            <p className="bva-section-summary mt-2.5">
              {t(
                {
                  mr: 'थेट मुख्यपृष्ठावरच सदस्यत्व नोंदणी करा, फोटो अपलोड करा, दोन्ही बाजूंचे कार्ड पहा, ऑफलाइन जतन करा आणि QR पडताळा.',
                  en: 'Register directly below, upload your portrait, preview both sides live, save your card for offline access, and verify QR codes — all in one place.',
                  hi: 'सीधे यहीं सदस्यता पंजीकरण करें, फ़ोटो अपलोड करें, दोनों तरफ़ का लाइव कार्ड देखें, ऑफ़लाइन सहेजें और QR सत्यापित करें।'
                },
                currentLang
              )}
            </p>
          </header>

          {/* Full Working Membership Registration, Live 2-Sided Preview, Offline Saved Card & QR Verification */}
          <Suspense fallback={sectionFallback}>
            <BvaMembershipSection
              currentLang={currentLang}
              prefersReducedMotion={prefersReduced}
              embedded={true}
            />
          </Suspense>
        </div>
      </section>

      {/* ============================================================
          08 · NATIONAL GOVERNMENT SCHEMES (8 EQUAL CARDS)
         ============================================================ */}
      <Suspense fallback={sectionFallback}>
        <GovernmentSchemesSection
          sectionId="home-national-schemes"
          jurisdiction="national"
          eyebrow={{
            mr: 'भारत सरकार · केंद्रीय लोककल्याण योजना',
            en: 'Government of India · Central Public Welfare',
            hi: 'भारत सरकार · केंद्रीय जनकल्याण योजनाएँ'
          }}
          title={{
            mr: 'राष्ट्रीय शासकीय योजना',
            en: 'National Government Schemes',
            hi: 'राष्ट्रीय सरकारी योजनाएँ'
          }}
          summary={{
            mr: 'गृहनिर्माण, आरोग्य विमा, स्वच्छ इंधन, कृषी सहाय्य, पेयजल, कारागीर कौशल्य व सूक्ष्म उद्योगासाठीच्या ८ प्रमुख केंद्रीय योजना.',
            en: 'Eight major Government of India public welfare schemes spanning housing, healthcare, clean fuel, farmer income, drinking water, artisans, and micro-enterprise.',
            hi: 'आवास, स्वास्थ्य बीमा, स्वच्छ ईंधन, कृषि सहायता, पेयजल, कारीगर कौशल एवं सूक्ष्म उद्यम की 8 प्रमुख केंद्रीय योजनाएँ।'
          }}
          schemes={NATIONAL_GOVERNMENT_SCHEMES}
          currentLang={currentLang}
          tinted={true}
        />
      </Suspense>

      {/* ============================================================
          09 · MAHARASHTRA GOVERNMENT SCHEMES (8 EQUAL CARDS)
         ============================================================ */}
      <Suspense fallback={sectionFallback}>
        <GovernmentSchemesSection
          sectionId="home-maharashtra-schemes"
          jurisdiction="maharashtra"
          eyebrow={{
            mr: 'महाराष्ट्र शासन · राज्य लोककल्याण योजना',
            en: 'Government of Maharashtra · State Public Welfare',
            hi: 'महाराष्ट्र शासन · राज्य जनकल्याण योजनाएँ'
          }}
          title={{
            mr: 'महाराष्ट्र शासकीय योजना',
            en: 'Maharashtra Government Schemes',
            hi: 'महाराष्ट्र सरकारी योजनाएँ'
          }}
          summary={{
            mr: 'महिला सक्षमीकरण, मुलींचे शिक्षण, शेतकरी सन्मान, युवक कार्य प्रशिक्षण, ज्येष्ठ नागरिक सहाय्य व कृषी वीज सवलतीच्या ८ प्रमुख राज्य योजना.',
            en: 'Eight key Government of Maharashtra programmes supporting women empowerment, girl-child education, farmers, youth internships, senior citizens, and farm power relief.',
            hi: 'महिला सशक्तिकरण, बालिका शिक्षा, किसान सहायता, युवा प्रशिक्षण, वरिष्ठ नागरिक एवं कृषि बिजली राहत की 8 प्रमुख राज्य योजनाएँ।'
          }}
          schemes={MAHARASHTRA_GOVERNMENT_SCHEMES}
          currentLang={currentLang}
          tinted={false}
        />
      </Suspense>

      {/* ============================================================
          10 · CIVIC HELPLINES & PUBLIC CONTACTS
         ============================================================ */}
      <section
        id="home-contacts"
        aria-labelledby="heading-civic-helplines"
        className="bva-section bg-[#F5F2EB]/55 border-t border-[#E6DFD3]/85 scroll-mt-24"
      >
        <div className="bva-container space-y-8">
          <header className="bva-section-header">
            <p className="bva-section-eyebrow">
              {t(
                {
                  mr: 'शासकीय नागरी व आपत्कालीन सेवा · पक्ष कार्यालयापासून स्वतंत्र',
                  en: 'Public Civic & Emergency Helplines · Separate from Party Offices',
                  hi: 'सरकारी नागरिक एवं आपातकालीन हेल्पलाइन · पार्टी कार्यालयों से पृथक'
                },
                currentLang
              )}
            </p>
            <h2 id="heading-civic-helplines" className="bva-section-title mt-1.5">
              {t(
                {
                  mr: 'नागरी हेल्पलाइन व सार्वजनिक संपर्क',
                  en: 'Civic Helplines & Public Resources',
                  hi: 'नागरिक हेल्पलाइन एवं सार्वजनिक संसाधन'
                },
                currentLang
              )}
            </h2>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('publications', undefined, 'home-contacts')}
                className="bjp-btn-secondary text-xs sm:text-sm"
              >
                <BookOpen size={15} className="text-[#126B45]" aria-hidden="true" />
                <span>
                  {t(
                    {
                      mr: 'अधिकृत संदर्भ स्रोत',
                      en: 'Official Sources',
                      hi: 'आधिकारिक स्रोत'
                    },
                    currentLang
                  )}
                </span>
              </button>
            </div>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {PUBLIC_CIVIC_HELPLINES.map((item) => (
              <div
                key={item.id}
                className="bjp-glass-card rounded-2xl p-5 flex flex-col justify-between gap-3 border-t-[3px] border-t-[#126B45]"
              >
                <div>
                  <div className="flex items-center gap-2 text-[#126B45]">
                    <Landmark size={15} aria-hidden="true" />
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.13em]">
                      {t({ mr: 'सार्वजनिक सेवा', en: 'Public Civic Service', hi: 'सार्वजनिक सेवा' }, currentLang)}
                    </span>
                  </div>
                  <h3 className="bjp-card-title mt-2">
                    {t(item.department, currentLang)}
                  </h3>
                  <p className="bjp-card-summary mt-1 text-xs">
                    {t(item.note, currentLang)}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#15191D]/8 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-base font-extrabold text-[#126B45] tabular-nums">
                    <PhoneCall size={15} aria-hidden="true" />
                    {item.contact}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          11 · DISCOVER VASAI–VIRAR · 63 DESTINATIONS · GOOGLE MAPS
         ============================================================ */}
      <section
        id="home-explore"
        data-testid="home-explore"
        aria-labelledby="heading-discover-vasai-virar"
        className="bva-section bg-[#FAF9F6]/90 border-t border-[#E6DFD3]/85 scroll-mt-24"
      >
        <div className="bva-container space-y-8">
          <header className="bva-section-header">
            <p className="bva-section-eyebrow">
              {t(
                {
                  mr: `वसई–विरार शोधा · ${VASAI_VIRAR_DESTINATIONS.length} पर्यटन स्थळे · GOOGLE MAPS`,
                  en: `DISCOVER VASAI–VIRAR · ${VASAI_VIRAR_DESTINATIONS.length} DESTINATIONS · GOOGLE MAPS`,
                  hi: `वसई–विरार खोजें · ${VASAI_VIRAR_DESTINATIONS.length} पर्यटन स्थल · GOOGLE MAPS`
                },
                currentLang
              )}
            </p>
            <h2
              id="heading-discover-vasai-virar"
              className="bva-section-title mt-1.5"
            >
              {t(
                {
                  mr: 'मंदिरे, सागरी किल्ले, समुद्रकिनारे व वन्यजीवनाचा वेध',
                  en: 'Explore Temples, Coastal Forts, Beaches & Wildlife',
                  hi: 'मंदिर, तटीय किले, समुद्र तट और वन्यजीवन की खोज'
                },
                currentLang
              )}
            </h2>
            <p className="bva-section-summary mt-2.5">
              {(() => {
                const verifiedCount = VASAI_VIRAR_DESTINATIONS.filter(
                  (d) => d.coordinateStatus === 'verified'
                ).length;
                const nearbyCount = VASAI_VIRAR_DESTINATIONS.filter(
                  (d) => d.outsideMunicipalLimits
                ).length;
                return t(
                  {
                    mr: `${verifiedCount} प्रमाणित नकाशा पिन · ${nearbyCount} नजीकची स्थळे (VVCMC बाहेर)`,
                    en: `${verifiedCount} Verified Map Pins · ${nearbyCount} Nearby (Outside VVCMC)`,
                    hi: `${verifiedCount} सत्यापित मानचित्र पिन · ${nearbyCount} निकटवर्ती स्थल (VVCMC बाहर)`
                  },
                  currentLang
                );
              })()}
            </p>
          </header>

          <Suspense fallback={sectionFallback}>
            <DiscoverVasaiVirarExplorer
              currentLang={currentLang}
              mode="embedded"
              onOpenFullPage={() => onNavigate('explore', undefined, 'home-explore')}
            />
          </Suspense>
        </div>
      </section>
      </div>
      )}
    </div>
  );
};
