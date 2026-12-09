import React from 'react';
import { DiscoverVasaiVirarExplorer } from '../components/explore/DiscoverVasaiVirarExplorer';
import { SectionHeader } from '../components/common/SectionHeader';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';
import { Lang, t } from '../data/dossier/types';
import { VASAI_VIRAR_DESTINATIONS } from '../data/destinations';
import { PALGHAR_EIGHT_TALUKAS } from '../data/dossier/newsMediaLocalities';

interface ExploreRegionViewProps {
  currentLang: Lang;
}

export const ExploreRegionView: React.FC<ExploreRegionViewProps> = ({ currentLang }) => {
  const verifiedPinCount = VASAI_VIRAR_DESTINATIONS.filter(
    (d) => d.coordinateStatus === 'verified'
  ).length;
  const nearbyCount = VASAI_VIRAR_DESTINATIONS.filter((d) => d.outsideMunicipalLimits).length;

  return (
    <div className="w-full bg-[#FAF9F5]/60">
      <section className="relative overflow-hidden w-full bg-[#FAF9F5] text-[#111827] border-b border-[#E5E7EB] bva-section">
        <AmbientMotionBackdrop variant="warm" />
        <div className="bva-container relative z-10 space-y-5">
          <SectionHeader
            as="h1"
            eyebrow={
              currentLang === 'mr'
                ? `वसई–विरार–पालघर पर्यटन व वारसा शोधक · ${VASAI_VIRAR_DESTINATIONS.length} स्थळे · GOOGLE MAPS`
                : currentLang === 'hi'
                ? `वसई–विरार–पालघर पर्यटन एवं विरासत एक्सप्लोरर · ${VASAI_VIRAR_DESTINATIONS.length} स्थल`
                : `EXPLORE VASAI–VIRAR–PALGHAR · ${VASAI_VIRAR_DESTINATIONS.length} DESTINATIONS · GOOGLE MAPS`
            }
            title={
              currentLang === 'mr'
                ? 'मंदिरे, समुद्रकिनारे, ऐतिहासिक किल्ले, निसर्ग व पालघर जिल्हा'
                : currentLang === 'hi'
                ? 'मंदिर, समुद्र तट, ऐतिहासिक किले, प्रकृति और पालघर जिला'
                : 'Temples, Beaches, Coastal Forts, Wildlife & Palghar District'
            }
            summary={`${verifiedPinCount} ${
              currentLang === 'mr' ? 'प्रमाणित पिन' : 'Verified Map Pins'
            } · ${nearbyCount} ${
              currentLang === 'mr' ? 'नजीकची स्थळे (VVCMC बाहेर)' : 'Nearby (Outside VVCMC)'
            } · 8 ${currentLang === 'mr' ? 'पालघर तालुके' : 'Palghar Talukas'}`}
            className="!pb-0"
          />

          <div className="flex flex-wrap items-center justify-center gap-2">
            {PALGHAR_EIGHT_TALUKAS.map((taluka, idx) => (
              <span
                key={idx}
                className="px-3 py-1 rounded-lg bg-white border border-[#FF6B00]/25 text-xs font-bold text-[#111827] font-marathi"
              >
                {t(taluka, currentLang)}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 lg:py-10">
        <div className="bva-container">
          <DiscoverVasaiVirarExplorer currentLang={currentLang} mode="fullpage" />
        </div>
      </section>
    </div>
  );
};
