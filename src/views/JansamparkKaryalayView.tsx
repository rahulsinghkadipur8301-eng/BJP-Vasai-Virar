import React, { useMemo, useState } from 'react';
import { Landmark, PhoneCall } from 'lucide-react';
import { Lang, t } from '../data/dossier/types';
import {
  FEATURED_JANSAMPARK_OFFICE,
  PUBLIC_CIVIC_HELPLINES
} from '../data/dossier/jansamparkOffices';
import { OfficeDirectory } from '../components/offices/OfficeDirectory';
import { GoogleMapSpot, VasaiVirarGoogleMap } from '../components/maps/VasaiVirarGoogleMap';
import { SectionHeader } from '../components/common/SectionHeader';

interface JansamparkKaryalayViewProps {
  currentLang: Lang;
}

export const JansamparkKaryalayView: React.FC<JansamparkKaryalayViewProps> = ({ currentLang }) => {
  const [selectedOfficeId, setSelectedOfficeId] = useState<string>(FEATURED_JANSAMPARK_OFFICE.id);

  // Verified public-contact map spots only (no unverified/placeholder pins)
  const spots: GoogleMapSpot[] = useMemo(
    () => [
      {
        id: FEATURED_JANSAMPARK_OFFICE.id,
        title: t(FEATURED_JANSAMPARK_OFFICE.name, currentLang),
        subtitle: `${t(FEATURED_JANSAMPARK_OFFICE.zoneLabel, currentLang)} · PIN ${FEATURED_JANSAMPARK_OFFICE.pinCode}`,
        description: t(FEATURED_JANSAMPARK_OFFICE.address, currentLang),
        badge: currentLang === 'mr' ? 'अधिकृत जनसंपर्क कार्यालय' : 'VERIFIED PUBLIC OFFICE',
        lat: FEATURED_JANSAMPARK_OFFICE.lat,
        lng: FEATURED_JANSAMPARK_OFFICE.lng,
        mapsUrl: FEATURED_JANSAMPARK_OFFICE.directionsUrl,
        pinVariant: 'head-office'
      }
    ],
    [currentLang]
  );

  return (
    <div className="w-full">
      {/* Main Interactive Office Directory */}
      <section className="py-12 sm:py-16">
        <div className="bva-container">
          <OfficeDirectory currentLang={currentLang} mode="full" />
        </div>
      </section>

      {/* Interactive Location Map for Verified Public Office */}
      <section className="py-12 sm:py-16 bg-white/70 border-t border-[#E6DFD3]">
        <div className="bva-container space-y-6">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'नकाशा व मार्गदर्शक · वसई पश्चिम'
                : currentLang === 'hi'
                ? 'मानचित्र एवं दिशा-निर्देश · वसई पश्चिम'
                : 'INTERACTIVE MAP & DIRECTIONS · VASAI WEST'
            }
            title={
              currentLang === 'mr'
                ? 'प्रत्यक्ष भेट व गुगल मॅप्स लोकेशन'
                : currentLang === 'hi'
                ? 'प्रत्यक्ष भेंट व गूगल मैप्स लोकेशन'
                : 'Verified Office Location Map'
            }
            summary={
              currentLang === 'mr'
                ? 'माणिकपूर, वसई पश्चिम येथील सार्वजनिकरित्या सूचीबद्ध आमदार जनसंपर्क कार्यालयाचे नकाशा स्थान.'
                : 'Interactive map location for the publicly listed Vasai MLA Jansampark Karyalay at Manickpur, Vasai West.'
            }
          />
          <VasaiVirarGoogleMap
            lang={currentLang}
            spots={spots}
            selectedId={selectedOfficeId}
            onSelectSpot={setSelectedOfficeId}
            heightClass="h-[380px] sm:h-[440px]"
            showQuickBar={false}
          />
        </div>
      </section>

      {/* Public Civic & Emergency Helplines (Explicitly Separated from Party Contacts) */}
      <section className="py-14 sm:py-16 bg-[#F5F2EB]/70 border-t border-[#E6DFD3]">
        <div className="bva-container space-y-6">
          <SectionHeader
            eyebrow={
              currentLang === 'mr'
                ? 'शासकीय नागरी व आपत्कालीन हेल्पलाइन · पक्ष संपर्कापासून स्वतंत्र'
                : 'PUBLIC CIVIC & EMERGENCY HELPLINES · SEPARATE FROM PARTY OFFICES'
            }
            title={
              currentLang === 'mr'
                ? 'VVCMC, आपत्ती व्यवस्थापन, ११२ व मतदार हेल्पलाइन १९५०'
                : 'VVCMC, Disaster Control, 112 & Voter Helpline 1950'
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PUBLIC_CIVIC_HELPLINES.map((item) => (
              <div
                key={item.id}
                className="bjp-glass-card rounded-2xl p-5 flex flex-col justify-between gap-3 border-t-[3px] border-t-[#126B45]"
              >
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#126B45]">
                    <Landmark size={13} aria-hidden="true" />
                    <span>{currentLang === 'mr' ? 'शासकीय सेवा' : 'Civic Authority'}</span>
                  </div>
                  <p className="text-base font-bold text-[#15191D] font-heading">
                    {t(item.department, currentLang)}
                  </p>
                  <p className="text-xs text-[#525A61] leading-relaxed">{t(item.note, currentLang)}</p>
                </div>
                <p className="inline-flex items-center gap-1.5 text-lg font-mono font-extrabold text-[#126B45] tabular-nums pt-3 border-t border-[#15191D]/8">
                  <PhoneCall size={15} aria-hidden="true" />
                  {item.contact}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
