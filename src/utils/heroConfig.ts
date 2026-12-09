import type { Lang, LocalizedText, RouteId } from '../data/dossier/types';

export interface HeroLeaderTile {
  id: string;
  image: string;
  name: LocalizedText;
  role: LocalizedText;
  tier: LocalizedText;
  description: LocalizedText;
  sourceAttribution: string;
  routeTarget: RouteId;
  imageFit: 'portrait' | 'cover';
}

export interface HeroCopySpec {
  eyebrow: LocalizedText;
  headline: LocalizedText;
  proposedIdentityLine: LocalizedText;
  subtitle: LocalizedText;
  primaryCta: LocalizedText;
  secondaryCta: LocalizedText;
  membershipCta: LocalizedText;
  disclosureShort: LocalizedText;
  leaders: HeroLeaderTile[];
  slides: HeroLeaderTile[];
}

export const HERO_COPY: HeroCopySpec = {
  eyebrow: {
    mr: 'वसई · विरार · नालासोपारा · नायगाव · पालघर',
    en: 'VASAI · VIRAR · NALASOPARA · NAIGAON · PALGHAR',
    hi: 'वसई · विरार · नालासोपारा · नायगांव · पालघर'
  },
  headline: {
    mr: 'भारतीय जनता पक्ष — वसई विरार पालघर',
    en: 'Bharatiya Janata Party — Vasai Virar Palghar',
    hi: 'भारतीय जनता पार्टी — वसई विरार पालघर'
  },
  proposedIdentityLine: {
    mr: 'नेतृत्व • संघटना • जनमाहिती',
    en: 'Leadership • Organisation • Public Information',
    hi: 'नेतृत्व • संगठन • जनसूचना'
  },
  subtitle: {
    mr: 'वसई, विरार, नालासोपारा, नायगाव आणि पालघरसाठी स्थानिक सदस्यत्व ओळखपत्र, भाजप नेतृत्व, ४३ महापालिका नगरसेवक, पायाभूत प्रकल्प आणि शासकीय योजनांचे विश्वसनीय व्यासपीठ.',
    en: 'Local membership card services, BJP leadership, 43 VVCMC municipal corporators, regional infrastructure progress, and public scheme directories across Vasai, Virar, Nalasopara, Naigaon, and Palghar.',
    hi: 'वसई, विरार, नालासोपारा, नायगांव और पालघर के लिए स्थानीय सदस्यता कार्ड, भाजपा नेतृत्व, 43 नगर निगम पार्षद, क्षेत्रीय बुनियादी ढाँचा और सरकारी योजनाओं का विश्वसनीय मंच।'
  },
  primaryCta: {
    mr: 'स्थानिक सदस्यत्व ओळखपत्र',
    en: 'Local Membership Card',
    hi: 'स्थानीय सदस्यता कार्ड'
  },
  secondaryCta: {
    mr: 'नेतृत्व व ४३ नगरसेवक',
    en: 'Leadership & 43 Wards',
    hi: 'नेतृत्व एवं 43 वार्ड'
  },
  membershipCta: {
    mr: 'विकास प्रकल्प पहा',
    en: 'Explore Projects',
    hi: 'विकास परियोजनाएँ देखें'
  },
  disclosureShort: {
    mr: 'स्थानिक भाजप वसई-विरार संघटना पोर्टल (आ. राजन नाईक व आ. अ‍ॅड. स्नेहा दुबे पंडित यांच्या मान्यतेने) · राष्ट्रीय भाजप सदस्यत्वासाठी bjp.org पहा.',
    en: 'BJP Vasai-Virar local organisational portal (approved by MLA Rajan Naik & MLA Adv. Sneha Dube Pandit) · National BJP enrolment remains on bjp.org.',
    hi: 'भाजपा वसई-विरार स्थानीय संगठन पोर्टल (विधायक राजन नाइक व विधायक एड. स्नेहा दुबे पंडित की स्वीकृति से) · राष्ट्रीय भाजपा सदस्यता bjp.org पर।'
  },
  leaders: [
    {
      id: 'modi-shah',
      image: '/images/leaders/modi_shah_cutout.png',
      tier: {
        mr: 'राष्ट्रीय नेतृत्व · भारत सरकार',
        en: 'National Leadership · Government of India',
        hi: 'राष्ट्रीय नेतृत्व · भारत सरकार'
      },
      name: {
        mr: 'मा. श्री नरेंद्र मोदी व श्री अमित शाह',
        en: 'Hon. Shri Narendra Modi & Shri Amit Shah',
        hi: 'माननीय श्री नरेंद्र मोदी एवं श्री अमित शाह'
      },
      role: {
        mr: 'पंतप्रधान व केंद्रीय गृहमंत्री — विकसित भारत २०४७ आणि राष्ट्रीय पायाभूत सुविधा',
        en: 'Prime Minister & Union Home Minister — National Infrastructure & Public Welfare',
        hi: 'प्रधानमंत्री एवं केंद्रीय गृह मंत्री — राष्ट्रीय अवसंरचना एवं जनकल्याण'
      },
      description: {
        mr: 'राष्ट्रीय महामार्ग, बुलेट ट्रेन, वाढवण बंदर आणि थेट लाभार्थी जनकल्याण योजनांद्वारे पालघर व वसई-विरारच्या सर्वांगीण विकासाला वेग.',
        en: 'Driving regional connectivity and direct citizen welfare across Palghar and Vasai-Virar through national rail, port, and housing initiatives.',
        hi: 'राष्ट्रीय रेल, बंदरगाह, राजमार्ग और प्रत्यक्ष जनकल्याण योजनाओं से पालघर व वसई-विरार के विकास को नई गति।'
      },
      sourceAttribution: 'Supplied National Leadership Portrait · BJP Vasai-Virar Portal',
      routeTarget: 'leadership',
      imageFit: 'portrait'
    },
    {
      id: 'devendra-fadnavis',
      image: '/images/leaders/devendra_fadnavis.png',
      tier: {
        mr: 'महाराष्ट्र राज्य नेतृत्व',
        en: 'Maharashtra State Leadership',
        hi: 'महाराष्ट्र राज्य नेतृत्व'
      },
      name: {
        mr: 'मा. श्री देवेंद्र फडणवीस',
        en: 'Hon. Shri Devendra Fadnavis',
        hi: 'माननीय श्री देवेंद्र फडणवीस'
      },
      role: {
        mr: 'मुख्यमंत्री, महाराष्ट्र राज्य — मुंबई महानगर व कोकण पायाभूत विकास',
        en: 'Chief Minister of Maharashtra — MMR Infrastructure & Urban Transformation',
        hi: 'मुख्यमंत्री, महाराष्ट्र राज्य — एमएमआर अवसंरचना एवं शहरी विकास'
      },
      description: {
        mr: 'सूर्या ४०३ एमएलडी प्रादेशिक पाणीपुरवठा, विरार-अलिबाग मल्टीमॉडल कॉरिडॉर आणि उपनगरी रेल्वे विस्तार प्रकल्पांना महाराष्ट्र शासनाचे प्राधान्य.',
        en: 'Advancing MMRDA 403 MLD Surya bulk water supply, Virar-Alibaug Multimodal Corridor, and suburban transit upgrades for Vasai-Virar.',
        hi: 'एमएमआरडीए 403 एमएलडी सूर्या जलापूर्ति, विरार-अलिबाग कॉरिडोर और उपनगरीय रेल विस्तार को महाराष्ट्र सरकार की प्राथमिकता।'
      },
      sourceAttribution: 'Supplied State Leadership Portrait · BJP Maharashtra',
      routeTarget: 'development',
      imageFit: 'portrait'
    },
    {
      id: 'sneha-dube-pandit',
      image: '/images/leaders/sneha_dube_pandit.png',
      tier: {
        mr: '१३३-वसई विधानसभा मतदारसंघ',
        en: '133-Vasai Assembly Constituency',
        hi: '133-वसई विधानसभा क्षेत्र'
      },
      name: {
        mr: 'आमदार अ‍ॅड. स्नेहा दुबे पंडित',
        en: 'MLA Adv. Sneha Dube Pandit',
        hi: 'विधायक एड. स्नेहा दुबे पंडित'
      },
      role: {
        mr: 'विधानसभा सदस्य, १३३-वसई (नोव्हेंबर २०२४ निवडून आलेल्या)',
        en: 'Member of Legislative Assembly, 133-Vasai (Elected November 2024)',
        hi: 'विधानसभा सदस्य, 133-वसई (नवंबर 2024 निर्वाचित)'
      },
      description: {
        mr: 'वसई पूर्व व पश्चिमेतील पाणीपुरवठा, नागरी आरोग्य, ऐतिहासिक वारसा संवर्धन आणि स्थानिक भाजप संघटन बळकटीकरणासाठी सक्रिय नेतृत्व.',
        en: 'Representing Vasai East and West on clean water access, civic amenities, heritage protection, and ward-level BJP organisational outreach.',
        hi: 'वसई पूर्व व पश्चिम में स्वच्छ जल, नागरिक सुविधाओं, ऐतिहासिक धरोहर संरक्षण और वार्ड स्तर पर जनसंपर्क का नेतृत्व।'
      },
      sourceAttribution: 'Approved Portrait · MLA Adv. Sneha Dube Pandit (133-Vasai)',
      routeTarget: 'leadership',
      imageFit: 'portrait'
    },
    {
      id: 'rajan-naik',
      image: '/images/leaders/rajan_naik.png',
      tier: {
        mr: '१३२-नालासोपारा विधानसभा मतदारसंघ',
        en: '132-Nalasopara Assembly Constituency',
        hi: '132-नालासोपारा विधानसभा क्षेत्र'
      },
      name: {
        mr: 'आमदार श्री राजन बाळकृष्ण नाईक',
        en: 'MLA Shri Rajan Balkrishna Naik',
        hi: 'विधायक श्री राजन बालकृष्ण नाइक'
      },
      role: {
        mr: 'विधानसभा सदस्य, १३२-नालासोपारा (नोव्हेंबर २०२४ निवडून आलेले)',
        en: 'Member of Legislative Assembly, 132-Nalasopara (Elected November 2024)',
        hi: 'विधानसभा सदस्य, 132-नालासोपारा (नवंबर 2024 निर्वाचित)'
      },
      description: {
        mr: 'नालासोपारा पूर्व व पश्चिमेतील वाहतूक सुधारणा, पावसाळी निचरा, नागरी सेवा आणि भाजप वसई-विरार स्थानिक सदस्यत्व अभियानाचे नेतृत्व.',
        en: 'Representing Nalasopara East and West with focus on commuter infrastructure, monsoon drainage, public services, and local ward coordination.',
        hi: 'नालासोपारा पूर्व व पश्चिम में यात्री सुविधाओं, जल निकासी, नागरिक सेवाओं और स्थानीय वार्ड समन्वय पर केंद्रित नेतृत्व।'
      },
      sourceAttribution: 'Approved Portrait · MLA Rajan Balkrishna Naik (132-Nalasopara)',
      routeTarget: 'leadership',
      imageFit: 'portrait'
    }
  ],
  slides: []
};

