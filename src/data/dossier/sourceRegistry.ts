import { type SourceRecord } from './types';

export const DOSSIER_SOURCES: Record<string, SourceRecord> = {
  'bjp-official': {
    id: 'bjp-official',
    title: 'Bharatiya Janata Party (BJP) — National Official Portal',
    publisher: 'Bharatiya Janata Party',
    url: 'https://www.bjp.org/',
    accessedDate: '2026-12-09',
    category: 'party-account',
    label: {
      mr: 'भाजप अधिकृत राष्ट्रीय संकेतस्थळ (bjp.org)',
      en: 'BJP National Official Website (bjp.org)',
      hi: 'भाजपा आधिकारिक राष्ट्रीय वेबसाइट (bjp.org)'
    }
  },
  'bjp-maharashtra': {
    id: 'bjp-maharashtra',
    title: 'Bharatiya Janata Party — Maharashtra Pradesh Official Portal',
    publisher: 'BJP Maharashtra',
    url: 'https://mahabjp.org/',
    accessedDate: '2026-12-09',
    category: 'party-account',
    label: {
      mr: 'महाराष्ट्र प्रदेश भाजप अधिकृत संकेतस्थळ (mahabjp.org)',
      en: 'BJP Maharashtra Official Portal (mahabjp.org)',
      hi: 'भाजपा महाराष्ट्र आधिकारिक पोर्टल (mahabjp.org)'
    }
  },
  'eci-india': {
    id: 'eci-india',
    title: 'Election Commission of India (ECI) — Official Statutory Portal',
    publisher: 'Election Commission of India',
    url: 'https://www.eci.gov.in/',
    accessedDate: '2026-12-09',
    category: 'election-record',
    label: {
      mr: 'भारत निवडणूक आयोग (ECI)',
      en: 'Election Commission of India (ECI)',
      hi: 'भारत निर्वाचन आयोग (ECI)'
    }
  },
  'eci-results': {
    id: 'eci-results',
    title: 'ECI Official Results Portal — 2024 Lok Sabha & Maharashtra Assembly',
    publisher: 'Election Commission of India',
    url: 'https://results.eci.gov.in/',
    publicationDate: '2024',
    accessedDate: '2026-12-09',
    category: 'election-record',
    label: {
      mr: 'ECI अधिकृत निकाल पोर्टल (२०२४)',
      en: 'ECI Official Election Results Portal (2024)',
      hi: 'ECI आधिकारिक चुनाव परिणाम पोर्टल (2024)'
    }
  },
  'ceo-maharashtra': {
    id: 'ceo-maharashtra',
    title: 'Chief Electoral Officer, Maharashtra — Electoral Records',
    publisher: 'CEO Maharashtra',
    url: 'https://ceo.maharashtra.gov.in/',
    accessedDate: '2026-12-09',
    category: 'election-record',
    label: {
      mr: 'मुख्य निवडणूक अधिकारी, महाराष्ट्र',
      en: 'CEO Maharashtra Official Portal',
      hi: 'मुख्य निर्वाचन अधिकारी, महाराष्ट्र'
    }
  },
  'maha-sec': {
    id: 'maha-sec',
    title: 'Maharashtra State Election Commission — 2026 VVCMC Municipal Results',
    publisher: 'State Election Commission, Maharashtra',
    url: 'https://mahasec.maharashtra.gov.in/',
    publicationDate: '2026-01',
    accessedDate: '2026-12-09',
    category: 'election-record',
    label: {
      mr: 'राज्य निवडणूक आयोग, महाराष्ट्र (VVCMC २०२६)',
      en: 'Maharashtra State Election Commission (VVCMC 2026)',
      hi: 'राज्य निर्वाचन आयोग, महाराष्ट्र (VVCMC 2026)'
    }
  },
  'vvcmc-portal': {
    id: 'vvcmc-portal',
    title: 'Vasai–Virar City Municipal Corporation (VVCMC) Official Portal',
    publisher: 'VVCMC',
    url: 'https://vvcmc.in/',
    accessedDate: '2026-12-09',
    category: 'municipal-record',
    label: {
      mr: 'वसई–विरार शहर महानगरपालिका (VVCMC)',
      en: 'VVCMC Official Municipal Portal',
      hi: 'वसई–विरार शहर महानगरपालिका (VVCMC)'
    }
  },
  'palghar-district': {
    id: 'palghar-district',
    title: 'Palghar District Administration Official Portal',
    publisher: 'Government of Maharashtra — Palghar District',
    url: 'https://palghar.gov.in/',
    accessedDate: '2026-12-09',
    category: 'government-infrastructure',
    label: {
      mr: 'पालघर जिल्हा प्रशासन अधिकृत पोर्टल',
      en: 'Palghar District Official Website',
      hi: 'पालघर जिला प्रशासन आधिकारिक पोर्टल'
    }
  },
  'mmrda-portal': {
    id: 'mmrda-portal',
    title: 'Mumbai Metropolitan Region Development Authority (MMRDA) — Surya Water Project',
    publisher: 'MMRDA, Government of Maharashtra',
    url: 'https://mmrda.maharashtra.gov.in/en/node/3366',
    accessedDate: '2026-12-09',
    category: 'government-infrastructure',
    label: {
      mr: 'MMRDA अधिकृत प्रकल्प पोर्टल (सूर्य पाणी प्रकल्प)',
      en: 'MMRDA Official Portal (Surya Regional Water Supply)',
      hi: 'MMRDA आधिकारिक पोर्टल (सूर्य जल परियोजना)'
    }
  },
  'fpj-naringi-flyover-2026': {
    id: 'fpj-naringi-flyover-2026',
    title: 'Virar Naringi Flyover Opens to Traffic (8 May 2026)',
    publisher: 'Free Press Journal',
    url: 'https://www.freepressjournal.in/mumbai/virars-naringi-flyover-opens-to-traffic-after-years-of-delay-ganesh-naik-calls-it-major-relief-for-commuters',
    publicationDate: '2026-05-08',
    accessedDate: '2026-12-09',
    category: 'press-report',
    label: {
      mr: 'फ्री प्रेस जर्नल — नारिंगी उड्डाणपूल उद्घाटन वृत्त (८ मे २०२६)',
      en: 'Free Press Journal — Naringi Flyover Opening Report (8 May 2026)',
      hi: 'फ्री प्रेस जर्नल — नारिंगी फ्लाईओवर उद्घाटन रिपोर्ट (8 मई 2026)'
    }
  },
  'fpj-mmrda-roads-2025': {
    id: 'fpj-mmrda-roads-2025',
    title: 'MMRDA Begins Inspection of Key Vasai–Virar Roads (December 2025)',
    publisher: 'Free Press Journal',
    url: 'https://www.freepressjournal.in/mumbai/mmrda-begins-inspection-of-key-roads-in-vasai-virar-to-boost-connectivity',
    publicationDate: '2025-12',
    accessedDate: '2026-12-09',
    category: 'press-report',
    label: {
      mr: 'फ्री प्रेस जर्नल — MMRDA वसई–विरार रस्ते पाहणी वृत्त (डिसें २०२५)',
      en: 'Free Press Journal — MMRDA Road Inspection Report (Dec 2025)',
      hi: 'फ्री प्रेस जर्नल — MMRDA सड़क निरीक्षण रिपोर्ट (दिसंबर 2025)'
    }
  },
  'fpj-achole-bkc-hub': {
    id: 'fpj-achole-bkc-hub',
    title: 'Achole–Diwanman Employment District Proposal Forwarded by MMRDA to State',
    publisher: 'Free Press Journal',
    url: 'https://www.freepressjournal.in/mumbai/vasai-virar-may-get-bkc-style-business-hub-in-achole-diwanman-mmrda-sends-proposal-to-state',
    accessedDate: '2026-12-09',
    category: 'press-report',
    label: {
      mr: 'फ्री प्रेस जर्नल — अचोळे–दिवाणमान रोजगार केंद्र प्रस्ताव वृत्त',
      en: 'Free Press Journal — Achole–Diwanman Business Hub Proposal Report',
      hi: 'फ्री प्रेस जर्नल — अचोले–दीवानमान रोजगार केंद्र प्रस्ताव रिपोर्ट'
    }
  },
  'mrvc-portal': {
    id: 'mrvc-portal',
    title: 'Mumbai Railway Vikas Corporation (MRVC) — MUTP III Virar–Dahanu & Borivali–Virar',
    publisher: 'MRVC (Ministry of Railways & Govt. of Maharashtra)',
    url: 'https://mrvc.indianrailways.gov.in/',
    accessedDate: '2026-12-09',
    category: 'government-infrastructure',
    label: {
      mr: 'MRVC अधिकृत रेल्वे विकास पोर्टल (MUTP III)',
      en: 'MRVC Official Portal (Virar–Dahanu & Borivali–Virar)',
      hi: 'MRVC आधिकारिक रेलवे विकास पोर्टल'
    }
  },
  'nhsrcl-portal': {
    id: 'nhsrcl-portal',
    title: 'National High Speed Rail Corporation Limited (NHSRCL) — Mumbai–Ahmedabad HSR',
    publisher: 'NHSRCL',
    url: 'https://www.nhsrcl.in/',
    accessedDate: '2026-12-09',
    category: 'government-infrastructure',
    label: {
      mr: 'NHSRCL मुंबई–अहमदाबाद हाय-स्पीड रेल्वे प्रकल्प',
      en: 'NHSRCL Official Portal (Mumbai–Ahmedabad HSR)',
      hi: 'NHSRCL मुंबई–अहमदाबाद हाई-स्पीड रेल परियोजना'
    }
  },
  'loksabha-sansad': {
    id: 'loksabha-sansad',
    title: 'Lok Sabha / Sansad Digital Portal — 22-Palghar (ST) MP Record',
    publisher: 'Parliament of India',
    url: 'https://sansad.in/ls',
    accessedDate: '2026-12-09',
    category: 'legislative-tracker',
    label: {
      mr: 'लोकसभा संसद पोर्टल (२२-पालघर)',
      en: 'Lok Sabha Official Member Portal (sansad.in/ls)',
      hi: 'लोकसभा संसद पोर्टल (sansad.in/ls)'
    }
  },
  'maharashtra-gov': {
    id: 'maharashtra-gov',
    title: 'Government of Maharashtra Official State Portal',
    publisher: 'Government of Maharashtra',
    url: 'https://www.maharashtra.gov.in/',
    accessedDate: '2026-12-09',
    category: 'government-infrastructure',
    label: {
      mr: 'महाराष्ट्र शासन अधिकृत संकेतस्थळ',
      en: 'Government of Maharashtra Portal',
      hi: 'महाराष्ट्र शासन आधिकारिक पोर्टल'
    }
  },
  'myscheme-gov': {
    id: 'myscheme-gov',
    title: 'myScheme — National Government Welfare Schemes Discovery Portal',
    publisher: 'Government of India (MeitY / NIC)',
    url: 'https://www.myscheme.gov.in/',
    accessedDate: '2026-12-09',
    category: 'government-infrastructure',
    label: {
      mr: 'myScheme भारत शासन कल्याणकारी योजना पोर्टल',
      en: 'myScheme — National Government Schemes Portal',
      hi: 'myScheme — भारत सरकार कल्याणकारी योजना पोर्टल'
    }
  },
  'aaplesarkar-gov': {
    id: 'aaplesarkar-gov',
    title: 'Aaple Sarkar — Government of Maharashtra Citizen Services & DBT',
    publisher: 'Government of Maharashtra',
    url: 'https://aaplesarkar.mahaonline.gov.in/',
    accessedDate: '2026-12-09',
    category: 'government-infrastructure',
    label: {
      mr: 'आपले सरकार — महाराष्ट्र शासन नागरिक सेवा पोर्टल',
      en: 'Aaple Sarkar — Maharashtra Citizen Services Portal',
      hi: 'आपले सरकार — महाराष्ट्र नागरिक सेवा पोर्टल'
    }
  },
  'prahaar-vv-committee-2025': {
    id: 'prahaar-vv-committee-2025',
    title: 'Vasai–Virar BJP District Executive Committee Announcement (13 August 2025)',
    publisher: 'Prahaar Regional News Report',
    url: 'https://www.prahaar.in/2025/08/13/vasai-virar-district-executive-announced/',
    publicationDate: '2025-08-13',
    accessedDate: '2026-12-09',
    category: 'press-report',
    label: {
      mr: 'प्रहार वृत्त संदर्भ (१३ ऑगस्ट २०२५ — वसई-विरार कार्यकारिणी)',
      en: 'Prahaar News Report (13 Aug 2025 — Vasai-Virar Committee)',
      hi: 'प्रहार समाचार संदर्भ (13 अगस्त 2025 — वसई-विरार कार्यकारिणी)'
    }
  },
  'sneha-dube-official': {
    id: 'sneha-dube-official',
    title: 'Adv. Sneha Dube Pandit — Public MLA Website & Jansampark Office Record',
    publisher: 'snehadubepandit.in',
    url: 'https://snehadubepandit.in/',
    publicationDate: '2025-06-16',
    accessedDate: '2026-12-09',
    category: 'leader-biography',
    label: {
      mr: 'अ‍ॅड. स्नेहा दुबे पंडित अधिकृत सार्वजनिक संकेतस्थळ',
      en: 'Adv. Sneha Dube Pandit Public Website',
      hi: 'अ‍ॅड. स्नेहा दुबे पंडित सार्वजनिक वेबसाइट'
    }
  },
  'bjp-library': {
    id: 'bjp-library',
    title: 'BJP Digital Library — Party Constitution, History & Reference Archives',
    publisher: 'Bharatiya Janata Party',
    url: 'https://library.bjp.org/',
    accessedDate: '2026-12-09',
    category: 'party-account',
    label: {
      mr: 'भाजप डिजिटल ग्रंथालय (library.bjp.org)',
      en: 'BJP Digital Library (library.bjp.org)',
      hi: 'भाजपा डिजिटल पुस्तकालय (library.bjp.org)'
    }
  },
  'pib-gov': {
    id: 'pib-gov',
    title: 'Press Information Bureau (PIB) — Government of India Official Releases',
    publisher: 'Government of India',
    url: 'https://www.pib.gov.in/',
    accessedDate: '2026-12-09',
    category: 'government-infrastructure',
    label: {
      mr: 'प्रेस इन्फॉर्मेशन ब्युरो (PIB भारत सरकार)',
      en: 'Press Information Bureau (PIB India)',
      hi: 'प्रेस इन्फॉर्मेशन ब्यूरो (PIB भारत सरकार)'
    }
  },
  'zp-palghar': {
    id: 'zp-palghar',
    title: 'Zilla Parishad Palghar — Official Rural District Administration Portal',
    publisher: 'Zilla Parishad Palghar',
    url: 'https://www.zppalghar.gov.in/',
    accessedDate: '2026-12-09',
    category: 'municipal-record',
    label: {
      mr: 'जिल्हा परिषद पालघर अधिकृत पोर्टल',
      en: 'Zilla Parishad Palghar Official Portal',
      hi: 'जिला परिषद पालघर आधिकारिक पोर्टल'
    }
  }
};

export const DOSSIER_SOURCE_LIST: SourceRecord[] = Object.values(DOSSIER_SOURCES);

export function getSourcesByIds(ids: string[]): SourceRecord[] {
  return ids.map((id) => DOSSIER_SOURCES[id]).filter((s): s is SourceRecord => Boolean(s));
}
