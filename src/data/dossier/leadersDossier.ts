import { type LeaderDossier, type LocalizedText } from './types';

export interface NationalStateLeaderRecord {
  id: string;
  tier: 'national' | 'state';
  officeCategory: 'government' | 'party';
  name: LocalizedText;
  designation: LocalizedText;
  portraitSrc?: string;
  appointmentNote: LocalizedText;
  summary: LocalizedText;
  officialWebsite: string;
  verificationNote?: LocalizedText;
  lastVerified: string;
  sourceIds: string[];
}

export interface DistrictCommitteeMember {
  srNo: number;
  roleGroup: 'president' | 'vice-president' | 'general-secretary' | 'secretary' | 'treasurer';
  roleLabel: LocalizedText;
  name: LocalizedText;
}

export interface MorchaOrCellItem {
  id: string;
  name: LocalizedText;
  kind: 'morcha' | 'cell';
  status: 'principal-morcha' | 'editable-unverified';
  description: LocalizedText;
}

export interface PendingLocalLeaderRecord {
  name: string;
  reportedDesignation: LocalizedText;
}

export const HERO_LEADERSHIP_ASSETS = {
  homepageHeroTrio: '/images/artwork/homepage_hero_trio.png',
  palghar3dMap: '/images/artwork/palghar_3d_map.png',
  modiJi: '/images/leaders/modi_ji.png',
  amitShah: '/images/leaders/amit_shah.png',
  yogiAdityanath: '/images/leaders/yogi_adityanath.png',
  nitinNabin: '/images/leaders/nitin_nabin.png',
  modiShahCutout: '/images/leaders/modi_shah_cutout.png',
  devendraFadnavis: '/images/leaders/devendra_fadnavis.png',
  hemantSavara: '/images/leaders/hemant_savara.png',
  snehaDubePandit: '/images/leaders/sneha_dube_pandit.png',
  rajanNaik: '/images/leaders/rajan_naik.png',
  pragyaPatil: '/images/leaders/pragnya_patil.png',
  bharatsingRajput: '/images/leaders/bharat_rajput.png',
  ashokShelke: '/images/leaders/ashok_shelke.png',
  manojPatil: '/images/leaders/manoj_patil.png'
} as const;

export const NATIONAL_STATE_LEADERS: NationalStateLeaderRecord[] = [
  {
    id: 'narendra-modi',
    tier: 'national',
    officeCategory: 'government',
    name: {
      mr: 'नरेंद्र मोदी',
      en: 'Narendra Modi',
      hi: 'नरेंद्र मोदी'
    },
    designation: {
      mr: 'भारताचे पंतप्रधान',
      en: 'Prime Minister of India',
      hi: 'भारत के प्रधानमंत्री'
    },
    portraitSrc: '/images/leaders/modi_ji.png',
    appointmentNote: {
      mr: 'निवडून आलेले संवैधानिक पद · १८ वी लोकसभा (जून २०२४ पासून तिसरा कार्यकाळ)',
      en: 'Elected Government Office · 18th Lok Sabha (Third term since June 2024)',
      hi: 'निर्वाचित संवैधानिक पद · 18वीं लोकसभा (जून 2024 से तृतीय कार्यकाल)'
    },
    summary: {
      mr: 'भारताचे पंतप्रधान आणि वाराणसी लोकसभा मतदारसंघाचे खासदार. राष्ट्रीय पायाभूत विकास, कल्याणकारी योजना आणि प्रशासकीय सुधारणांचे नेतृत्व.',
      en: 'Prime Minister of India and Member of Parliament from Varanasi, leading the Union Government across national infrastructure and public welfare programmes.',
      hi: 'भारत के प्रधानमंत्री और वाराणसी से सांसद, राष्ट्रीय अवसंरचना एवं जनकल्याण कार्यक्रमों का नेतृत्व करते हुए।'
    },
    officialWebsite: 'https://www.bjp.org/',
    lastVerified: '2026-12-09',
    sourceIds: ['bjp-official', 'pib-gov', 'loksabha-sansad']
  },
  {
    id: 'nitin-nabin',
    tier: 'national',
    officeCategory: 'party',
    name: {
      mr: 'नितीन नवीन',
      en: 'Nitin Nabin',
      hi: 'नितिन नबीन'
    },
    designation: {
      mr: 'भाजप राष्ट्रीय अध्यक्ष (संशोधन नोंद)',
      en: 'BJP National President (Research Seed Record)',
      hi: 'भाजपा राष्ट्रीय अध्यक्ष (शोध अभिलेख)'
    },
    portraitSrc: '/images/leaders/nitin_nabin.png',
    appointmentNote: {
      mr: 'पक्षीय संघटनात्मक पद · जानेवारी २०२६ मध्ये नियुक्तीची नोंद',
      en: 'Party Organisational Office · Reported appointment dated January 2026',
      hi: 'दलीय संगठनात्मक पद · जनवरी 2026 में नियुक्ति की रिपोर्ट'
    },
    summary: {
      mr: 'भारतीय जनता पक्षाचे राष्ट्रीय अध्यक्ष म्हणून जानेवारी २०२६ मधील संशोधन नोंदीनुसार सूचीबद्ध. अंतिम प्रकाशनापूर्वी सध्याची नियुक्ती व अधिकृत मराठी स्पेलिंग पडताळावे.',
      en: 'Listed per January 2026 research seed record as BJP National President. Verify current appointment status and official Marathi spelling against bjp.org before official publication.',
      hi: 'जनवरी 2026 के शोध अभिलेख के अनुसार भाजपा राष्ट्रीय अध्यक्ष के रूप में सूचीबद्ध। प्रकाशन से पूर्व bjp.org से वर्तमान स्थिति सत्यापित करें।'
    },
    officialWebsite: 'https://www.bjp.org/',
    verificationNote: {
      mr: 'पडताळणी टीप: जानेवारी २०२६ मधील नियुक्ती नोंद व अधिकृत मराठी स्पेलिंग bjp.org वरून पडताळून घ्यावे.',
      en: 'Verification Notice: Reported appointment dated January 2026 — verify current status and official Marathi spelling on bjp.org.',
      hi: 'सत्यापन नोट: जनवरी 2026 की नियुक्ति रिपोर्ट — bjp.org से वर्तमान स्थिति सत्यापित करें।'
    },
    lastVerified: '2026-12-09',
    sourceIds: ['bjp-official']
  },
  {
    id: 'amit-shah',
    tier: 'national',
    officeCategory: 'government',
    name: {
      mr: 'अमित शाह',
      en: 'Amit Shah',
      hi: 'अमित शाह'
    },
    designation: {
      mr: 'केंद्रीय गृहमंत्री',
      en: 'Union Home Minister',
      hi: 'केंद्रीय गृह मंत्री'
    },
    portraitSrc: '/images/leaders/amit_shah.png',
    appointmentNote: {
      mr: 'निवडून आलेले संवैधानिक पद · केंद्रीय गृह व सहकार मंत्रालय (गांधीनगर खासदार)',
      en: 'Elected Government Office · Union Minister of Home Affairs & Cooperation',
      hi: 'निर्वाचित संवैधानिक पद · केंद्रीय गृह एवं सहकारिता मंत्री'
    },
    summary: {
      mr: 'भारताचे केंद्रीय गृहमंत्री व सहकार मंत्री आणि भारतीय जनता पक्षाचे माजी राष्ट्रीय अध्यक्ष.',
      en: 'Union Minister of Home Affairs and Cooperation in the Government of India, Member of Parliament from Gandhinagar, and former National President of the BJP.',
      hi: 'भारत के केंद्रीय गृह एवं सहकारिता मंत्री, गांधीनगर से सांसद तथा भाजपा के पूर्व राष्ट्रीय अध्यक्ष।'
    },
    officialWebsite: 'https://www.bjp.org/',
    lastVerified: '2026-12-09',
    sourceIds: ['bjp-official', 'pib-gov', 'loksabha-sansad']
  },
  {
    id: 'devendra-fadnavis',
    tier: 'state',
    officeCategory: 'government',
    name: {
      mr: 'देवेंद्र फडणवीस',
      en: 'Devendra Fadnavis',
      hi: 'देवेंद्र फडणवीस'
    },
    designation: {
      mr: 'महाराष्ट्राचे मुख्यमंत्री',
      en: 'Chief Minister of Maharashtra',
      hi: 'महाराष्ट्र के मुख्यमंत्री'
    },
    portraitSrc: '/images/leaders/devendra_fadnavis.png',
    appointmentNote: {
      mr: 'निवडून आलेले संवैधानिक पद · महाराष्ट्र राज्य शासन (नागपूर दक्षिण-पश्चिम आमदार)',
      en: 'Elected Government Office · Government of Maharashtra',
      hi: 'निर्वाचित संवैधानिक पद · महाराष्ट्र राज्य सरकार'
    },
    summary: {
      mr: 'महाराष्ट्राचे मुख्यमंत्री आणि नागपूर दक्षिण-पश्चिमचे आमदार. १६ जून २०२५ रोजी वसई येथील आमदार जनसंपर्क कार्यालयाचे त्यांच्या हस्ते उद्घाटन झाल्याची नोंद आहे.',
      en: 'Chief Minister of Maharashtra and MLA from Nagpur South West. Public records note his inauguration of the Vasai MLA Jansampark Karyalay on 16 June 2025.',
      hi: 'महाराष्ट्र के मुख्यमंत्री एवं नागपुर दक्षिण-पश्चिम से विधायक। 16 जून 2025 को वसई विधायक जनसंपर्क कार्यालय का उद्घाटन उनके करकमलों द्वारा होने की रिपोर्ट है।'
    },
    officialWebsite: 'https://www.maharashtra.gov.in/',
    lastVerified: '2026-12-09',
    sourceIds: ['maharashtra-gov', 'bjp-maharashtra', 'sneha-dube-official']
  },
  {
    id: 'ravindra-chavan',
    tier: 'state',
    officeCategory: 'party',
    name: {
      mr: 'रवींद्र चव्हाण',
      en: 'Ravindra Chavan',
      hi: 'रवींद्र चव्हाण'
    },
    designation: {
      mr: 'महाराष्ट्र प्रदेश भाजप अध्यक्ष',
      en: 'Maharashtra BJP President',
      hi: 'महाराष्ट्र प्रदेश भाजपा अध्यक्ष'
    },
    appointmentNote: {
      mr: 'पक्षीय संघटनात्मक पद · महाराष्ट्र प्रदेश भाजप (डोंबिवली विधानसभा आमदार)',
      en: 'Party Organisational Office · Maharashtra Pradesh BJP (also Dombivli MLA)',
      hi: 'दलीय संगठनात्मक पद · महाराष्ट्र प्रदेश भाजपा (डोंबिवली विधायक)'
    },
    summary: {
      mr: 'महाराष्ट्र प्रदेश भारतीय जनता पक्षाचे प्रदेशाध्यक्ष म्हणून राज्यभरातील जिल्हा व मंडल संघटनांचे नेतृत्व.',
      en: 'Leads the Maharashtra Pradesh BJP organisational structure across all district and mandal units in the state.',
      hi: 'महाराष्ट्र प्रदेश भाजपा अध्यक्ष के रूप में राज्य भर के जिला एवं मंडल संगठनों का नेतृत्व।'
    },
    officialWebsite: 'https://mahabjp.org/',
    lastVerified: '2026-12-09',
    sourceIds: ['bjp-maharashtra']
  },
  {
    id: 'chandrashekhar-bawankule',
    tier: 'state',
    officeCategory: 'government',
    name: {
      mr: 'चंद्रशेखर बावनकुळे',
      en: 'Chandrashekhar Bawankule',
      hi: 'चंद्रशेखर बावनकुले'
    },
    designation: {
      mr: 'महाराष्ट्राचे महसूल मंत्री',
      en: 'Maharashtra Revenue Minister',
      hi: 'महाराष्ट्र के राजस्व मंत्री'
    },
    appointmentNote: {
      mr: 'निवडून आलेले संवैधानिक पद · महाराष्ट्र शासन महसूल विभाग',
      en: 'Elected Government Office · Revenue Department, Government of Maharashtra',
      hi: 'निर्वाचित संवैधानिक पद · राजस्व विभाग, महाराष्ट्र शासन'
    },
    summary: {
      mr: 'महाराष्ट्र राज्याचे महसूल मंत्री आणि महाराष्ट्र प्रदेश भाजपचे माजी प्रदेशाध्यक्ष.',
      en: 'Minister of Revenue in the Government of Maharashtra and former Maharashtra Pradesh BJP President.',
      hi: 'महाराष्ट्र सरकार में राजस्व मंत्री एवं महाराष्ट्र प्रदेश भाजपा के पूर्व अध्यक्ष।'
    },
    officialWebsite: 'https://www.maharashtra.gov.in/',
    lastVerified: '2026-12-09',
    sourceIds: ['maharashtra-gov', 'bjp-maharashtra']
  }
];

