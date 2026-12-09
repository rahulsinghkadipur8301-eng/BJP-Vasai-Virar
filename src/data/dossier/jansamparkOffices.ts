import { type JansamparkOfficeRecord, type LocalizedText, type OfficeZone } from './types';

export interface CivicHelplineItem {
  id: string;
  department: LocalizedText;
  contact: string;
  note: LocalizedText;
}

export interface OfficialSocialGroup {
  id: string;
  groupTitle: LocalizedText;
  links: { platform: string; label: string; url: string }[];
}

export const OFFICE_ZONES: { id: OfficeZone | 'all'; label: LocalizedText }[] = [
  { id: 'all', label: { mr: 'सर्व विभाग', en: 'All Zones', hi: 'सभी क्षेत्र' } },
  { id: 'Vasai West', label: { mr: 'वसई पश्चिम', en: 'Vasai West', hi: 'वसई पश्चिम' } },
  { id: 'Vasai East', label: { mr: 'वसई पूर्व', en: 'Vasai East', hi: 'वसई पूर्व' } },
  { id: 'Virar West', label: { mr: 'विरार पश्चिम', en: 'Virar West', hi: 'विरार पश्चिम' } },
  { id: 'Virar East', label: { mr: 'विरार पूर्व', en: 'Virar East', hi: 'विरार पूर्व' } },
  { id: 'Nalasopara West', label: { mr: 'नालासोपारा पश्चिम', en: 'Nalasopara West', hi: 'नालासोपारा पश्चिम' } },
  { id: 'Nalasopara East', label: { mr: 'नालासोपारा पूर्व', en: 'Nalasopara East', hi: 'नालासोपारा पूर्व' } },
  { id: 'Naigaon', label: { mr: 'नायगाव', en: 'Naigaon', hi: 'नायगांव' } },
  { id: 'Boisar & Palghar', label: { mr: 'पालघर व तालुके', en: 'Palghar & Talukas', hi: 'पालघर एवं तालुके' } }
];

const PENDING_PHONE: LocalizedText = {
  mr: 'अधिकृत पुष्टीनंतर दूरध्वनी क्रमांक प्रकाशित केला जाईल',
  en: 'Telephone number remains unpublished pending official office confirmation',
  hi: 'आधिकारिक पुष्टि के पश्चात ही दूरभाष संख्या प्रकाशित की जाएगी'
};

const PENDING_HOURS: LocalizedText = {
  mr: 'भेटीपूर्वी कार्यालयाच्या वेळेची व उपलब्धतेची खात्री करावी',
  en: 'Verify operating hours and office availability before visiting',
  hi: 'भेंट से पूर्व कार्यालय समय एवं उपलब्धता की पुष्टि अवश्य करें'
};

/**
 * Primary Researched Representative Public-Contact Office:
 * Adv. Sneha Dube Pandit — Jansampark Karyalay (Manickpur, Vasai West)
 */
