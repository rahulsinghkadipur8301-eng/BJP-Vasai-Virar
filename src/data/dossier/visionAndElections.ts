import { type ElectionRecordItem, type FutureProposalItem, type LocalizedText } from './types';

export interface RegionalVisionTopic {
  id: string;
  order: number;
  title: LocalizedText;
  focusNote: LocalizedText;
  relevantAuthorities: LocalizedText;
}

export interface VvcmcPartySeatRow {
  party: string;
  partyLocalized: LocalizedText;
  seats: number;
  seatSharePct: number;
  color: string;
}

export interface PalgharAssembly2024Row {
  constituencyNumber: number;
  constituencyName: LocalizedText;
  reservation: 'General' | 'ST';
  electedMla: LocalizedText;
  party: string;
  partyColor: string;
  isBjp: boolean;
  seedVotes?: string;
  seedMargin?: string;
}

export const VVCMC_2026_RESULT_SUMMARY = {
  electionDate: 'January 2026',
  totalElectoralWards: 29,
  totalMunicipalSeats: 115,
  majorityThreshold: 58,
  bjpSeats: 43,
  bjpSeatSharePct: 37.39,
  bjpGroupLeader: {
    mr: 'अशोक गजानन शेळके (जानेवारी २०२६ घोषणा · पुष्टीच्या अधीन)',
    en: 'Ashok Gajanan Shelke (Announced Jan 2026 · subject to confirmation)',
    hi: 'अशोक गजानन शेलके (जनवरी 2026 घोषणा · पुष्टि के अधीन)'
  },
  sourceNote: {
    mr: 'संशोधन बीज आकडेवारी — अंतिम प्रमाणित प्रभागनिहाय निकालांसाठी महाराष्ट्र राज्य निवडणूक आयोग (mahasec.maharashtra.gov.in) व VVCMC पोर्टलशी पडताळणी करावी. इतर राजकीय पक्षांची नावे केवळ अचूक निवडणूक अभिलेखासाठी कायम ठेवली आहेत.',
    en: 'Research seed dataset — verify against final Maharashtra State Election Commission (mahasec.maharashtra.gov.in) certified results. Other parties’ names are retained strictly for factual historical election accuracy.',
    hi: 'शोध अभिलेख — अंतिम प्रमाणित परिणामों के लिए महाराष्ट्र राज्य निर्वाचन आयोग (mahasec.maharashtra.gov.in) से सत्यापन करें। अन्य राजनीतिक दलों के नाम केवल तथ्यात्मक चुनाव अभिलेख हेतु रखे गए हैं।'
  },
  partyBreakdown: [
    {
      party: 'Bahujan Vikas Aaghadi',
      partyLocalized: { mr: 'बहुजन विकास आघाडी', en: 'Bahujan Vikas Aaghadi', hi: 'बहुजन विकास आघाडी' },
      seats: 70,
      seatSharePct: 60.87,
      color: '#475569'
    },
    {
      party: 'Bharatiya Janata Party',
      partyLocalized: { mr: 'भारतीय जनता पक्ष (भाजप)', en: 'Bharatiya Janata Party (BJP)', hi: 'भारतीय जनता पार्टी (भाजपा)' },
      seats: 43,
      seatSharePct: 37.39,
      color: '#FF6B00'
    },
    {
      party: 'Shiv Sena',
      partyLocalized: { mr: 'शिवसेना', en: 'Shiv Sena', hi: 'शिवसेना' },
      seats: 1,
      seatSharePct: 0.87,
      color: '#D4A000'
    },
    {
      party: 'Indian National Congress',
      partyLocalized: { mr: 'भारतीय राष्ट्रीय काँग्रेस', en: 'Indian National Congress', hi: 'भारतीय राष्ट्रीय कांग्रेस' },
      seats: 1,
      seatSharePct: 0.87,
      color: '#138808'
    }
  ] as VvcmcPartySeatRow[],
  sourceIds: ['maha-sec', 'vvcmc-portal']
};

export const PALGHAR_LS_2024_SUMMARY = {
  year: 2024,
  monthLabel: 'June 2024',
  constituencyNumber: 22,
  constituencyName: {
    mr: '२२ — पालघर (अनुसूचित जमाती) लोकसभा मतदारसंघ',
    en: '22 — Palghar (ST) Lok Sabha Constituency',
    hi: '22 — पालघर (अनुसूचित जनजाति) लोकसभा क्षेत्र'
  },
  parliament: '18th Lok Sabha',
  electedCandidate: {
    mr: 'डॉ. हेमंत विष्णू सावरा',
    en: 'Dr. Hemant Vishnu Savara',
    hi: 'डॉ. हेमंत विष्णु सावरा'
  },
  party: 'BJP',
  seedVotes: 601244,
  seedVotesFormatted: '6,01,244',
  seedVoteSharePct: 43.69,
  seedVictoryMargin: 183306,
  seedVictoryMarginFormatted: '1,83,306',
  sourceIds: ['eci-results', 'loksabha-sansad', 'palghar-district']
};

export const PALGHAR_ASSEMBLY_2024_RESULTS: PalgharAssembly2024Row[] = [
  {
    constituencyNumber: 128,
    constituencyName: { mr: 'डहाणू (अ.ज.)', en: 'Dahanu (ST)', hi: 'डहाणू (अ.ज.)' },
    reservation: 'ST',
    electedMla: { mr: 'विनोद निकोले', en: 'Vinod Nikole', hi: 'विनोद निकोले' },
    party: 'CPI(M)',
    partyColor: '#DC2626',
    isBjp: false
  },
  {
    constituencyNumber: 129,
    constituencyName: { mr: 'विक्रमगड (अ.ज.)', en: 'Vikramgad (ST)', hi: 'विक्रमगढ़ (अ.ज.)' },
    reservation: 'ST',
    electedMla: { mr: 'हरिश्चंद्र सखाराम भोये', en: 'Harishchandra Sakharam Bhoye', hi: 'हरिश्चंद्र सखाराम भोये' },
    party: 'BJP',
    partyColor: '#FF6B00',
    isBjp: true,
    seedVotes: '1,14,514',
    seedMargin: '41,408'
  },
  {
    constituencyNumber: 130,
    constituencyName: { mr: 'पालघर (अ.ज.)', en: 'Palghar (ST)', hi: 'पालघर (अ.ज.)' },
    reservation: 'ST',
    electedMla: { mr: 'राजेंद्र गावित', en: 'Rajendra Gavit', hi: 'राजेंद्र गावित' },
    party: 'Shiv Sena',
    partyColor: '#D4A000',
    isBjp: false
  },
  {
    constituencyNumber: 131,
    constituencyName: { mr: 'बोईसर (अ.ज.)', en: 'Boisar (ST)', hi: 'बोईसर (अ.ज.)' },
    reservation: 'ST',
    electedMla: { mr: 'विलास तरे', en: 'Vilas Tare', hi: 'विलास तरे' },
    party: 'Shiv Sena',
    partyColor: '#D4A000',
    isBjp: false
  },
  {
    constituencyNumber: 132,
    constituencyName: { mr: 'नालासोपारा', en: 'Nalasopara', hi: 'नालासोपारा' },
    reservation: 'General',
    electedMla: { mr: 'राजन बाळकृष्ण नाईक', en: 'Rajan Balkrishna Naik', hi: 'राजन बालकृष्ण नाईक' },
    party: 'BJP',
    partyColor: '#FF6B00',
    isBjp: true,
    seedVotes: '1,65,113',
    seedMargin: '36,875'
  },
  {
    constituencyNumber: 133,
    constituencyName: { mr: 'वसई', en: 'Vasai', hi: 'वसई' },
    reservation: 'General',
    electedMla: { mr: 'अ‍ॅड. स्नेहा दुबे पंडित', en: 'Adv. Sneha Dube Pandit', hi: 'एडवोकेट स्नेहा दुबे पंडित' },
    party: 'BJP',
    partyColor: '#FF6B00',
    isBjp: true,
    seedVotes: '77,553',
    seedMargin: '3,153'
  }
];

