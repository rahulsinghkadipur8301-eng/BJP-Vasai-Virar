import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronDown, ChevronUp, MapPin, Phone } from 'lucide-react';
import { Lang, LocalizedText, t } from '../../data/dossier/types';

export interface RegionalLeaderCardData {
  id: string;
  name: LocalizedText;
  role: LocalizedText;
  constituency: LocalizedText;
  summary: LocalizedText;
  expandedBio: LocalizedText;
  portraitSrc: string;
  /** Calibrated CSS object-position & scale so all 3 faces align on the exact same eye line */
  portraitClass?: string;
  /** Optional portrait backdrop override for light-attire portraits like white shirts */
  portraitFrameClass?: string;
  publicPhone?: string;
  electionHighlight?: string;
}

interface LeaderCardProps {
  leader: RegionalLeaderCardData;
  currentLang: Lang;
  index: number;
  onOpenProfile?: (leaderId: string) => void;
}

/**
 * Phase 5 — Uniform 4:5 Glassmorphism Regional Leadership Card:
 * - Equal width, height, 4:5 portrait ratio, and matched eye-line alignment across all 3 leaders
 * - Subtle desktop tilt on hover + staggered scroll entrance
 * - Touch-friendly expandable biography on mobile and desktop
 */
export const LeaderCard: React.FC<LeaderCardProps> = ({
  leader,
  currentLang,
  index,
  onOpenProfile
}) => {
  const prefersReduced = Boolean(useReducedMotion());
  const [expanded, setExpanded] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const y = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({ rx: -y * 4.5, ry: x * 5.5 });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <motion.article
      data-testid={`leader-card-${leader.id}`}
      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.04 }}
      transition={{ duration: 0.3, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        prefersReduced
          ? undefined
          : {
              transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition:
                tilt.rx === 0 && tilt.ry === 0
                  ? 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'transform 90ms linear'
            }
      }
      className="group bjp-glass-card rounded-3xl overflow-hidden flex flex-col h-full hover:border-[#D7C7AE] hover:shadow-[0_24px_48px_-24px_rgba(21,25,29,0.18)]"
    >
      {/* Uniform 4:5 Portrait Frame with Warm Studio Atmosphere */}
      <div
        className={`relative aspect-[4/5] w-full overflow-hidden border-b border-[#E6DFD3] ${
          leader.portraitFrameClass || 'bg-gradient-to-b from-[#FAF5EC] via-[#F4EBDC] to-[#EAE0CE]'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              leader.id === 'hemant-savara'
                ? 'radial-gradient(circle at 50% 28%, rgba(255, 224, 184, 0.28) 0%, rgba(120, 84, 48, 0.16) 58%, rgba(48, 34, 22, 0.14) 100%)'
                : 'radial-gradient(circle at 50% 28%, rgba(255, 153, 51, 0.16) 0%, rgba(18, 107, 69, 0.06) 56%, transparent 78%)'
          }}
        />
        <img
          src={leader.portraitSrc}
          alt={t(leader.name, currentLang)}
          loading="lazy"
          decoding="async"
          className={`relative z-10 w-full h-full object-contain object-bottom transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
            leader.portraitClass || 'pt-5 px-3'
          }`}
        />

        {/* Subtle Top Institutional Hairline Accent */}
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#FF9933] via-[#E87722] to-[#126B45] opacity-85"
        />

        {/* Grounded Constituency Strip */}
        <div className="absolute bottom-3 inset-x-3 z-20 px-3 py-1.5 rounded-xl bg-[#FFFDF8]/90 backdrop-blur-md border border-[#E6DFD3]/90 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#E87722] shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-bold tracking-[0.04em] text-[#15191D] truncate">
            {t(leader.constituency, currentLang)}
          </span>
        </div>
      </div>

      {/* Balanced Editorial Metadata */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#126B45]">
          {t(leader.role, currentLang)}
        </p>
        <h3 className="mt-1.5 bjp-card-title text-lg sm:text-xl leading-snug">
          {t(leader.name, currentLang)}
        </h3>

        <p className="mt-2.5 bjp-card-summary line-clamp-3">
          {t(leader.summary, currentLang)}
        </p>

        {/* Expandable Secondary Biography (great for mobile readability & desktop inspection) */}
        {expanded && (
          <div className="mt-3 pt-3 border-t border-[#EBE4D8] text-xs sm:text-[13px] text-[#3F4952] leading-relaxed space-y-2">
            <p>{t(leader.expandedBio, currentLang)}</p>
            {leader.publicPhone && (
              <a
                href={`tel:${leader.publicPhone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 font-semibold text-[#126B45] hover:text-[#B8520A]"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{leader.publicPhone}</span>
              </a>
            )}
          </div>
        )}

        <div className="mt-auto pt-4 mt-4 border-t border-[#EBE4D8] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#58626B] hover:text-[#15191D] transition-colors cursor-pointer min-h-[36px]"
          >
            <span>
              {expanded
                ? t({ mr: 'कमी पहा', en: 'Less info', hi: 'कम देखें' }, currentLang)
                : t({ mr: 'अधिक माहिती', en: 'More info', hi: 'अधिक जानकारी' }, currentLang)}
            </span>
            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          {onOpenProfile && (
            <button
              type="button"
              onClick={() => onOpenProfile(leader.id)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#126B45] hover:text-[#B8520A] transition-colors cursor-pointer min-h-[36px]"
            >
              <span>{t({ mr: 'संपूर्ण प्रोफाइल', en: 'Full Profile', hi: 'संपूर्ण प्रोफ़ाइल' }, currentLang)}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
};

/**
 * Exact Phase 5 ordered list of the 3 primary Vasai–Virar & Palghar BJP leaders:
 * 1. Dr. Hemant Vishnu Savara — MP, Palghar (ST)
 * 2. Rajan Balkrishna Naik — MLA, Nalasopara
 * 3. Sneha Dube Pandit — MLA, Vasai
 */
export const PRIMARY_REGIONAL_LEADERS: readonly RegionalLeaderCardData[] = [
  {
    id: 'hemant-savara',
    name: {
      mr: 'डॉ. हेमंत विष्णू सावरा',
      en: 'Dr. Hemant Vishnu Savara',
      hi: 'डॉ. हेमंत विष्णु सावरा'
    },
    role: {
      mr: 'खासदार (लोकसभा सदस्य), पालघर (अ.ज.)',
      en: 'Member of Parliament, Palghar (ST)',
      hi: 'सांसद (लोकसभा सदस्य), पालघर (अ.ज.)'
    },
    constituency: {
      mr: '२२ — पालघर (अ.ज.) लोकसभा',
      en: '22 — Palghar (ST) Lok Sabha',
      hi: '22 — पालघर (अ.ज.) लोकसभा'
    },
    summary: {
      mr: '१८ व्या लोकसभेत पालघर जिल्ह्यातील सर्व ६ विधानसभा क्षेत्रांचे प्रतिनिधित्व करत रेल्वे, पाणीपुरवठा व केंद्रीय कल्याणकारी योजनांचा पाठपुरावा.',
      en: 'Represents all six Assembly segments of Palghar district in the 18th Lok Sabha, coordinating on rail corridors, bulk water, and central programmes.',
      hi: '18वीं लोकसभा में पालघर जिले की सभी छह विधानसभा सीटों का प्रतिनिधित्व करते हुए रेल, जलापूर्ति और केंद्रीय योजनाओं का समन्वय।'
    },
    expandedBio: {
      mr: 'जून २०२४ च्या सार्वत्रिक निवडणुकीत २२-पालघर (अ.ज.) लोकसभा मतदारसंघातून ६,०१,२४४ मतांसह (१,८३,३०६ मताधिक्य) निर्वाचित. डहाणू, विक्रमगड, पालघर, बोईसर, नालासोपारा आणि वसई क्षेत्रांचे संसदीय प्रतिनिधित्व.',
      en: 'Elected in June 2024 from 22-Palghar (ST) with 6,01,244 votes (margin 1,83,306), serving Dahanu, Vikramgad, Palghar, Boisar, Nalasopara, and Vasai in Parliament.',
      hi: 'जून 2024 में 22-पालघर (अ.ज.) सीट से 6,01,244 मतों (अंतर 1,83,306) से निर्वाचित। डहाणू, विक्रमगढ़, पालघर, बोईसर, नालासोपारा एवं वसई का संसदीय प्रतिनिधित्व।'
    },
    portraitSrc: '/images/leaders/hemant_savara_portrait.png',
    portraitFrameClass: 'bg-gradient-to-b from-[#EFE3D2] via-[#E5D3BC] to-[#D8C1A2]',
    portraitClass: 'pt-5 px-2 contrast-[1.03] drop-shadow-[0_10px_18px_rgba(32,22,12,0.18)]',
    publicPhone: '+91 9819240221',
    electionHighlight: '6,01,244 votes · June 2024'
  },
  {
    id: 'rajan-naik',
    name: {
      mr: 'राजन बाळकृष्ण नाईक',
      en: 'Rajan Balkrishna Naik',
      hi: 'राजन बालकृष्ण नाईक'
    },
    role: {
      mr: 'आमदार (विधानसभा सदस्य), नालासोपारा',
      en: 'Member of Legislative Assembly, Nalasopara',
      hi: 'विधायक (विधानसभा सदस्य), नालासोपारा'
    },
    constituency: {
      mr: '१३२ — नालासोपारा विधानसभा',
      en: '132 — Nalasopara Assembly',
      hi: '132 — नालासोपारा विधानसभा'
    },
    summary: {
      mr: 'नालासोपारा पूर्व–पश्चिम व विरार परिसरातील प्रमुख रस्ते सुधारणा, MMRDA प्रकल्प पाठपुरावा, रोजगार केंद्र प्रस्ताव व नागरी सुविधांसाठी कार्यरत.',
      en: 'Represents 132-Nalasopara in the Maharashtra Legislative Assembly, following up on arterial road upgrades, MMRDA proposals, and urban civic amenities.',
      hi: 'महाराष्ट्र विधानसभा में 132-नालासोपारा का प्रतिनिधित्व करते हुए सड़क उन्नयन, MMRDA परियोजनाओं और नागरिक सुविधाओं हेतु सक्रिय।'
    },
    expandedBio: {
      mr: 'नोव्हेंबर २०२४ च्या महाराष्ट्र विधानसभा निवडणुकीत १,६५,११३ मते व ३६,८७५ मताधिक्यासह विजयी. पेल्हार–नालासोपारा व विरार फाटा रस्ते सुधारणा तसेच अचोळे–दिवाणमान रोजगार केंद्र प्रस्तावाचा सक्रिय पाठपुरावा.',
      en: 'Elected in November 2024 with 1,65,113 votes (margin 36,875). Documented follow-ups include Pelhar–Nalasopara and Virar Phata road reviews and advocacy for the Achole–Diwanman business district proposal.',
      hi: 'नवंबर 2024 में 1,65,113 मतों (अंतर 36,875) से निर्वाचित। पेल्हार–नालासोपारा व विरार फाटा सड़क निरीक्षण और अचोले–दीवानमान रोजगार केंद्र प्रस्ताव का सक्रिय अनुवर्तन।'
    },
    portraitSrc: '/images/leaders/rajan_naik.png',
    portraitClass: 'pt-1 px-1 scale-[1.12] origin-bottom',
    publicPhone: '+91 9225147335',
    electionHighlight: '1,65,113 votes · Nov 2024'
  },
  {
    id: 'sneha-dube-pandit',
    name: {
      mr: 'स्नेहा दुबे पंडित',
      en: 'Sneha Dube Pandit',
      hi: 'स्नेहा दुबे पंडित'
    },
    role: {
      mr: 'आमदार (विधानसभा सदस्य), वसई',
      en: 'Member of Legislative Assembly, Vasai',
      hi: 'विधायक (विधानसभा सदस्य), वसई'
    },
    constituency: {
      mr: '१३३ — वसई विधानसभा',
      en: '133 — Vasai Assembly',
      hi: '133 — वसई विधानसभा'
    },
    summary: {
      mr: 'वसई पूर्व व पश्चिमेतील पाणीपुरवठा, रस्ते सुधारणा, नागरी सुविधा आणि माणिकपूर जनसंपर्क कार्यालयाद्वारे नियमित नागरिक संवाद.',
      en: 'Represents 133-Vasai in the Maharashtra Legislative Assembly with regular citizen contact at the Manickpur Jansampark Karyalay in Vasai West.',
      hi: 'महाराष्ट्र विधानसभा में 133-वसई का प्रतिनिधित्व और माणिकपुर, वसई पश्चिम जनसंपर्क कार्यालय के माध्यम से नियमित नागरिक संवाद।'
    },
    expandedBio: {
      mr: 'नोव्हेंबर २०२४ च्या विधानसभा निवडणुकीत ७७,५५३ मतांसह (३,१५३ मताधिक्य) निर्वाचित. १६ जून २०२५ रोजी नवयुग नगर, माणिकपूर, वसई पश्चिम येथे जनसंपर्क कार्यालयाचे उद्घाटन झाले.',
      en: 'Elected in November 2024 with 77,553 votes (margin 3,153). Public-contact office at 60 Feet Road, Cross Lane No. 3, Navyug Nagar, Manickpur, Vasai West (401202).',
      hi: 'नवंबर 2024 में 77,553 मतों (अंतर 3,153) से निर्वाचित। 60 फीट रोड, क्रॉस लेन क्र. 3, नवयुग नगर, माणिकपुर, वसई पश्चिम में जनसंपर्क कार्यालय कार्यरत।'
    },
    portraitSrc: '/images/leaders/sneha_dube_pandit.png',
    portraitClass: 'pt-4 px-2',
    publicPhone: '+91 9552413555',
    electionHighlight: '77,553 votes · Nov 2024'
  }
];