export const FEATURED_JANSAMPARK_OFFICE: JansamparkOfficeRecord = {
  id: 'sneha-dube-pandit-jansampark-vasai',
  isHeadOffice: true,
  name: {
    mr: 'अ‍ॅड. स्नेहा दुबे पंडित — आमदार जनसंपर्क कार्यालय (वसई पश्चिम)',
    en: 'Adv. Sneha Dube Pandit — Jansampark Karyalay (Vasai West)',
    hi: 'एडवोकेट स्नेहा दुबे पंडित — विधायक जनसंपर्क कार्यालय (वसई पश्चिम)'
  },
  officeType: {
    mr: 'आमदार जनसंपर्क कार्यालय · १३३-वसई',
    en: 'MLA Jansampark Karyalay · 133-Vasai',
    hi: 'विधायक जनसंपर्क कार्यालय · 133-वसई'
  },
  zone: 'Vasai West',
  zoneLabel: { mr: 'वसई पश्चिम', en: 'Vasai West', hi: 'वसई पश्चिम' },
  locality: { mr: 'नवयुग नगर, माणिकपूर, वसई (पश्चिम)', en: 'Navyug Nagar, Manickpur, Vasai West', hi: 'नवयुग नगर, माणिकपुर, वसई (पश्चिम)' },
  address: {
    mr: '६० फूट रोड, क्रॉस लेन क्र. ३, नवयुग नगर, माणिकपूर, वसई (पश्चिम), महाराष्ट्र — ४०१२०२ (Plus Code: 9RGG+XG4)',
    en: '60 Feet Road, Cross Lane No. 3, Navyug Nagar, Manickpur, Vasai West, Maharashtra 401202 (Plus Code: 9RGG+XG4)',
    hi: '60 फीट रोड, क्रॉस लेन क्र. 3, नवयुग नगर, माणिकपुर, वसई (पश्चिम), महाराष्ट्र — 401202 (प्लस कोड: 9RGG+XG4)'
  },
  alternateOfficialAddress: {
    mr: 'उद्घाटन नोंद: १६ जून २०२५ (मुख्यमंत्री देवेंद्र फडणवीस यांच्या हस्ते उद्घाटित झाल्याचे वृत्त)',
    en: 'Reported inauguration: 16 June 2025 by Chief Minister Devendra Fadnavis',
    hi: 'उद्घाटन रिपोर्ट: 16 जून 2025 (मुख्यमंत्री देवेंद्र फडणवीस द्वारा उद्घाटित)'
  },
  pinCode: '401202',
  constituency: '133-Vasai',
  verificationStatus: 'publicly_listed',
  coordinatePrecision: 'verified-landmark',
  lat: 19.3774,
  lng: 72.8263,
  directionsUrl: 'https://www.google.com/maps/search/?api=1&query=MLA+Sneha+Dube+Pandit+Office+Vasai+West',
  publishedPhone: '+91 9552413555',
  phoneNote: {
    mr: 'सार्वजनिकरीत्या सूचीबद्ध प्रतिनिधी संपर्क: +91 9552413555 (भेटीपूर्वी अचूक वेळ पडताळून घ्यावी).',
    en: 'Publicly listed representative contact: +91 9552413555 (verify exact address & operating hours before visiting).',
    hi: 'सार्वजनिक प्रतिनिधि संपर्क: +91 9552413555 (भेंट से पूर्व समय की पुष्टि करें)।'
  },
  hoursNote: PENDING_HOURS,
  sourceLabel: {
    mr: 'अ‍ॅड. स्नेहा दुबे पंडित सार्वजनिक संकेतस्थळ व प्रादेशिक नोंद (पडताळणीयोग्य)',
    en: 'Adv. Sneha Dube Pandit Public Website & Regional Record (Verify before final publication)',
    hi: 'एडवोकेट स्नेहा दुबे पंडित सार्वजनिक वेबसाइट एवं क्षेत्रीय अभिलेख'
  },
  sourceUrl: 'https://snehadubepandit.in/',
  verificationNote: {
    mr: 'संशोधन बीज नोंद: पत्ता, Plus Code (9RGG+XG4) व कार्यालयीन वेळेची भेटीपूर्वी प्रत्यक्ष खात्री करावी.',
    en: 'Research seed record: verify exact street address, Plus Code (9RGG+XG4), and daily operating hours prior to visiting.',
    hi: 'शोध अभिलेख: भेंट से पूर्व सटीक पता, प्लस कोड (9RGG+XG4) एवं समय की पुष्टि करें।'
  }
};

/** Backward-compatible alias */
export const BVA_HEAD_OFFICE = FEATURED_JANSAMPARK_OFFICE;

/**
 * Editable, Unpublished Office Directory Slots across both Districts and 15 Regional Towns/Talukas.
 * Zero addresses or office statuses are invented.
 */