/** Preserved export shape for legacy references; strictly neutral pending official Sankalp Patra */
export const VVCMC_BUDGET_2026_27 = {
  financialYear: 'Pending Authorised District Sankalp Patra',
  reportedDate: 'Editable Placeholder',
  totalBudgetCrore: 0,
  constructionAllocationCrore: 0,
  totalLabel: {
    mr: 'अधिकृत जिल्हा संकल्प पत्र प्रलंबित',
    en: 'Authorised District Sankalp Patra Pending',
    hi: 'आधिकारिक जिला संकल्प पत्र प्रतीक्षित'
  },
  constructionLabel: {
    mr: 'अधिकृत पक्ष दस्तऐवज प्राप्त होईपर्यंत कोणतीही काल्पनिक आश्वासने किंवा अर्थसंकल्पीय लक्ष्ये तयार केलेली नाहीत',
    en: 'No invented political promises, budgets or delivery targets are displayed until an official Sankalp Patra is supplied',
    hi: 'आधिकारिक संकल्प पत्र प्राप्त होने तक कोई काल्पनिक वादा, बजट या लक्ष्य प्रदर्शित नहीं किया गया है'
  },
  sourceNote: {
    mr: 'स्थानिक भाजप जिल्हा संकल्प पत्र प्राप्त झाल्यावर येथे अधिकृत दस्तऐवज व मुद्दे अद्ययावत केले जातील. सध्या या पृष्ठावर वसई–विरार–पालघरमधील १८ तथ्यात्मक प्रादेशिक विकास नियोजन विषय मांडले आहेत.',
    en: 'Until an authorised local BJP Sankalp Patra is provided, this Vision Information page presents 18 factual regional development and planning topics across Vasai–Virar and Palghar district without fabricating commitments or budgets.',
    hi: 'अधिकृत स्थानीय भाजपा संकल्प पत्र उपलब्ध होने तक इस पृष्ठ पर वसई–विरार–पालघर के 18 तथ्यात्मक क्षेत्रीय नियोजन विषय बिना किसी काल्पनिक वादे या बजट के प्रस्तुत हैं।'
  },
  sourceIds: ['palghar-district', 'vvcmc-portal']
};

