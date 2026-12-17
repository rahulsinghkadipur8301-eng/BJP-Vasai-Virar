import React, { useLayoutEffect } from 'react';
import { DiscoverVasaiVirarExplorer } from '../components/explore/DiscoverVasaiVirarExplorer';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';
import { Lang, t } from '../data/dossier/types';
import { VASAI_VIRAR_DESTINATIONS } from '../data/destinations';
import { PALGHAR_EIGHT_TALUKAS } from '../data/dossier/newsMediaLocalities';

interface ExploreRegionViewProps {
  currentLang: Lang;
}

export const ExploreRegionView: React.FC<ExploreRegionViewProps> = ({ currentLang }) => {
  useLayoutEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, []);

  const verifiedPinCount = VASAI_VIRAR_DESTINATIONS.filter(
    (d) => d.coordinateStatus === 'verified'
  ).length;
  const nearbyCount = VASAI_VIRAR_DESTINATIONS.filter((d) => d.outsideMunicipalLimits).length;

  return (
    <div className="w-full bg-[#FAF9F6]">
      <section className="relative overflow-hidden w-full bg-[#F5F2EB]/60 text-[#15191D] border-b border-[#E6DFD3] bva-section">
        <AmbientMotionBackdrop variant="warm" />
        <div className="bva-container relative z-10 space-y-5">
          <div className="bva-section-header space-y-2.5">
            <p className="bva-section-eyebrow">
              {currentLang === 'mr'
                ? `वसई–विरार शोधा · ${VASAI_VIRAR_DESTINATIONS.length} पर्यटन स्थळे · GOOGLE MAPS`
                : currentLang === 'hi'
                ? `वसई–विरार खोजें · ${VASAI_VIRAR_DESTINATIONS.length} पर्यटन स्थल · GOOGLE MAPS`
                : `DISCOVER VASAI–VIRAR · ${VASAI_VIRAR_DESTINATIONS.length} DESTINATIONS · GOOGLE MAPS`}
            </p>
            <h1 className="bva-section-title">
              {currentLang === 'mr'
                ? 'मंदिरे, सागरी किल्ले, समुद्रकिनारे व वन्यजीवनाचा वेध'
                : currentLang === 'hi'
                ? 'मंदिर, तटीय किले, समुद्र तट और वन्यजीवन की खोज'
                : 'Explore Temples, Coastal Forts, Beaches & Wildlife'}
            </h1>
            <p className="bva-section-summary">
              {verifiedPinCount}{' '}
              {currentLang === 'mr'
                ? 'प्रमाणित नकाशा पिन'
                : currentLang === 'hi'
                ? 'सत्यापित मानचित्र पिन'
                : 'Verified Map Pins'}{' '}
              · {nearbyCount}{' '}
              {currentLang === 'mr'
                ? 'नजीकची स्थळे (VVCMC बाहेर)'
                : currentLang === 'hi'
                ? 'निकटवर्ती स्थल (VVCMC बाहर)'
                : 'Nearby (Outside VVCMC)'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {PALGHAR_EIGHT_TALUKAS.map((taluka, idx) => (
              <span
                key={idx}
                className="bjp-glass-card px-3 py-1 rounded-lg text-xs font-bold text-[#15191D] font-marathi"
              >
                {t(taluka, currentLang)}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 lg:py-10 pb-24 lg:pb-12 bg-[#FAF9F6]">
        <div className="bva-container">
          <DiscoverVasaiVirarExplorer currentLang={currentLang} mode="fullpage" />
        </div>
      </section>
    </div>
  );
};