export const EDITABLE_OFFICE_DIRECTORY_SLOTS: {
  id: string;
  label: LocalizedText;
  districtScope: 'Vasai-Virar' | 'Palghar';
}[] = [
  { id: 'slot-vv-district-hq', label: { mr: 'भाजप वसई–विरार जिल्हा कार्यालय', en: 'BJP Vasai-Virar District Office', hi: 'भाजपा वसई–विरार जिला कार्यालय' }, districtScope: 'Vasai-Virar' },
  { id: 'slot-palghar-district-hq', label: { mr: 'भाजप पालघर जिल्हा कार्यालय', en: 'BJP Palghar District Office', hi: 'भाजपा पालघर जिला कार्यालय' }, districtScope: 'Palghar' },
  { id: 'slot-virar-east', label: { mr: 'विरार पूर्व', en: 'Virar East', hi: 'विरार पूर्व' }, districtScope: 'Vasai-Virar' },
  { id: 'slot-virar-west', label: { mr: 'विरार पश्चिम', en: 'Virar West', hi: 'विरार पश्चिम' }, districtScope: 'Vasai-Virar' },
  { id: 'slot-nalasopara-east', label: { mr: 'नालासोपारा पूर्व', en: 'Nalasopara East', hi: 'नालासोपारा पूर्व' }, districtScope: 'Vasai-Virar' },
  { id: 'slot-nalasopara-west', label: { mr: 'नालासोपारा पश्चिम', en: 'Nalasopara West', hi: 'नालासोपारा पश्चिम' }, districtScope: 'Vasai-Virar' },
  { id: 'slot-vasai-east', label: { mr: 'वसई पूर्व', en: 'Vasai East', hi: 'वसई पूर्व' }, districtScope: 'Vasai-Virar' },
  { id: 'slot-vasai-west', label: { mr: 'वसई पश्चिम', en: 'Vasai West', hi: 'वसई पश्चिम' }, districtScope: 'Vasai-Virar' },
  { id: 'slot-naigaon', label: { mr: 'नायगाव', en: 'Naigaon', hi: 'नायगांव' }, districtScope: 'Vasai-Virar' },
  { id: 'slot-boisar', label: { mr: 'बोईसर', en: 'Boisar', hi: 'बोईसर' }, districtScope: 'Palghar' },
  { id: 'slot-dahanu', label: { mr: 'डहाणू', en: 'Dahanu', hi: 'डहाणू' }, districtScope: 'Palghar' },
  { id: 'slot-palghar', label: { mr: 'पालघर', en: 'Palghar', hi: 'पालघर' }, districtScope: 'Palghar' },
  { id: 'slot-wada', label: { mr: 'वाडा', en: 'Wada', hi: 'वाडा' }, districtScope: 'Palghar' },
  { id: 'slot-vikramgad', label: { mr: 'विक्रमगड', en: 'Vikramgad', hi: 'विक्रमगढ़' }, districtScope: 'Palghar' },
  { id: 'slot-jawhar', label: { mr: 'जव्हार', en: 'Jawhar', hi: 'जव्हार' }, districtScope: 'Palghar' },
  { id: 'slot-mokhada', label: { mr: 'मोखाडा', en: 'Mokhada', hi: 'मोखाडा' }, districtScope: 'Palghar' },
  { id: 'slot-talasari', label: { mr: 'तलासरी', en: 'Talasari', hi: 'तलासरी' }, districtScope: 'Palghar' }
];

/**
 * Map-ready public office list: only verified/researched public offices + clearly marked pending district coordination nodes (zero fabricated street addresses).
 */
