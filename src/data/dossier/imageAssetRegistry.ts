import { LocalizedText } from './types';

export interface VerifiedImageAssetRecord {
  id: string;
  subject: string;
  category:
    | 'leadership'
    | 'infrastructure'
    | 'heritage'
    | 'scheme'
    | 'landmark'
    | 'brand';
  localPath: string;
  originalSourceUrl: string;
  publisher: string;
  publicationDate: string;
  verificationDate: string;
  permissionOrLicence: string;
  attributionShort: string;
  altText: LocalizedText;
}

export interface MissingApprovedAssetEntry {
  id: string;
  subject: string;
  category: 'leadership' | 'organisation' | 'corporators' | 'scheme' | 'infrastructure' | 'event';
  reason: string;
  recommendedOfficialSource: string;
}

/**
 * Verified local image asset registry for BJP Vasai-Virar Palghar.
 * Every photograph rendered on the site is documented here with its source,
 * publisher, permission/licence status, verification date, and multilingual alt text.
 * Legacy BVA imagery is strictly excluded.
 */
export const VERIFIED_IMAGE_ASSET_REGISTRY: VerifiedImageAssetRecord[] = [
  {
    id: 'bjp-official-logo-svg',
    subject: 'Bharatiya Janata Party Official Lotus Emblem (Vector SVG)',
    category: 'brand',
    localPath: '/bjp_logo.svg',
    originalSourceUrl: 'https://www.bjp.org/',
    publisher: 'Bharatiya Janata Party (User-Supplied Official SVG)',
    publicationDate: 'Verified 2026',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'Official party mark supplied by project owner for local BJP Vasai-Virar portal',
    attributionShort: 'Official BJP Lotus Mark (Vector SVG)',
    altText: {
      mr: 'भारतीय जनता पक्षाचे अधिकृत कमळ चिन्ह',
      en: 'Official Bharatiya Janata Party Lotus Emblem',
      hi: 'भारतीय जनता पार्टी का आधिकारिक कमल प्रतीक चिह्न'
    }
  },
  {
    id: 'leader-modi-shah',
    subject: 'Hon. Prime Minister Shri Narendra Modi & Union Home Minister Shri Amit Shah',
    category: 'leadership',
    localPath: '/images/leaders/modi_shah_cutout.png',
    originalSourceUrl: 'https://www.bjp.org/',
    publisher: 'Project Owner Supplied Cutout Asset',
    publicationDate: 'Verified 2026',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'Project-owner supplied portrait cutout for BJP Vasai-Virar portal and local card',
    attributionShort: 'Supplied National Leadership Portrait',
    altText: {
      mr: 'मा. पंतप्रधान श्री नरेंद्र मोदी आणि केंद्रीय गृहमंत्री श्री अमित शाह',
      en: 'Hon. Prime Minister Shri Narendra Modi and Union Home Minister Shri Amit Shah',
      hi: 'माननीय प्रधानमंत्री श्री नरेंद्र मोदी एवं केंद्रीय गृह मंत्री श्री अमित शाह'
    }
  },
  {
    id: 'leader-devendra-fadnavis',
    subject: 'Hon. Chief Minister of Maharashtra Shri Devendra Fadnavis',
    category: 'leadership',
    localPath: '/images/leaders/devendra_fadnavis.png',
    originalSourceUrl: 'https://mahabjp.org/',
    publisher: 'Project Owner Supplied Cutout Asset',
    publicationDate: 'Verified 2026',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'Project-owner supplied portrait cutout for BJP Maharashtra / Vasai-Virar portal',
    attributionShort: 'Supplied State Leadership Portrait',
    altText: {
      mr: 'महाराष्ट्राचे मा. मुख्यमंत्री श्री देवेंद्र फडणवीस',
      en: 'Hon. Chief Minister of Maharashtra Shri Devendra Fadnavis',
      hi: 'महाराष्ट्र के माननीय मुख्यमंत्री श्री देवेंद्र फडणवीस'
    }
  },
  {
    id: 'leader-sneha-dube-pandit',
    subject: 'MLA Adv. Sneha Dube Pandit (133-Vasai Assembly Constituency)',
    category: 'leadership',
    localPath: '/images/leaders/sneha_dube_pandit.png',
    originalSourceUrl: 'https://mahabjp.org/',
    publisher: 'Project Owner Supplied Approved Portrait (MLA Vasai)',
    publicationDate: 'Verified 2026',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'Approved by MLA Adv. Sneha Dube Pandit for local BJP Vasai-Virar portal & card',
    attributionShort: 'Approved Portrait · MLA 133-Vasai',
    altText: {
      mr: 'आमदार अ‍ॅड. स्नेहा दुबे पंडित — १३३-वसई विधानसभा',
      en: 'MLA Adv. Sneha Dube Pandit — 133-Vasai Assembly Constituency',
      hi: 'विधायक एड. स्नेहा दुबे पंडित — 133-वसई विधानसभा क्षेत्र'
    }
  },
  {
    id: 'leader-rajan-naik',
    subject: 'MLA Shri Rajan Balkrishna Naik (132-Nalasopara Assembly Constituency)',
    category: 'leadership',
    localPath: '/images/leaders/rajan_naik.png',
    originalSourceUrl: 'https://mahabjp.org/',
    publisher: 'Project Owner Supplied Approved Portrait (MLA Nalasopara)',
    publicationDate: 'Verified 2026',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'Approved by MLA Rajan Balkrishna Naik for local BJP Vasai-Virar portal & card',
    attributionShort: 'Approved Portrait · MLA 132-Nalasopara',
    altText: {
      mr: 'आमदार श्री राजन बाळकृष्ण नाईक — १३२-नालासोपारा विधानसभा',
      en: 'MLA Shri Rajan Balkrishna Naik — 132-Nalasopara Assembly Constituency',
      hi: 'विधायक श्री राजन बालकृष्ण नाइक — 132-नालासोपारा विधानसभा क्षेत्र'
    }
  },
  {
    id: 'infra-surya-water',
    subject: 'MMRDA Surya Regional Water Supply Scheme (403 MLD)',
    category: 'infrastructure',
    localPath: '/images/verified/surya_regional_water_supply_project.png',
    originalSourceUrl: 'https://mmrda.maharashtra.gov.in/',
    publisher: 'MMRDA Regional Documentation Archive',
    publicationDate: '2024',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'Public civic infrastructure documentation — MMRDA 403 MLD Surya Regional Water Scheme',
    attributionShort: 'MMRDA Surya Regional Water Supply (403 MLD)',
    altText: {
      mr: 'एमएमआरडीए सूर्या प्रादेशिक पाणीपुरवठा प्रकल्प (४०३ एमएलडी)',
      en: 'MMRDA Surya Regional Water Supply Project (403 MLD) serving Vasai-Virar',
      hi: 'एमएमआरडीए सूर्या क्षेत्रीय जलापूर्ति परियोजना (403 एमएलडी)'
    }
  },
  {
    id: 'infra-surya-wtp',
    subject: 'Surya Water Treatment Plant Aerial View (Surya Nagar / Veti)',
    category: 'infrastructure',
    localPath: '/images/verified/surya_aerial_treatment_plant.png',
    originalSourceUrl: 'https://mmrda.maharashtra.gov.in/',
    publisher: 'MMRDA Regional Documentation Archive',
    publicationDate: '2024',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'Public civic infrastructure documentation — Surya Water Treatment Plant',
    attributionShort: 'Surya Regional Water Treatment Plant · MMRDA',
    altText: {
      mr: 'सूर्या प्रादेशिक जलशुद्धीकरण केंद्राचे हवाई दृश्य',
      en: 'Aerial view of the Surya Regional Water Treatment Plant',
      hi: 'सूर्या क्षेत्रीय जल शोधन संयंत्र का हवाई दृश्य'
    }
  },
  {
    id: 'infra-vasai-road-station',
    subject: 'Vasai Road Railway Junction (Western Railway / MRVC MUTP)',
    category: 'infrastructure',
    localPath: '/images/verified/vasai_road_station.jpg',
    originalSourceUrl: 'https://commons.wikimedia.org/',
    publisher: 'Wikimedia Commons / Regional Rail Archive',
    publicationDate: '2023',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'CC BY-SA / Public Domain Wikimedia Commons regional photograph',
    attributionShort: 'Vasai Road Junction · Western Railway / MRVC',
    altText: {
      mr: 'वसई रोड रेल्वे जंक्शन — पश्चिम रेल्वे व एमआरव्हीसी उपनगरी प्रकल्प',
      en: 'Vasai Road Railway Station Junction on the Western Railway suburban corridor',
      hi: 'वसई रोड रेलवे जंक्शन — पश्चिम रेलवे उपनगरीय कॉरिडोर'
    }
  },
  {
    id: 'infra-nalasopara-station',
    subject: 'Nalasopara Railway Station Suburban Corridor',
    category: 'infrastructure',
    localPath: '/images/verified/nalasopara_station.jpg',
    originalSourceUrl: 'https://commons.wikimedia.org/',
    publisher: 'Wikimedia Commons / Regional Rail Archive',
    publicationDate: '2023',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'CC BY-SA / Public Domain Wikimedia Commons regional photograph',
    attributionShort: 'Nalasopara Station · Western Railway',
    altText: {
      mr: 'नालासोपारा रेल्वे स्थानक — प्रवासी उपनगरी सेवा',
      en: 'Nalasopara Railway Station serving high-density suburban commuters',
      hi: 'नालासोपारा रेलवे स्टेशन — उपनगरीय यात्री सेवा'
    }
  },
  {
    id: 'infra-vasai-creek-bridge',
    subject: 'Vasai Creek Railway & Mobility Corridor Bridge',
    category: 'infrastructure',
    localPath: '/images/verified/vasai_creek_bridge.jpg',
    originalSourceUrl: 'https://commons.wikimedia.org/',
    publisher: 'Wikimedia Commons / Regional Archive',
    publicationDate: '2023',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'CC BY-SA / Wikimedia Commons regional photograph',
    attributionShort: 'Vasai Creek Bridge · Regional Connectivity',
    altText: {
      mr: 'वसई खाडी पूल — मुंबई महानगर व पालघर जोडणारा प्रमुख दुवा',
      en: 'Vasai Creek Bridge connecting Palghar and Vasai-Virar to Greater Mumbai',
      hi: 'वसई खाड़ी पुल — पालघर और वसई-विरार को मुंबई से जोड़ने वाला मार्ग'
    }
  },
  {
    id: 'infra-maharashtra-highway',
    subject: 'NH-48 Mumbai–Ahmedabad Highway & Virar–Alibaug Multimodal Corridor Link',
    category: 'infrastructure',
    localPath: '/images/verified/maharashtra_highway.jpg',
    originalSourceUrl: 'https://commons.wikimedia.org/',
    publisher: 'Wikimedia Commons / Maharashtra Infrastructure Archive',
    publicationDate: '2023',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'CC BY-SA / Wikimedia Commons regional photograph',
    attributionShort: 'Regional Highway Connectivity · MSRDC / NHAI',
    altText: {
      mr: 'मुंबई-अहमदाबाद महामार्ग व विरार-अलिबाग मल्टीमॉडल कॉरिडॉर संपर्क',
      en: 'Regional expressway and highway connectivity serving Vasai-Virar and Palghar',
      hi: 'मुंबई-अहमदाबाद राजमार्ग और विरार-अलीबाग मल्टीमॉडल कॉरिडोर संपर्क'
    }
  },
  {
    id: 'infra-vasai-skywalk',
    subject: 'Vasai Urban Pedestrian Skywalk & Station Mobility',
    category: 'infrastructure',
    localPath: '/images/verified/vasai_skywalk.jpg',
    originalSourceUrl: 'https://commons.wikimedia.org/',
    publisher: 'Wikimedia Commons / VVCMC Civic Archive',
    publicationDate: '2023',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'CC BY-SA / Wikimedia Commons regional photograph',
    attributionShort: 'Vasai Urban Mobility · Civic Archive',
    altText: {
      mr: 'वसई नागरी पादचारी स्कायवॉक आणि स्थानक परिसर',
      en: 'Vasai urban pedestrian skywalk and station access infrastructure',
      hi: 'वसई शहरी पैदल स्काईवॉक और स्टेशन परिसर'
    }
  },
  {
    id: 'heritage-vasai-fort',
    subject: 'Vasai Fort (Bassein Fort — ASI Monument of National Importance)',
    category: 'heritage',
    localPath: '/images/verified/vasai_fort.jpg',
    originalSourceUrl: 'https://palghar.gov.in/',
    publisher: 'Wikimedia Commons / Palghar District Heritage',
    publicationDate: '2022',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'CC BY-SA / Public Heritage Documentation',
    attributionShort: 'Vasai Fort · ASI National Monument',
    altText: {
      mr: 'किल्ले वसई — चिमाजीअप्पांच्या शौर्याचा ऐतिहासिक साक्षीदार',
      en: 'Historic Vasai Fort (Bassein Fort) overlooking the Arabian Sea and Vasai Creek',
      hi: 'ऐतिहासिक वसई किला — राष्ट्रीय महत्व का संरक्षित स्मारक'
    }
  },
  {
    id: 'heritage-arnala-fort',
    subject: 'Janjire Arnala Island Sea Fort (Virar West Coast)',
    category: 'heritage',
    localPath: '/images/verified/arnala_fort.jpg',
    originalSourceUrl: 'https://palghar.gov.in/',
    publisher: 'Wikimedia Commons / Palghar District Heritage',
    publicationDate: '2022',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'CC BY-SA / Public Heritage Documentation',
    attributionShort: 'Arnala Sea Fort · Palghar Heritage',
    altText: {
      mr: 'जंजिरे अर्नाळा जलदुर्ग — विरार पश्चिम किनारा',
      en: 'Arnala Island Sea Fort off the coast of Virar West in Palghar district',
      hi: 'अर्नाला जलदुर्ग — विरार पश्चिम तट, पालघर'
    }
  },
  {
    id: 'heritage-sopara-stupa',
    subject: 'Ancient Sopara Buddhist Stupa (Nalasopara — Ashokan Heritage)',
    category: 'heritage',
    localPath: '/images/verified/sopara_stupa.jpg',
    originalSourceUrl: 'https://commons.wikimedia.org/',
    publisher: 'Wikimedia Commons / ASI Archaeological Heritage',
    publicationDate: '2022',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'CC BY-SA / Wikimedia Commons',
    attributionShort: 'Sopara Stupa · ASI Protected Site',
    altText: {
      mr: 'प्राचीन सोपारा बौद्ध स्तूप — नालासोपारा येथील मौर्यकालीन वारसा',
      en: 'Ancient Sopara Buddhist Stupa archaeological monument in Nalasopara',
      hi: 'प्राचीन सोपारा बौद्ध स्तूप — नालासोपारा, मौर्यकालीन धरोहर'
    }
  },
  {
    id: 'landmark-jivdani-virar',
    subject: 'Shree Jivdani Devi Hilltop Temple, Virar East',
    category: 'landmark',
    localPath: '/images/verified/jivdani_virar.jpg',
    originalSourceUrl: 'https://palghar.gov.in/',
    publisher: 'Wikimedia Commons / Palghar District Tourism',
    publicationDate: '2022',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'CC BY-SA / Public Regional Documentation',
    attributionShort: 'Shree Jivdani Temple · Virar East',
    altText: {
      mr: 'श्री जीवदानी देवी मंदिर डोंगर — विरार पूर्व',
      en: 'Shree Jivdani Devi Hilltop Temple overlooking Virar East',
      hi: 'श्री जीवदानी देवी मंदिर पहाड़ी — विरार पूर्व'
    }
  },
  {
    id: 'landmark-tungareshwar',
    subject: 'Tungareshwar Wildlife Sanctuary & Hill Shrine, Vasai East',
    category: 'landmark',
    localPath: '/images/verified/tungareshwar_temple.jpg',
    originalSourceUrl: 'https://commons.wikimedia.org/',
    publisher: 'Wikimedia Commons / Regional Nature Archive',
    publicationDate: '2022',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'CC BY-SA / Wikimedia Commons',
    attributionShort: 'Tungareshwar Sanctuary · Vasai East',
    altText: {
      mr: 'तुंगारेश्वर अभयारण्य आणि निसर्ग परिसर — वसई पूर्व',
      en: 'Tungareshwar Wildlife Sanctuary and hill temple in Vasai East',
      hi: 'तुंगारेश्वर अभयारण्य एवं पर्वतीय परिसर — वसई पूर्व'
    }
  },
  {
    id: 'landmark-rajodi-beach',
    subject: 'Rajodi & Arnala Coastal Belt, Vasai-Virar West',
    category: 'landmark',
    localPath: '/images/verified/rajodi_beach.jpg',
    originalSourceUrl: 'https://commons.wikimedia.org/',
    publisher: 'Wikimedia Commons / Konkan Coast Archive',
    publicationDate: '2022',
    verificationDate: '2026-12-09',
    permissionOrLicence: 'CC BY-SA / Wikimedia Commons',
    attributionShort: 'Rajodi Coastal Belt · Vasai-Virar West',
    altText: {
      mr: 'राजोडी समुद्रकिनारा — वसई-विरार पश्चिम किनारपट्टी',
      en: 'Rajodi Beach coastal landscape along Vasai-Virar West',
      hi: 'राजोडी समुद्र तट — वसई-विरार पश्चिम तटीय क्षेत्र'
    }
  }
];

