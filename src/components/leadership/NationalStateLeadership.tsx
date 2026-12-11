import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Lang, LocalizedText, t } from '../../data/dossier/types';

export interface NationalStateLeaderItem {
  id: string;
  name: LocalizedText;
  role: LocalizedText;
  tier: LocalizedText;
  portraitSrc: string;
  portraitClass: string;
}

export const NATIONAL_STATE_LEADERS: readonly NationalStateLeaderItem[] = [
  {
    id: 'narendra-modi',
    name: {
      mr: 'श्री नरेंद्र मोदी',
      en: 'Narendra Modi',
      hi: 'श्री नरेंद्र मोदी'
    },
    role: {
      mr: 'माननीय पंतप्रधान, भारत',
      en: 'Hon. Prime Minister of India',
      hi: 'माननीय प्रधानमंत्री, भारत'
    },
    tier: {
      mr: 'राष्ट्रीय नेतृत्व',
      en: 'National Guidance',
      hi: 'राष्ट्रीय मार्गदर्शन'
    },
    portraitSrc: '/images/leaders/modi_ji.png',
    portraitClass: 'pt-4 px-2 scale-[1.03] origin-bottom'
  },
  {
    id: 'nitin-nabin',
    name: {
      mr: 'श्री नितीन नबीन',
      en: 'Nitin Nabin',
      hi: 'श्री नितिन नबीन'
    },
    role: {
      mr: 'वरिष्ठ भाजप नेतृत्व',
      en: 'Senior BJP Leadership',
      hi: 'वरिष्ठ भाजपा नेतृत्व'
    },
    tier: {
      mr: 'राष्ट्रीय संघटना',
      en: 'National Organisation',
      hi: 'राष्ट्रीय संगठन'
    },
    portraitSrc: '/images/leaders/nitin_nabin.png',
    portraitClass: 'pt-4 px-2 scale-[1.03] origin-bottom'
  },
  {
    id: 'amit-shah',
    name: {
      mr: 'श्री अमित शाह',
      en: 'Amit Shah',
      hi: 'श्री अमित शाह'
    },
    role: {
      mr: 'केंद्रीय गृह व सहकार मंत्री',
      en: 'Union Minister of Home Affairs & Cooperation',
      hi: 'केंद्रीय गृह एवं सहकारिता मंत्री'
    },
    tier: {
      mr: 'राष्ट्रीय नेतृत्व',
      en: 'National Guidance',
      hi: 'राष्ट्रीय मार्गदर्शन'
    },
    portraitSrc: '/images/leaders/amit_shah.png',
    portraitClass: 'pt-1 px-0 scale-[1.24] origin-bottom'
  },
  {
    id: 'devendra-fadnavis',
    name: {
      mr: 'श्री देवेंद्र फडणवीस',
      en: 'Devendra Fadnavis',
      hi: 'श्री देवेंद्र फडणवीस'
    },
    role: {
      mr: 'माननीय मुख्यमंत्री, महाराष्ट्र',
      en: 'Hon. Chief Minister of Maharashtra',
      hi: 'माननीय मुख्यमंत्री, महाराष्ट्र'
    },
    tier: {
      mr: 'महाराष्ट्र नेतृत्व',
      en: 'Maharashtra Guidance',
      hi: 'महाराष्ट्र मार्गदर्शन'
    },
    portraitSrc: '/images/leaders/devendra_fadnavis.png',
    portraitClass: 'pt-2 px-1 scale-[1.13] origin-bottom'
  }
];

interface NationalStateLeadershipProps {
  currentLang: Lang;
  embeddedInPage?: boolean;
}

/**
 * First Leadership Section on Meet Our Leadership page: National & State Leadership ("National & Maharashtra Guidance")
 * Renders 4 strictly equal-sized 4:5 portrait cards with matched eye-line framing and centered header.
 */
export const NationalStateLeadership: React.FC<NationalStateLeadershipProps> = ({
  currentLang,
  embeddedInPage = false
}) => {
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <section
      id="national-state-leadership"
      data-testid="national-state-leadership"
      aria-labelledby="heading-national-state-leadership"
      className={
        embeddedInPage
          ? 'pb-10 border-b border-[#E6DFD3]/85'
          : 'bva-section border-b border-[#E6DFD3]/85'
      }
    >
      <div className={embeddedInPage ? 'space-y-8' : 'bva-container space-y-8'}>
        {/* Centered Header */}
        <header className="bva-section-header">
          <p className="bva-section-eyebrow">
            {t(
              {
                mr: 'राष्ट्रीय व महाराष्ट्र मार्गदर्शन',
                en: 'National & Maharashtra Guidance',
                hi: 'राष्ट्रीय एवं महाराष्ट्र मार्गदर्शन'
              },
              currentLang
            )}
          </p>
          <h2 id="heading-national-state-leadership" className="bva-section-title mt-1.5">
            {t(
              {
                mr: 'राष्ट्रीय व राज्य नेतृत्व',
                en: 'National & State Leadership',
                hi: 'राष्ट्रीय एवं राज्य नेतृत्व'
              },
              currentLang
            )}
          </h2>
          <p className="bva-section-summary mt-2.5">
            {t(
              {
                mr: 'भारतीय जनता पक्षाच्या राष्ट्रीय व महाराष्ट्र नेतृत्वाच्या मार्गदर्शनाखाली वसई–विरार आणि पालघर जिल्ह्यात जनसेवा व विकास उपक्रम.',
                en: 'Guiding BJP’s national vision and Maharashtra governance priorities across Vasai–Virar and Palghar district.',
                hi: 'भारतीय जनता पार्टी के राष्ट्रीय एवं महाराष्ट्र नेतृत्व के मार्गदर्शन में वसई–विरार और पालघर जिले में जनसेवा एवं विकास कार्य।'
              },
              currentLang
            )}
          </p>
        </header>

        {/* 4 Equal-Size 4:5 Portrait Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 items-stretch">
          {NATIONAL_STATE_LEADERS.map((leader, idx) => (
            <motion.article
              key={leader.id}
              data-testid={`national-leader-card-${leader.id}`}
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.44, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="group bjp-glass-card rounded-3xl overflow-hidden flex flex-col h-full hover:border-[#D7C7AE] hover:shadow-[0_22px_44px_-22px_rgba(21,25,29,0.16)] transition-all"
            >
              {/* Strictly Equal 4:5 Portrait Box */}
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-gradient-to-b from-[#FAF5EC] via-[#F4EBDC] to-[#EAE0CE] border-b border-[#E6DFD3]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 28%, rgba(255, 153, 51, 0.15) 0%, rgba(18, 107, 69, 0.06) 56%, transparent 78%)'
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#FF9933] via-[#E87722] to-[#126B45] opacity-85"
                />
                <img
                  src={leader.portraitSrc}
                  alt={t(leader.name, currentLang)}
                  loading="lazy"
                  decoding="async"
                  className={`relative z-10 w-full h-full object-contain object-bottom transition-transform duration-500 ease-out group-hover:scale-[1.03] ${leader.portraitClass}`}
                />
              </div>

              {/* Balanced Centered Caption */}
              <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-center text-center">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-[#126B45]">
                  {t(leader.tier, currentLang)}
                </p>
                <h3 className="bjp-card-title mt-1">
                  {t(leader.name, currentLang)}
                </h3>
                <p className="mt-1 text-xs text-[#4A544E] leading-snug line-clamp-2">
                  {t(leader.role, currentLang)}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