export const JANSAMPARK_OFFICES: JansamparkOfficeRecord[] = [
  FEATURED_JANSAMPARK_OFFICE,
  {
    id: 'bjp-vv-district-pending',
    name: {
      mr: 'भाजप वसई–विरार जिल्हा कार्यालय (अधिकृत पत्ता पडताळणी प्रलंबित)',
      en: 'BJP Vasai-Virar District Office (Address Confirmation Pending)',
      hi: 'भाजपा वसई–विरार जिला कार्यालय (पता सत्यापन प्रतीक्षित)'
    },
    officeType: { mr: 'संघटनात्मक जिल्हा कार्यालय (अप्रकाशित)', en: 'Organisational District Office (Unpublished Slot)', hi: 'संगठनात्मक जिला कार्यालय (अप्रकाशित)' },
    zone: 'Virar West',
    zoneLabel: { mr: 'वसई–विरार जिल्हा', en: 'Vasai-Virar District', hi: 'वसई–विरार जिला' },
    locality: { mr: 'वसई–विरार क्षेत्र (अधिकृत पत्ता संपादनीय)', en: 'Vasai-Virar Jurisdiction (Exact address editable/pending)', hi: 'वसई–विरार क्षेत्र (पता संपादनीय)' },
    address: {
      mr: 'अधिकृत जिल्हा कार्यालयाचा अचूक पत्ता व वेळ अद्याप प्रमाणित नाही — काल्पनिक पत्ता दिलेला नाही.',
      en: 'Exact official BJP Vasai-Virar District Office street address is kept unpublished until verified from an authorised district circular.',
      hi: 'आधिकारिक जिला कार्यालय का सटीक पता सत्यापन होने तक अप्रकाशित रखा गया है।'
    },
    pinCode: '—',
    constituency: 'Vasai-Virar District',
    verificationStatus: 'verification_required',
    coordinatePrecision: 'locality-geocoded',
    lat: 19.4559,
    lng: 72.8013,
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=Vasai+Virar+Maharashtra',
    phoneNote: PENDING_PHONE,
    hoursNote: PENDING_HOURS,
    sourceLabel: { mr: 'अधिकृत जिल्हा कार्यालयाकडून पडताळणी प्रलंबित', en: 'Pending confirmation from BJP Vasai-Virar District Office', hi: 'जिला कार्यालय से सत्यापन प्रतीक्षित' },
    verificationNote: { mr: 'अप्रकाशित संपादनीय नोंद — अधिकृत पुष्टीनंतर अचूक पत्ता जोडला जाईल.', en: 'Editable unpublished slot — exact door address will be added only upon formal verification.', hi: 'अप्रकाशित संपादनीय प्रविष्टि।' }
  },
  {
    id: 'bjp-palghar-district-pending',
    name: {
      mr: 'भाजप पालघर जिल्हा कार्यालय (अधिकृत पत्ता पडताळणी प्रलंबित)',
      en: 'BJP Palghar District Office (Address Confirmation Pending)',
      hi: 'भाजपा पालघर जिला कार्यालय (पता सत्यापन प्रतीक्षित)'
    },
    officeType: { mr: 'संघटनात्मक जिल्हा कार्यालय (अप्रकाशित)', en: 'Organisational District Office (Unpublished Slot)', hi: 'संगठनात्मक जिला कार्यालय (अप्रकाशित)' },
    zone: 'Boisar & Palghar',
    zoneLabel: { mr: 'पालघर जिल्हा', en: 'Palghar District', hi: 'पालघर जिला' },
    locality: { mr: 'पालघर जिल्हा (वसई–विरारपेक्षा स्वतंत्र)', en: 'Palghar Organisational District (Separate from Vasai-Virar)', hi: 'पालघर संगठनात्मक जिला (पृथक)' },
    address: {
      mr: 'अधिकृत पालघर जिल्हा कार्यालयाचा अचूक पत्ता व वेळ अद्याप प्रमाणित नाही — काल्पनिक पत्ता दिलेला नाही.',
      en: 'Exact official BJP Palghar District Office street address is kept unpublished until verified from an authorised circular.',
      hi: 'आधिकारिक पालघर जिला कार्यालय का सटीक पता सत्यापन होने तक अप्रकाशित है।'
    },
    pinCode: '—',
    constituency: 'Palghar District',
    verificationStatus: 'verification_required',
    coordinatePrecision: 'locality-geocoded',
    lat: 19.6967,
    lng: 72.7699,
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=Palghar+Maharashtra',
    phoneNote: PENDING_PHONE,
    hoursNote: PENDING_HOURS,
    sourceLabel: { mr: 'अधिकृत पालघर जिल्हा कार्यालयाकडून पडताळणी प्रलंबित', en: 'Pending confirmation from BJP Palghar District Office', hi: 'पालघर जिला कार्यालय से सत्यापन प्रतीक्षित' },
    verificationNote: { mr: 'अप्रकाशित संपादनीय नोंद — वसई–विरार कार्यालयाशी एकत्र केलेली नाही.', en: 'Editable unpublished slot kept strictly separate from BJP Vasai-Virar.', hi: 'वसई–विरार से पृथक अप्रकाशित प्रविष्टि।' }
  }
];