export const PRINCIPAL_LEADERS: LeaderDossier[] = [
  {
    id: 'hemant-savara',
    tier: 'regional',
    name: {
      mr: 'डॉ. हेमंत विष्णू सावरा',
      en: 'Dr. Hemant Vishnu Savara',
      hi: 'डॉ. हेमंत विष्णु सावरा'
    },
    designation: {
      mr: 'खासदार (१८ वी लोकसभा) · २२-पालघर (अ.ज.)',
      en: 'Member of Parliament (18th Lok Sabha) · 22-Palghar (ST)',
      hi: 'सांसद (18वीं लोकसभा) · 22-पालघर (अ.ज.)'
    },
    constituency: {
      mr: '२२ — पालघर (अनुसूचित जमाती) लोकसभा मतदारसंघ',
      en: '22 — Palghar (Scheduled Tribe) Lok Sabha Constituency',
      hi: '22 — पालघर (अनुसूचित जनजाति) लोकसभा क्षेत्र'
    },
    portraitSrc: '/images/leaders/hemant_savara.png',
    publicPhone: '+91 9819240221',
    officialLinks: [
      { label: 'Palghar District Representative Directory', url: 'https://palghar.gov.in/en/peoples-representative/' },
      { label: 'Lok Sabha Digital Portal', url: 'https://sansad.in/ls' }
    ],
    summary: {
      mr: 'जून २०२४ च्या सार्वत्रिक निवडणुकीत १८ व्या लोकसभेवर २२-पालघर (अ.ज.) मतदारसंघातून भाजपचे खासदार म्हणून निवडून आले. पालघर जिल्ह्यातील सर्व ६ विधानसभा क्षेत्रांचे संसदीय प्रतिनिधित्व.',
      en: 'Dr. Hemant Vishnu Savara represents the 22-Palghar (ST) parliamentary constituency in the 18th Lok Sabha following the June 2024 general election, covering all six Assembly segments across Palghar district.',
      hi: 'डॉ. हेमंत विष्णु सावरा जून 2024 के आम चुनाव के बाद 18वीं लोकसभा में 22-पालघर (अ.ज.) संसदीय क्षेत्र का प्रतिनिधित्व करते हैं, जिसमें पालघर जिले की सभी छह विधानसभा सीटें शामिल हैं।'
    },
    biographyParagraphs: [
      {
        mr: 'डॉ. हेमंत विष्णू सावरा यांनी जून २०२४ च्या लोकसभा निवडणुकीत भारतीय जनता पक्षाकडून २२-पालघर (अनुसूचित जमाती) मतदारसंघात ६,०१,२४४ मते मिळवत १,८३,३०६ मतांच्या आघाडीने विजय संपादन केला (संशोधन बीज नोंद).',
        en: 'Elected to the 18th Lok Sabha in June 2024 from the Scheduled Tribe-reserved 22-Palghar parliamentary seat, Dr. Hemant Vishnu Savara polled 6,01,244 votes with a victory margin of 1,83,306 votes per research seed records.',
        hi: 'जून 2024 के लोकसभा चुनाव में डॉ. हेमंत विष्णु सावरा ने 22-पालघर (अ.ज.) सीट पर भाजपा प्रत्याशी के रूप में 6,01,244 मत प्राप्त कर 1,83,306 मतों के अंतर से विजय प्राप्त की (शोध अभिलेख)।'
      },
      {
        mr: 'पालघर लोकसभा मतदारसंघात डहाणू, विक्रमगड, पालघर, बोईसर, नालासोपारा आणि वसई या सहाही विधानसभा मतदारसंघांचा समावेश होतो. अधिकृत संपर्क क्रमांक व तपशील palghar.gov.in व sansad.in वरून पडताळणीयोग्य आहेत.',
        en: 'His parliamentary constituency encompasses Dahanu, Vikramgad, Palghar, Boisar, Nalasopara, and Vasai Assembly segments. Public representative details are cross-referenced with palghar.gov.in and Parliament of India portals.',
        hi: 'उनके संसदीय क्षेत्र में डहाणू, विक्रमगढ़, पालघर, बोईसर, नालासोपारा और वसई विधानसभा क्षेत्र सम्मिलित हैं। विवरण palghar.gov.in एवं संसद पोर्टल पर सत्यापन योग्य हैं।'
      }
    ],
    focusAreas: [
      {
        mr: '२२-पालघर (अ.ज.) लोकसभा मतदारसंघ संसदीय प्रतिनिधित्व (१८ वी लोकसभा)',
        en: 'Parliamentary Representation for 22-Palghar (ST) in the 18th Lok Sabha',
        hi: '18वीं लोकसभा में 22-पालघर (अ.ज.) का संसदीय प्रतिनिधित्व'
      },
      {
        mr: 'पालघर जिल्ह्यातील ६ विधानसभा क्षेत्रांचा प्रादेशिक समन्वय',
        en: 'Coordination across all six Assembly segments of Palghar district',
        hi: 'पालघर जिले की सभी छह विधानसभा सीटों का क्षेत्रीय समन्वय'
      },
      {
        mr: 'रेल्वे, बंदरे, पाणीपुरवठा व केंद्रीय कल्याणकारी योजनांचा पाठपुरावा',
        en: 'Follow-up on rail corridors, coastal infrastructure & central public schemes',
        hi: 'रेल, तटीय अवसंरचना एवं केंद्रीय जनकल्याण योजनाओं का समन्वय'
      }
    ],
    verifiedMetrics: [
      {
        label: { mr: 'संशोधन बीज मते (२०२४)', en: 'Research Seed Votes (2024)', hi: 'शोध अभिलेख मत (2024)' },
        value: { mr: '६,०१,२४४ (४३.६९%)', en: '6,01,244 (43.69%)', hi: '6,01,244 (43.69%)' },
        qualification: { mr: 'जून २०२४ लोकसभा निवडणूक · ECI अंतिम तक्त्याशी पडताळणीयोग्य', en: 'June 2024 General Election · Verify against ECI certified return', hi: 'जून 2024 आम चुनाव · ECI प्रमाणित अभिलेख से सत्यापन योग्य' }
      },
      {
        label: { mr: 'विजयी मताधिक्य', en: 'Victory Margin', hi: 'जीत का अंतर' },
        value: { mr: '१,८३,३०६ मते', en: '1,83,306 Votes', hi: '1,83,306 मत' },
        qualification: { mr: 'सार्वजनिक संपर्क: +91 9819240221 (palghar.gov.in)', en: 'Publicly listed contact: +91 9819240221 (palghar.gov.in)', hi: 'सार्वजनिक संपर्क: +91 9819240221 (palghar.gov.in)' }
      }
    ],
    attributionNote: {
      mr: 'तथ्यात्मक टीप: मते, मताधिक्य आणि सार्वजनिक संपर्क क्रमांक संशोधन बीज नोंदी असून अंतिम प्रकाशनापूर्वी ECI व palghar.gov.in वरून पडताळावेत. अधिकृत छायाचित्र प्रलंबित असल्याने तटस्थ अक्षरमुद्रा दर्शवली आहे.',
      en: 'Verification Notice: Vote counts, margins and public contact numbers are research seed records to be verified against ECI and palghar.gov.in. Neutral monogram displayed pending an approved portrait.',
      hi: 'सत्यापन नोट: मत, मतांतर एवं संपर्क संख्या शोध अभिलेख हैं जिन्हें ECI व palghar.gov.in से सत्यापित किया जाए। अधिकृत चित्र प्रतीक्षित होने तक तटस्थ मोनोग्राम प्रदर्शित है।'
    },
    sourceIds: ['eci-results', 'palghar-district', 'loksabha-sansad']
  },
  {
    id: 'sneha-dube-pandit',
    tier: 'regional',
    name: {
      mr: 'अ‍ॅड. स्नेहा दुबे पंडित',
      en: 'Adv. Sneha Dube Pandit',
      hi: 'एडवोकेट स्नेहा दुबे पंडित'
    },
    designation: {
      mr: 'आमदार (विधानसभा सदस्य) · १३३-वसई',
      en: 'Member of Legislative Assembly (MLA) · 133-Vasai',
      hi: 'विधायक (विधानसभा सदस्य) · 133-वसई'
    },
    constituency: {
      mr: '१३३ — वसई विधानसभा मतदारसंघ',
      en: '133 — Vasai Assembly Constituency',
      hi: '133 — वसई विधानसभा क्षेत्र'
    },
    heroSide: 'left',
    portraitSrc: '/images/leaders/sneha_dube_pandit.png',
    publicPhone: '+91 9552413555',
    officialLinks: [
      { label: 'Official Public Website (snehadubepandit.in)', url: 'https://snehadubepandit.in/' },
      { label: 'Jansampark Office Location (Google Maps)', url: 'https://www.google.com/maps/search/?api=1&query=MLA+Sneha+Dube+Pandit+Office+Vasai+West' }
    ],
    summary: {
      mr: 'व्यवसायाने वकील असलेल्या अ‍ॅड. स्नेहा दुबे पंडित नोव्हेंबर २०२४ च्या महाराष्ट्र विधानसभा निवडणुकीत १३३-वसई मतदारसंघातून भाजपच्या आमदार म्हणून निवडून आल्या. त्यांचे माणिकपूर (वसई पश्चिम) येथील जनसंपर्क कार्यालय जून २०२५ मध्ये उद्घाटित झाले.',
      en: 'Advocate Sneha Dube Pandit was elected as the BJP MLA representing 133-Vasai in the November 2024 Maharashtra Legislative Assembly election. Her public-contact office in Manickpur, Vasai West was inaugurated in June 2025.',
      hi: 'पेशे से अधिवक्ता एडवोकेट स्नेहा दुबे पंडित नवंबर 2024 के महाराष्ट्र विधानसभा चुनाव में 133-वसई से भाजपा विधायक निर्वाचित हुईं। उनका जनसंपर्क कार्यालय जून 2025 में माणिकपुर, वसई पश्चिम में उद्घाटित हुआ।'
    },
    biographyParagraphs: [
      {
        mr: 'नोव्हेंबर २०२४ च्या महाराष्ट्र विधानसभा निवडणुकीत अ‍ॅड. स्नेहा दुबे पंडित यांनी १३३-वसई विधानसभा मतदारसंघात ७७,५५३ मते मिळवत ३,१५३ मतांच्या आघाडीने विजय संपादन केला (संशोधन बीज नोंद).',
        en: 'In the November 2024 Maharashtra Legislative Assembly election, Adv. Sneha Dube Pandit won the 133-Vasai constituency with 77,553 votes and a victory margin of 3,153 votes per research seed records.',
        hi: 'नवंबर 2024 के महाराष्ट्र विधानसभा चुनाव में एडवोकेट स्नेहा दुबे पंडित ने 133-वसई सीट पर 77,553 मत प्राप्त कर 3,153 मतों के अंतर से विजय हासिल की (शोध अभिलेख)।'
      },
      {
        mr: '१६ जून २०२५ रोजी नवयुग नगर, माणिकपूर, वसई पश्चिम येथे त्यांच्या जनसंपर्क कार्यालयाचे महाराष्ट्राचे मुख्यमंत्री देवेंद्र फडणवीस यांच्या हस्ते उद्घाटन झाल्याची नोंद आहे. नागरिक संपर्क व मतदारसंघातील प्रश्नांसाठी सार्वजनिक संपर्क क्रमांक +91 9552413555 नोंदवला आहे.',
        en: 'Her Jansampark Karyalay at 60 Feet Road, Cross Lane No. 3, Navyug Nagar, Manickpur, Vasai West (401202) was inaugurated on 16 June 2025 by Chief Minister Devendra Fadnavis. Publicly listed contact: +91 9552413555.',
        hi: '16 जून 2025 को 60 फीट रोड, क्रॉस लेन क्र. 3, नवयुग नगर, माणिकपुर, वसई पश्चिम में उनके जनसंपर्क कार्यालय का उद्घाटन मुख्यमंत्री देवेंद्र फडणवीस द्वारा किया गया। सार्वजनिक संपर्क: +91 9552413555।'
      }
    ],
    focusAreas: [
      {
        mr: '१३३-वसई विधानसभा मतदारसंघातील नागरी प्रश्न व विधीमंडळ प्रतिनिधित्व',
        en: 'Legislative Representation & Civic Issue Resolution in 133-Vasai',
        hi: '133-वसई विधानसभा क्षेत्र का विधायी प्रतिनिधित्व एवं नागरिक समस्या निवारण'
      },
      {
        mr: 'माणिकपूर (वसई पश्चिम) येथील जनसंपर्क कार्यालय व नागरिक संवाद',
        en: 'Manickpur (Vasai West) Jansampark Karyalay & Citizen Outreach',
        hi: 'माणिकपुर (वसई पश्चिम) जनसंपर्क कार्यालय एवं नागरिक संवाद'
      },
      {
        mr: 'पाणीपुरवठा, वाहतूक जोडणी व महिला-युवा कल्याण विषयांचा पाठपुरावा',
        en: 'Follow-up on Water Supply, Transit Connectivity & Citizen Welfare',
        hi: 'जल आपूर्ति, यातायात संपर्क एवं जनकल्याण विषयों का समन्वय'
      }
    ],
    verifiedMetrics: [
      {
        label: { mr: 'संशोधन बीज मते (नोव्हें २०२४)', en: 'Research Seed Votes (Nov 2024)', hi: 'शोध अभिलेख मत (नवंबर 2024)' },
        value: { mr: '७७,५५३ मते', en: '77,553 Votes', hi: '77,553 मत' },
        qualification: { mr: 'विजयी मताधिक्य: ३,१५३ · ECI फॉर्म-२० शी पडताळणीयोग्य', en: 'Victory Margin: 3,153 · Verify against ECI Form-20 sheet', hi: 'जीत का अंतर: 3,153 · ECI फॉर्म-20 से सत्यापन योग्य' }
      },
      {
        label: { mr: 'जनसंपर्क कार्यालय', en: 'Jansampark Office', hi: 'जनसंपर्क कार्यालय' },
        value: { mr: 'माणिकपूर, वसई पश्चिम (+91 9552413555)', en: 'Manickpur, Vasai West (+91 9552413555)', hi: 'माणिकपुर, वसई पश्चिम (+91 9552413555)' },
        qualification: { mr: 'उद्घाटन नोंद: १६ जून २०२५ · Plus Code: 9RGG+XG4', en: 'Reported inauguration: 16 June 2025 · Plus Code: 9RGG+XG4', hi: 'उद्घाटन रिपोर्ट: 16 जून 2025 · प्लस कोड: 9RGG+XG4' }
      }
    ],
    attributionNote: {
      mr: 'तथ्यात्मक टीप: निवडणूक मते, मताधिक्य व संपर्क तपशील संशोधन बीज नोंदी असून ECI व अधिकृत शासकीय पोर्टलशी पडताळणीयोग्य आहेत.',
      en: 'Verification Notice: Vote counts, margins and public contact details are research seed records to be verified against ECI and official portals.',
      hi: 'सत्यापन नोट: मत, मतांतर एवं संपर्क विवरण शोध अभिलेख हैं जिन्हें ECI एवं आधिकारिक पोर्टल से सत्यापित किया जाए।'
    },
    sourceIds: ['eci-results', 'ceo-maharashtra', 'sneha-dube-official']
  },
  {
    id: 'rajan-naik',
    tier: 'regional',
    name: {
      mr: 'राजन बाळकृष्ण नाईक',
      en: 'Rajan Balkrishna Naik',
      hi: 'राजन बालकृष्ण नाईक'
    },
    designation: {
      mr: 'आमदार (विधानसभा सदस्य) · १३२-नालासोपारा',
      en: 'Member of Legislative Assembly (MLA) · 132-Nalasopara',
      hi: 'विधायक (विधानसभा सदस्य) · 132-नालासोपारा'
    },
    constituency: {
      mr: '१३२ — नालासोपारा विधानसभा मतदारसंघ',
      en: '132 — Nalasopara Assembly Constituency',
      hi: '132 — नालासोपारा विधानसभा क्षेत्र'
    },
    heroSide: 'right',
    portraitSrc: '/images/leaders/rajan_naik.png',
    publicPhone: '+91 9225147335',
    officialLinks: [
      { label: 'Official X Profile (@Rajannaikbjp)', url: 'https://x.com/Rajannaikbjp' }
    ],
    summary: {
      mr: 'नोव्हेंबर २०२४ च्या महाराष्ट्र विधानसभा निवडणुकीत १३२-नालासोपारा विधानसभा मतदारसंघातून भाजपचे आमदार म्हणून १,६५,११३ मते व ३६,८७५ मताधिक्यासह निवडून आले.',
      en: 'Rajan Balkrishna Naik represents the 132-Nalasopara Assembly constituency in the Maharashtra Legislative Assembly following his November 2024 election victory.',
      hi: 'राजन बालकृष्ण नाईक नवंबर 2024 के महाराष्ट्र विधानसभा चुनाव में 132-नालासोपारा विधानसभा क्षेत्र से भाजपा विधायक निर्वाचित हुए।'
    },
    biographyParagraphs: [
      {
        mr: 'राजन बाळकृष्ण नाईक यांनी नोव्हेंबर २०२४ च्या महाराष्ट्र विधानसभा निवडणुकीत १३२-नालासोपारा मतदारसंघातून १,६५,११३ मते मिळवत ३६,८७५ मताधिक्याने विजय मिळवला (संशोधन बीज नोंद).',
        en: 'In the November 2024 Maharashtra Assembly election, Rajan Balkrishna Naik won the densely populated 132-Nalasopara constituency with 1,65,113 research seed votes and a victory margin of 36,875 votes.',
        hi: 'नवंबर 2024 के विधानसभा चुनाव में राजन बालकृष्ण नाईक ने 132-नालासोपारा सीट पर 1,65,113 मत प्राप्त कर 36,875 मतों के अंतर से विजय प्राप्त की (शोध अभिलेख)।'
      },
      {
        mr: 'नालासोपारा पूर्व-पश्चिम आणि विरार पूर्व परिसरातील नागरी सुविधा, पाणीपुरवठा, रेल्वे प्रवाशांचे प्रश्न आणि शहरी पायाभूत सुविधा यांवर ते विधीमंडळात प्रतिनिधित्व करत आहेत. सार्वजनिक संपर्क: +91 9225147335.',
        en: 'He represents suburban commuter corridors spanning Nalasopara East/West and adjacent Virar East areas in the Maharashtra Vidhan Sabha. Publicly listed contact: +91 9225147335.',
        hi: 'वे नालासोपारा पूर्व-पश्चिम और समीपवर्ती विरार पूर्व क्षेत्रों के नागरिक व शहरी विकास विषयों का विधानसभा में प्रतिनिधित्व करते हैं। सार्वजनिक संपर्क: +91 9225147335।'
      }
    ],
    focusAreas: [
      {
        mr: '१३२-नालासोपारा मतदारसंघ विधीमंडळ प्रतिनिधित्व',
        en: 'Legislative Representation for 132-Nalasopara Assembly Constituency',
        hi: '132-नालासोपारा विधानसभा क्षेत्र का विधायी प्रतिनिधित्व'
      },
      {
        mr: 'शहरी पाणीपुरवठा, पावसाळी निचरा व रुग्णालय सुविधा पाठपुरावा',
        en: 'Follow-up on Urban Drinking Water, Drainage & Healthcare Facilities',
        hi: 'शहरी जलापूर्ति, जल निकासी एवं स्वास्थ्य सुविधाओं का समन्वय'
      },
      {
        mr: 'पश्चिम रेल्वे प्रवासी सुविधा व पूर्व-पश्चिम जोडमार्ग समन्वय',
        en: 'Western Railway Commuter Amenities & East–West Connectivity',
        hi: 'पश्चिम रेलवे यात्री सुविधा एवं पूर्व-पश्चिम संपर्क समन्वय'
      }
    ],
    verifiedMetrics: [
      {
        label: { mr: 'संशोधन बीज मते (नोव्हें २०२४)', en: 'Research Seed Votes (Nov 2024)', hi: 'शोध अभिलेख मत (नवंबर 2024)' },
        value: { mr: '१,६५,११३ मते', en: '1,65,113 Votes', hi: '1,65,113 मत' },
        qualification: { mr: 'विजयी मताधिक्य: ३६,८७५ · ECI फॉर्म-२० शी पडताळणीयोग्य', en: 'Victory Margin: 36,875 · Verify against ECI Form-20 sheet', hi: 'जीत का अंतर: 36,875 · ECI फॉर्म-20 से सत्यापन योग्य' }
      },
      {
        label: { mr: 'सार्वजनिक संपर्क व डिजिटल मंच', en: 'Public Contact & Profile', hi: 'सार्वजनिक संपर्क व प्रोफ़ाइल' },
        value: { mr: '+91 9225147335 · @Rajannaikbjp', en: '+91 9225147335 · @Rajannaikbjp', hi: '+91 9225147335 · @Rajannaikbjp' },
        qualification: { mr: 'सार्वजनिक नोंदीनुसार (पडताळणीयोग्य)', en: 'Per publicly listed records (subject to verification)', hi: 'सार्वजनिक अभिलेखों के अनुसार (सत्यापन योग्य)' }
      }
    ],
    attributionNote: {
      mr: 'तथ्यात्मक टीप: निवडणूक मते, मताधिक्य आणि सार्वजनिक संपर्क तपशील संशोधन बीज नोंदी असून अधिकृत ECI व शासकीय पोर्टलशी पडताळणीयोग्य आहेत.',
      en: 'Verification Notice: Vote counts, victory margin and contact details are research seed records subject to verification against ECI and official government records.',
      hi: 'सत्यापन नोट: मत, मतांतर एवं संपर्क विवरण शोध अभिलेख हैं जिन्हें ECI एवं आधिकारिक सरकारी अभिलेखों से सत्यापित किया जाए।'
    },
    sourceIds: ['eci-results', 'ceo-maharashtra', 'palghar-district']
  },
  {
    id: 'harishchandra-bhoye',
    tier: 'regional',
    name: {
      mr: 'हरिश्चंद्र सखाराम भोये',
      en: 'Harishchandra Sakharam Bhoye',
      hi: 'हरिश्चंद्र सखाराम भोये'
    },
    designation: {
      mr: 'आमदार (विधानसभा सदस्य) · १२९-विक्रमगड (अ.ज.)',
      en: 'Member of Legislative Assembly (MLA) · 129-Vikramgad (ST)',
      hi: 'विधायक (विधानसभा सदस्य) · 129-विक्रमगढ़ (अ.ज.)'
    },
    constituency: {
      mr: '१२९ — विक्रमगड (अनुसूचित जमाती) विधानसभा मतदारसंघ',
      en: '129 — Vikramgad (Scheduled Tribe) Assembly Constituency',
      hi: '129 — विक्रमगढ़ (अनुसूचित जनजाति) विधानसभा क्षेत्र'
    },
    publicPhone: '+91 7057422247',
    officialLinks: [
      { label: 'Palghar District Representative Directory', url: 'https://palghar.gov.in/en/peoples-representative/' }
    ],
    summary: {
      mr: 'पालघर जिल्ह्यातील अनुसूचित जमाती राखीव १२९-विक्रमगड विधानसभा मतदारसंघाचे भाजप आमदार (नोव्हेंबर २०२४ मध्ये १,१४,५१४ मते व ४१,४०८ मताधिक्यासह विजयी).',
      en: 'Harishchandra Sakharam Bhoye represents the Scheduled Tribe-reserved 129-Vikramgad Assembly constituency in Palghar district following the November 2024 election.',
      hi: 'हरिश्चंद्र सखाराम भोये नवंबर 2024 के चुनाव के पश्चात पालघर जिले के अनुसूचित जनजाति आरक्षित 129-विक्रमगढ़ विधानसभा क्षेत्र का प्रतिनिधित्व करते हैं।'
    },
    biographyParagraphs: [
      {
        mr: 'नोव्हेंबर २०२४ च्या महाराष्ट्र विधानसभा निवडणुकीत हरिश्चंद्र सखाराम भोये यांनी १२९-विक्रमगड (अ.ज.) मतदारसंघात १,१४,५१४ मते मिळवून ४१,४०८ मताधिक्याने विजय संपादन केला (संशोधन बीज नोंद).',
        en: 'In the November 2024 Maharashtra Assembly election, Harishchandra Sakharam Bhoye won the 129-Vikramgad (ST) constituency with 1,14,514 research seed votes and a victory margin of 41,408 votes.',
        hi: 'नवंबर 2024 के महाराष्ट्र विधानसभा चुनाव में हरिश्चंद्र सखाराम भोये ने 129-विक्रमगढ़ (अ.ज.) सीट पर 1,14,514 मत प्राप्त कर 41,408 मतों के अंतर से जीत दर्ज की (शोध अभिलेख)।'
      },
      {
        mr: 'विक्रमगड, वाडा, जव्हार व मोखाडा परिसरातील ग्रामीण व आदिवासी कल्याण, रस्ते, आरोग्य व शिक्षण सुविधांचा ते विधीमंडळात पाठपुरावा करतात. सार्वजनिक संपर्क: +91 7057422247.',
        en: 'He represents rural and tribal communities in the Vikramgad Assembly belt of Palghar district. Publicly listed contact: +91 7057422247.',
        hi: 'वे पालघर जिले के ग्रामीण और जनजातीय क्षेत्रों की शिक्षा, स्वास्थ्य एवं बुनियादी सुविधाओं के मुद्दों का प्रतिनिधित्व करते हैं। सार्वजनिक संपर्क: +91 7057422247।'
      }
    ],
    focusAreas: [
      {
        mr: '१२९-विक्रमगड (अ.ज.) ग्रामीण व आदिवासी विधानसभा प्रतिनिधित्व',
        en: 'Rural & Tribal Representation in 129-Vikramgad (ST)',
        hi: '129-विक्रमगढ़ (अ.ज.) में ग्रामीण एवं जनजातीय प्रतिनिधित्व'
      },
      {
        mr: 'ग्रामीण पेयजल, आरोग्य, रस्ते व कृषी-कल्याण योजनांचा समन्वय',
        en: 'Rural Drinking Water, Healthcare, Roads & Agricultural Welfare Coordination',
        hi: 'ग्रामीण पेयजल, स्वास्थ्य, सड़क एवं कृषि कल्याण योजनाओं का समन्वय'
      }
    ],
    verifiedMetrics: [
      {
        label: { mr: 'संशोधन बीज मते (नोव्हें २०२४)', en: 'Research Seed Votes (Nov 2024)', hi: 'शोध अभिलेख मत (नवंबर 2024)' },
        value: { mr: '१,१४,५१४ मते', en: '1,14,514 Votes', hi: '1,14,514 मत' },
        qualification: { mr: 'विजयी मताधिक्य: ४१,४०८ · ECI फॉर्म-२० शी पडताळणीयोग्य', en: 'Victory Margin: 41,408 · Verify against ECI Form-20 sheet', hi: 'जीत का अंतर: 41,408 · ECI फॉर्म-20 से सत्यापन योग्य' }
      },
      {
        label: { mr: 'सार्वजनिक संपर्क', en: 'Publicly Listed Contact', hi: 'सार्वजनिक संपर्क' },
        value: { mr: '+91 7057422247', en: '+91 7057422247', hi: '+91 7057422247' },
        qualification: { mr: 'पालघर जिल्हा प्रतिनिधी नोंदीनुसार (पडताळणीयोग्य)', en: 'Per Palghar district public directory (verify before publication)', hi: 'पालघर जिला निर्देशिका के अनुसार (सत्यापन योग्य)' }
      }
    ],
    attributionNote: {
      mr: 'तथ्यात्मक टीप: अधिकृत छायाचित्र प्रलंबित असल्याने तटस्थ अक्षरमुद्रा दर्शवली आहे. सर्व आकडेवारी ECI व palghar.gov.in शी पडताळणीयोग्य आहेत.',
      en: 'Verification Notice: Neutral monogram displayed pending an approved portrait. Verify election totals and phone contact against ECI and palghar.gov.in.',
      hi: 'सत्यापन नोट: अधिकृत चित्र प्रतीक्षित होने तक तटस्थ मोनोग्राम प्रदर्शित है। विवरण ECI एवं palghar.gov.in से सत्यापित करें।'
    },
    sourceIds: ['eci-results', 'ceo-maharashtra', 'palghar-district']
  },
  {
    id: 'pragya-patil',
    tier: 'regional',
    name: {
      mr: 'प्रज्ञा कमलाकर पाटील',
      en: 'Pragya Kamlakar Patil',
      hi: 'प्रज्ञा कमलाकर पाटिल'
    },
    designation: {
      mr: 'वसई–विरार भाजप जिल्हाध्यक्ष · VVCMC नगरसेविका (जागा १५A, प्रशासकीय प्रभाग D)',
      en: 'Vasai-Virar BJP District President · Elected VVCMC Corporator (Seat 15A, Admin Ward D)',
      hi: 'वसई–विरार भाजपा जिला अध्यक्ष · निर्वाचित VVCMC पार्षद (सीट 15A, प्रशासनिक वार्ड D)'
    },
    constituency: {
      mr: 'भाजप वसई–विरार संघटनात्मक जिल्हा · VVCMC जागा १५A (प्रशासकीय प्रभाग D)',
      en: 'BJP Vasai-Virar Organisational District · VVCMC Seat 15A (Admin Ward D)',
      hi: 'भाजपा वसई–विरार संगठनात्मक जिला · VVCMC सीट 15A (प्रशासनिक वार्ड D)'
    },
    portraitSrc: '/images/leaders/pragnya_patil.png',
    summary: {
      mr: '३१ मे २०२५ रोजी वसई–विरार भाजप जिल्हाध्यक्षपदी नियुक्ती जाहीर (या पदावरील पहिल्या महिला म्हणून वृत्तप्रसिद्ध). जानेवारी २०२६ च्या VVCMC निवडणुकीत जागा १५A (प्रशासकीय प्रभाग D) मधून नगरसेविका म्हणून निवडून आल्या.',
      en: 'Appointed BJP Vasai-Virar District President on 31 May 2025 (reported as the first woman appointed to this role). Subsequently elected as municipal corporator from seat 15A (Admin Ward D) in January 2026.',
      hi: '31 मई 2025 को वसई–विरार भाजपा जिला अध्यक्ष नियुक्त (इस पद पर पहली महिला होने की रिपोर्ट)। जनवरी 2026 के VVCMC चुनाव में सीट 15A (प्रशासनिक वार्ड D) से पार्षद निर्वाचित।'
    },
    biographyParagraphs: [
      {
        mr: 'प्रज्ञा कमलाकर पाटील यांची ३१ मे २०२५ रोजी भारतीय जनता पक्षाच्या वसई–विरार संघटनात्मक जिल्ह्याच्या अध्यक्षपदी नियुक्ती जाहीर झाली. प्रसिद्ध वृत्तांनुसार या पदावर नियुक्त होणाऱ्या त्या पहिल्या महिला आहेत.',
        en: 'Pragya Kamlakar Patil was announced as District President of BJP Vasai-Virar on 31 May 2025. Published regional reports note her as the first woman appointed to lead the Vasai-Virar district unit.',
        hi: 'प्रज्ञा कमलाकर पाटिल को 31 मई 2025 को भाजपा वसई–विरार जिला अध्यक्ष घोषित किया गया। प्रकाशित रिपोर्टों में उन्हें इस पद पर नियुक्त पहली महिला बताया गया है।'
      },
      {
        mr: '१३ ऑगस्ट २०२५ रोजी त्यांच्या नेतृत्वाखाली २२ पदाधिकाऱ्यांची वसई–विरार जिल्हा कार्यकारिणी जाहीर झाली. त्यानंतर जानेवारी २०२६ च्या VVCMC निवडणुकीत त्या जागा १५A (प्रशासकीय प्रभाग D) मधून नगरसेविका म्हणून विजयी झाल्या.',
        en: 'Under her leadership, the 22-member Vasai-Virar District Executive Committee was announced on 13 August 2025. In January 2026, she also won municipal electoral seat 15A under Administrative Ward D in VVCMC.',
        hi: '13 अगस्त 2025 को उनके नेतृत्व में 22 सदस्यीय वसई–विरार जिला कार्यकारिणी की घोषणा हुई तथा जनवरी 2026 में उन्होंने VVCMC की सीट 15A (प्रशासनिक वार्ड D) से जीत दर्ज की।'
      }
    ],
    focusAreas: [
      {
        mr: 'भाजप वसई–विरार संघटनात्मक जिल्हा नेतृत्व व २२ सदस्यांची कार्यकारिणी समन्वय',
        en: 'Leadership of BJP Vasai-Virar District Unit & 22-Member Executive',
        hi: 'भाजपा वसई–विरार जिला इकाई एवं 22 सदस्यीय कार्यकारिणी का नेतृत्व'
      },
      {
        mr: 'VVCMC प्रभाग १५A (प्रशासकीय प्रभाग D) नागरी प्रतिनिधित्व',
        en: 'Municipal Representation for VVCMC Seat 15A (Admin Ward D)',
        hi: 'VVCMC सीट 15A (प्रशासनिक वार्ड D) का नगर निगम प्रतिनिधित्व'
      }
    ],
    verifiedMetrics: [
      {
        label: { mr: 'जिल्हाध्यक्ष नियुक्ती घोषणा', en: 'District President Announcement', hi: 'जिला अध्यक्ष घोषणा' },
        value: { mr: '३१ मे २०२५', en: '31 May 2025', hi: '31 मई 2025' },
        qualification: { mr: 'भाजप वसई–विरार जिल्हा (पालघर जिल्ह्यापेक्षा स्वतंत्र)', en: 'BJP Vasai-Virar District (distinct from BJP Palghar)', hi: 'भाजपा वसई–विरार जिला (पालघर जिले से पृथक)' }
      },
      {
        label: { mr: 'महापालिका निवडणूक २०२६', en: 'VVCMC Election 2026', hi: 'VVCMC चुनाव 2026' },
        value: { mr: 'जागा १५A · प्रशासकीय प्रभाग D', en: 'Seat 15A · Admin Ward D', hi: 'सीट 15A · प्रशासनिक वार्ड D' },
        qualification: { mr: 'संघटनात्मक पद व निर्वाचित नगरसेविका पद स्वतंत्र दर्शवले आहे', en: 'Party office & elected municipal seat clearly distinguished', hi: 'दलीय पद व निर्वाचित पार्षद पद अलग दर्शाए गए हैं' }
      }
    ],
    attributionNote: {
      mr: 'तथ्यात्मक टीप: अधिकृत छायाचित्र प्रलंबित असल्याने तटस्थ अक्षरमुद्रा दर्शवली आहे. नियुक्ती व निवडणूक तपशील अधिकृत नोंदींशी पडताळणीयोग्य आहेत.',
      en: 'Verification Notice: Neutral monogram displayed pending an approved portrait. Cross-check appointment and municipal seat details against official records.',
      hi: 'सत्यापन नोट: अधिकृत चित्र प्रतीक्षित होने तक तटस्थ मोनोग्राम प्रदर्शित है। विवरण आधिकारिक अभिलेखों से सत्यापित करें।'
    },
    sourceIds: ['prahaar-vv-committee-2025', 'vvcmc-portal', 'maha-sec']
  },
  {
    id: 'bharatsing-rajput',
    tier: 'regional',
    name: {
      mr: 'भरतसिंग राजपूत',
      en: 'Bharatsing Rajput',
      hi: 'भरतसिंह राजपूत'
    },
    designation: {
      mr: 'पालघर भाजप जिल्हाध्यक्ष',
      en: 'Palghar BJP District President',
      hi: 'पालघर भाजपा जिला अध्यक्ष'
    },
    constituency: {
      mr: 'भाजप पालघर संघटनात्मक जिल्हा (वसई–विरारपेक्षा स्वतंत्र)',
      en: 'BJP Palghar Organisational District (Separate from Vasai-Virar)',
      hi: 'भाजपा पालघर संगठनात्मक जिला (वसई–विरार से पृथक)'
    },
    portraitSrc: '/images/leaders/bharat_rajput.png',
    summary: {
      mr: 'पालघर भाजप जिल्हाध्यक्ष (जुलै २०२३ मध्ये पूर्वीची नियुक्ती व मे २०२५ मध्ये पुढील नियुक्ती घोषणा). प्रसिद्ध वृत्तांनुसार डहाणूचे माजी नगराध्यक्ष.',
      en: 'BJP Palghar District President (earlier appointment July 2023; subsequent appointment announcement May 2025). Reported as former Municipal President of Dahanu.',
      hi: 'पालघर भाजपा जिला अध्यक्ष (जुलाई 2023 पूर्व नियुक्ति एवं मई 2025 पुनः घोषणा)। रिपोर्टों के अनुसार डहाणू के पूर्व नगर परिषद अध्यक्ष।'
    },
    biographyParagraphs: [
      {
        mr: 'भरतसिंग राजपूत हे भारतीय जनता पक्षाच्या पालघर संघटनात्मक जिल्ह्याचे जिल्हाध्यक्ष आहेत. जुलै २०२३ मध्ये त्यांची नियुक्ती जाहीर झाली होती व मे २०२५ मध्ये पुढील नियुक्तीची घोषणा प्रसिद्ध झाली.',
        en: 'Bharatsing Rajput serves as District President of the BJP Palghar organisational district, following his July 2023 appointment and subsequent May 2025 announcement.',
        hi: 'भरतसिंह राजपूत भाजपा पालघर संगठनात्मक जिले के जिला अध्यक्ष हैं (जुलाई 2023 पूर्व नियुक्ति एवं मई 2025 घोषणा)।'
      },
      {
        mr: 'प्रसिद्ध वृत्तांनुसार त्यांनी यापूर्वी डहाणू नगरपरिषदेचे नगराध्यक्ष म्हणून सार्वजनिक जबाबदारी पार पाडली आहे. अचूक पूर्ण नाव व अद्ययावत नियुक्ती स्थितीची अधिकृत प्रदेश भाजप नोंदीनुसार पडताळणी सुचवली आहे.',
        en: 'Published reports note his earlier public role as former Municipal President of Dahanu. Exact full official spelling and latest appointment status should be confirmed with BJP Maharashtra.',
        hi: 'रिपोर्टों में उन्हें डहाणू का पूर्व नगर परिषद अध्यक्ष बताया गया है। पूर्ण नाम व वर्तमान स्थिति महाराष्ट्र प्रदेश भाजपा अभिलेख से सत्यापित करें।'
      }
    ],
    focusAreas: [
      {
        mr: 'भाजप पालघर संघटनात्मक जिल्हा नेतृत्व (डहाणू, पालघर, बोईसर, विक्रमगड, वाडा, जव्हार, मोखाडा, तलासरी)',
        en: 'Leadership of BJP Palghar Organisational District across Palghar talukas',
        hi: 'पालघर के तालुकों में भाजपा पालघर संगठनात्मक जिले का नेतृत्व'
      },
      {
        mr: 'स्थानिक नागरी व ग्रामीण संघटनात्मक समन्वय',
        en: 'Local Municipal & Rural Organisational Coordination',
        hi: 'स्थानीय नगरीय एवं ग्रामीण संगठनात्मक समन्वय'
      }
    ],
    verifiedMetrics: [
      {
        label: { mr: 'नियुक्ती नोंदी', en: 'Appointment Milestones', hi: 'नियुक्ति अभिलेख' },
        value: { mr: 'जुलै २०२३ · मे २०२५ घोषणा', en: 'July 2023 · May 2025 Announcement', hi: 'जुलाई 2023 · मई 2025 घोषणा' },
        qualification: { mr: 'अचूक पूर्ण नाव व ताजी स्थिती पडताळणीयोग्य', en: 'Verify exact full name & latest appointment status', hi: 'सटीक पूर्ण नाम एवं अद्यतन स्थिति सत्यापन योग्य' }
      },
      {
        label: { mr: 'पूर्वीची सार्वजनिक भूमिका', en: 'Reported Prior Public Role', hi: 'पूर्व सार्वजनिक भूमिका' },
        value: { mr: 'माजी नगराध्यक्ष, डहाणू (वृत्तनोंद)', en: 'Former Municipal President, Dahanu (as reported)', hi: 'पूर्व नगर परिषद अध्यक्ष, डहाणू (रिपोर्ट अनुसार)' },
        qualification: { mr: 'पालघर जिल्हा कार्यकारिणी स्वतंत्र व संपादनीय ठेवली आहे', en: 'Palghar district executive kept independent & editable', hi: 'पालघर जिला कार्यकारिणी पृथक एवं संपादनीय रखी गई है' }
      }
    ],
    attributionNote: {
      mr: 'तथ्यात्मक टीप: अधिकृत छायाचित्र प्रलंबित असल्याने तटस्थ अक्षरमुद्रा दर्शवली आहे. अचूक पूर्ण नाव व नियुक्तीची खातरजमा प्रकाशनापूर्वी करावी.',
      en: 'Verification Notice: Neutral monogram displayed pending an approved portrait. Verify exact full name and latest appointment status before final publication.',
      hi: 'सत्यापन नोट: अधिकृत चित्र प्रतीक्षित होने तक तटस्थ मोनोग्राम प्रदर्शित है। प्रकाशन से पूर्व पूर्ण नाम एवं नियुक्ति की पुष्टि करें।'
    },
    sourceIds: ['bjp-maharashtra', 'palghar-district']
  },
  {
    id: 'ashok-shelke',
    tier: 'regional',
    name: {
      mr: 'अशोक गजानन शेळके',
      en: 'Ashok Gajanan Shelke',
      hi: 'अशोक गजानन शेलके'
    },
    designation: {
      mr: 'VVCMC भाजप महापालिका गटनेते (जानेवारी २०२६ घोषणा) · नगरसेवक जागा २२A (प्रशासकीय प्रभाग D)',
      en: 'BJP Municipal Group Leader in VVCMC (Announced Jan 2026) · Seat 22A (Admin Ward D)',
      hi: 'VVCMC में भाजपा नगर निगम समूह नेता (जनवरी 2026 घोषणा) · सीट 22A (प्रशासनिक वार्ड D)'
    },
    constituency: {
      mr: 'VVCMC निवडणूक जागा २२A · प्रशासकीय प्रभाग D',
      en: 'VVCMC Electoral Seat 22A · Administrative Ward D',
      hi: 'VVCMC चुनावी सीट 22A · प्रशासनिक वार्ड D'
    },
    portraitSrc: '/images/leaders/ashok_shelke.png',
    summary: {
      mr: 'जानेवारी २०२६ च्या VVCMC महापालिका निवडणुकीत जागा २२A (प्रशासकीय प्रभाग D) मधून निवडून आलेले भाजप नगरसेवक आणि महापालिकेतील ४३ भाजप नगरसेवकांचे गटनेते (पुष्टीच्या अधीन).',
      en: 'Elected BJP municipal corporator from seat 22A (Admin Ward D) in January 2026 and announced in January 2026 as the BJP municipal group leader in VVCMC (subject to confirmation).',
      hi: 'जनवरी 2026 के VVCMC चुनाव में सीट 22A (प्रशासनिक वार्ड D) से निर्वाचित भाजपा पार्षद तथा VVCMC में भाजपा नगर निगम समूह नेता (पुष्टि के अधीन)।'
    },
    biographyParagraphs: [
      {
        mr: 'जानेवारी २०२६ मध्ये झालेल्या वसई–विरार शहर महानगरपालिका निवडणुकीत अशोक गजानन शेळके हे निवडणूक जागा २२A (प्रशासकीय प्रभाग D) मधून भारतीय जनता पक्षाचे नगरसेवक म्हणून विजयी झाले.',
        en: 'Ashok Gajanan Shelke was elected to the Vasai–Virar City Municipal Corporation in January 2026 from electoral seat 22A under Administrative Ward D.',
        hi: 'जनवरी 2026 के वसई–विरार शहर महानगरपालिका चुनाव में अशोक गजानन शेलके चुनावी सीट 22A (प्रशासनिक वार्ड D) से भाजपा पार्षद निर्वाचित हुए।'
      },
      {
        mr: 'जानेवारी २०२६ मध्ये त्यांची VVCMC मधील ४३ भाजप नगरसेवकांच्या महापालिका गटनेतेपदी घोषणा झाल्याची नोंद आहे (अधिकृत महापालिका राजपत्र पुष्टीच्या अधीन).',
        en: 'Announced in January 2026 as the BJP municipal group leader representing the 43-member BJP municipal caucus in VVCMC, subject to formal municipal confirmation.',
        hi: 'जनवरी 2026 में उन्हें VVCMC के 43 भाजपा पार्षदों के नगर निगम समूह नेता के रूप में घोषित किया गया (आधिकारिक पुष्टि के अधीन)।'
      }
    ],
    focusAreas: [
      {
        mr: 'VVCMC सभागृहातील ४३ भाजप नगरसेवकांचे समन्वय व नागरी प्रश्न मांडणी',
        en: 'Coordination of the 43-Member BJP Municipal Group in VVCMC',
        hi: 'VVCMC सदन में 43 भाजपा पार्षदों का समन्वय एवं नागरिक मुद्दों का प्रस्तुतीकरण'
      },
      {
        mr: 'जागा २२A व प्रशासकीय प्रभाग D मधील नागरी सेवा देखरेख',
        en: 'Civic Oversight for Seat 22A & Administrative Ward D',
        hi: 'सीट 22A एवं प्रशासनिक वार्ड D में नागरिक सेवाओं की निगरानी'
      }
    ],
    verifiedMetrics: [
      {
        label: { mr: 'निवडणूक जागा व प्रभाग', en: 'Electoral Seat & Admin Ward', hi: 'चुनावी सीट एवं प्रशासनिक वार्ड' },
        value: { mr: 'जागा २२A · प्रशासकीय प्रभाग D', en: 'Seat 22A · Admin Ward D', hi: 'सीट 22A · प्रशासनिक वार्ड D' },
        qualification: { mr: 'जानेवारी २०२६ VVCMC निवडणूक संशोधन नोंद', en: 'January 2026 VVCMC Election research record', hi: 'जनवरी 2026 VVCMC चुनाव शोध अभिलेख' }
      },
      {
        label: { mr: 'महापालिका जबाबदारी', en: 'Municipal Role', hi: 'नगर निगम भूमिका' },
        value: { mr: 'भाजप गटनेते (जानेवारी २०२६ घोषणा)', en: 'BJP Municipal Group Leader (Jan 2026)', hi: 'भाजपा समूह नेता (जनवरी 2026)' },
        qualification: { mr: 'VVCMC अधिकृत नोंदीशी पुष्टीच्या अधीन', en: 'Subject to formal VVCMC council confirmation', hi: 'आधिकारिक VVCMC पुष्टि के अधीन' }
      }
    ],
    attributionNote: {
      mr: 'तथ्यात्मक टीप: अधिकृत छायाचित्र प्रलंबित असल्याने तटस्थ अक्षरमुद्रा दर्शवली आहे. गटनेतेपदाची स्थिती VVCMC अधिकृत नोंदीनुसार पडताळणीयोग्य आहे.',
      en: 'Verification Notice: Neutral monogram displayed pending an approved portrait. Verify municipal group leader notification with VVCMC records.',
      hi: 'सत्यापन नोट: अधिकृत चित्र प्रतीक्षित होने तक तटस्थ मोनोग्राम प्रदर्शित है। समूह नेता पद की पुष्टि VVCMC अभिलेखों से करें।'
    },
    sourceIds: ['vvcmc-portal', 'maha-sec']
  }
];