export const REGIONAL_VISION_TOPICS_18: RegionalVisionTopic[] = [
  {
    id: 'transport-rail',
    order: 1,
    title: { mr: '१. वाहतूक व रेल्वे जोडणी', en: '1. Transportation & Railway Connectivity', hi: '1. परिवहन एवं रेलवे संपर्क' },
    focusNote: { mr: 'विरार–डहाणू चौपदरीकरण, बोरिवली–विरार ५ वी व ६ वी मार्गिका, बुलेट ट्रेन स्थानके व पूर्व-पश्चिम रस्ते समन्वय.', en: 'Virar–Dahanu quadrupling (MRVC), Borivali–Virar 5th & 6th lines, HSR stations (Virar & Boisar) and arterial road links.', hi: 'विरार–डहाणू चौहरीकरण, बोरिवली–विरार 5वीं व 6ठी लाइन, बुलेट ट्रेन स्टेशन और पूर्व-पश्चिम संपर्क।' },
    relevantAuthorities: { mr: 'MRVC, NHSRCL, भारतीय रेल्वे, MMRDA, VVCMC', en: 'MRVC, NHSRCL, Indian Railways, MMRDA, VVCMC', hi: 'MRVC, NHSRCL, भारतीय रेलवे, MMRDA, VVCMC' }
  },
  {
    id: 'drinking-water',
    order: 2,
    title: { mr: '२. पिण्याचा पाणीपुरवठा', en: '2. Drinking Water Supply', hi: '2. पेयजल आपूर्ति' },
    focusNote: { mr: 'सूर्य प्रादेशिक पाणीपुरवठा वितरण, अमृत २.० व ग्रामीण जल जीवन मिशन अंतर्गत शाश्वत पेयजल नियोजन.', en: 'Regional bulk water distribution under Surya scheme, AMRUT 2.0 urban networks, and rural Jal Jeevan Mission coverage.', hi: 'सूर्य क्षेत्रीय जल योजना वितरण, अमृत 2.0 और ग्रामीण जल जीवन मिशन नियोजन।' },
    relevantAuthorities: { mr: 'MMRDA, VVCMC, जिल्हा परिषद पालघर', en: 'MMRDA, VVCMC, Zilla Parishad Palghar', hi: 'MMRDA, VVCMC, जिला परिषद पालघर' }
  },
  {
    id: 'healthcare-infra',
    order: 3,
    title: { mr: '३. आरोग्य पायाभूत सुविधा', en: '3. Healthcare Infrastructure', hi: '3. स्वास्थ्य अवसंरचना' },
    focusNote: { mr: 'शासकीय व महापालिका रुग्णालये, प्राथमिक आरोग्य केंद्रे, आयुष्मान भारत पीएम-जेएवाय समन्वय.', en: 'Public district/municipal hospitals, primary health centres across urban and tribal talukas, and Ayushman Bharat PM-JAY access.', hi: 'सरकारी व नगर निगम अस्पताल, प्राथमिक स्वास्थ्य केंद्र और आयुष्मान भारत समन्वय।' },
    relevantAuthorities: { mr: 'महाराष्ट्र आरोग्य विभाग, VVCMC, पालघर जिल्हा प्रशासन', en: 'Maharashtra Health Dept, VVCMC, Palghar District', hi: 'महाराष्ट्र स्वास्थ्य विभाग, VVCMC, पालघर प्रशासन' }
  },
  {
    id: 'education-planning',
    order: 4,
    title: { mr: '४. शिक्षण सुविधा', en: '4. Education', hi: '4. शिक्षा' },
    focusNote: { mr: 'शालेय, आश्रमशाळा, उच्च माध्यमिक, तांत्रिक व महाविद्यालयीन शिक्षणाची गुणवत्ता व उपलब्धता.', en: 'Access to primary, secondary, tribal ashram schools, higher education, and technical institutions across 8 talukas.', hi: 'प्राथमिक, माध्यमिक, जनजातीय आश्रम शाला, उच्च एवं तकनीकी शिक्षा की उपलब्धता।' },
    relevantAuthorities: { mr: 'महाराष्ट्र शिक्षण विभाग, जिल्हा परिषद पालघर, VVCMC', en: 'Maharashtra Education Dept, ZP Palghar, VVCMC', hi: 'महाराष्ट्र शिक्षा विभाग, जिला परिषद पालघर, VVCMC' }
  },
  {
    id: 'employment-skills',
    order: 5,
    title: { mr: '५. रोजगार व कौशल्य विकास', en: '5. Employment & Skill Development', hi: '5. रोजगार एवं कौशल विकास' },
    focusNote: { mr: 'स्किल इंडिया, पीएम विश्वकर्मा, एमएसएमई व औद्योगिक प्रशिक्षणाद्वारे स्थानिक रोजगार संधी.', en: 'Youth vocational training via Skill India, PM Vishwakarma, industrial apprenticeships and local MSME linkages.', hi: 'स्किल इंडिया, पीएम विश्वकर्मा और औद्योगिक प्रशिक्षण के माध्यम से स्थानीय रोजगार अवसर।' },
    relevantAuthorities: { mr: 'कौशल्य विकास विभाग, MSDE, उद्योग विभाग', en: 'MSDE, Skill India, Maharashtra Industries Dept', hi: 'कौशल विकास मंत्रालय, महाराष्ट्र उद्योग विभाग' }
  },
  {
    id: 'womens-safety',
    order: 6,
    title: { mr: '६. महिला सुरक्षा व कल्याण', en: '6. Women’s Safety', hi: '6. महिला सुरक्षा एवं कल्याण' },
    focusNote: { mr: 'सार्वजनिक प्रकाश व्यवस्था, प्रवासी सुरक्षा, आपत्कालीन ११२ प्रतिसाद आणि शासकीय कल्याणकारी योजना माहिती.', en: 'Public lighting, commuter safety around railway stations, Emergency 112 response, and state welfare scheme awareness.', hi: 'सार्वजनिक प्रकाश व्यवस्था, यात्री सुरक्षा, आपातकालीन 112 सेवा और राज्य कल्याणकारी योजनाएं।' },
    relevantAuthorities: { mr: 'मीरा-भाईंदर वसई-विरार पोलीस, पालघर पोलीस, महिला व बाल विकास', en: 'MBVV Police, Palghar Police, Women & Child Development Dept', hi: 'एमबीवीवी पुलिस, पालघर पुलिस, महिला एवं बाल विकास विभाग' }
  },
  {
    id: 'urban-planning',
    order: 7,
    title: { mr: '७. नियोजित शहरी विकास', en: '7. Urban Planning', hi: '7. शहरी नियोजन' },
    focusNote: { mr: 'वेगाने वाढणाऱ्या वसई–विरार महानगर क्षेत्रासाठी विकास आराखडा, खुल्या जागा व नागरी सेवा विस्तार.', en: 'Structured development planning, open civic spaces, and utility capacity for rapid suburban growth in VVCMC.', hi: 'वसई–विरार महानगर क्षेत्र में विकास योजना, खुले स्थान और नागरिक सेवाओं का विस्तार।' },
    relevantAuthorities: { mr: 'VVCMC नगररचना विभाग, MMRDA, महाराष्ट्र नगरविकास विभाग', en: 'VVCMC Town Planning, MMRDA, Maharashtra Urban Development', hi: 'VVCMC नगर नियोजन, MMRDA, नगर विकास विभाग' }
  },
  {
    id: 'rural-development',
    order: 8,
    title: { mr: '८. ग्रामीण विकास', en: '8. Rural Development', hi: '8. ग्रामीण विकास' },
    focusNote: { mr: 'पालघर जिल्ह्यातील ग्रामीण रस्ते, ग्रामपंचायत सेवा, कृषी बाजार जोडणी व वीजपुरवठा सुधारणा.', en: 'Rural roads, gram panchayat infrastructure, agricultural market linkages, and reliable rural utilities across Palghar.', hi: 'ग्रामीण सड़कें, ग्राम पंचायत अवसंरचना, कृषि बाजार संपर्क एवं ग्रामीण विद्युत सुधार।' },
    relevantAuthorities: { mr: 'जिल्हा परिषद पालघर, महाराष्ट्र ग्रामविकास विभाग', en: 'Zilla Parishad Palghar, Rural Development Dept', hi: 'जिला परिषद पालघर, ग्राम विकास विभाग' }
  },
  {
    id: 'tribal-welfare',
    order: 9,
    title: { mr: '९. आदिवासी कल्याण', en: '9. Tribal Welfare', hi: '9. जनजातीय कल्याण' },
    focusNote: { mr: 'डहाणू, तलासरी, विक्रमगड, जव्हार, मोखाडा व वाडा तालुक्यांतील आदिवासी समाजासाठी पोषण, शिक्षण व उपजीविका समन्वय.', en: 'Nutrition, healthcare, education, and livelihood infrastructure across Palghar’s Scheduled Tribe talukas.', hi: 'डहाणू, तलासरी, विक्रमगढ़, जव्हार, मोखाडा और वाडा के जनजातीय क्षेत्रों में कल्याण समन्वय।' },
    relevantAuthorities: { mr: 'आदिवासी विकास विभाग, एकात्मिक आदिवासी विकास प्रकल्प (ITDP)', en: 'Tribal Development Dept, ITDP Dahanu & Jawhar', hi: 'जनजातीय विकास विभाग, ITDP डहाणू एवं जव्हार' }
  },
  {
    id: 'industrial-development',
    order: 10,
    title: { mr: '१०. औद्योगिक विकास', en: '10. Industrial Development', hi: '10. औद्योगिक विकास' },
    focusNote: { mr: 'बोईसर–तारापूर MIDC, वसई पूर्व MSME पट्टा आणि सागरी-लॉजिस्टिक्स औद्योगिक समन्वय.', en: 'Industrial infrastructure across Boisar–Tarapur MIDC, Vasai East MSME clusters, and regional logistics corridors.', hi: 'बोईसर–तारापुर MIDC, वसई पूर्व MSME क्षेत्र और क्षेत्रीय लॉजिस्टिक्स गलियारा।' },
    relevantAuthorities: { mr: 'MIDC, महाराष्ट्र उद्योग विभाग, केंद्रीय वाणिज्य मंत्रालय', en: 'MIDC, Maharashtra Industries Dept', hi: 'MIDC, महाराष्ट्र उद्योग विभाग' }
  },
  {
    id: 'environmental-conservation',
    order: 11,
    title: { mr: '११. पर्यावरण संवर्धन', en: '11. Environmental Conservation', hi: '11. पर्यावरण संरक्षण' },
    focusNote: { mr: 'तुंगारेश्वर वन्यजीव अभयारण्य, वसई हरितपट्टा, कांदळवन व किनारपट्टी परिसंस्था संरक्षण.', en: 'Protection of Tungareshwar Wildlife Sanctuary, Vasai green belt, mangroves, wetlands, and coastal biodiversity.', hi: 'तुंगारेश्वर वन्यजीव अभयारण्य, वसई हरित क्षेत्र, मैंग्रोव और तटीय पारिस्थितिकी संरक्षण।' },
    relevantAuthorities: { mr: 'महाराष्ट्र वन विभाग, MPCB, किनारपट्टी व्यवस्थापन प्राधिकरण', en: 'Maharashtra Forest Dept, MPCB, MCZMA', hi: 'महाराष्ट्र वन विभाग, MPCB, तटीय प्रबंधन प्राधिकरण' }
  },
  {
    id: 'public-sports',
    order: 12,
    title: { mr: '१२. सार्वजनिक क्रीडा सुविधा', en: '12. Public Sports Facilities', hi: '12. सार्वजनिक खेल सुविधाएं' },
    focusNote: { mr: 'महापालिका व तालुका स्तरावरील क्रीडांगणे, व्यायामशाळा व युवा खेळाडूंसाठी प्रशिक्षण सुविधा.', en: 'Accessible municipal and taluka sports grounds, athletics facilities, and youth coaching support.', hi: 'नगर निगम और तालुका स्तर पर खेल मैदान तथा युवा प्रशिक्षण सुविधाएं।' },
    relevantAuthorities: { mr: 'VVCMC क्रीडा विभाग, महाराष्ट्र क्रीडा व युवक सेवा संचालनालय', en: 'VVCMC Sports Dept, Maharashtra Sports Directorate', hi: 'VVCMC खेल विभाग, महाराष्ट्र खेल निदेशालय' }
  },
  {
    id: 'tourism-heritage',
    order: 13,
    title: { mr: '१३. पर्यटन व ऐतिहासिक वारसा', en: '13. Tourism & Heritage', hi: '13. पर्यटन एवं विरासत' },
    focusNote: { mr: 'किल्ले वसई, अर्नाळा, शिरगाव, केळवे किल्ले, सोपारा स्तूप, समुद्रकिनारे, जीवदानी व जव्हार पर्यटन सुविधा.', en: 'Preservation and visitor infrastructure for Vasai, Arnala, Shirgaon & Kelva forts, Sopara Stupa, beaches, temples, and Jawhar.', hi: 'वसई, अर्नाला, केलवा किले, सोपारा स्तूप, समुद्र तट और जव्हार पर्यटन संरक्षण।' },
    relevantAuthorities: { mr: 'ASI, MTDC, महाराष्ट्र पर्यटन संचालनालय, पालघर प्रशासन', en: 'ASI, MTDC, Maharashtra Tourism, Palghar District', hi: 'ASI, MTDC, महाराष्ट्र पर्यटन, पालघर प्रशासन' }
  },
  {
    id: 'waste-management',
    order: 14,
    title: { mr: '१४. घनकचरा व्यवस्थापन', en: '14. Waste Management', hi: '14. अपशिष्ट प्रबंधन' },
    focusNote: { mr: 'ओला-सुका कचरा विलगीकरण, वैज्ञानिक प्रक्रिया केंद्र व स्वच्छ भारत अभियान समन्वय.', en: 'Source segregation, scientific solid-waste processing, and Swachh Bharat Mission urban/rural hygiene systems.', hi: 'कचरा पृथक्करण, वैज्ञानिक प्रसंस्करण एवं स्वच्छ भारत मिशन समन्वय।' },
    relevantAuthorities: { mr: 'VVCMC स्वच्छता विभाग, जिल्हा परिषद पालघर', en: 'VVCMC Sanitation Dept, Zilla Parishad Palghar', hi: 'VVCMC स्वच्छता विभाग, जिला परिषद पालघर' }
  },
  {
    id: 'public-safety',
    order: 15,
    title: { mr: '१५. सार्वजनिक सुरक्षा', en: '15. Public Safety', hi: '15. सार्वजनिक सुरक्षा' },
    focusNote: { mr: 'वाहतूक नियंत्रण, सीसीटीव्ही देखरेख, अग्निसुरक्षा व नागरी सुरक्षा जनजागृती.', en: 'Traffic management, CCTV monitoring, municipal fire services, and emergency preparedness.', hi: 'यातायात प्रबंधन, सीसीटीवी निगरानी, अग्निशमन और नागरिक सुरक्षा।' },
    relevantAuthorities: { mr: 'MBVV पोलीस, पालघर पोलीस, VVCMC अग्निशमन दल', en: 'MBVV Police, Palghar Police, VVCMC Fire Brigade', hi: 'MBVV पुलिस, पालघर पुलिस, VVCMC अग्निशमन' }
  },
  {
    id: 'disaster-management',
    order: 16,
    title: { mr: '१६. आपत्ती व्यवस्थापन', en: '16. Disaster Management', hi: '16. आपदा प्रबंधन' },
    focusNote: { mr: 'पावसाळी आपत्ती नियंत्रण कक्ष (०२५०-२३३४५४६/४७), किनारी चक्रीवादळ सज्जता व जलद मदत समन्वय.', en: 'Monsoon control rooms (VVCMC 0250-2334546/47), coastal cyclone preparedness, and district rapid-response coordination.', hi: 'मानसून नियंत्रण कक्ष (0250-2334546/47), तटीय चक्रवात तैयारी और त्वरित राहत समन्वय।' },
    relevantAuthorities: { mr: 'पालघर जिल्हा आपत्ती व्यवस्थापन प्राधिकरण, VVCMC, NDRF', en: 'Palghar DDMA, VVCMC Disaster Control, NDRF', hi: 'पालघर आपदा प्रबंधन प्राधिकरण, VVCMC, NDRF' }
  },
  {
    id: 'digital-public-services',
    order: 17,
    title: { mr: '१७. डिजिटल नागरिक सेवा', en: '17. Digital Public Services', hi: '17. डिजिटल नागरिक सेवाएं' },
    focusNote: { mr: 'आपले सरकार, महाडीबीटी, VVCMC व्हॉट्सअ‍ॅप चॅटबॉट व पारदर्शक ऑनलाइन तक्रार निवारण.', en: 'Aaple Sarkar, MahaDBT, VVCMC digital citizen services, and accessible e-governance centres.', hi: 'आपले सरकार, महाडीबीटी, VVCMC डिजिटल सेवाएं एवं पारदर्शी ऑनलाइन निवारण।' },
    relevantAuthorities: { mr: 'महाराष्ट्र आयटी महामंडळ, NIC, VVCMC', en: 'MahaIT, NIC, VVCMC', hi: 'महाआईटी, NIC, VVCMC' }
  },
  {
    id: 'flood-management',
    order: 18,
    title: { mr: '१८. पावसाळी पूर व्यवस्थापन', en: '18. Flood Management', hi: '18. बाढ़ प्रबंधन' },
    focusNote: { mr: 'सखल भागांतील पावसाळी पाण्याचा निचरा, भूमिगत मलनिस्सारण, नाले व भरती-ओहोटी समन्वय.', en: 'Stormwater drainage upgrades, desilting oversight, tidal-outfall planning, and monsoon flood resilience in low-lying belts.', hi: 'निचले क्षेत्रों में वर्षा जल निकासी, भूमिगत सीवरेज और मानसून जलभराव प्रबंधन।' },
    relevantAuthorities: { mr: 'VVCMC, महाराष्ट्र नगरविकास विभाग, जलसंपदा विभाग', en: 'VVCMC, Maharashtra Urban Development & Water Resources', hi: 'VVCMC, नगर विकास एवं जल संसाधन विभाग' }
  }
];

