import { LocalizedText } from './types';

export type BjpOfficeArea = 'all' | 'vasai' | 'virar' | 'nalasopara' | 'palghar';

export type OfficeVerificationBadge =
  | 'verified'
  | 'map-listed'
  | 'published-address'
  | 'unverified';

export interface OfficeSourceLink {
  label: string;
  url: string;
}

export interface BjpOfficeRecord {
  id: string;
  recordNumber?: number;
  featured?: boolean;
  area: Exclude<BjpOfficeArea, 'all'>;
  areaBadge: LocalizedText;
  representativeName?: LocalizedText;
  roleLabel?: LocalizedText;
  title: LocalizedText;
  address: LocalizedText;
  plusCode?: string;
  verificationStatus: OfficeVerificationBadge;
  verificationNote?: LocalizedText;
  /** Present ONLY when Google Maps Place ID is verified/listed; omitted for search-only entries */
  placeId?: string;
  mapsQuery: string;
  mapButtonLabel: LocalizedText;
  /** True ONLY for confirmed verified visitor pin (Sneha Dube Pandit Vasai West office) */
  directionsAllowed?: boolean;
  /** Shown beside map button for MP office */
  callToConfirmHint?: LocalizedText;
  /** Displayed on unresolved/unverified offices */
  confirmBeforeVisiting?: boolean;
  duplicateNote?: LocalizedText;
  phone?: string;
  email?: string;
  sources?: readonly OfficeSourceLink[];
}

export const VERIFICATION_STATUS_LABELS: Record<OfficeVerificationBadge, LocalizedText> = {
  verified: {
    mr: 'सत्यापित कार्यालय स्थान',
    en: 'Verified office location',
    hi: 'सत्यापित कार्यालय स्थान'
  },
  'map-listed': {
    mr: 'नकाशावर सूचीबद्ध',
    en: 'Map-listed',
    hi: 'मानचित्र पर सूचीबद्ध'
  },
  'published-address': {
    mr: 'प्रकाशित पत्ता',
    en: 'Published address',
    hi: 'प्रकाशित पता'
  },
  unverified: {
    mr: 'स्थान असत्यापित',
    en: 'Location unverified',
    hi: 'स्थान असत्यापित'
  }
};

/**
 * 3 Featured Representative Offices — Always pinned at the top of BJP Offices & Jan Sampark Kendras
 * and included (once per representative) when filtering or searching their respective area.
 */