export const VASAI_VIRAR_DISTRICT_COMMITTEE: readonly DistrictCommitteeMember[] = [
  // District President (1)
  {
    srNo: 1,
    roleGroup: 'president',
    roleLabel: { mr: 'जिल्हाध्यक्ष', en: 'District President', hi: 'जिला अध्यक्ष' },
    name: { mr: 'प्रज्ञा कमलाकर पाटील', en: 'Pragya Kamlakar Patil', hi: 'प्रज्ञा कमलाकर पाटिल' }
  },
  // District Vice Presidents (8)
  {
    srNo: 2,
    roleGroup: 'vice-president',
    roleLabel: { mr: 'जिल्हा उपाध्यक्ष', en: 'District Vice President', hi: 'जिला उपाध्यक्ष' },
    name: { mr: 'राजेश म्हात्रे', en: 'Rajesh Mhatre', hi: 'राजेश म्हात्रे' }
  },
  {
    srNo: 3,
    roleGroup: 'vice-president',
    roleLabel: { mr: 'जिल्हा उपाध्यक्ष', en: 'District Vice President', hi: 'जिला उपाध्यक्ष' },
    name: { mr: 'दिलीप गायकवाड', en: 'Dilip Gaikwad', hi: 'दिलीप गायकवाड़' }
  },
  {
    srNo: 4,
    roleGroup: 'vice-president',
    roleLabel: { mr: 'जिल्हा उपाध्यक्ष', en: 'District Vice President', hi: 'जिला उपाध्यक्ष' },
    name: { mr: 'जितेंद्र पाटील', en: 'Jitendra Patil', hi: 'जितेंद्र पाटिल' }
  },
  {
    srNo: 5,
    roleGroup: 'vice-president',
    roleLabel: { mr: 'जिल्हा उपाध्यक्ष', en: 'District Vice President', hi: 'जिला उपाध्यक्ष' },
    name: { mr: 'गंगेश्वर श्रीवास्तव', en: 'Gangeshwar Shrivastava', hi: 'गंगेश्वर श्रीवास्तव' }
  },
  {
    srNo: 6,
    roleGroup: 'vice-president',
    roleLabel: { mr: 'जिल्हा उपाध्यक्ष', en: 'District Vice President', hi: 'जिला उपाध्यक्ष' },
    name: { mr: 'सकीना नूरानी', en: 'Sakina Noorani', hi: 'सकीना नूरानी' }
  },
  {
    srNo: 7,
    roleGroup: 'vice-president',
    roleLabel: { mr: 'जिल्हा उपाध्यक्ष', en: 'District Vice President', hi: 'जिला उपाध्यक्ष' },
    name: { mr: 'कपिल म्हात्रे', en: 'Kapil Mhatre', hi: 'कपिल म्हात्रे' }
  },
  {
    srNo: 8,
    roleGroup: 'vice-president',
    roleLabel: { mr: 'जिल्हा उपाध्यक्ष', en: 'District Vice President', hi: 'जिला उपाध्यक्ष' },
    name: { mr: 'देवराज सिंग', en: 'Devraj Singh', hi: 'देवराज सिंह' }
  },
  {
    srNo: 9,
    roleGroup: 'vice-president',
    roleLabel: { mr: 'जिल्हा उपाध्यक्ष', en: 'District Vice President', hi: 'जिला उपाध्यक्ष' },
    name: { mr: 'नारायण मांजरेकर', en: 'Narayan Manjrekar', hi: 'नारायण मांजरेकर' }
  },
  // District General Secretaries (4)
  {
    srNo: 10,
    roleGroup: 'general-secretary',
    roleLabel: { mr: 'जिल्हा सरचिटणीस', en: 'District General Secretary', hi: 'जिला महामंत्री' },
    name: { mr: 'जोगेंद्रप्रसाद चौबे', en: 'Jogendraprasad Chaubey', hi: 'जोगेंद्रप्रसाद चौबे' }
  },
  {
    srNo: 11,
    roleGroup: 'general-secretary',
    roleLabel: { mr: 'जिल्हा सरचिटणीस', en: 'District General Secretary', hi: 'जिला महामंत्री' },
    name: { mr: 'मनोज बारोट', en: 'Manoj Barot', hi: 'मनोज बारोट' }
  },
  {
    srNo: 12,
    roleGroup: 'general-secretary',
    roleLabel: { mr: 'जिल्हा सरचिटणीस', en: 'District General Secretary', hi: 'जिला महामंत्री' },
    name: { mr: 'भूषण किणी', en: 'Bhushan Kini', hi: 'भूषण किनी' }
  },
  {
    srNo: 13,
    roleGroup: 'general-secretary',
    roleLabel: { mr: 'जिल्हा सरचिटणीस', en: 'District General Secretary', hi: 'जिला महामंत्री' },
    name: { mr: 'विजेंद्र कुमार', en: 'Vijendra Kumar', hi: 'विजेंद्र कुमार' }
  },
  // District Secretaries (8)
  {
    srNo: 14,
    roleGroup: 'secretary',
    roleLabel: { mr: 'जिल्हा सचिव', en: 'District Secretary', hi: 'जिला सचिव' },
    name: { mr: 'नंदकुमार महाजन', en: 'Nandkumar Mahajan', hi: 'नंदकुमार महाजन' }
  },
  {
    srNo: 15,
    roleGroup: 'secretary',
    roleLabel: { mr: 'जिल्हा सचिव', en: 'District Secretary', hi: 'जिला सचिव' },
    name: { mr: 'रवी पुरोहित', en: 'Ravi Purohit', hi: 'रवि पुरोहित' }
  },
  {
    srNo: 16,
    roleGroup: 'secretary',
    roleLabel: { mr: 'जिल्हा सचिव', en: 'District Secretary', hi: 'जिला सचिव' },
    name: { mr: 'प्रवीण गावडे', en: 'Pravin Gawade', hi: 'प्रवीण गावड़े' }
  },
  {
    srNo: 17,
    roleGroup: 'secretary',
    roleLabel: { mr: 'जिल्हा सचिव', en: 'District Secretary', hi: 'जिला सचिव' },
    name: { mr: 'हेमलता बाळशी', en: 'Hemlata Balshi', hi: 'हेमलता बालशी' }
  },
  {
    srNo: 18,
    roleGroup: 'secretary',
    roleLabel: { mr: 'जिल्हा सचिव', en: 'District Secretary', hi: 'जिला सचिव' },
    name: { mr: 'कुमारी मोहन', en: 'Kumari Mohan', hi: 'कुमारी मोहन' }
  },
  {
    srNo: 19,
    roleGroup: 'secretary',
    roleLabel: { mr: 'जिल्हा सचिव', en: 'District Secretary', hi: 'जिला सचिव' },
    name: { mr: 'अश्विन सावरकर', en: 'Ashwin Savarkar', hi: 'अश्विन सावरकर' }
  },
  {
    srNo: 20,
    roleGroup: 'secretary',
    roleLabel: { mr: 'जिल्हा सचिव', en: 'District Secretary', hi: 'जिला सचिव' },
    name: { mr: 'कल्पेश नाईक', en: 'Kalpesh Naik', hi: 'कल्पेश नाईक' }
  },
  {
    srNo: 21,
    roleGroup: 'secretary',
    roleLabel: { mr: 'जिल्हा सचिव', en: 'District Secretary', hi: 'जिला सचिव' },
    name: { mr: 'शशिकांत दुबे', en: 'Shashikant Dubey', hi: 'शशिकांत दुबे' }
  },
  // District Treasurer (1)
  {
    srNo: 22,
    roleGroup: 'treasurer',
    roleLabel: { mr: 'जिल्हा कोषाध्यक्ष', en: 'District Treasurer', hi: 'जिला कोषाध्यक्ष' },
    name: { mr: 'जितेंद्र मेहेर', en: 'Jitendra Meher', hi: 'जितेंद्र मेहेर' }
  }
];