/**
 * Public Civic & Emergency Helplines — Explicitly Separated from BJP Party Contacts
 */
export const PUBLIC_CIVIC_HELPLINES: readonly CivicHelplineItem[] = [
  {
    id: 'vvcmc-hq',
    department: { mr: 'VVCMC मुख्य कार्यालय (विराट नगर, म्हाडा कॉलनी जवळ, विरार पश्चिम — ४०१३०३)', en: 'VVCMC Head Office (Virat Nagar, near MHADA Colony, Virar West 401303)', hi: 'VVCMC मुख्य कार्यालय (विराट नगर, म्हाडा कॉलोनी के पास, विरार पश्चिम — 401303)' },
    contact: '0250-6630000',
    note: { mr: 'शासकीय महापालिका हेल्पलाइन (भाजप पक्ष संपर्क नव्हे)', en: 'Municipal civic helpline (separate from BJP party offices)', hi: 'नगर निगम हेल्पलाइन (भाजपा संपर्क से पृथक)' }
  },
  {
    id: 'vvcmc-disaster-1',
    department: { mr: 'VVCMC आपत्ती व्यवस्थापन कक्ष', en: 'VVCMC Disaster Management Control', hi: 'VVCMC आपदा प्रबंधन कक्ष' },
    contact: '0250-2334546',
    note: { mr: 'महापालिका आपत्कालीन नियंत्रण कक्ष', en: 'Municipal emergency control room', hi: 'नगर निगम आपातकालीन नियंत्रण कक्ष' }
  },
  {
    id: 'vvcmc-disaster-2',
    department: { mr: 'पर्यायी आपत्ती व्यवस्थापन क्रमांक', en: 'Alternate Disaster Management Line', hi: 'वैकल्पिक आपदा प्रबंधन संख्या' },
    contact: '0250-2334547',
    note: { mr: 'महापालिका आपत्ती व्यवस्थापन पर्यायी संपर्क', en: 'Alternate municipal disaster desk', hi: 'वैकल्पिक नगर निगम आपदा संपर्क' }
  },
  {
    id: 'vvcmc-whatsapp',
    department: { mr: 'VVCMC व्हॉट्सअ‍ॅप चॅटबॉट', en: 'VVCMC WhatsApp Chatbot', hi: 'VVCMC व्हाट्सएप चैटबॉट' },
    contact: '9665877727',
    note: { mr: 'अधिकृत VVCMC नागरी सेवा चॅटबॉट (पडताळणीयोग्य)', en: 'Official VVCMC citizen chatbot (verify on vvcmc.in)', hi: 'आधिकारिक VVCMC नागरिक चैटबॉट (vvcmc.in पर जांचें)' }
  },
  {
    id: 'national-emergency',
    department: { mr: 'राष्ट्रीय आपत्कालीन हेल्पलाइन', en: 'National Emergency Helpline (ERSS)', hi: 'राष्ट्रीय आपातकालीन हेल्पलाइन' },
    contact: '112',
    note: { mr: 'पोलीस, अग्निशमन व रुग्णवाहिका आपत्कालीन सेवा', en: 'Police, Fire & Ambulance national emergency response', hi: 'पुलिस, अग्निशमन एवं एम्बुलेंस आपात सेवा' }
  },
  {
    id: 'eci-helpline',
    department: { mr: 'भारत निवडणूक आयोग मतदार हेल्पलाइन', en: 'Election Commission Voter Helpline', hi: 'भारत निर्वाचन आयोग मतदाता हेल्पलाइन' },
    contact: '1950',
    note: { mr: 'मतदार नोंदणी व निवडणूक सहाय्य (eci.gov.in)', en: 'Voter registration & electoral assistance (eci.gov.in)', hi: 'मतदाता पंजीकरण एवं चुनाव सहायता (eci.gov.in)' }
  }
];