export const FEATURED_REPRESENTATIVE_OFFICES: readonly BjpOfficeRecord[] = [
  {
    id: 'featured-mp-hemant-savara',
    featured: true,
    area: 'palghar',
    areaBadge: {
      mr: 'पालघर लोकसभा (२२)',
      en: 'Palghar Lok Sabha (22)',
      hi: 'पालघर लोकसभा (22)'
    },
    representativeName: {
      mr: 'खासदार डॉ. हेमंत विष्णू सावरा',
      en: 'Dr. Hemant Vishnu Savara',
      hi: 'सांसद डॉ. हेमंत विष्णु सावरा'
    },
    roleLabel: {
      mr: 'खासदार (MP), पालघर',
      en: 'MP, Palghar',
      hi: 'सांसद (MP), पालघर'
    },
    title: {
      mr: 'खासदार जनसंपर्क कार्यालय, पालघर लोकसभा मतदारसंघ',
      en: 'MP Jan Sampark Karyalay, Palghar Lok Sabha constituency',
      hi: 'सांसद जनसंपर्क कार्यालय, पालघर लोकसभा क्षेत्र'
    },
    address: {
      mr: 'पालघर लोकसभा मतदारसंघ (अचूक भेट कार्यालय पिन अद्याप असत्यापित — भेटीपूर्वी दूरध्वनीवरून खात्री करा)',
      en: 'Palghar Lok Sabha constituency — office publicly referenced; exact visitor pin unverified',
      hi: 'पालघर लोकसभा क्षेत्र — कार्यालय सार्वजनिक रूप से संदर्भित; सटीक आगंतुक पिन असत्यापित'
    },
    verificationStatus: 'unverified',
    verificationNote: {
      mr: 'कार्यालय सार्वजनिकरीत्या नोंदवलेले · अचूक भेट पिन असत्यापित',
      en: 'Office publicly referenced · exact visitor pin unverified',
      hi: 'कार्यालय सार्वजनिक रूप से संदर्भित · सटीक आगंतुक पिन असत्यापित'
    },
    mapsQuery: 'Dr Hemant Vishnu Savara MP Jan Sampark Karyalay Palghar Maharashtra',
    mapButtonLabel: {
      mr: 'खासदार कार्यालय शोधा',
      en: 'Search for MP office',
      hi: 'सांसद कार्यालय खोजें'
    },
    callToConfirmHint: {
      mr: 'कार्यालयाचे स्थान निश्चित करण्यासाठी कॉल करा',
      en: 'Call to confirm office location',
      hi: 'कार्यालय का स्थान पुष्टि करने हेतु कॉल करें'
    },
    confirmBeforeVisiting: true,
    phone: '98192 40221',
    email: 'hemant.savara@mpls.sansad.in',
    sources: [
      { label: 'palghar.gov.in', url: 'https://palghar.gov.in/en/peoples-representative/' },
      { label: 'sansad.in', url: 'https://sansad.in/ls' },
      { label: 'palgharnagrik.com', url: 'https://palgharnagrik.com/' }
    ]
  },
  {
    id: 'featured-mla-rajan-naik',
    featured: true,
    area: 'nalasopara',
    areaBadge: {
      mr: 'नालासोपारा विधानसभा (१३२)',
      en: 'Nalasopara Assembly (132)',
      hi: 'नालासोपारा विधानसभा (132)'
    },
    representativeName: {
      mr: 'आमदार राजन बाळकृष्ण नाईक',
      en: 'Rajan Balkrishna Naik',
      hi: 'विधायक राजन बालकृष्ण नाईक'
    },
    roleLabel: {
      mr: 'आमदार (MLA), नालासोपारा',
      en: 'MLA, Nalasopara',
      hi: 'विधायक (MLA), नालासोपारा'
    },
    title: {
      mr: 'राजन बाळकृष्ण नाईक भाजप जनसंपर्क कार्यालय',
      en: 'Rajan Balkrishna Naik BJP Jan Sampark Karyalay',
      hi: 'राजन बालकृष्ण नाईक भाजपा जनसंपर्क कार्यालय'
    },
    address: {
      mr: 'एस.टी. डेपो रोड, लक्ष्मीबेन छेडा नगर, नालासोपारा पश्चिम',
      en: 'S.T. Depot Road, Lakshmiben Chedda Nagar, Nalasopara West',
      hi: 'एस.टी. डिपो रोड, लक्ष्मीबेन छेड़ा नगर, नालासोपारा पश्चिम'
    },
    verificationStatus: 'map-listed',
    placeId: 'ChIJq7FUlPGp5zsRLnuJtPQ-vic',
    mapsQuery: 'Rajan Naik BJP Jan Sampark Karyalay Nalasopara West',
    mapButtonLabel: {
      mr: 'नकाशावर कार्यालय पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर कार्यालय देखें'
    },
    phone: '92251 47335',
    sources: [{ label: 'palghar.gov.in', url: 'https://palghar.gov.in/en/peoples-representative/' }]
  },
  {
    id: 'featured-mla-sneha-dube-pandit',
    featured: true,
    area: 'vasai',
    areaBadge: {
      mr: 'वसई विधानसभा (१३३)',
      en: 'Vasai Assembly (133)',
      hi: 'वसई विधानसभा (133)'
    },
    representativeName: {
      mr: 'आमदार स्नेहा दुबे पंडित',
      en: 'Sneha Dube Pandit',
      hi: 'विधायक स्नेहा दुबे पंडित'
    },
    roleLabel: {
      mr: 'आमदार (MLA), वसई',
      en: 'MLA, Vasai',
      hi: 'विधायक (MLA), वसई'
    },
    title: {
      mr: 'आमदार स्नेहा दुबे पंडित मतदारसंघ जनसंपर्क कार्यालय',
      en: 'MLA Sneha Dube Pandit Constituency Office',
      hi: 'विधायक स्नेहा दुबे पंडित निर्वाचन क्षेत्र कार्यालय'
    },
    address: {
      mr: '६० फीट रोड, क्रॉस लेन क्र. ३, नवयुग नगर, माणिकपूर, वसई पश्चिम',
      en: '60 Feet Road, Cross Lane No. 3, Navyug Nagar, Manickpur, Vasai West',
      hi: '60 फीट रोड, क्रॉस लेन क्र. 3, नवयुग नगर, माणिकपुर, वसई पश्चिम'
    },
    verificationStatus: 'verified',
    placeId: 'ChIJdXgjegCv5zsRT6ixb85wCoY',
    mapsQuery: 'MLA Sneha Dube Pandit Constituency Office 60 Feet Road Manickpur Vasai West',
    mapButtonLabel: {
      mr: 'नकाशावर कार्यालय पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर कार्यालय देखें'
    },
    directionsAllowed: true,
    phone: '95524 13555',
    email: 'info@snehadubepandit.in',
    sources: [
      { label: 'snehadubepandit.in/contact/', url: 'https://snehadubepandit.in/contact/' },
      { label: 'palghar.gov.in', url: 'https://palghar.gov.in/en/peoples-representative/' }
    ]
  }
];

