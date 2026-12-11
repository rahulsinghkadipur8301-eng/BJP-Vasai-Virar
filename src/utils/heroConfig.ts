import type { Lang, LocalizedText, RouteId } from '../data/dossier/types';

export interface HeroLeaderTile {
  id: string;
  image: string;
  focalPoint: string;
  name: LocalizedText;
  role: LocalizedText;
  tier: LocalizedText;
  locationLine: LocalizedText;
  description: LocalizedText;
  ctaLabel: LocalizedText;
  sourceAttribution: string;
  routeTarget: RouteId;
  subTabTarget?: string;
  imageFit: 'portrait' | 'cover';
}

export interface HeroPillarCopy {
  headline: LocalizedText;
  eyebrow: LocalizedText;
  body: LocalizedText;
}

export interface HeroTrioSlide {
  id: string;
  webp: string;
  fallback: string;
  alt: LocalizedText;
  captionDesktop: LocalizedText;
  captionMobile: LocalizedText;
}

export const HERO_TRIO_ROTATION_MS = 2500;

export function getNextHeroTrioIndex(currentIndex: number, totalSlides: number): number {
  if (totalSlides <= 0) return 0;
  return ((currentIndex + 1) % totalSlides + totalSlides) % totalSlides;
}

export interface HeroCopySpec {
  eyebrow: LocalizedText;
  headline: LocalizedText;
  proposedIdentityLine: LocalizedText;
  subtitle: LocalizedText;
  heroTrioImage: string;
  heroTrioSlides: readonly HeroTrioSlide[];
  heroTrioAlt: LocalizedText;
  palgharMapImage: string;
  sabkaSaath: HeroPillarCopy;
  sabkaVikas: HeroPillarCopy;
  primaryCta: LocalizedText;
  secondaryCta: LocalizedText;
  membershipCta: LocalizedText;
  scrollHint: LocalizedText;
  disclosureShort: LocalizedText;
  leaders: HeroLeaderTile[];
  slides: HeroLeaderTile[];
}