export const PALGHAR_DISTRICT_COMMITTEE_SLOTS: {
  role: LocalizedText;
  status: LocalizedText;
}[] = [
  {
    role: { mr: 'जिल्हाध्यक्ष — भरतसिंग राजपूत (संशोधन नोंद)', en: 'District President — Bharatsing Rajput (Research Seed Record)', hi: 'जिला अध्यक्ष — भरतसिंह राजपूत (शोध अभिलेख)' },
    status: { mr: 'पूर्ण नाव व अद्ययावत नियुक्ती स्थिती पडताळणीयोग्य', en: 'Verify exact full name & latest appointment status', hi: 'पूर्ण नाम एवं वर्तमान स्थिति सत्यापन योग्य' }
  },
  {
    role: { mr: 'पालघर जिल्हा उपाध्यक्ष', en: 'Palghar District Vice Presidents', hi: 'पालघर जिला उपाध्यक्ष' },
    status: { mr: 'अप्रकाशित / संपादनीय — अधिकृत पालघर कार्यकारिणी यादी प्रलंबित', en: 'Unpublished / Editable — awaiting confirmed Palghar district roster', hi: 'अप्रकाशित / संपादनीय — अधिकृत पालघर सूची प्रतीक्षित' }
  },
  {
    role: { mr: 'पालघर जिल्हा सरचिटणीस व सचिव', en: 'Palghar District General Secretaries & Secretaries', hi: 'पालघर जिला महामंत्री एवं सचिव' },
    status: { mr: 'अप्रकाशित / संपादनीय — वसई–विरार कार्यकारिणीची नक्कल केलेली नाही', en: 'Unpublished / Editable — strictly independent of Vasai-Virar committee', hi: 'अप्रकाशित / संपादनीय — वसई–विरार कार्यकारिणी से पूर्णतः पृथक' }
  },
  {
    role: { mr: 'पालघर जिल्हा कोषाध्यक्ष व तालुका मंडल अध्यक्ष', en: 'Palghar District Treasurer & Taluka Mandal Presidents', hi: 'पालघर जिला कोषाध्यक्ष एवं तालुका मंडल अध्यक्ष' },
    status: { mr: 'अप्रकाशित / संपादनीय — अधिकृत नियुक्ती पत्र प्रलंबित', en: 'Unpublished / Editable — awaiting verified appointment letters', hi: 'अप्रकाशित / संपादनीय — आधिकारिक नियुक्ति पत्र प्रतीक्षित' }
  }
];