/**
 * Complete Directory of 20 Publicly Identified Local BJP Offices & Jan Sampark Kendras
 * (Vasai & Nearby Naigaon: 5 | Nalasopara: 4 | Virar: 8 | Palghar Town & Taluka: 3)
 */
export const LOCAL_OFFICE_RECORDS: readonly BjpOfficeRecord[] = [
  // =========================================================================
  // VASAI & NEARBY NAIGAON (5)
  // =========================================================================
  {
    id: 'local-01-ambadi-road-vasai',
    recordNumber: 1,
    area: 'vasai',
    areaBadge: { mr: 'वसई पश्चिम', en: 'Vasai West', hi: 'वसई पश्चिम' },
    title: {
      mr: 'भाजप कार्यालय, अंबाडी रोड',
      en: 'BJP Office, Ambadi Road',
      hi: 'भाजपा कार्यालय, अंबाडी रोड'
    },
    address: {
      mr: 'कृष्णा टाऊनशिप, अंबाडी रोड, वसई पश्चिम',
      en: 'Krishna Township, Ambadi Road, Vasai West',
      hi: 'कृष्णा टाउनशिप, अंबाडी रोड, वसई पश्चिम'
    },
    verificationStatus: 'map-listed',
    placeId: 'ChIJVVooo3Ov5zsRy0tGWcsrwro',
    mapsQuery: 'BJP Office Ambadi Road Krishna Township Vasai West',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },
  {
    id: 'local-02-kaul-heritage-vasai',
    recordNumber: 2,
    area: 'vasai',
    areaBadge: { mr: 'वसई पश्चिम', en: 'Vasai West', hi: 'वसई पश्चिम' },
    title: {
      mr: 'भारतीय जनता पार्टी कार्यालय',
      en: 'Bharatiya Janata Party Karyalay',
      hi: 'भारतीय जनता पार्टी कार्यालय'
    },
    address: {
      mr: 'सिद्धिविनायक हाइट्स, सिद्धिविनायक नगर, कौल हेरिटेज सिटी, वसई पश्चिम',
      en: 'Siddhivinayak Heights, Siddhivinayak Nagar, Kaul Heritage City, Vasai West',
      hi: 'सिद्धिविनायक हाइट्स, सिद्धिविनायक नगर, कौल हेरिटेज सिटी, वसई पश्चिम'
    },
    verificationStatus: 'map-listed',
    placeId: 'ChIJE5Hz5Piv5zsRHBuTnYFT0k4',
    mapsQuery: 'Bharatiya Janata Party Karyalay Siddhivinayak Heights Kaul Heritage City Vasai West',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },
  {
    id: 'local-03-golani-naka-vasai',
    recordNumber: 3,
    area: 'vasai',
    areaBadge: { mr: 'वसई पूर्व', en: 'Vasai East', hi: 'वसई पूर्व' },
    title: {
      mr: 'भाजप कार्यालय, गोलानी नाका',
      en: 'BJP Office, Golani Naka',
      hi: 'भाजपा कार्यालय, गोलानी नाका'
    },
    address: {
      mr: 'मधुबन हाइट्स, ऋषभ अपार्टमेंट, गोलानी नाका, वसई पूर्व',
      en: 'Madhuvan Heights, Rushhab Apartment, Golani Naka, Vasai East',
      hi: 'मधुबन हाइट्स, ऋषभ अपार्टमेंट, गोलानी नाका, वसई पूर्व'
    },
    verificationStatus: 'map-listed',
    placeId: 'ChIJNxCNRQCv5zsRWaIdKzTgOZw',
    mapsQuery: 'BJP Office Golani Naka Madhuvan Heights Vasai East',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },
  {
    id: 'local-04-ganesh-patil-bilalpada',
    recordNumber: 4,
    area: 'vasai',
    areaBadge: { mr: 'वसई पूर्व', en: 'Vasai East', hi: 'वसई पूर्व' },
    title: {
      mr: 'गणेश बाळकृष्ण पाटील भाजप जनसेवा कार्यालय',
      en: 'Ganesh Balkrishna Patil BJP Janseva Karyalay',
      hi: 'गणेश बालकृष्ण पाटिल भाजपा जनसेवा कार्यालय'
    },
    address: {
      mr: 'मांगल्य पाटील चौक, गावराईपाडा रोड, हवाई पाडा, बिलालपाडा, वसई पूर्व',
      en: 'Mangalya Patil Chowk, Gaonraipada Road, Hawai Pada, Bilalpada, Vasai East',
      hi: 'मांगल्य पाटिल चौक, गांवराईपाड़ा रोड, हवाई पाड़ा, बिलालपाड़ा, वसई पूर्व'
    },
    verificationStatus: 'map-listed',
    placeId: 'ChIJGwDBYACp5zsRfcYCzNQTECw',
    mapsQuery: 'Ganesh Balkrishna Patil BJP Janseva Karyalay Bilalpada Vasai East',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },
  {
    id: 'local-05-nitin-thakur-naigaon',
    recordNumber: 5,
    area: 'vasai',
    areaBadge: { mr: 'नायगाव पश्चिम', en: 'Naigaon West', hi: 'नायगांव पश्चिम' },
    title: {
      mr: 'नितीन ठाकूर भाजप कार्यालय',
      en: 'Nitin Thakur BJP Office',
      hi: 'नितिन ठाकुर भाजपा कार्यालय'
    },
    address: {
      mr: 'नायगाव स्टेशन रोड, रोझ नगर, पाली गाव, नायगाव पश्चिम',
      en: 'Naigaon Station Road, Rose Nagar, Pali Gaon, Naigaon West',
      hi: 'नायगांव स्टेशन रोड, रोज़ नगर, पाली गांव, नायगांव पश्चिम'
    },
    verificationStatus: 'map-listed',
    placeId: 'ChIJOyMczayv5zsRT5Lw9uKJtXA',
    mapsQuery: 'Nitin Thakur BJP Office Naigaon Station Road Rose Nagar Naigaon West',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },

  // =========================================================================
  // NALASOPARA (4)
  // =========================================================================
  {
    id: 'local-06-district-office-ambawadi',
    recordNumber: 6,
    area: 'nalasopara',
    areaBadge: { mr: 'नालासोपारा पूर्व', en: 'Nalasopara East', hi: 'नालासोपारा पूर्व' },
    title: {
      mr: 'भाजप वसई–विरार जिल्हा कार्यालय',
      en: 'BJP Vasai–Virar District Office',
      hi: 'भाजपा वसई–विरार जिला कार्यालय'
    },
    address: {
      mr: 'अंबावाडी, नालासोपारा पूर्व',
      en: 'Ambawadi, Nalasopara East',
      hi: 'अंबावाड़ी, नालासोपारा पूर्व'
    },
    plusCode: 'CR6M+M4V',
    verificationStatus: 'map-listed',
    placeId: 'ChIJme_QBgCp5zsRM3HNXSmOlgQ',
    mapsQuery: 'BJP Vasai Virar District Office Ambawadi Nalasopara East CR6M+M4V',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },
  {
    id: 'local-07-moregaon-nalasopara',
    recordNumber: 7,
    area: 'nalasopara',
    areaBadge: { mr: 'नालासोपारा पूर्व', en: 'Nalasopara East', hi: 'नालासोपारा पूर्व' },
    title: {
      mr: 'भारतीय जनता पार्टी नालासोपारा कार्यालय',
      en: 'Bharatiya Janata Party Nalasopara Karyalay',
      hi: 'भारतीय जनता पार्टी नालासोपारा कार्यालय'
    },
    address: {
      mr: 'गोगटे गणपती मंदिराजवळ, मोरेगाव तलाव, नालासोपारा पूर्व',
      en: 'Beside Gogate Ganpati Mandir, Moregaon Talao, Nalasopara East',
      hi: 'गोगटे गणपति मंदिर के पास, मोरेगांव तालाब, नालासोपारा पूर्व'
    },
    verificationStatus: 'map-listed',
    placeId: 'ChIJOwy8e0Sp5zsRg1H-Ifl3o2U',
    mapsQuery: 'Bharatiya Janata Party Nalasopara Karyalay Moregaon Talao Nalasopara East',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },
  {
    id: 'local-08-karan-apartment-nalasopara',
    recordNumber: 8,
    area: 'nalasopara',
    areaBadge: { mr: 'नालासोपारा पूर्व', en: 'Nalasopara East', hi: 'नालासोपारा पूर्व' },
    title: {
      mr: 'भाजप कार्यालय, करण अपार्टमेंट',
      en: 'BJP Office, Karan Apartment',
      hi: 'भाजपा कार्यालय, करण अपार्टमेंट'
    },
    address: {
      mr: 'दुकान क्र. १५/बी, करण अपार्टमेंट, अंबावाडी, चंदन, नालासोपारा पूर्व',
      en: 'Shop 15/B, Karan Apartment, Ambawadi, Chandan, Nalasopara East',
      hi: 'दुकान 15/B, करण अपार्टमेंट, अंबावाड़ी, चंदन, नालासोपारा पूर्व'
    },
    verificationStatus: 'map-listed',
    placeId: 'ChIJaS3UVQCp5zsRs8XrneQ02Gw',
    mapsQuery: 'BJP Office Karan Apartment Ambawadi Nalasopara East',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    },
    duplicateNote: {
      mr: 'संभाव्य दुहेरी नोंद: अंबावाडी जिल्हा कार्यालयाची (#6) दुसरी नकाशा नोंद असू शकते; दोन्ही पिन उपलब्ध ठेवले आहेत.',
      en: 'Possible duplicate of Ambawadi District Office (#6); both map pins are kept available.',
      hi: 'संभावित डुप्लिकेट: अंबावाड़ी जिला कार्यालय (#6) की दूसरी सूची हो सकती है; दोनों पिन उपलब्ध रखे गए हैं।'
    }
  },
  {
    id: 'local-09-ekvira-darshan-nalasopara',
    recordNumber: 9,
    area: 'nalasopara',
    areaBadge: { mr: 'नालासोपारा पूर्व', en: 'Nalasopara East', hi: 'नालासोपारा पूर्व' },
    title: {
      mr: 'भाजप जनसंपर्क कार्यालय, एकविरा दर्शन',
      en: 'BJP Jan Sampark Karyalaya, Ekvira Darshan',
      hi: 'भाजपा जनसंपर्क कार्यालय, एकवीरा दर्शन'
    },
    address: {
      mr: 'विरार–नालासोपारा लिंक रोड, एकविरा दर्शन, नालासोपारा पूर्व',
      en: 'Virar–Nalasopara Link Road, Ekvira Darshan, Nalasopara East',
      hi: 'विरार–नालासोपारा लिंक रोड, एकवीरा दर्शन, नालासोपारा पूर्व'
    },
    plusCode: 'CRM9+V6P',
    verificationStatus: 'unverified',
    verificationNote: {
      mr: 'नकाशा श्रेणी व कार्यालयाच्या नावात विसंगती; भेटीपूर्वी खात्री आवश्यक.',
      en: 'Map listing category conflicts with office name; confirmation needed.',
      hi: 'मानचित्र श्रेणी व कार्यालय नाम में विसंगति; भेंट से पूर्व पुष्टि आवश्यक।'
    },
    confirmBeforeVisiting: true,
    placeId: 'ChIJLRmJxm-p5zsRCZ9ZvoNVnc8',
    mapsQuery: 'BJP Jan Sampark Karyalaya Ekvira Darshan Nalasopara East CRM9+V6P',
    mapButtonLabel: {
      mr: 'नकाशा नोंद पहा',
      en: 'View listing',
      hi: 'सूची देखें'
    }
  },

  // =========================================================================
  // VIRAR (8)
  // =========================================================================
  {
    id: 'local-10-vaibhav-zagade-virar',
    recordNumber: 10,
    area: 'virar',
    areaBadge: { mr: 'विरार पूर्व', en: 'Virar East', hi: 'विरार पूर्व' },
    title: {
      mr: 'वैभव झगडे भाजप जनसंपर्क कार्यालय',
      en: 'Vaibhav Zagade BJP Jan Sampark Karyalay',
      hi: 'वैभव झगड़े भाजपा जनसंपर्क कार्यालय'
    },
    address: {
      mr: 'वैष्णवी आर्केड, २७ वीर सावरकर मार्ग, कोपरी नाका, चंदनसार, विरार पूर्व',
      en: 'Vaishnavi Arcade, 27 Veer Savarkar Marg, Kopri Naka, Chandansar, Virar East',
      hi: 'वैष्णवी आर्केड, 27 वीर सावरकर मार्ग, कोपरी नाका, चंदनसार, विरार पूर्व'
    },
    verificationStatus: 'map-listed',
    placeId: 'ChIJu4zHpjep5zsR3zn2J0KRKCI',
    mapsQuery: 'Vaibhav Zagade BJP Jan Sampark Karyalay Vaishnavi Arcade Virar East',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },
  {
    id: 'local-11-vicky-jha-virar',
    recordNumber: 11,
    area: 'virar',
    areaBadge: { mr: 'विरार पूर्व', en: 'Virar East', hi: 'विरार पूर्व' },
    title: {
      mr: 'विकी झा भाजप जनसंपर्क कार्यालय',
      en: 'Vicky Jha BJP Jan Sampark Karyalay',
      hi: 'विकी झा भाजपा जनसंपर्क कार्यालय'
    },
    address: {
      mr: 'विरार पूर्व',
      en: 'Virar East',
      hi: 'विरार पूर्व'
    },
    plusCode: 'FR4H+F53',
    verificationStatus: 'map-listed',
    placeId: 'ChIJ0alKE4-p5zsRuYbS9QM3rTE',
    mapsQuery: 'Vicky Jha BJP Jan Sampark Karyalay Virar East FR4H+F53',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },
  {
    id: 'local-12-bhatpada-virar',
    recordNumber: 12,
    area: 'virar',
    areaBadge: { mr: 'विरार पूर्व', en: 'Virar East', hi: 'विरार पूर्व' },
    title: {
      mr: 'भाजप जनसंपर्क कार्यालय, भाटपाडा',
      en: 'BJP Jan Sampark Karyalay, Bhatpada',
      hi: 'भाजपा जनसंपर्क कार्यालय, भाटपाड़ा'
    },
    address: {
      mr: 'भाटपाडा, चंदनसार, विरार पूर्व',
      en: 'Bhatpada, Chandansar, Virar East',
      hi: 'भाटपाड़ा, चंदनसार, विरार पूर्व'
    },
    plusCode: 'FR9W+X78',
    verificationStatus: 'map-listed',
    placeId: 'ChIJqVrUfwCp5zsRxGZo8512tXM',
    mapsQuery: 'BJP Jan Sampark Karyalay Bhatpada Chandansar Virar East FR9W+X78',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },
  {
    id: 'local-13-narayan-manjrekar-virar',
    recordNumber: 13,
    area: 'virar',
    areaBadge: { mr: 'विरार पूर्व', en: 'Virar East', hi: 'विरार पूर्व' },
    title: {
      mr: 'नारायण मांजरेकर भाजप कार्यालय',
      en: 'Narayan Manjrekar BJP Office',
      hi: 'नारायण मांजरेकर भाजपा कार्यालय'
    },
    address: {
      mr: 'गाळा ५, साई सावली संकुल, कारगिल नगर रोड, मातोश्री ज्वेलर्सशेजारी, विरार पूर्व',
      en: 'Gala 5, Sai Savali Sankul, Kargil Nagar Road, beside Matoshree Jewellers, Virar East',
      hi: 'गाला 5, साई सावली संकुल, कारगिल नगर रोड, मातोश्री ज्वेलर्स के पास, विरार पूर्व'
    },
    verificationStatus: 'map-listed',
    placeId: 'ChIJSS__hzip5zsRqRA5P-9KJwY',
    mapsQuery: 'Narayan Manjrekar BJP Office Sai Savali Sankul Kargil Nagar Road Virar East',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },
  {
    id: 'local-14-kamlesh-mujawar-virar',
    recordNumber: 14,
    area: 'virar',
    areaBadge: { mr: 'विरार पश्चिम', en: 'Virar West', hi: 'विरार पश्चिम' },
    title: {
      mr: 'कमलेश मुजावर भाजप कार्यालय',
      en: 'Kamlesh Mujawar BJP Office',
      hi: 'कमलेश मुजावर भाजपा कार्यालय'
    },
    address: {
      mr: 'रेसिडेन्सी पार्क, एचडीआयएल फेज १, नारंगी बायपास रोड, डोंगरपाडा, रुस्तमजी ग्लोबल सिटी, विरार पश्चिम',
      en: 'Residency Park, HDIL Phase 1, Narangi Bypass Road, Dongarpada, Rustomjee Global City, Virar West',
      hi: 'रेजीडेंसी पार्क, HDIL फेज 1, नारंगी बायपास रोड, डोंगरपाड़ा, रुस्तमजी ग्लोबल सिटी, विरार पश्चिम'
    },
    verificationStatus: 'map-listed',
    placeId: 'ChIJsxPOc1qp5zsRZVdDt7ivHNA',
    mapsQuery: 'Kamlesh Mujawar BJP Office Residency Park Rustomjee Global City Virar West',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },
  {
    id: 'local-15-rajesh-yadav-virar',
    recordNumber: 15,
    area: 'virar',
    areaBadge: { mr: 'विरार पूर्व', en: 'Virar East', hi: 'विरार पूर्व' },
    title: {
      mr: 'राजेश राम सागर यादव जनसंपर्क कार्यालय',
      en: 'Rajesh Ram Sagar Yadav Jan Sampark Office',
      hi: 'राजेश राम सागर यादव जनसंपर्क कार्यालय'
    },
    address: {
      mr: 'साई प्लाझा बिल्डिंग, जीवदानी रोड, विरार पूर्व',
      en: 'Sai Plaza Building, Jivdani Road, Virar East',
      hi: 'साई प्लाज़ा बिल्डिंग, जीवदानी रोड, विरार पूर्व'
    },
    verificationStatus: 'published-address',
    mapsQuery: 'Sai Plaza Building, Jivdani Road, Virar East',
    mapButtonLabel: {
      mr: 'नकाशावर शोधा',
      en: 'Search on Maps',
      hi: 'मानचित्र पर खोजें'
    },
    sources: [
      {
        label: 'wikiprofiles.in',
        url: 'https://www.wikiprofiles.in/rajesh-ram-sagar-yadav-politicians-leaders-vasai-virar-maharashtra-india'
      }
    ]
  },
  {
    id: 'local-16-savita-singh-virar',
    recordNumber: 16,
    area: 'virar',
    areaBadge: { mr: 'विरार पूर्व', en: 'Virar East', hi: 'विरार पूर्व' },
    title: {
      mr: 'सविता सिंग — भाजप',
      en: 'Savita Singh-BJP',
      hi: 'सविता सिंह — भाजपा'
    },
    address: {
      mr: 'एसआरटी हायस्कूल व ज्युनियर कॉलेजजवळ, वीर सावरकर मार्ग, गोपचरपाडा, विरार पूर्व',
      en: 'Map-listed near SRT High School and Junior College, Veer Savarkar Marg, Gopacharpada, Virar East',
      hi: 'एसआरटी हाईस्कूल एवं जूनियर कॉलेज के पास, वीर सावरकर मार्ग, गोपचरपाड़ा, विरार पूर्व'
    },
    verificationStatus: 'unverified',
    verificationNote: {
      mr: 'सार्वजनिक वॉक-इन कार्यालय स्थिती असत्यापित.',
      en: 'Public walk-in office status unverified.',
      hi: 'सार्वजनिक वॉक-इन कार्यालय की स्थिति असत्यापित।'
    },
    confirmBeforeVisiting: true,
    placeId: 'ChIJlyguyDGp5zsRob7PwYugix8',
    mapsQuery: 'Savita Singh BJP Gopacharpada Veer Savarkar Marg Virar East',
    mapButtonLabel: {
      mr: 'नोंद पहा',
      en: 'View listing',
      hi: 'सूची देखें'
    }
  },
  {
    id: 'local-17-gaurav-raut-virar',
    recordNumber: 17,
    area: 'virar',
    areaBadge: { mr: 'वसई–विरार परिसर', en: 'Vasai–Virar Area', hi: 'वसई–विरार क्षेत्र' },
    title: {
      mr: 'गौरव वसंत राऊत भाजप जनसंपर्क कार्यालय',
      en: 'Gaurav Vasant Raut BJP Jan Sampark Karyalay',
      hi: 'गौरव वसंत राऊत भाजपा जनसंपर्क कार्यालय'
    },
    address: {
      mr: 'वसई–विरार परिसर; अचूक परिसर व भेट पत्ता अद्याप असत्यापित',
      en: 'Vasai–Virar area; exact neighbourhood and visitor address unverified',
      hi: 'वसई–विरार क्षेत्र; सटीक क्षेत्र एवं आगंतुक पता असत्यापित'
    },
    verificationStatus: 'unverified',
    confirmBeforeVisiting: true,
    mapsQuery: 'Gaurav Vasant Raut BJP Jan Sampark Karyalay Vasai Virar',
    mapButtonLabel: {
      mr: 'नकाशावर शोधा',
      en: 'Search on Maps',
      hi: 'मानचित्र पर खोजें'
    }
  },

  // =========================================================================
  // PALGHAR TOWN & TALUKA (3)
  // =========================================================================
  {
    id: 'local-18-bhavanand-sankhe-palghar',
    recordNumber: 18,
    area: 'palghar',
    areaBadge: { mr: 'पालघर शहर', en: 'Palghar Town', hi: 'पालघर शहर' },
    title: {
      mr: 'भवानंद संखे यांचे कार्यालय',
      en: 'Bhavanand Sankhe’s Office',
      hi: 'भवानंद संखे का कार्यालय'
    },
    address: {
      mr: 'आंबेडकर चौक, होली स्पिरिट लेनजवळ, कुलदीप नगर, पालघर शहर',
      en: 'Ambedkar Chowk, near Holy Spirit Lane, Kuldeep Nagar, Palghar town',
      hi: 'आंबेडकर चौक, होली स्पिरिट लेन के पास, कुलदीप नगर, पालघर शहर'
    },
    verificationStatus: 'map-listed',
    placeId: 'ChIJ-UM2QQAd5zsRSwln1UWFIsU',
    mapsQuery: 'Bhavanand Sankhe Office Ambedkar Chowk Kuldeep Nagar Palghar',
    mapButtonLabel: {
      mr: 'नकाशावर पहा',
      en: 'View office on Maps',
      hi: 'मानचित्र पर देखें'
    }
  },
  {
    id: 'local-19-santosh-janathe-manor',
    recordNumber: 19,
    area: 'palghar',
    areaBadge: { mr: 'मनोर, पालघर तालुका', en: 'Manor, Palghar Taluka', hi: 'मनोर, पालघर तालुका' },
    title: {
      mr: 'संतोष जनाठे भाजप जनसंपर्क कार्यालय',
      en: 'Santosh Janathe BJP Jan Sampark Karyalay',
      hi: 'संतोष जनाठे भाजपा जनसंपर्क कार्यालय'
    },
    address: {
      mr: 'मस्तान नाका, मनोर, पालघर तालुका',
      en: 'Mastan Naka, Manor, Palghar taluka',
      hi: 'मस्तान नाका, मनोर, पालघर तालुका'
    },
    verificationStatus: 'published-address',
    mapsQuery: 'Santosh Janathe BJP Jan Sampark Karyalay Mastan Naka Manor Palghar',
    mapButtonLabel: {
      mr: 'नकाशावर शोधा',
      en: 'Search on Maps',
      hi: 'मानचित्र पर खोजें'
    },
    sources: [{ label: 'jantechawali.com', url: 'https://jantechawali.com/954-2/' }]
  },
  {
    id: 'local-20-palghar-district-office',
    recordNumber: 20,
    area: 'palghar',
    areaBadge: { mr: 'पालघर शहर', en: 'Palghar Town', hi: 'पालघर शहर' },
    title: {
      mr: 'भाजप पालघर जिल्हा कार्यालय',
      en: 'BJP Palghar District Office',
      hi: 'भाजपा पालघर जिला कार्यालय'
    },
    address: {
      mr: 'पालघर शहर; स्वतंत्र मुख्यालय पत्ता निश्चिती प्रलंबित (नालासोपारा अंबावाडी पिन येथे वापरलेला नाही)',
      en: 'Palghar town; separate headquarters address awaiting confirmation',
      hi: 'पालघर शहर; पृथक मुख्यालय पते की पुष्टि प्रतीक्षित'
    },
    verificationStatus: 'unverified',
    confirmBeforeVisiting: true,
    mapsQuery: 'Bharatiya Janata Party Palghar District Office Palghar Maharashtra',
    mapButtonLabel: {
      mr: 'नकाशावर शोधा',
      en: 'Search on Maps',
      hi: 'मानचित्र पर खोजें'
    }
  }
];