export const HERO_COPY: HeroCopySpec = {
  eyebrow: {
    mr: 'वसई · विरार · नालासोपारा · पालघर',
    en: 'Vasai · Virar · Nalasopara · Palghar',
    hi: 'वसई · विरार · नालासोपारा · पालघर'
  },
  headline: {
    mr: 'भाजप वसई–विरार',
    en: 'BJP Vasai–Virar',
    hi: 'भाजपा वसई–विरार'
  },
  proposedIdentityLine: {
    mr: 'भारतीय जनता पक्ष · पालघर जिल्हा जनमाहिती मंच',
    en: 'Bharatiya Janata Party · Palghar District Public Portal',
    hi: 'भारतीय जनता पार्टी · पालघर जिला जनसूचना मंच'
  },
  subtitle: {
    mr: 'वसई, विरार, नालासोपारा आणि पालघर जिल्ह्यातील लोकप्रतिनिधी, जनसंपर्क कार्यालये, निवडणूक नोंदी आणि विकास कामांची पारदर्शक माहिती.',
    en: 'Public representatives, Jansampark offices, electoral records, and documented regional development across Vasai–Virar and Palghar district.',
    hi: 'वसई, विरार, नालासोपारा और पालघर जिले के जनप्रतिनिधि, जनसंपर्क कार्यालय, चुनावी अभिलेख और प्रलेखित विकास कार्य।'
  },
  heroTrioImage: '/images/artwork/homepage_hero_trio.png',
  heroTrioSlides: [
    {
      id: 'trio-classic',
      webp: '/images/artwork/homepage_hero_trio.webp',
      fallback: '/images/artwork/homepage_hero_trio.png',
      alt: {
        mr: 'खासदार डॉ. हेमंत विष्णू सावरा, आमदार राजन बाळकृष्ण नाईक आणि आमदार स्नेहा दुबे पंडित — भाजप वसई–विरार व पालघर नेतृत्व',
        en: 'MP Dr. Hemant Vishnu Savara, MLA Rajan Balkrishna Naik, and MLA Sneha Dube Pandit — BJP Vasai–Virar & Palghar Leadership',
        hi: 'सांसद डॉ. हेमंत विष्णु सावरा, विधायक राजन बालकृष्ण नाईक और विधायक स्नेहा दुबे पंडित — भाजपा वसई–विरार एवं पालघर नेतृत्व'
      },
      captionDesktop: {
        mr: 'खा. डॉ. हेमंत विष्णू सावरा (पालघर) · आ. राजन बाळकृष्ण नाईक (नालासोपारा) · आ. स्नेहा दुबे पंडित (वसई)',
        en: 'MP Dr. Hemant Vishnu Savara (Palghar) · MLA Rajan Balkrishna Naik (Nalasopara) · MLA Sneha Dube Pandit (Vasai)',
        hi: 'सांसद डॉ. हेमंत विष्णु सावरा (पालघर) · वि. राजन बालकृष्ण नाईक (नालासोपारा) · वि. स्नेहा दुबे पंडित (वसई)'
      },
      captionMobile: {
        mr: 'खा. डॉ. हेमंत विष्णू सावरा · आ. राजन बाळकृष्ण नाईक · आ. स्नेहा दुबे पंडित',
        en: 'MP Dr. Hemant Vishnu Savara · MLA Rajan Balkrishna Naik · MLA Sneha Dube Pandit',
        hi: 'सांसद डॉ. हेमंत विष्णु सावरा · वि. राजन बालकृष्ण नाईक · वि. स्नेहा दुबे पंडित'
      }
    },
    {
      id: 'trio-festive',
      webp: '/images/artwork/homepage_hero_trio_festive.webp',
      fallback: '/images/artwork/homepage_hero_trio_festive.png',
      alt: {
        mr: 'खासदार डॉ. हेमंत विष्णू सावरा, आमदार स्नेहा दुबे पंडित आणि आमदार राजन बाळकृष्ण नाईक — भाजप वसई–विरार व पालघर नेतृत्व',
        en: 'MP Dr. Hemant Vishnu Savara, MLA Sneha Dube Pandit, and MLA Rajan Balkrishna Naik — BJP Vasai–Virar & Palghar Leadership',
        hi: 'सांसद डॉ. हेमंत विष्णु सावरा, विधायक स्नेहा दुबे पंडित और विधायक राजन बालकृष्ण नाईक — भाजपा वसई–विरार एवं पालघर नेतृत्व'
      },
      captionDesktop: {
        mr: 'खा. डॉ. हेमंत विष्णू सावरा (पालघर) · आ. स्नेहा दुबे पंडित (वसई) · आ. राजन बाळकृष्ण नाईक (नालासोपारा)',
        en: 'MP Dr. Hemant Vishnu Savara (Palghar) · MLA Sneha Dube Pandit (Vasai) · MLA Rajan Balkrishna Naik (Nalasopara)',
        hi: 'सांसद डॉ. हेमंत विष्णु सावरा (पालघर) · वि. स्नेहा दुबे पंडित (वसई) · वि. राजन बालकृष्ण नाईक (नालासोपारा)'
      },
      captionMobile: {
        mr: 'खा. डॉ. हेमंत विष्णू सावरा · आ. स्नेहा दुबे पंडित · आ. राजन बाळकृष्ण नाईक',
        en: 'MP Dr. Hemant Vishnu Savara · MLA Sneha Dube Pandit · MLA Rajan Balkrishna Naik',
        hi: 'सांसद डॉ. हेमंत विष्णु सावरा · वि. स्नेहा दुबे पंडित · वि. राजन बालकृष्ण नाईक'
      }
    },
    {
      id: 'trio-lotus-scarves',
      webp: '/images/artwork/homepage_hero_trio_lotus_scarves.webp',
      fallback: '/images/artwork/homepage_hero_trio_lotus_scarves.png',
      alt: {
        mr: 'आमदार राजन बाळकृष्ण नाईक, खासदार डॉ. हेमंत विष्णू सावरा आणि आमदार स्नेहा दुबे पंडित — भाजप वसई–विरार व पालघर नेतृत्व',
        en: 'MLA Rajan Balkrishna Naik, MP Dr. Hemant Vishnu Savara, and MLA Sneha Dube Pandit — BJP Vasai–Virar & Palghar Leadership',
        hi: 'विधायक राजन बालकृष्ण नाईक, सांसद डॉ. हेमंत विष्णु सावरा और विधायक स्नेहा दुबे पंडित — भाजपा वसई–विरार एवं पालघर नेतृत्व'
      },
      captionDesktop: {
        mr: 'आ. राजन बाळकृष्ण नाईक (नालासोपारा) · खा. डॉ. हेमंत विष्णू सावरा (पालघर) · आ. स्नेहा दुबे पंडित (वसई)',
        en: 'MLA Rajan Balkrishna Naik (Nalasopara) · MP Dr. Hemant Vishnu Savara (Palghar) · MLA Sneha Dube Pandit (Vasai)',
        hi: 'वि. राजन बालकृष्ण नाईक (नालासोपारा) · सांसद डॉ. हेमंत विष्णु सावरा (पालघर) · वि. स्नेहा दुबे पंडित (वसई)'
      },
      captionMobile: {
        mr: 'आ. राजन बाळकृष्ण नाईक · खा. डॉ. हेमंत विष्णू सावरा · आ. स्नेहा दुबे पंडित',
        en: 'MLA Rajan Balkrishna Naik · MP Dr. Hemant Vishnu Savara · MLA Sneha Dube Pandit',
        hi: 'वि. राजन बालकृष्ण नाईक · सांसद डॉ. हेमंत विष्णु सावरा · वि. स्नेहा दुबे पंडित'
      }
    }
  ],
  heroTrioAlt: {
    mr: 'खासदार डॉ. हेमंत विष्णू सावरा, आमदार राजन बाळकृष्ण नाईक आणि आमदार स्नेहा दुबे पंडित — भाजप वसई–विरार व पालघर नेतृत्व',
    en: 'MP Dr. Hemant Vishnu Savara, MLA Rajan Balkrishna Naik, and MLA Sneha Dube Pandit — BJP Vasai–Virar & Palghar Leadership',
    hi: 'सांसद डॉ. हेमंत विष्णु सावरा, विधायक राजन बालकृष्ण नाईक और विधायक स्नेहा दुबे पंडित — भाजपा वसई–विरार एवं पालघर नेतृत्व'
  },
  palgharMapImage: '/images/artwork/palghar_3d_map.png',
  sabkaSaath: {
    eyebrow: {
      mr: 'लोकसहभाग व सुशासन',
      en: 'Inclusive Public Service',
      hi: 'जनसहभागिता एवं सुशासन'
    },
    headline: {
      mr: 'सबका साथ',
      en: 'Sabka Saath',
      hi: 'सबका साथ'
    },
    body: {
      mr: 'वसई–विरार व पालघरमधील प्रत्येक नागरिकासाठी थेट लोकप्रतिनिधी संपर्क, जनसंपर्क कार्यालये आणि पारदर्शक सार्वजनिक सेवेचा विश्वासार्ह डिजिटल मंच.',
      en: 'Connecting citizens across Vasai, Virar, Nalasopara, and Palghar directly with elected representatives, verified public-contact offices, and transparent civic records.',
      hi: 'वसई, विरार, नालासोपारा और पालघर के नागरिकों को निर्वाचित जनप्रतिनिधियों, सत्यापित जनसंपर्क कार्यालयों और पारदर्शी नागरिक जानकारी से जोड़ने वाला मंच।'
    }
  },
  sabkaVikas: {
    eyebrow: {
      mr: 'प्रादेशिक प्रगती व पारदर्शकता',
      en: 'Documented Regional Growth',
      hi: 'क्षेत्रीय प्रगति एवं पारदर्शिता'
    },
    headline: {
      mr: 'सबका विकास',
      en: 'Sabka Vikas',
      hi: 'सबका विकास'
    },
    body: {
      mr: 'सूर्य पाणीपुरवठा, उड्डाणपूल, रस्ते सुधारणा, महापालिका निवडणूक निकाल आणि अधिकृत अंमलबजावणी यंत्रणांसह वस्तुनिष्ठ विकास नोंदी.',
      en: 'Clear, source-verified documentation of water supply, flyovers, road upgrades, municipal election records, and public infrastructure across Palghar district.',
      hi: 'सूर्य जलापूर्ति, फ्लाईओवर, सड़क उन्नयन, नगर निगम चुनावी अभिलेख और आधिकारिक एजेंसियों के साथ प्रमाणित विकास कार्यों का विवरण।'
    }
  },
  primaryCta: {
    mr: 'आमचे नेतृत्व पहा',
    en: 'Meet Our Leadership',
    hi: 'हमारा नेतृत्व देखें'
  },
  secondaryCta: {
    mr: 'जनसंपर्क कार्यालये',
    en: 'Jansampark Offices',
    hi: 'जनसंपर्क कार्यालय'
  },
  membershipCta: {
    mr: 'स्थानिक सदस्यत्व कार्ड',
    en: 'Digital Membership',
    hi: 'डिजिटल सदस्यता'
  },
  scrollHint: {
    mr: 'खाली स्क्रोल करा · नेतृत्व व जनसंपर्क',
    en: 'Scroll to explore leadership & offices',
    hi: 'नेतृत्व व कार्यालय देखने के लिए स्क्रॉल करें'
  },
  disclosureShort: {
    mr: 'भाजप वसई–विरार व पालघर जनमाहिती मंच · राष्ट्रीय भाजप सदस्यत्वासाठी bjp.org पहा.',
    en: 'BJP Vasai–Virar & Palghar regional portal · National BJP enrolment remains on bjp.org.',
    hi: 'भाजपा वसई–विरार एवं पालघर क्षेत्रीय पोर्टल · राष्ट्रीय भाजपा सदस्यता bjp.org पर।'
  },
  leaders: [
    {
      id: 'hemant-savara',
      image: '/images/leaders/hemant_savara.png',
      focalPoint: '50% 10%',
      tier: {
        mr: '२२-पालघर (अ.ज.) लोकसभा',
        en: '22-Palghar (ST) Lok Sabha',
        hi: '22-पालघर (अ.ज.) लोकसभा'
      },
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
      locationLine: {
        mr: 'पालघर लोकसभा मतदारसंघ · सर्व ६ विधानसभा क्षेत्रे',
        en: 'Palghar Parliamentary Constituency · All 6 Assembly Segments',
        hi: 'पालघर संसदीय क्षेत्र · सभी 6 विधानसभा क्षेत्र'
      },
      description: {
        mr: '१८ व्या लोकसभेत पालघर जिल्ह्याचे संसदीय प्रतिनिधित्व करत रेल्वे, पाणीपुरवठा, आरोग्य व केंद्रीय योजनांचा पाठपुरावा.',
        en: 'Representing all six Assembly segments of Palghar district in the 18th Lok Sabha across rail, water, healthcare, and central programmes.',
        hi: '18वीं लोकसभा में पालघर जिले की सभी 6 विधानसभाओं का प्रतिनिधित्व करते हुए रेल, जल, स्वास्थ्य व केंद्रीय योजनाओं का समन्वय।'
      },
      ctaLabel: {
        mr: 'प्रोफाइल पहा',
        en: 'View Profile',
        hi: 'प्रोफ़ाइल देखें'
      },
      sourceAttribution: '22-Palghar (ST) MP Portrait',
      routeTarget: 'leadership',
      subTabTarget: 'hemant-savara',
      imageFit: 'portrait'
    },
    {
      id: 'rajan-naik',
      image: '/images/leaders/rajan_naik.png',
      focalPoint: '50% 10%',
      tier: {
        mr: '१३२-नालासोपारा विधानसभा',
        en: '132-Nalasopara Assembly',
        hi: '132-नालासोपारा विधानसभा'
      },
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
      locationLine: {
        mr: 'नालासोपारा पूर्व व पश्चिम · पालघर जिल्हा',
        en: 'Nalasopara East & West · Palghar District',
        hi: 'नालासोपारा पूर्व व पश्चिम · पालघर जिला'
      },
      description: {
        mr: 'नालासोपारा व विरार परिसरातील रस्ते जोडणी, रोजगार प्रकल्प प्रस्ताव आणि नागरी पायाभूत सुविधांचा पाठपुरावा.',
        en: 'Representing 132-Nalasopara in the Maharashtra Legislative Assembly on arterial road upgrades, employment district proposals, and civic amenities.',
        hi: '132-नालासोपारा विधानसभा में सड़क उन्नयन, रोजगार केंद्र प्रस्ताव और नागरिक सुविधाओं हेतु सक्रिय प्रतिनिधित्व।'
      },
      ctaLabel: {
        mr: 'प्रोफाइल पहा',
        en: 'View Profile',
        hi: 'प्रोफ़ाइल देखें'
      },
      sourceAttribution: '132-Nalasopara MLA Portrait',
      routeTarget: 'leadership',
      subTabTarget: 'rajan-naik',
      imageFit: 'portrait'
    },
    {
      id: 'sneha-dube-pandit',
      image: '/images/leaders/sneha_dube_pandit.png',
      focalPoint: '50% 10%',
      tier: {
        mr: '१३३-वसई विधानसभा',
        en: '133-Vasai Assembly',
        hi: '133-वसई विधानसभा'
      },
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
      locationLine: {
        mr: 'वसई पूर्व व पश्चिम · माणिकपूर जनसंपर्क कार्यालय',
        en: 'Vasai East & West · Manickpur Jansampark Office',
        hi: 'वसई पूर्व व पश्चिम · माणिकपुर जनसंपर्क कार्यालय'
      },
      description: {
        mr: 'वसई विधानसभा क्षेत्रातील रस्ते सुधारणा, पिण्याचे पाणी, नागरी सेवा आणि माणिकपूर जनसंपर्क कार्यालयाद्वारे थेट नागरिक संवाद.',
        en: 'Representing 133-Vasai in the Maharashtra Legislative Assembly with regular citizen outreach through the Manickpur Jansampark Karyalay.',
        hi: '133-वसई विधानसभा में सड़क उन्नयन, पेयजल, नागरिक सेवाओं और माणिकपुर जनसंपर्क कार्यालय के माध्यम से सीधा जनसंवाद।'
      },
      ctaLabel: {
        mr: 'प्रोफाइल पहा',
        en: 'View Profile',
        hi: 'प्रोफ़ाइल देखें'
      },
      sourceAttribution: '133-Vasai MLA Portrait',
      routeTarget: 'leadership',
      subTabTarget: 'sneha-dube-pandit',
      imageFit: 'portrait'
    }
  ],
  slides: []
};

HERO_COPY.slides = [...HERO_COPY.leaders];

export const HERO_ENTRANCE_TIMELINE = {
  background: { delay: 0, duration: 0.45 },
  eyebrow: { delay: 0.06, duration: 0.35 },
  heading: { delay: 0.12, duration: 0.45 },
  portrait: { delay: 0.16, duration: 0.55 },
  caption: { delay: 0.26, duration: 0.4 },
  cta: { delay: 0.34, duration: 0.4 }
} as const;

export function getHeroEntranceTotalSeconds(): number {
  const entries = Object.values(HERO_ENTRANCE_TIMELINE);
  return Math.max(...entries.map((item) => item.delay + item.duration));
}

export function getLocalizedHeroText(text: LocalizedText, lang: Lang): string {
  return text[lang] || text.en;
}