/** Compatible array used by VisionView for visual regional planning cards */
export const FUTURE_PROPOSALS: FutureProposalItem[] = [
  {
    id: 'planning-rail-mobility',
    pillar: 'transport',
    pillarLabel: { mr: 'वाहतूक व रेल्वे', en: 'Transport & Rail', hi: 'परिवहन एवं रेल' },
    title: {
      mr: 'विरार–डहाणू चौपदरीकरण, बोरिवली–विरार ५-६ मार्गिका व हाय-स्पीड रेल समन्वय',
      en: 'Suburban Rail Quadrupling, 5th–6th Lines & High-Speed Rail Connectivity',
      hi: 'विरार–डहाणू चौहरीकरण, 5वीं–6ठी लाइन एवं हाई-स्पीड रेल संपर्क'
    },
    description: {
      mr: 'पश्चिम रेल्वे मार्गावरील प्रवासी भार कमी करण्यासाठी MRVC (MUTP III) आणि NHSRCL च्या प्रादेशिक रेल्वे प्रकल्पांवर लक्ष केंद्रित करणारा तथ्यात्मक नियोजन विषय.',
      en: 'Factual regional planning topic covering suburban capacity expansion via MRVC (Virar–Dahanu quadrupling & Borivali–Virar 5th/6th lines) and NHSRCL Virar–Boisar HSR station connectivity.',
      hi: 'MRVC (विरार–डहाणू चौहरीकरण व बोरिवली–विरार 5वीं–6ठी लाइन) तथा NHSRCL बुलेट ट्रेन स्टेशन संपर्क पर केंद्रित तथ्यात्मक क्षेत्रीय नियोजन विषय।'
    },
    authority: { mr: 'MRVC, NHSRCL व भारतीय रेल्वे', en: 'MRVC, NHSRCL & Indian Railways', hi: 'MRVC, NHSRCL एवं भारतीय रेलवे' },
    status: 'under-construction',
    imageSrc: '/images/verified/vasai_creek_bridge.jpg',
    isConceptual: false,
    imageCaption: { mr: 'वसई खाडी रेल्वे पूल — प्रादेशिक रेल्वे कॉरिडॉर संदर्भ', en: 'Vasai Creek Railway Bridge — Regional Rail Corridor Reference', hi: 'वसई खाड़ी रेलवे पुल — क्षेत्रीय रेल कॉरिडोर संदर्भ' },
    sourceIds: ['mrvc-portal', 'nhsrcl-portal']
  },
  {
    id: 'planning-water-security',
    pillar: 'water',
    pillarLabel: { mr: 'पिण्याचे पाणी', en: 'Drinking Water', hi: 'पेयजल सुरक्षा' },
    title: {
      mr: 'प्रादेशिक पेयजल वितरण व अमृत २.० / जल जीवन मिशन नियोजन',
      en: 'Regional Bulk Water Supply, AMRUT 2.0 & Rural Jal Jeevan Mission',
      hi: 'क्षेत्रीय पेयजल वितरण, अमृत 2.0 एवं ग्रामीण जल जीवन मिशन'
    },
    description: {
      mr: 'MMRDA च्या ४०३ MLD सूर्य प्रादेशिक पाणीपुरवठा प्रकल्पातून वसई–विरारला मिळणाऱ्या वाटपाचे प्रभावी वितरण आणि पालघरच्या ग्रामीण भागातील नळ पाणीपुरवठा नियोजन.',
      en: 'Tracks bulk water distribution from MMRDA’s 403 MLD Surya Regional Water Supply Project alongside urban AMRUT 2.0 and rural Palghar Jal Jeevan Mission planning.',
      hi: 'MMRDA की 403 MLD सूर्य जल परियोजना के वितरण तथा शहरी अमृत 2.0 व ग्रामीण जल जीवन मिशन नियोजन का तथ्यात्मक विवरण।'
    },
    authority: { mr: 'MMRDA, VVCMC व जिल्हा परिषद पालघर', en: 'MMRDA, VVCMC & Zilla Parishad Palghar', hi: 'MMRDA, VVCMC एवं जिला परिषद पालघर' },
    status: 'under-construction',
    imageSrc: '/images/verified/surya_regional_water_supply_project.png',
    isConceptual: false,
    imageCaption: { mr: 'MMRDA सूर्य प्रादेशिक पाणीपुरवठा प्रकल्प संदर्भ', en: 'MMRDA Surya Regional Water Supply Reference', hi: 'MMRDA सूर्य क्षेत्रीय जल आपूर्ति संदर्भ' },
    sourceIds: ['mmrda-portal', 'vvcmc-portal']
  },
  {
    id: 'planning-healthcare-civic',
    pillar: 'healthcare',
    pillarLabel: { mr: 'आरोग्य सेवा', en: 'Healthcare', hi: 'स्वास्थ्य सेवा' },
    title: {
      mr: 'सार्वजनिक आरोग्य व्यवस्था, शासकीय रुग्णालये व आयुष्मान भारत प्रवेश',
      en: 'Public Hospitals, Primary Care & Ayushman Bharat PM-JAY Access',
      hi: 'सार्वजनिक अस्पताल, प्राथमिक स्वास्थ्य एवं आयुष्मान भारत पहुंच'
    },
    description: {
      mr: 'वसई–विरार शहरी क्षेत्र आणि पालघरमधील आदिवासी तालुक्यांत सार्वजनिक रुग्णालय क्षमता व शासकीय आरोग्य विमा योजनांची उपलब्धता वाढवण्याचा नियोजन विषय.',
      en: 'Regional planning focus on municipal/district public hospital capacity and universal citizen awareness of official Ayushman Bharat PM-JAY & state health schemes.',
      hi: 'शहरी एवं जनजातीय तालुकों में सरकारी अस्पताल क्षमता और आयुष्मान भारत स्वास्थ्य योजनाओं की उपलब्धता पर केंद्रित नियोजन विषय।'
    },
    authority: { mr: 'महाराष्ट्र शासन आरोग्य विभाग व VVCMC', en: 'Government of Maharashtra Health Dept & VVCMC', hi: 'महाराष्ट्र स्वास्थ्य विभाग एवं VVCMC' },
    status: 'unknown',
    imageSrc: '/images/conceptual/vision_arogyavardhini_health.jpg',
    isConceptual: true,
    imageCaption: { mr: 'संकल्पनात्मक चित्र · सार्वजनिक आरोग्य सेवा नियोजन विषय', en: 'Conceptual Illustration · Regional Public Healthcare Planning Topic', hi: 'संकल्पनात्मक चित्र · क्षेत्रीय स्वास्थ्य नियोजन विषय' },
    sourceIds: ['maharashtra-gov', 'palghar-district']
  },
  {
    id: 'planning-flood-drainage',
    pillar: 'drainage',
    pillarLabel: { mr: 'पाणी निचरा व पूर व्यवस्थापन', en: 'Drainage & Flood Resilience', hi: 'जल निकासी व बाढ़ प्रबंधन' },
    title: {
      mr: 'पावसाळी जलनिचरा, भूमिगत मलनिस्सारण व आपत्ती व्यवस्थापन',
      en: 'Stormwater Drainage, Underground Sewerage & Monsoon Disaster Management',
      hi: 'वर्षा जल निकासी, भूमिगत सीवरेज एवं मानसून आपदा प्रबंधन'
    },
    description: {
      mr: 'वसई–विरार व नालासोपारा सखल भागांतील पावसाळी जलसाचण कमी करण्यासाठी शास्त्रीय जलनिचरा व आपत्ती सज्जतेचा प्रादेशिक नियोजन विषय.',
      en: 'Regional urban resilience focus on monsoon waterlogging mitigation, underground sewerage planning, and coordinated VVCMC / Palghar DDMA emergency response.',
      hi: 'वसई–विरार व नालासोपारा के निचले क्षेत्रों में मानसून जलभराव नियंत्रण और आपदा प्रबंधन का नियोजन विषय।'
    },
    authority: { mr: 'VVCMC व पालघर जिल्हा आपत्ती व्यवस्थापन प्राधिकरण', en: 'VVCMC & Palghar District Disaster Management Authority', hi: 'VVCMC एवं पालघर जिला आपदा प्रबंधन प्राधिकरण' },
    status: 'unknown',
    imageSrc: '/images/conceptual/vision_underground_drainage.jpg',
    isConceptual: true,
    imageCaption: { mr: 'संकल्पनात्मक चित्र · पावसाळी जलनिचरा व भूमिगत मलनिस्सारण नियोजन', en: 'Conceptual Illustration · Stormwater & Sewerage Resilience Topic', hi: 'संकल्पनात्मक चित्र · वर्षा जल निकासी नियोजन विषय' },
    sourceIds: ['vvcmc-portal', 'palghar-district']
  },
  {
    id: 'planning-roads-expressways',
    pillar: 'roads',
    pillarLabel: { mr: 'रस्ते व महामार्ग', en: 'Roads & Expressways', hi: 'सड़कें एवं राजमार्ग' },
    title: {
      mr: 'प्रादेशिक रस्ते जोडणी, उड्डाणपूल व राष्ट्रीय महामार्ग संपर्क',
      en: 'Arterial Roads, East–West Flyovers & Regional Expressway Connectivity',
      hi: 'क्षेत्रीय सड़क संपर्क, फ्लाईओवर एवं एक्सप्रेसवे कनेक्टिविटी'
    },
    description: {
      mr: 'वसई, नायगाव, नालासोपारा, विरार व पालघरमधील रस्ते, उड्डाणपूल आणि दिल्ली–मुंबई / मुंबई–वडोदरा एक्सप्रेसवे जोडणीचे तथ्यात्मक निरीक्षण.',
      en: 'Tracking regional road connectivity, rail overbridges, and expressway feeder access across Palghar district under respective state and national highway agencies.',
      hi: 'वसई, नायगांव, नालासोपारा, विरार और पालघर में सड़कें, फ्लाईओवर व राष्ट्रीय राजमार्ग संपर्क का तथ्यात्मक नियोजन।'
    },
    authority: { mr: 'NHAI, MSRDC, MMRDA, PWD व VVCMC', en: 'NHAI, MSRDC, MMRDA, PWD & VVCMC', hi: 'NHAI, MSRDC, MMRDA, PWD एवं VVCMC' },
    status: 'unknown',
    imageSrc: '/images/verified/maharashtra_highway.jpg',
    isConceptual: false,
    imageCaption: { mr: 'महाराष्ट्र प्रादेशिक महामार्ग कॉरिडॉर संदर्भ', en: 'Maharashtra Regional Highway Corridor Reference', hi: 'महाराष्ट्र क्षेत्रीय राजमार्ग गलियारा संदर्भ' },
    sourceIds: ['maharashtra-gov', 'mmrda-portal']
  },
  {
    id: 'planning-environment-coastal',
    pillar: 'environment',
    pillarLabel: { mr: 'पर्यावरण व पर्यटन', en: 'Environment & Coastal Heritage', hi: 'पर्यावरण एवं तटीय विरासत' },
    title: {
      mr: 'किनारपट्टी संवर्धन, वन्यजीव संरक्षण व ऐतिहासिक किल्ले पर्यटन',
      en: 'Coastal Conservation, Forest Ecosystems & Heritage Tourism',
      hi: 'तटीय संरक्षण, वन पारिस्थितिकी एवं ऐतिहासिक पर्यटन'
    },
    description: {
      mr: 'तुंगारेश्वर वन्यजीव अभयारण्य, अर्नाळा–केळवे–बोर्डी किनारपट्टी, वसई किल्ला व जव्हार पर्यटन वारसा जतन करणारा शाश्वत विकास विषय.',
      en: 'Sustainable environmental stewardship and heritage tourism planning spanning Vasai Fort, Arnala, Kelva, Bordi coast, Tungareshwar Sanctuary, and Jawhar.',
      hi: 'तुंगारेश्वर अभयारण्य, वसई किला, अर्नाला–केलवा–बोर्डी तट और जव्हार विरासत संरक्षण का सतत विकास विषय।'
    },
    authority: { mr: 'महाराष्ट्र वन विभाग, ASI, MTDC व पालघर प्रशासन', en: 'Maharashtra Forest Dept, ASI, MTDC & Palghar District', hi: 'महाराष्ट्र वन विभाग, ASI, MTDC एवं पालघर प्रशासन' },
    status: 'unknown',
    imageSrc: '/images/verified/vasai_fort.jpg',
    isConceptual: false,
    imageCaption: { mr: 'ऐतिहासिक किल्ले वसई — प्रादेशिक वारसा संवर्धन संदर्भ', en: 'Historic Vasai Fort — Regional Heritage Conservation Reference', hi: 'ऐतिहासिक वसई किला — क्षेत्रीय विरासत संरक्षण संदर्भ' },
    sourceIds: ['palghar-district', 'maharashtra-gov']
  }
];