/**
 * Builds the canonical Google Maps URL:
 * - Includes query_place_id ONLY when a verified/listed Place ID exists
 * - Strictly omits query_place_id for search-only entries
 */
export function buildOfficeMapsUrl(office: BjpOfficeRecord): string {
  const params = new URLSearchParams({
    api: '1',
    query: office.mapsQuery
  });
  if (office.placeId) {
    params.set('query_place_id', office.placeId);
  }
  return `https://www.google.com/maps/search/?${params.toString()}`;
}

/**
 * Returns turn-by-turn Google Maps directions URL ONLY for confirmed verified visitor pins.
 */
export function buildOfficeDirectionsUrl(office: BjpOfficeRecord): string | null {
  if (!office.directionsAllowed || !office.placeId) return null;
  const params = new URLSearchParams({
    api: '1',
    destination: office.mapsQuery,
    destination_place_id: office.placeId
  });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

function matchesOfficeQuery(office: BjpOfficeRecord, q: string): boolean {
  if (!q) return true;
  const hay = [
    office.title.en,
    office.title.mr,
    office.title.hi,
    office.representativeName?.en || '',
    office.representativeName?.mr || '',
    office.roleLabel?.en || '',
    office.address.en,
    office.address.mr,
    office.area,
    office.areaBadge.en,
    office.plusCode || '',
    office.phone || '',
    office.email || ''
  ]
    .join(' ')
    .toLowerCase();
  return hay.includes(q);
}

/**
 * Pure filtering helper:
 * - Featured Representative Offices always match area/query when filtering so representatives
 *   are surfaced in their area's search/filter results (shown once per representative — never duplicated).
 * - Local offices match area + search query.
 */
export function filterBjpOffices(params: {
  area: BjpOfficeArea;
  query: string;
}): {
  featuredMatches: BjpOfficeRecord[];
  localMatches: BjpOfficeRecord[];
} {
  const q = params.query.trim().toLowerCase();

  const featuredMatches = FEATURED_REPRESENTATIVE_OFFICES.filter((office) => {
    if (params.area !== 'all' && office.area !== params.area) return false;
    return matchesOfficeQuery(office, q);
  });

  const localMatches = LOCAL_OFFICE_RECORDS.filter((office) => {
    if (params.area !== 'all' && office.area !== params.area) return false;
    return matchesOfficeQuery(office, q);
  });

  return { featuredMatches, localMatches };
}
