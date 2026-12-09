import { type Lang, type LocalizedText } from '../data/dossier/types';

export interface HeroLeaderTile {
  id: string;
  tier: 'national-state' | 'regional';
  image: string;
  eyebrow: LocalizedText;
  name: LocalizedText;
  role: LocalizedText;
  constituencyOrScope: LocalizedText;
}

export interface HeroCopyBundle {
  regionEyebrow: LocalizedText;
  headline: LocalizedText;
  proposedIdentityLine: LocalizedText;
  subtitle: LocalizedText;
  disclosureShort: LocalizedText;
  leaders: HeroLeaderTile[];
  ctaLeadership: LocalizedText;
  ctaDiscover: LocalizedText;
  ctaElections: LocalizedText;
}

export const HERO_COPY: HeroCopyBundle = {
  regionEyebrow: {
    en: 'VASAI · VIRAR · NALASOPARA · PALGHAR DISTRICT',
    mr: 'वसई · विरार · नालासोपारा · पालघर जिल्हा',
    hi: 'वसई · विरार · नालासोपारा · पालघर जिला'
  },
  headline: {
    en: 'Bharatiya Janata Party — Vasai Virar Palghar',
    mr: 'भारतीय जनता पक्ष — वसई विरार पालघर',
    hi: 'भारतीय जनता पार्टी — वसई विरार पालघर'
  },
  proposedIdentityLine: {
    en: 'Leadership • Organisation • Public Information',
    mr: 'नेतृत्व • संघटना • जनमाहिती',
    hi: 'नेतृत्व • संगठन • जनसूचना'
  },
  subtitle: {
    en: 'Verified public records of elected representatives, dual-district organisational directories (Vasai–Virar & Palghar), 2024–2026 election results, regional infrastructure, and central & state government schemes.',
    mr: 'लोकप्रतिनिधींची प्रमाणित माहिती, वसई–विरार व पालघर स्वतंत्र जिल्हा संघटनात्मक संरचना, २०२४–२०२६ निवडणूक निकाल, प्रादेशिक पायाभूत सुविधा आणि केंद्र व राज्य शासकीय योजनांचे स्वतंत्र, स्रोताधारित जनमाहिती पोर्टल.',
    hi: 'निर्वाचित जनप्रतिनिधियों के सत्यापित अभिलेख, वसई–विरार एवं पालघर पृथक जिला संगठनात्मक विवरण, 2024–2026 चुनाव परिणाम, क्षेत्रीय अवसंरचना तथा केंद्र व राज्य सरकारी योजनाओं की जनसूचना।'
  },
  disclosureShort: {
    en: 'Independent Regional Public-Information Portal · Source-Verified Records',
    mr: 'स्वतंत्र प्रादेशिक जनमाहिती पोर्टल · स्रोताधारित प्रमाणित नोंदी',
    hi: 'स्वतंत्र क्षेत्रीय जनसूचना पोर्टल · स्रोत-सत्यापित अभिलेख'
  },
  leaders: [
    {
      id: 'modi-shah',
      tier: 'national-state',
      image: '/images/leaders/modi_shah_cutout.png',
      eyebrow: {
        en: 'NATIONAL LEADERSHIP',
        mr: 'राष्ट्रीय नेतृत्व',
        hi: 'राष्ट्रीय नेतृत्व'
      },
      name: {
        en: 'Narendra Modi & Amit Shah',
        mr: 'नरेंद्र मोदी व अमित शाह',
        hi: 'नरेंद्र मोदी एवं अमित शाह'
      },
      role: {
        en: 'Prime Minister of India · Union Home Minister',
        mr: 'भारताचे पंतप्रधान · केंद्रीय गृहमंत्री',
        hi: 'भारत के प्रधानमंत्री · केंद्रीय गृह मंत्री'
      },
      constituencyOrScope: {
        en: 'Government of India · Senior BJP Leadership',
        mr: 'भारत सरकार · वरिष्ठ भाजपा नेतृत्व',
        hi: 'भारत सरकार · वरिष्ठ भाजपा नेतृत्व'
      }
    },
    {
      id: 'devendra-fadnavis',
      tier: 'national-state',
      image: '/images/leaders/devendra_fadnavis.png',
      eyebrow: {
        en: 'MAHARASHTRA LEADERSHIP',
        mr: 'महाराष्ट्र राज्य नेतृत्व',
        hi: 'महाराष्ट्र राज्य नेतृत्व'
      },
      name: {
        en: 'Devendra Fadnavis',
        mr: 'देवेंद्र फडणवीस',
        hi: 'देवेंद्र फडणवीस'
      },
      role: {
        en: 'Chief Minister of Maharashtra',
        mr: 'महाराष्ट्राचे मुख्यमंत्री',
        hi: 'महाराष्ट्र के मुख्यमंत्री'
      },
      constituencyOrScope: {
        en: 'Government of Maharashtra · Elected 2024',
        mr: 'महाराष्ट्र शासन · २०२४ निवड',
        hi: 'महाराष्ट्र सरकार · 2024 निर्वाचित'
      }
    },
    {
      id: 'sneha-dube-pandit',
      tier: 'regional',
      image: '/images/leaders/sneha_dube_pandit.png',
      eyebrow: {
        en: '133-VASAI ASSEMBLY',
        mr: '१३३-वसई विधानसभा',
        hi: '133-वसई विधानसभा'
      },
      name: {
        en: 'Adv. Sneha Dube Pandit',
        mr: 'अॅड. स्नेहा दुबे पंडित',
        hi: 'एडवोकेट स्नेहा दुबे पंडित'
      },
      role: {
        en: 'Member of Legislative Assembly (MLA)',
        mr: 'आमदार · वसई विधानसभा मतदारसंघ',
        hi: 'विधायक · वसई विधानसभा क्षेत्र'
      },
      constituencyOrScope: {
        en: 'BJP · 2024 Winner (77,553 votes · +3,153 margin)',
        mr: 'भाजपा · २०२४ विजयी (७७,५५३ मते · +३,१५३ मताधिक्य)',
        hi: 'भाजपा · 2024 विजयी (77,553 मत · +3,153 बढ़त)'
      }
    },
    {
      id: 'rajan-naik',
      tier: 'regional',
      image: '/images/leaders/rajan_naik.png',
      eyebrow: {
        en: '132-NALASOPARA ASSEMBLY',
        mr: '१३२-नालासोपारा विधानसभा',
        hi: '132-नालासोपारा विधानसभा'
      },
      name: {
        en: 'Rajan Balkrishna Naik',
        mr: 'राजन बाळकृष्ण नाईक',
        hi: 'राजन बालकृष्ण नाईक'
      },
      role: {
        en: 'Member of Legislative Assembly (MLA)',
        mr: 'आमदार · नालासोपारा विधानसभा मतदारसंघ',
        hi: 'विधायक · नालासोपारा विधानसभा क्षेत्र'
      },
      constituencyOrScope: {
        en: 'BJP · 2024 Winner (1,65,113 votes · +36,875 margin)',
        mr: 'भाजपा · २०२४ विजयी (१,६५,११३ मते · +३६,८७५ मताधिक्य)',
        hi: 'भाजपा · 2024 विजयी (1,65,113 मत · +36,875 बढ़त)'
      }
    }
  ],
  ctaLeadership: {
    en: 'Leadership & 43 Corporators',
    mr: 'नेतृत्व व ४३ नगरसेवक',
    hi: 'नेतृत्व एवं 43 नगरसेवक'
  },
  ctaDiscover: {
    en: 'Explore Vasai–Virar–Palghar',
    mr: 'वसई–विरार–पालघर जाणून घ्या',
    hi: 'वसई–विरार–पालघर जानें'
  },
  ctaElections: {
    en: '2024–2026 Election Records',
    mr: '२०२४–२०२६ निवडणूक नोंदी',
    hi: '2024–2026 चुनाव अभिलेख'
  }
};

export interface HeroEntrancePhase {
  delay: number;
  duration: number;
}

export const HERO_ENTRANCE_TIMELINE = {
  background: { delay: 0, duration: 0.2 },
  eyebrow: { delay: 0.1, duration: 0.3 },
  accentLine: { delay: 0.16, duration: 0.32 },
  heading: { delay: 0.2, duration: 0.48 },
  portrait: { delay: 0.25, duration: 0.52 },
  caption: { delay: 0.55, duration: 0.4 },
  cta: { delay: 0.65, duration: 0.45 }
} as const satisfies Record<string, HeroEntrancePhase>;

export function getHeroEntranceTotalSeconds(): number {
  return Math.max(
    ...Object.values(HERO_ENTRANCE_TIMELINE).map((phase) => Number((phase.delay + phase.duration).toFixed(2)))
  );
}

export function getLocalizedHeroText(text: LocalizedText, lang: Lang): string {
  return text[lang] || text.en;
}