export const PENDING_LOCAL_LEADERS: readonly PendingLocalLeaderRecord[] = [
  { name: 'Dinesh Patil', reportedDesignation: { mr: 'पालघर जिल्हा सचिव (अपुष्ट / अप्रकाशित)', en: 'Palghar District Secretary (Pending Independent Confirmation)', hi: 'पालघर जिला सचिव (स्वतंत्र पुष्टि प्रतीक्षित)' } },
  { name: 'Santosh Shivram Janathe', reportedDesignation: { mr: 'महाराष्ट्र भाजप प्रदेश सचिव (अपुष्ट / अप्रकाशित)', en: 'Maharashtra BJP State Secretary (Pending Independent Confirmation)', hi: 'महाराष्ट्र भाजपा प्रदेश सचिव (स्वतंत्र पुष्टि प्रतीक्षित)' } },
  { name: 'Hemant Mhatre', reportedDesignation: { mr: 'पालघर विभाग संघटन मंत्री (अपुष्ट / अप्रकाशित)', en: 'Palghar Division Organisational Secretary (Pending Independent Confirmation)', hi: 'पालघर संभाग संगठन मंत्री (स्वतंत्र पुष्टि प्रतीक्षित)' } },
  { name: 'Rani Dwivedi Nighot', reportedDesignation: { mr: 'प्रादेशिक प्रभारी (अपुष्ट / अप्रकाशित)', en: 'Regional Prabhari (Pending Independent Confirmation)', hi: 'क्षेत्रीय प्रभारी (स्वतंत्र पुष्टि प्रतीक्षित)' } },
  { name: 'Ketan Gandhi', reportedDesignation: { mr: 'वसई–विरार सोशल मीडिया जिल्हा प्रमुख (अपुष्ट / अप्रकाशित)', en: 'Vasai-Virar Social Media District Head (Pending Independent Confirmation)', hi: 'वसई–विरार सोशल मीडिया जिला प्रमुख (स्वतंत्र पुष्टि प्रतीक्षित)' } },
  { name: 'Vineet Tiwari', reportedDesignation: { mr: 'वसई–विरार युवा मोर्चा जिल्हाध्यक्ष (अपुष्ट / अप्रकाशित)', en: 'Vasai-Virar Yuva Morcha District President (Pending Independent Confirmation)', hi: 'वसई–विरार युवा मोर्चा जिला अध्यक्ष (स्वतंत्र पुष्टि प्रतीक्षित)' } },
  { name: 'Mahendra Patil', reportedDesignation: { mr: 'माजी वसई–विरार जिल्हाध्यक्ष (अपुष्ट / अप्रकाशित)', en: 'Former Vasai-Virar District President (Pending Independent Confirmation)', hi: 'पूर्व वसई–विरार जिला अध्यक्ष (स्वतंत्र पुष्टि प्रतीक्षित)' } }
];