export const ELECTION_RECORDS: ElectionRecordItem[] = [
  {
    id: 'vvcmc-2026-municipal',
    year: 2026,
    dateLabel: 'January 2026',
    type: 'municipal',
    constituencyOrBody: {
      mr: 'वसई–विरार शहर महानगरपालिका (VVCMC) सार्वत्रिक निवडणूक जानेवारी २०२६',
      en: 'Vasai–Virar City Municipal Corporation (VVCMC) General Election — January 2026',
      hi: 'वसई–विरार शहर महानगरपालिका (VVCMC) आम चुनाव — जनवरी 2026'
    },
    summary: {
      mr: '२९ निवडणूक प्रभाग आणि ११५ एकूण जागांमध्ये (बहुमत मर्यादा ५८) भारतीय जनता पक्षाने ४३ जागा (३७.३९% जागा हिस्सा) जिंकल्या. संशोधन बीज तक्ता: बहुजन विकास आघाडी ७०, भाजप ४३, शिवसेना १, काँग्रेस १.',
      en: 'Across 29 electoral wards and 115 seats (majority threshold 58), BJP won 43 seats (37.39% seat share). Research seed tally: Bahujan Vikas Aaghadi 70, Bharatiya Janata Party 43, Shiv Sena 1, Indian National Congress 1.',
      hi: '29 चुनावी वार्डों की 115 सीटों (बहुमत 58) में भाजपा ने 43 सीटें (37.39% सीट हिस्सा) जीतीं। शोध तालिका: बहुजन विकास आघाडी 70, भाजपा 43, शिवसेना 1, कांग्रेस 1।'
    },
    seatsWon: 43,
    totalSeats: 115,
    candidatesNote: {
      mr: 'भाजप: ४३ जागा (३७.३९%) · बविआ: ७० · शिवसेना: १ · काँग्रेस: १ · महापालिका गटनेते: अशोक शेळके (पुष्टीच्या अधीन)',
      en: 'BJP: 43 seats (37.39% seat share) · BVA: 70 · Shiv Sena: 1 · INC: 1 · BJP Municipal Group Leader: Ashok Shelke (subject to confirmation)',
      hi: 'भाजपा: 43 सीटें (37.39%) · बविआ: 70 · शिवसेना: 1 · कांग्रेस: 1 · भाजपा समूह नेता: अशोक शेलके'
    },
    reconciliationNote: {
      mr: 'टीप: जागा हिस्सा (३७.३९%) हा मतहिस्स्यापेक्षा स्वतंत्र आहे. अंतिम प्रमाणित निकालांसाठी महाराष्ट्र राज्य निवडणूक आयोगाच्या (SEC) राजपत्राशी पडताळणी करावी.',
      en: 'Note: Seat share (37.39%) is distinct from vote share. Verify final certified ward-wise tallies against the Maharashtra State Election Commission gazette.',
      hi: 'नोट: सीट हिस्सा (37.39%) मत हिस्से से भिन्न है। अंतिम प्रमाणित परिणाम राज्य निर्वाचन आयोग (SEC) राजपत्र से सत्यापित करें।'
    },
    outcome: 'mandate',
    contentStatus: 'verified',
    sourceIds: ['maha-sec', 'vvcmc-portal']
  },
  {
    id: 'assembly-2024-palghar-district',
    year: 2024,
    dateLabel: 'November 2024',
    type: 'assembly',
    constituencyOrBody: {
      mr: 'महाराष्ट्र विधानसभा निवडणूक २०२४ — पालघर जिल्हा (६ पैकी ३ भाजप जागा)',
      en: 'Maharashtra Legislative Assembly Election — November 2024 (Palghar District: 3 of 6 BJP)',
      hi: 'महाराष्ट्र विधानसभा चुनाव — नवंबर 2024 (पालघर जिला: 6 में से 3 भाजपा सीटें)'
    },
    summary: {
      mr: 'पालघर प्रशासकीय जिल्ह्यातील ६ विधानसभा मतदारसंघांपैकी ३ जागांवर भाजप विजयी: १३३-वसई (अ‍ॅड. स्नेहा दुबे पंडित — ७७,५५३ मते, अंतर ३,१५३), १३२-नालासोपारा (राजन नाईक — १,६५,११३ मते, अंतर ३६,८७५) व १२९-विक्रमगड (हरिश्चंद्र भोये — १,१४,५१४ मते, अंतर ४१,४०८).',
      en: 'BJP won 3 of 6 Palghar district Assembly constituencies: 133-Vasai (Adv. Sneha Dube Pandit, 77,553 votes, margin 3,153), 132-Nalasopara (Rajan Balkrishna Naik, 1,65,113 votes, margin 36,875), and 129-Vikramgad ST (Harishchandra Sakharam Bhoye, 1,14,514 votes, margin 41,408).',
      hi: 'पालघर जिले की 6 विधानसभा सीटों में से 3 पर भाजपा विजयी रही: 133-वसई (स्नेहा दुबे पंडित), 132-नालासोपारा (राजन नाईक) एवं 129-विक्रमगढ़ (हरिश्चंद्र भोये)।'
    },
    seatsWon: 3,
    totalSeats: 6,
    candidatesNote: {
      mr: 'इतर ३ जागा: १२८-डहाणू (विनोद निकोले, CPI(M)), १३०-पालघर (राजेंद्र गावित, शिवसेना), १३१-बोईसर (विलास तरे, शिवसेना)',
      en: 'Other 3 seats: 128-Dahanu ST (Vinod Nikole, CPI(M)), 130-Palghar ST (Rajendra Gavit, Shiv Sena), 131-Boisar ST (Vilas Tare, Shiv Sena)',
      hi: 'अन्य 3 सीटें: 128-डहाणू (विनोद निकोले, CPI(M)), 130-पालघर (राजेंद्र गावित, शिवसेना), 131-बोईसर (विलास तरे, शिवसेना)'
    },
    reconciliationNote: {
      mr: 'सर्व मते व मताधिक्य संशोधन बीज नोंदी असून अंतिम फॉर्म-२० साठी ECI / CEO महाराष्ट्र पोर्टलशी पडताळणीयोग्य आहेत.',
      en: 'Vote totals and margins are research seed records; verify final Form-20 breakdowns via ECI Results and CEO Maharashtra.',
      hi: 'मत एवं मतांतर शोध अभिलेख हैं; अंतिम फॉर्म-20 हेतु ECI / CEO महाराष्ट्र पोर्टल देखें।'
    },
    outcome: 'mandate',
    contentStatus: 'verified',
    sourceIds: ['eci-results', 'ceo-maharashtra', 'palghar-district']
  },
  {
    id: 'lok-sabha-2024-palghar',
    year: 2024,
    dateLabel: 'June 2024',
    type: 'lok-sabha',
    constituencyOrBody: {
      mr: 'लोकसभा सार्वत्रिक निवडणूक २०२४ — २२-पालघर (अनुसूचित जमाती)',
      en: '2024 Lok Sabha General Election — 22-Palghar (ST) Parliamentary Constituency',
      hi: 'लोकसभा आम चुनाव 2024 — 22-पालघर (अनुसूचित जनजाति) संसदीय क्षेत्र'
    },
    summary: {
      mr: '१८ व्या लोकसभेसाठी २२-पालघर (अ.ज.) मतदारसंघातून भाजपचे डॉ. हेमंत विष्णू सावरा ६,०१,२४४ मतांसह (४३.६९% मतहिस्सा; १,८३,३०६ मताधिक्य) खासदार म्हणून निवडून आले.',
      en: 'BJP candidate Dr. Hemant Vishnu Savara won the 22-Palghar (ST) seat for the 18th Lok Sabha with 6,01,244 research seed votes (43.69% vote share) and a victory margin of 1,83,306 votes.',
      hi: '18वीं लोकसभा के लिए 22-पालघर (अ.ज.) से भाजपा प्रत्याशी डॉ. हेमंत विष्णु सावरा ने 6,01,244 मतों (43.69% मत हिस्सा) और 1,83,306 मतांतर से जीत दर्ज की।'
    },
    seatsWon: 1,
    totalSeats: 1,
    candidatesNote: {
      mr: 'खासदार: डॉ. हेमंत विष्णू सावरा (भाजप) · मते: ६,०१,२४४ · मतहिस्सा: ४३.६९% · मताधिक्य: १,८३,३०६',
      en: 'Elected MP: Dr. Hemant Vishnu Savara (BJP) · Votes: 6,01,244 · Vote Share: 43.69% · Margin: 1,83,306',
      hi: 'निर्वाचित सांसद: डॉ. हेमंत विष्णु सावरा (भाजपा) · मत: 6,01,244 · मत हिस्सा: 43.69% · अंतर: 1,83,306'
    },
    reconciliationNote: {
      mr: 'अंतिम प्रमाणित आकडेवारीसाठी results.eci.gov.in व संसद पोर्टल (sansad.in/ls) चा संदर्भ घ्यावा.',
      en: 'Cross-reference final certified returns on results.eci.gov.in and Parliament of India (sansad.in/ls).',
      hi: 'अंतिम प्रमाणित आंकड़ों हेतु results.eci.gov.in एवं sansad.in/ls देखें।'
    },
    outcome: 'majority',
    contentStatus: 'verified',
    sourceIds: ['eci-results', 'loksabha-sansad', 'palghar-district']
  },
  {
    id: 'bjp-1980-foundation-record',
    year: 1980,
    dateLabel: '6 April 1980',
    type: 'registration',
    constituencyOrBody: {
      mr: 'भारतीय जनता पक्ष (भाजप) स्थापना व राष्ट्रीय पक्ष नोंदणी',
      en: 'Bharatiya Janata Party (BJP) Foundation & ECI National Party Recognition',
      hi: 'भारतीय जनता पार्टी (भाजपा) स्थापना एवं राष्ट्रीय दल मान्यता'
    },
    summary: {
      mr: '६ एप्रिल १९८० रोजी भारतीय जनता पक्षाची स्थापना झाली. निवडणूक चिन्ह: कमळ (Lotus). भारत निवडणूक आयोगाकडे मान्यताप्राप्त राष्ट्रीय पक्ष.',
      en: 'Founded on 6 April 1980 with the Lotus (कमळ) election symbol and recognised by the Election Commission of India as a National Political Party.',
      hi: '6 अप्रैल 1980 को कमल (Lotus) चुनाव चिह्न के साथ स्थापना; भारत निर्वाचन आयोग द्वारा मान्यता प्राप्त राष्ट्रीय दल।'
    },
    candidatesNote: {
      mr: 'राष्ट्रीय संकेतस्थळ: https://www.bjp.org/ · निवडणूक चिन्ह: कमळ',
      en: 'National website: https://www.bjp.org/ · Election symbol: Lotus',
      hi: 'राष्ट्रीय वेबसाइट: https://www.bjp.org/ · चुनाव चिह्न: कमल'
    },
    outcome: 'milestone',
    contentStatus: 'verified',
    sourceIds: ['bjp-official', 'eci-india']
  }
];