/**
 * Transparent missing-asset ledger: these people/programs still await formally
 * supplied official photography. No AI-fabricated likenesses or mismatched stock
 * photos are substituted for them.
 */
export const MISSING_APPROVED_ASSETS: MissingApprovedAssetEntry[] = [
  {
    id: 'missing-mp-hemant-savara',
    subject: 'MP Dr. Hemant Vishnu Savara (22-Palghar Lok Sabha)',
    category: 'leadership',
    reason: 'Approved high-resolution official portrait cutout not yet supplied in workspace.',
    recommendedOfficialSource: 'Lok Sabha Member Portal (sansad.in) / BJP Palghar District Media Cell'
  },
  {
    id: 'missing-mla-harishchandra-bhoye',
    subject: 'MLA Shri Harishchandra Sakharam Bhoye (129-Vikramgad)',
    category: 'leadership',
    reason: 'Approved high-resolution official portrait not yet supplied in workspace.',
    recommendedOfficialSource: 'Maharashtra Vidhan Sabha / BJP Palghar Media Cell'
  },
  {
    id: 'missing-district-presidents',
    subject: 'BJP Vasai-Virar District President Smt. Pragya Patil & BJP Palghar District President Shri Bharatsing Rajput',
    category: 'organisation',
    reason: 'Official office-bearer portraits not yet supplied in workspace.',
    recommendedOfficialSource: 'BJP Vasai-Virar & BJP Palghar District Offices'
  },
  {
    id: 'missing-43-corporators',
    subject: '43 Elected BJP VVCMC Municipal Corporators (January 2026 Term)',
    category: 'corporators',
    reason: 'Individual ward corporator official portraits not yet supplied; cleanly displayed with ward badges in directory.',
    recommendedOfficialSource: 'VVCMC Official Directory (vvcmc.in) / BJP Vasai-Virar Corporator Office'
  },
  {
    id: 'missing-scheme-official-creatives',
    subject: 'Official Scheme Photography for PM Awas Yojana, Ayushman Bharat, Ladki Bahin & Mudra',
    category: 'scheme',
    reason: 'Official PIB / MyGov / Maharashtra DGIPR beneficiary event photography not yet supplied; regional Vasai-Virar documentary photos are clearly attributed.',
    recommendedOfficialSource: 'PIB India (pib.gov.in) / DGIPR Maharashtra (mahasamvad.in)'
  },
  {
    id: 'missing-vadhavan-bullet-train-site',
    subject: 'Recent Site Progress Photographs for NHSRCL Virar Bullet Train Station & Vadhavan Port',
    category: 'infrastructure',
    reason: 'Official NHSRCL / JNPA latest press photographs not yet bundled locally.',
    recommendedOfficialSource: 'NHSRCL Media Gallery (nhsrcl.in) / JNPA Vadhavan Port Portal'
  }
];