export const BJP_MORCHAS: readonly MorchaOrCellItem[] = [
  {
    id: 'bjym',
    kind: 'morcha',
    status: 'principal-morcha',
    name: { mr: 'भारतीय जनता युवा मोर्चा (युवा मोर्चा)', en: 'Bharatiya Janata Yuva Morcha (BJYM)', hi: 'भारतीय जनता युवा मोर्चा (युवा मोर्चा)' },
    description: { mr: 'युवा संघटन, कौशल्य आणि लोकशाही सहभागासाठी प्रमुख मोर्चा (स्थानिक अध्यक्ष तपशील अधिकृत पुष्टीच्या अधीन).', en: 'Principal youth wing of BJP. Local district president details await confirmed appointment letters.', hi: 'भाजपा की प्रमुख युवा शाखा। स्थानीय अध्यक्ष विवरण आधिकारिक पुष्टि के अधीन।' }
  },
  {
    id: 'mahila-morcha',
    kind: 'morcha',
    status: 'principal-morcha',
    name: { mr: 'भाजप महिला मोर्चा', en: 'BJP Mahila Morcha', hi: 'भाजपा महिला मोर्चा' },
    description: { mr: 'महिला नेतृत्व, सक्षमीकरण व सामाजिक उपक्रम समन्वय (स्थानिक पदाधिकारी यादी संपादनीय टप्प्यात).', en: 'Principal women’s wing of BJP. Local office-bearer rosters remain editable pending confirmation.', hi: 'भाजपा की प्रमुख महिला शाखा। स्थानीय पदाधिकारी सूची सत्यापन प्रतीक्षित।' }
  },
  {
    id: 'kisan-morcha',
    kind: 'morcha',
    status: 'principal-morcha',
    name: { mr: 'भाजप किसान मोर्चा', en: 'BJP Kisan Morcha', hi: 'भाजपा किसान मोर्चा' },
    description: { mr: 'शेतकरी व ग्रामीण कृषी विषयांसाठी प्रमुख मोर्चा.', en: 'Principal farmers’ wing representing agrarian & rural community concerns.', hi: 'किसानों एवं ग्रामीण कृषि विषयों के लिए प्रमुख मोर्चा।' }
  },
  {
    id: 'obc-morcha',
    kind: 'morcha',
    status: 'principal-morcha',
    name: { mr: 'भाजप ओबीसी मोर्चा', en: 'BJP OBC Morcha', hi: 'भाजपा ओबीसी मोर्चा' },
    description: { mr: 'इतर मागासवर्गीय समाजाच्या संघटनात्मक सहभागासाठी प्रमुख मोर्चा.', en: 'Principal organisational wing for Other Backward Classes outreach.', hi: 'अन्य पिछड़ा वर्ग समन्वय हेतु प्रमुख मोर्चा।' }
  },
  {
    id: 'sc-morcha',
    kind: 'morcha',
    status: 'principal-morcha',
    name: { mr: 'भाजप अनुसूचित जाती मोर्चा (SC Morcha)', en: 'BJP Scheduled Caste (SC) Morcha', hi: 'भाजपा अनुसूचित जाति मोर्चा (SC Morcha)' },
    description: { mr: 'अनुसूचित जाती समाजाच्या सामाजिक न्याय व सहभागासाठी प्रमुख मोर्चा.', en: 'Principal wing dedicated to Scheduled Caste community representation.', hi: 'अनुसूचित जाति समुदाय प्रतिनिधित्व हेतु प्रमुख मोर्चा।' }
  },
  {
    id: 'st-morcha',
    kind: 'morcha',
    status: 'principal-morcha',
    name: { mr: 'भाजप अनुसूचित जनजाती मोर्चा (ST Morcha)', en: 'BJP Scheduled Tribe (ST) Morcha', hi: 'भाजपा अनुसूचित जनजाति मोर्चा (ST Morcha)' },
    description: { mr: 'पालघर जिल्ह्यातील आदिवासी समाजाच्या विकास व संघटनात्मक सहभागासाठी प्रमुख मोर्चा.', en: 'Principal wing focused on tribal welfare and Scheduled Tribe representation across Palghar.', hi: 'पालघर जिले में जनजातीय कल्याण एवं प्रतिनिधित्व हेतु प्रमुख मोर्चा।' }
  },
  {
    id: 'minority-morcha',
    kind: 'morcha',
    status: 'principal-morcha',
    name: { mr: 'भाजप अल्पसंख्याक मोर्चा', en: 'BJP Minority Morcha', hi: 'भाजपा अल्पसंख्यक मोर्चा' },
    description: { mr: 'अल्पसंख्याक समाजाशी संवाद व सर्वसमावेशक सहभागासाठी प्रमुख मोर्चा.', en: 'Principal wing for minority community outreach and public participation.', hi: 'अल्पसंख्यक समुदाय संवाद एवं सहभागिता हेतु प्रमुख मोर्चा।' }
  }
];