/**
 * Initial Official Social Media & Digital Resource Registry (Section 20)
 * Note: No district Instagram, email, WhatsApp, or YouTube channel invented.
 */
export const OFFICIAL_SOCIAL_REGISTRY: readonly OfficialSocialGroup[] = [
  {
    id: 'national-bjp',
    groupTitle: { mr: 'राष्ट्रीय भाजप (National BJP)', en: 'National BJP', hi: 'राष्ट्रीय भाजपा' },
    links: [
      { platform: 'Website', label: 'bjp.org', url: 'https://www.bjp.org/' },
      { platform: 'Facebook', label: 'BJP4India', url: 'https://www.facebook.com/BJP4India/' },
      { platform: 'Instagram', label: '@bjp4india', url: 'https://www.instagram.com/bjp4india/' },
      { platform: 'X', label: '@BJP4India', url: 'https://x.com/BJP4India' },
      { platform: 'YouTube', label: '@bjp', url: 'https://www.youtube.com/@bjp' }
    ]
  },
  {
    id: 'maharashtra-bjp',
    groupTitle: { mr: 'महाराष्ट्र प्रदेश भाजप (Maharashtra BJP)', en: 'Maharashtra BJP', hi: 'महाराष्ट्र भाजपा' },
    links: [
      { platform: 'Facebook', label: 'BJP4Maharashtra', url: 'https://www.facebook.com/BJP4Maharashtra/' },
      { platform: 'Instagram', label: '@bjp4maharashtra', url: 'https://www.instagram.com/bjp4maharashtra/' },
      { platform: 'X', label: '@BJP4Maharashtra', url: 'https://x.com/BJP4Maharashtra' },
      { platform: 'YouTube', label: 'BJP Maharashtra YouTube', url: 'https://www.youtube.com/channel/UC3oWvf2yKdvFa0Z-AnO40Jw' }
    ]
  },
  {
    id: 'vasai-virar-bjp',
    groupTitle: { mr: 'वसई–विरार भाजप (पडताळणीयोग्य प्रारंभिक दुवे)', en: 'Vasai-Virar BJP (Initial Link Registry — Verify Ownership)', hi: 'वसई–विरार भाजपा (प्रारंभिक लिंक रजिस्ट्री)' },
    links: [
      { platform: 'X', label: '@BJP4Vasai_Virar', url: 'https://x.com/BJP4Vasai_Virar' },
      { platform: 'Facebook', label: 'Bjp4vasaivirar', url: 'https://www.facebook.com/Bjp4vasaivirar/' },
      { platform: 'BJYM X', label: '@BJYMVasaiVirar', url: 'https://x.com/BJYMVasaiVirar' }
    ]
  },
  {
    id: 'regional-reps',
    groupTitle: { mr: 'प्रादेशिक लोकप्रतिनिधी दुवे', en: 'Regional Elected Representatives', hi: 'क्षेत्रीय जनप्रतिनिधि संसाधन' },
    links: [
      { platform: 'Website', label: 'Adv. Sneha Dube Pandit (snehadubepandit.in)', url: 'https://snehadubepandit.in/' },
      { platform: 'X', label: 'MLA Rajan Naik (@Rajannaikbjp)', url: 'https://x.com/Rajannaikbjp' }
    ]
  }
];