HERO_COPY.slides = [
  ...HERO_COPY.leaders,
  {
    id: 'surya-water-infra',
    image: '/images/verified/surya_regional_water_supply_project.png',
    tier: {
      mr: 'वसई-विरार प्रादेशिक पायाभूत सुविधा · MMRDA',
      en: 'Vasai-Virar Regional Infrastructure · MMRDA',
      hi: 'वसई-विरार क्षेत्रीय अवसंरचना · MMRDA'
    },
    name: {
      mr: 'सूर्या ४०३ एमएलडी पाणीपुरवठा व प्रादेशिक विकास',
      en: '403 MLD Surya Water Supply & Regional Infrastructure',
      hi: '403 एमएलडी सूर्या जलापूर्ति एवं क्षेत्रीय अवसंरचना'
    },
    role: {
      mr: 'वसई, विरार, नालासोपारा, नायगाव व पालघरसाठी प्रमुख प्रकल्प अभिलेख',
      en: 'Documented MMRDA, MRVC & NHSRCL regional civic infrastructure milestones',
      hi: 'एमएमआरडीए, एमआरवीसी एवं एनएचएसआरसीएल क्षेत्रीय परियोजना अभिलेख'
    },
    description: {
      mr: 'एमएमआरडीएचा ४०३ एमएलडी सूर्या पाणीपुरवठा, वसई रोड रेल्वे जंक्शन विस्तार आणि विरार-अलिबाग कॉरिडॉरची अद्ययावत माहिती एकाच ठिकाणी.',
      en: 'Explore documented regional milestones including MMRDA Surya bulk water supply, suburban rail corridors, and highway connectivity across Palghar.',
      hi: 'एमएमआरडीए सूर्या जलापूर्ति, उपनगरीय रेल नेटवर्क विस्तार और क्षेत्रीय राजमार्ग संपर्क की प्रामाणिक जानकारी एक ही स्थान पर।'
    },
    sourceAttribution: 'MMRDA Surya Regional Water Supply Documentation (403 MLD)',
    routeTarget: 'development',
    imageFit: 'cover'
  }
];

export const HERO_ENTRANCE_TIMELINE = {
  background: { delay: 0, duration: 0.45 },
  eyebrow: { delay: 0.08, duration: 0.4 },
  heading: { delay: 0.16, duration: 0.45 },
  portrait: { delay: 0.24, duration: 0.55 },
  caption: { delay: 0.36, duration: 0.4 },
  cta: { delay: 0.44, duration: 0.5 }
} as const;

export function getHeroEntranceTotalSeconds(): number {
  const entries = Object.values(HERO_ENTRANCE_TIMELINE);
  return Math.max(...entries.map((item) => item.delay + item.duration));
}

export function getLocalizedHeroText(text: LocalizedText, lang: Lang): string {
  return text[lang] || text.en;
}