export const BJP_CELL_CATEGORIES: readonly MorchaOrCellItem[] = [
  { id: 'it-cell', kind: 'cell', status: 'editable-unverified', name: { mr: 'माहिती तंत्रज्ञान प्रकोष्ठ (IT Cell)', en: 'IT Cell', hi: 'आईटी प्रकोष्ठ (IT Cell)' }, description: { mr: 'संपादनीय श्रेणी · स्थानिक सक्रियता अधिकृत पुष्टीनंतरच दर्शवली जाईल.', en: 'Editable category — local activation not declared without district verification.', hi: 'संपादनीय श्रेणी — आधिकारिक पुष्टि के बिना स्थानीय सक्रियता घोषित नहीं।' } },
  { id: 'social-media-cell', kind: 'cell', status: 'editable-unverified', name: { mr: 'सोशल मीडिया प्रकोष्ठ', en: 'Social Media Cell', hi: 'सोशल मीडिया प्रकोष्ठ' }, description: { mr: 'संपादनीय श्रेणी · अधिकृत नियुक्ती पत्रानंतर तपशील प्रकाशित केले जातील.', en: 'Editable category — awaiting confirmed local appointment document.', hi: 'संपादनीय श्रेणी — आधिकारिक नियुक्ति पत्र की प्रतीक्षा।' } },
  { id: 'legal-cell', kind: 'cell', status: 'editable-unverified', name: { mr: 'विधी प्रकोष्ठ (Legal Cell)', en: 'Legal Cell', hi: 'विधि प्रकोष्ठ (Legal Cell)' }, description: { mr: 'संपादनीय श्रेणी · स्थानिक सक्रियता पडताळणी प्रलंबित.', en: 'Editable category — local status pending confirmation.', hi: 'संपादनीय श्रेणी — स्थानीय स्थिति सत्यापन प्रतीक्षित।' } },
  { id: 'medical-cell', kind: 'cell', status: 'editable-unverified', name: { mr: 'वैद्यकीय प्रकोष्ठ (Medical Cell)', en: 'Medical Cell', hi: 'चिकित्सा प्रकोष्ठ (Medical Cell)' }, description: { mr: 'संपादनीय श्रेणी · स्थानिक सक्रियता पडताळणी प्रलंबित.', en: 'Editable category — local status pending confirmation.', hi: 'संपादनीय श्रेणी — स्थानीय स्थिति सत्यापन प्रतीक्षित।' } },
  { id: 'education-cell', kind: 'cell', status: 'editable-unverified', name: { mr: 'शिक्षण प्रकोष्ठ (Education Cell)', en: 'Education Cell', hi: 'शिक्षा प्रकोष्ठ (Education Cell)' }, description: { mr: 'संपादनीय श्रेणी · स्थानिक सक्रियता पडताळणी प्रलंबित.', en: 'Editable category — local status pending confirmation.', hi: 'संपादनीय श्रेणी — स्थानीय स्थिति सत्यापन प्रतीक्षित।' } },
  { id: 'sports-cell', kind: 'cell', status: 'editable-unverified', name: { mr: 'क्रीडा प्रकोष्ठ (Sports Cell)', en: 'Sports Cell', hi: 'खेल प्रकोष्ठ (Sports Cell)' }, description: { mr: 'संपादनीय श्रेणी · स्थानिक सक्रियता पडताळणी प्रलंबित.', en: 'Editable category — local status pending confirmation.', hi: 'संपादनीय श्रेणी — स्थानीय स्थिति सत्यापन प्रतीक्षित।' } },
  { id: 'cultural-cell', kind: 'cell', status: 'editable-unverified', name: { mr: 'सांस्कृतिक प्रकोष्ठ (Cultural Cell)', en: 'Cultural Cell', hi: 'सांस्कृतिक प्रकोष्ठ (Cultural Cell)' }, description: { mr: 'संपादनीय श्रेणी · स्थानिक सक्रियता पडताळणी प्रलंबित.', en: 'Editable category — local status pending confirmation.', hi: 'संपादनीय श्रेणी — स्थानीय स्थिति सत्यापन प्रतीक्षित।' } },
  { id: 'business-trade-cell', kind: 'cell', status: 'editable-unverified', name: { mr: 'व्यापार व उद्योग प्रकोष्ठ', en: 'Business and Trade Cell', hi: 'व्यापार एवं उद्योग प्रकोष्ठ' }, description: { mr: 'संपादनीय श्रेणी · स्थानिक सक्रियता पडताळणी प्रलंबित.', en: 'Editable category — local status pending confirmation.', hi: 'संपादनीय श्रेणी — स्थानीय स्थिति सत्यापन प्रतीक्षित।' } },
  { id: 'labour-cell', kind: 'cell', status: 'editable-unverified', name: { mr: 'कामगार प्रकोष्ठ (Labour Cell)', en: 'Labour Cell', hi: 'श्रमिक प्रकोष्ठ (Labour Cell)' }, description: { mr: 'संपादनीय श्रेणी · स्थानिक सक्रियता पडताळणी प्रलंबित.', en: 'Editable category — local status pending confirmation.', hi: 'संपादनीय श्रेणी — स्थानीय स्थिति सत्यापन प्रतीक्षित।' } },
  { id: 'professional-cell', kind: 'cell', status: 'editable-unverified', name: { mr: 'व्यावसायिक प्रकोष्ठ (Professional Cell)', en: 'Professional Cell', hi: 'व्यावसायिक प्रकोष्ठ (Professional Cell)' }, description: { mr: 'संपादनीय श्रेणी · स्थानिक सक्रियता पडताळणी प्रलंबित.', en: 'Editable category — local status pending confirmation.', hi: 'संपादनीय श्रेणी — स्थानीय स्थिति सत्यापन प्रतीक्षित।' } }
];
