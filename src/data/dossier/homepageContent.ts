import type { LocalizedText, RouteId } from './types';

export interface HomepageProjectItem {
  id: string;
  featured?: boolean;
  title: LocalizedText;
  locality: LocalizedText;
  implementingAuthority: LocalizedText;
  localInvolvement: LocalizedText;
  datedMilestone: LocalizedText;
  sourceLabel: string;
  sourceUrl: string;
  imageSrc: string;
  imageAlt: LocalizedText;
  routeTarget: RouteId;
  routeSubTab?: string;
}

export const HOMEPAGE_PROJECTS: readonly HomepageProjectItem[] = [
  {
    id: 'surya-water-supply',
    featured: true,
    title: {
      mr: 'सूर्य प्रादेशिक पाणीपुरवठा प्रकल्प (४०३ MLD)',
      en: 'Surya Regional Water Supply Project (403 MLD)',
      hi: 'सूर्या क्षेत्रीय जलापूर्ति परियोजना (403 MLD)'
    },
    locality: {
      mr: 'सूर्य धरण → वेती → काशिदकोपर → वसई–विरार (१८५ MLD वाटप)',
      en: 'Surya Dam → Veti → Kashidkopar → Vasai–Virar (185 MLD VVCMC allocation)',
      hi: 'सूर्या बांध → वेती → काशिदकोपर → वसई–विरार (185 MLD आवंटन)'
    },
    implementingAuthority: {
      mr: 'मुंबई महानगर प्रदेश विकास प्राधिकरण (MMRDA) व VVCMC वितरण नेटवर्क',
      en: 'Mumbai Metropolitan Region Development Authority (MMRDA) & VVCMC distribution',
      hi: 'मुंबई महानगर क्षेत्र विकास प्राधिकरण (MMRDA) एवं VVCMC वितरण'
    },
    localInvolvement: {
      mr: 'वसई व नालासोपारा लोकप्रतिनिधींकडून टप्पा-निहाय जलवाहिनी जोडणी व प्रभाग वितरण दाब पाठपुरावा.',
      en: 'Constituency-level follow-up by local Vasai & Nalasopara representatives on feeder pipelines and ward-level distribution pressure.',
      hi: 'स्थानीय विधायकों एवं पार्षदों द्वारा वार्ड-स्तरीय जल वितरण दबाव और फीडर लाइन समन्वय का निरंतर अनुसरण।'
    },
    datedMilestone: {
      mr: '१५ नोव्हेंबर २०२३ पासून टप्पा-१ नियमित पुरवठा सुरू (~१४ लाख नियोजित लाभार्थी)',
      en: '15 Nov 2023 — Phase I regular bulk supply commenced (~14 lakh designed beneficiaries)',
      hi: '15 नवंबर 2023 — चरण-1 नियमित जलापूर्ति प्रारंभ (~14 लाख नियोजित लाभार्थी)'
    },
    sourceLabel: 'MMRDA Official Portal',
    sourceUrl: 'https://mmrda.maharashtra.gov.in/',
    imageSrc: '/images/verified/surya_regional_water_supply_project.png',
    imageAlt: {
      mr: 'सूर्य प्रादेशिक पाणीपुरवठा जलशुद्धीकरण प्रकल्प',
      en: 'Surya Regional Water Supply treatment facility',
      hi: 'सूर्या क्षेत्रीय जलापूर्ति शोधन संयंत्र'
    },
    routeTarget: 'development',
    routeSubTab: 'surya-water-supply'
  },
  {
    id: 'virar-dahanu-quadrupling',
    title: {
      mr: 'विरार–डहाणू चौपदरीकरण व बोरिवली–विरार ५ वी–६ वी मार्गिका',
      en: 'Virar–Dahanu Quadrupling & Borivali–Virar 5th–6th Rail Lines',
      hi: 'विरार–डहाणू चौहरीकरण एवं बोरिवली–विरार 5वीं–6ठी रेल लाइन'
    },
    locality: {
      mr: 'नायगाव · वसई रोड · नालासोपारा · विरार ते डहाणू रोड (~६४ किमी)',
      en: 'Naigaon · Vasai Road · Nalasopara · Virar to Dahanu Road (~64 km)',
      hi: 'नायगांव · वसई रोड · नालासोपारा · विरार से डहाणू रोड (~64 किमी)'
    },
    implementingAuthority: {
      mr: 'मुंबई रेल्वे विकास महामंडळ (MRVC — MUTP टप्पा ३)',
      en: 'Mumbai Railway Vikas Corporation (MRVC — MUTP Phase III)',
      hi: 'मुंबई रेलवे विकास निगम (MRVC — MUTP चरण III)'
    },
    localInvolvement: {
      mr: 'पालघर खासदार व स्थानिक आमदारांकडून अतिरिक्त उपनगरी लोकल फेऱ्या व स्थानक पादचारी पुलांसाठी रेल्वे मंत्रालयाशी समन्वय.',
      en: 'Coordinated representations by Palghar MP & local MLAs with Western Railway for additional suburban services and station foot-over-bridges.',
      hi: 'पालघर सांसद व स्थानीय विधायकों द्वारा अतिरिक्त लोकल सेवाओं और स्टेशन पुलों हेतु रेलवे मंत्रालय से समन्वय।'
    },
    datedMilestone: {
      mr: 'MUTP टप्पा ३ अंतर्गत कार्यप्रगतीवर (अद्ययावत वेळापत्रक MRVC पोर्टलवर)',
      en: 'Ongoing under MUTP Phase III — track expansion & station upgrades active (verify current stage on MRVC)',
      hi: 'MUTP चरण III के अंतर्गत निर्माणाधीन (अद्यतन प्रगति MRVC पोर्टल पर)'
    },
    sourceLabel: 'MRVC Indian Railways',
    sourceUrl: 'https://mrvc.indianrailways.gov.in/',
    imageSrc: '/images/verified/vasai_road_station.jpg',
    imageAlt: {
      mr: 'वसई रोड रेल्वे स्थानक उपनगरीय कॉरिडॉर',
      en: 'Vasai Road Railway Station on the suburban rail corridor',
      hi: 'वसई रोड रेलवे स्टेशन उपनगरीय गलियारा'
    },
    routeTarget: 'development',
    routeSubTab: 'virar-dahanu-quadrupling'
  },
  {
    id: 'mumbai-ahmedabad-hsr-local',
    title: {
      mr: 'वसई–नालासोपारा–विरार रस्ते, निचरा व हाय-स्पीड रेल्वे जोडणी',
      en: 'Civic Roads, Stormwater Drainage & Virar Bullet Train Hub',
      hi: 'नागरिक सड़कें, जल निकासी एवं विरार बुलेट ट्रेन स्टेशन'
    },
    locality: {
      mr: 'वसई, नालासोपारा–विरार प्रमुख चौक व विरार–बोईसर HSR स्थानके',
      en: 'Vasai, Nalasopara–Virar junctions, sewer-road stretches & Virar–Boisar HSR stations',
      hi: 'वसई, नालासोपारा–विरार चौराहे एवं विरार–बोईसर हाई-स्पीड रेल स्टेशन'
    },
    implementingAuthority: {
      mr: 'VVCMC (रस्ते, वाहतूक सिग्नल व निचरा) · NHSRCL (बुलेट ट्रेन)',
      en: 'VVCMC (civic roads, drainage, signals) · NHSRCL (Mumbai–Ahmedabad HSR)',
      hi: 'VVCMC (सड़क, निकासी, सिग्नल) · NHSRCL (बुलेट ट्रेन)'
    },
    localInvolvement: {
      mr: 'वसई व नालासोपारा आमदारांद्वारे रस्ते दुरुस्ती, पावसाळी निचरा, बोळींज क्रीडा संकुल व डिजिटल वर्गखोल्यांचा पाठपुरावा (तपशील पडताळणीसह).',
      en: 'Local MLA and ward-level follow-up on post-sewer road restoration, monsoon drainage, traffic signals, and Bolinj Sports Complex access.',
      hi: 'स्थानीय विधायकों और पार्षदों द्वारा सड़क मरम्मत, वर्षा जल निकासी, ट्रैफिक सिग्नल व बोलिंज खेल परिसर हेतु सतत प्रयास।'
    },
    datedMilestone: {
      mr: '२०२५–२६ कार्यचक्र सक्रिय · अधिकृत निविदा व प्रगती VVCMC व NHSRCL वर उपलब्ध',
      en: '2025–26 works cycle active — verify tender & section commissioning milestones on VVCMC & NHSRCL',
      hi: '2025–26 कार्यचक्र सक्रिय — आधिकारिक निविदा व प्रगति VVCMC व NHSRCL पर उपलब्ध'
    },
    sourceLabel: 'VVCMC & NHSRCL',
    sourceUrl: 'https://vvcmc.in/',
    imageSrc: '/images/verified/vasai_creek_bridge.jpg',
    imageAlt: {
      mr: 'वसई खाडी पूल व प्रादेशिक संपर्क मार्ग',
      en: 'Vasai Creek bridge regional connectivity corridor',
      hi: 'वसई खाड़ी पुल क्षेत्रीय संपर्क मार्ग'
    },
    routeTarget: 'development'
  }
];

export type SchemeNeedCategory = 'health' | 'housing' | 'education' | 'livelihoods' | 'public-services';

export interface ResidentSchemeItem {
  id: string;
  need: SchemeNeedCategory;
  name: LocalizedText;
  whoCanApply: LocalizedText;
  benefit: LocalizedText;
  authority: string;
  officialUrl: string;
  officialHostLabel: string;
}

export const SCHEME_NEED_TABS: readonly { id: SchemeNeedCategory; label: LocalizedText }[] = [
  { id: 'health', label: { mr: 'आरोग्य', en: 'Health', hi: 'स्वास्थ्य' } },
  { id: 'housing', label: { mr: 'गृहनिर्माण', en: 'Housing', hi: 'आवास' } },
  { id: 'education', label: { mr: 'शिक्षण व बालकल्याण', en: 'Education', hi: 'शिक्षा' } },
  { id: 'livelihoods', label: { mr: 'उपजीविका व महिला', en: 'Livelihoods', hi: 'आजीविका' } },
  { id: 'public-services', label: { mr: 'नागरी सेवा', en: 'Public Services', hi: 'नागरिक सेवाएँ' } }
];

export const RESIDENT_SCHEMES: readonly ResidentSchemeItem[] = [
  {
    id: 'mjpjay-pmjay',
    need: 'health',
    name: {
      mr: 'महात्मा ज्योतिराव फुले जन आरोग्य योजना (MJPJAY) व आयुष्मान भारत PM-JAY',
      en: 'MJPJAY & Ayushman Bharat PM-JAY Health Coverage',
      hi: 'महात्मा ज्योतिराव फुले जन आरोग्य योजना (MJPJAY) एवं आयुष्मान भारत PM-JAY'
    },
    whoCanApply: {
      mr: 'महाराष्ट्रातील सर्व पात्र शिधापत्रिकाधारक कुटुंबे व अधिवास प्रमाणपत्रधारक नागरिक.',
      en: 'Eligible Maharashtra ration-card families and domicile residents per state health norms.',
      hi: 'महाराष्ट्र के पात्र राशन कार्ड धारक परिवार एवं निवासी नागरिक।'
    },
    benefit: {
      mr: 'नोंदणीकृत रुग्णालयांमध्ये प्रति कुटुंब प्रति वर्ष ₹५ लाखांपर्यंत कॅशलेस वैद्यकीय उपचार.',
      en: 'Cashless hospitalisation coverage up to ₹5 lakh per family per year at empanelled hospitals.',
      hi: 'सूचीबद्ध अस्पतालों में प्रति परिवार प्रति वर्ष ₹5 लाख तक कैशलेस उपचार।'
    },
    authority: 'Govt. of Maharashtra & NHA',
    officialUrl: 'https://www.jeevandayee.gov.in/',
    officialHostLabel: 'jeevandayee.gov.in'
  },
  {
    id: 'pmay-urban-2',
    need: 'housing',
    name: {
      mr: 'प्रधानमंत्री आवास योजना – शहरी २.० (PMAY-U 2.0)',
      en: 'Pradhan Mantri Awas Yojana – Urban 2.0 (PMAY-U 2.0)',
      hi: 'प्रधानमंत्री आवास योजना – शहरी 2.0 (PMAY-U 2.0)'
    },
    whoCanApply: {
      mr: 'शहरी भागातील EWS, LIG आणि MIG कुटुंबे ज्यांच्याकडे देशात कोठेही पक्के घर नाही.',
      en: 'Urban EWS, LIG, and MIG families without a pucca house anywhere in India.',
      hi: 'शहरी क्षेत्र के EWS, LIG एवं MIG परिवार जिनके पास देश में कहीं पक्का मकान नहीं है।'
    },
    benefit: {
      mr: 'परवडणाऱ्या घरासाठी व्याज अनुदान (ISS), लाभार्थी-आधारित बांधकाम (BLC) व भागीदारी गृहनिर्माण सहाय्य.',
      en: 'Interest subsidy (ISS), beneficiary-led construction (BLC), and affordable housing assistance.',
      hi: 'ब्याज सब्सिडी (ISS), लाभार्थी-आधारित निर्माण (BLC) एवं किफायती आवास सहायता।'
    },
    authority: 'Ministry of Housing & Urban Affairs',
    officialUrl: 'https://pmay-urban.gov.in/',
    officialHostLabel: 'pmay-urban.gov.in'
  },
  {
    id: 'pm-surya-ghar',
    need: 'housing',
    name: {
      mr: 'पीएम सूर्य घर: मोफत वीज योजना',
      en: 'PM Surya Ghar: Muft Bijli Yojana',
      hi: 'पीएम सूर्य घर: मुफ्त बिजली योजना'
    },
    whoCanApply: {
      mr: 'स्वतःचे छत व वैध घरगुती वीज जोडणी असलेले भारतीय निवासी ग्राहक.',
      en: 'Residential electricity consumers owning a suitable rooftop with a valid utility connection.',
      hi: 'उपयुक्त छत और वैध घरेलू बिजली कनेक्शन वाले भारतीय आवासीय उपभोक्ता।'
    },
    benefit: {
      mr: 'रूफटॉप सोलर बसवण्यासाठी ₹७८,००० पर्यंत थेट केंद्रीय अनुदान व दरमहा ३०० युनिटपर्यंत सौर वीज बचत.',
      en: 'Direct central subsidy up to ₹78,000 for rooftop solar installation (up to 300 units monthly savings).',
      hi: 'रूफटॉप सोलर पर ₹78,000 तक प्रत्यक्ष केंद्रीय सब्सिडी एवं प्रतिमाह 300 यूनिट तक बचत।'
    },
    authority: 'Ministry of New & Renewable Energy',
    officialUrl: 'https://pmsuryaghar.gov.in/',
    officialHostLabel: 'pmsuryaghar.gov.in'
  },
  {
    id: 'lek-ladki',
    need: 'education',
    name: {
      mr: 'लेक लाडकी योजना (महाराष्ट्र शासन)',
      en: 'Lek Ladki Yojana (Girl Child Education & Welfare)',
      hi: 'लेक लाडकी योजना (बालिका शिक्षा एवं कल्याण)'
    },
    whoCanApply: {
      mr: '१ एप्रिल २०२३ नंतर जन्मलेल्या मुलींचे पिवळे किंवा केशरी शिधापत्रिकाधारक (वार्षिक उत्पन्न ₹१ लाखांपर्यंत) कुटुंब.',
      en: 'Yellow/orange ration-card families (annual income up to ₹1 lakh) with a girl child born on or after 1 April 2023.',
      hi: '1 अप्रैल 2023 के बाद जन्मी बालिका वाले पीले/केसरी राशन कार्ड परिवार (वार्षिक आय ₹1 लाख तक)।'
    },
    benefit: {
      mr: 'जन्म, इ. १ ली, इ. ६ वी, इ. ११ वी आणि १८ वर्षे पूर्ण होताना टप्प्याटप्प्याने एकूण ₹१,०१,००० आर्थिक सहाय्य.',
      en: 'Phased financial support totalling ₹1,01,000 across birth, Class 1, Class 6, Class 11, and age 18.',
      hi: 'जन्म, कक्षा 1, कक्षा 6, कक्षा 11 एवं 18 वर्ष पूर्ण होने पर चरणबद्ध कुल ₹1,01,000 सहायता।'
    },
    authority: 'Women & Child Development Dept., Maharashtra',
    officialUrl: 'https://womenchild.maharashtra.gov.in/',
    officialHostLabel: 'womenchild.maharashtra.gov.in'
  },
  {
    id: 'mahadbt-scholarships',
    need: 'education',
    name: {
      mr: 'महाडीबीटी शिष्यवृत्ती व शैक्षणिक सहाय्य पोर्टल (MahaDBT)',
      en: 'MahaDBT State Scholarships & Student Aid',
      hi: 'महाडीबीटी छात्रवृत्ति एवं शैक्षणिक सहायता पोर्टल'
    },
    whoCanApply: {
      mr: 'महाराष्ट्र अधिवासी पात्र शालेय, महाविद्यालयीन व व्यावसायिक अभ्यासक्रमाचे विद्यार्थी.',
      en: 'Eligible Maharashtra domicile students across post-matric, technical, and higher-education streams.',
      hi: 'महाराष्ट्र के पात्र पोस्ट-मैट्रिक, तकनीकी और उच्च शिक्षा विद्यार्थी।'
    },
    benefit: {
      mr: 'शिक्षण शुल्क प्रतिपूर्ती, निर्वाह भत्ता व विविध विभागनिहाय शिष्यवृत्त्या थेट बँक खात्यात.',
      en: 'Tuition fee reimbursement, maintenance allowance, and departmental scholarships via direct benefit transfer.',
      hi: 'शिक्षण शुल्क प्रतिपूर्ति, निर्वाह भत्ता एवं विभागीय छात्रवृत्तियाँ सीधे बैंक खाते में।'
    },
    authority: 'Government of Maharashtra',
    officialUrl: 'https://mahadbt.maharashtra.gov.in/',
    officialHostLabel: 'mahadbt.maharashtra.gov.in'
  },
  {
    id: 'ladki-bahin',
    need: 'livelihoods',
    name: {
      mr: 'मुख्यमंत्री माझी लाडकी बहीण योजना',
      en: 'Mukhyamantri Majhi Ladki Bahin Yojana',
      hi: 'मुख्यमंत्री माझी लाडकी बहिन योजना'
    },
    whoCanApply: {
      mr: 'महाराष्ट्रातील २१ ते ६५ वयोगटातील पात्र महिला (कुटुंब वार्षिक उत्पन्न ₹२.५ लाखांपर्यंत, शासकीय अटींनुसार).',
      en: 'Eligible women aged 21–65 domiciled in Maharashtra with annual family income up to ₹2.5 lakh.',
      hi: 'महाराष्ट्र की 21–65 वर्ष आयु की पात्र महिलाएँ (वार्षिक पारिवारिक आय ₹2.5 लाख तक)।'
    },
    benefit: {
      mr: 'पात्र महिलांच्या आधार-संलग्न बँक खात्यात दरमहा ₹१,५०० थेट आर्थिक सहाय्य (DBT).',
      en: 'Monthly ₹1,500 direct benefit transfer to Aadhaar-seeded bank accounts of eligible women.',
      hi: 'पात्र महिलाओं के आधार-लिंक्ड बैंक खाते में प्रतिमाह ₹1,500 प्रत्यक्ष सहायता (DBT)।'
    },
    authority: 'Government of Maharashtra',
    officialUrl: 'https://ladakibahin.maharashtra.gov.in/',
    officialHostLabel: 'ladakibahin.maharashtra.gov.in'
  },
  {
    id: 'pm-svanidhi',
    need: 'livelihoods',
    name: {
      mr: 'पीएम स्वनिधी (शहरी पथविक्रेता सहाय्य)',
      en: 'PM SVANidhi (Urban Street Vendors Credit)',
      hi: 'पीएम स्वनिधि (शहरी पथविक्रेता ऋण योजना)'
    },
    whoCanApply: {
      mr: 'VVCMC सारख्या शहरी क्षेत्रातील नोंदणीकृत किंवा शिफारसपत्रधारक पथविक्रेते.',
      en: 'Urban street vendors operating in municipal areas like VVCMC with vending certificate or LoR.',
      hi: 'VVCMC जैसे शहरी निकायों में पंजीकृत या अनुशंसा पत्र प्राप्त पथविक्रेता।'
    },
    benefit: {
      mr: 'विनातारण खेळते भांडवल कर्ज (₹१०,००० / ₹२०,००० / ₹५०,०००), ७% व्याज अनुदान व डिजिटल व्यवहार कॅशबॅक.',
      en: 'Collateral-free working capital loans (₹10k / ₹20k / ₹50k), 7% interest subsidy, and digital cashback.',
      hi: 'बिना गारंटी कार्यशील पूंजी ऋण (₹10k / ₹20k / ₹50k), 7% ब्याज सब्सिडी व डिजिटल कैशबैक।'
    },
    authority: 'Ministry of Housing & Urban Affairs',
    officialUrl: 'https://pmsvanidhi.mohua.gov.in/',
    officialHostLabel: 'pmsvanidhi.mohua.gov.in'
  },
  {
    id: 'pm-vishwakarma',
    need: 'livelihoods',
    name: {
      mr: 'पीएम विश्वकर्मा कौशल्य सन्मान योजना',
      en: 'PM Vishwakarma (Traditional Artisans & Craftspeople)',
      hi: 'पीएम विश्वकर्मा कौशल सम्मान योजना'
    },
    whoCanApply: {
      mr: 'सुतार, लोहार, कुंभार, शिंपी, सोनार, नाभिक, चर्मकार आदी १८ पारंपरिक कारागीर व हस्तशिल्प व्यावसायिक.',
      en: 'Traditional artisans and craftspeople across 18 notified trades working with hands and tools.',
      hi: 'बढ़ई, लोहार, कुम्हार, दर्जी, सुनार आदि 18 पारंपरिक कारीगर एवं शिल्पकार।'
    },
    benefit: {
      mr: 'कौशल्य प्रशिक्षण विद्यावेतन, ₹१५,००० टूलकिट ई-व्हाउचर व ५% सवलतीच्या दरात ₹३ लाखांपर्यंत विनातारण कर्ज.',
      en: 'Skill training stipend, ₹15,000 toolkit e-voucher, and collateral-free loans up to ₹3 lakh at 5% interest.',
      hi: 'प्रशिक्षण भत्ता, ₹15,000 टूलकिट ई-वाउचर एवं 5% ब्याज पर ₹3 लाख तक बिना गारंटी ऋण।'
    },
    authority: 'Ministry of MSME, Govt. of India',
    officialUrl: 'https://pmvishwakarma.gov.in/',
    officialHostLabel: 'pmvishwakarma.gov.in'
  },
  {
    id: 'namo-shetkari',
    need: 'livelihoods',
    name: {
      mr: 'नमो शेतकरी महासन्मान निधी योजना (MahaDBT)',
      en: 'Namo Shetkari Mahasanman Nidhi (via MahaDBT)',
      hi: 'नमो शेतकरी महासम्मान निधि योजना (MahaDBT)'
    },
    whoCanApply: {
      mr: 'पालघर जिल्ह्यातील वसई–विरार ग्रामीण व निमशहरी पट्ट्यातील PM-KISAN पात्र शेतकरी कुटुंबे.',
      en: 'PM-KISAN eligible farmer families across Palghar district and peri-urban Vasai–Virar.',
      hi: 'पालघर जिले एवं वसई–विरार ग्रामीण क्षेत्र के PM-KISAN पात्र किसान परिवार।'
    },
    benefit: {
      mr: 'PM-KISAN च्या ₹६,००० व्यतिरिक्त महाराष्ट्र शासनाकडून प्रति वर्ष ₹६,००० अतिरिक्त सन्मान निधी (एकूण ₹१२,०००).',
      en: 'Additional ₹6,000/year state support on top of PM-KISAN (₹6,000/year) paid directly to farmer accounts.',
      hi: 'PM-KISAN के अतिरिक्त राज्य सरकार से ₹6,000 वार्षिक सहायता सीधे बैंक खाते में।'
    },
    authority: 'Agriculture Dept., Govt. of Maharashtra',
    officialUrl: 'https://nsmny.mahait.org/',
    officialHostLabel: 'nsmny.mahait.org'
  },
  {
    id: 'amrut-2',
    need: 'public-services',
    name: {
      mr: 'अमृत २.० (अटल कायाकल्प व शहरी परिवर्तन अभियान)',
      en: 'AMRUT 2.0 (Urban Water & Sewerage Mission)',
      hi: 'अमृत 2.0 (शहरी पेयजल एवं सीवरेज मिशन)'
    },
    whoCanApply: {
      mr: 'वसई–विरार शहर महानगरपालिका (VVCMC) हद्दीतील नागरिकांसाठी महापालिकेमार्फत नळ जोडणी व जलस्रोत पुनरुज्जीवन.',
      en: 'Implemented through VVCMC for urban households seeking tap water coverage, sewerage, and waterbody rejuvenation.',
      hi: 'VVCMC के माध्यम से शहरी परिवारों को नल जल कनेक्शन, सीवरेज व जल स्रोतों के पुनरुद्धार हेतु।'
    },
    benefit: {
      mr: 'शहरी नळ पाणीपुरवठा सक्षमीकरण, सांडपाणी व्यवस्थापन व हरित उद्यान विकास.',
      en: 'Expanded municipal water tap networks, stormwater/sewerage upgrades, and urban green spaces.',
      hi: 'शहरी पेयजल नेटवर्क का विस्तार, सीवरेज सुधार एवं हरित उद्यानों का विकास।'
    },
    authority: 'MoHUA & VVCMC',
    officialUrl: 'https://mohua.gov.in/',
    officialHostLabel: 'mohua.gov.in'
  },
  {
    id: 'sbm-urban-2',
    need: 'public-services',
    name: {
      mr: 'स्वच्छ भारत अभियान – शहरी २.० (SBM-U 2.0)',
      en: 'Swachh Bharat Mission – Urban 2.0',
      hi: 'स्वच्छ भारत मिशन – शहरी 2.0'
    },
    whoCanApply: {
      mr: 'वसई–विरारमधील सर्व शहरी नागरिक, गृहनिर्माण संस्था व स्थानिक स्वराज्य संस्था.',
      en: 'All urban residents, housing societies, and municipal wards under VVCMC for sanitation & waste management.',
      hi: 'VVCMC क्षेत्र के सभी शहरी नागरिक, आवासीय समितियाँ एवं नगर वार्ड।'
    },
    benefit: {
      mr: 'कचरा वर्गीकरण, स्वच्छतागृह सुविधा, तक्रार निवारण व कचरामुक्त शहर उपक्रम.',
      en: 'Source-segregated waste collection, public sanitation facilities, and Swachhata citizen grievance resolution.',
      hi: 'कचरा पृथक्करण, सार्वजनिक स्वच्छता सुविधाएँ एवं नागरिक शिकायत निवारण।'
    },
    authority: 'MoHUA & VVCMC',
    officialUrl: 'https://sbmurban.org/',
    officialHostLabel: 'sbmurban.org'
  }
];

export interface LocalUpdateEventItem {
  id: string;
  kind: 'upcoming' | 'report';
  dateIso: string;
  dateDisplay: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  venue?: LocalizedText;
  time?: LocalizedText;
  organiser?: LocalizedText;
  publicContact?: string;
  sourceLabel: string;
  sourceUrl?: string;
  featuredImage?: string;
}

export const LOCAL_UPDATES_AND_EVENTS: readonly LocalUpdateEventItem[] = [
  {
    id: 'vvcmc-civic-grievance-desk',
    kind: 'upcoming',
    dateIso: '2026-12-14',
    dateDisplay: { mr: 'प्रत्येक सोमवार ते शनिवार · जनसंपर्क वेळ', en: 'Weekly Mon–Sat · Public Desk Schedule', hi: 'साप्ताहिक सोम–शनि · जनसंपर्क समय' },
    title: {
      mr: 'वसई व नालासोपारा विधानसभा जनसंपर्क व नागरी समस्या निवारण कक्ष',
      en: 'Vasai & Nalasopara Constituency Public Grievance & Scheme Help Desk',
      hi: 'वसई एवं नालासोपारा विधानसभा जनसंपर्क व योजना सहायता केंद्र'
    },
    summary: {
      mr: 'पाणीपुरवठा, रस्ते दुरुस्ती, रेशन कार्ड व शासकीय योजनांच्या अर्जासाठी वसई व नालासोपारा जनसंपर्क कार्यालयांत नागरिकांसाठी थेट मार्गदर्शन.',
      en: 'Walk-in resident assistance for municipal civic follow-ups, MahaDBT / Ladki Bahin / MJPJAY scheme guidance, and ward coordination.',
      hi: 'जलापूर्ति, सड़क मरम्मत एवं सरकारी योजनाओं के मार्गदर्शन हेतु वसई व नालासोपारा कार्यालयों में प्रत्यक्ष नागरिक सहायता।'
    },
    time: { mr: 'सकाळी १०:३० ते संध्याकाळी ६:००', en: '10:30 AM – 6:00 PM (Verify holiday schedule)', hi: 'सुबह 10:30 से शाम 6:00 बजे' },
    venue: { mr: 'वसई पश्चिम व नालासोपारा पूर्व जनसंपर्क कार्यालये', en: 'Vasai West & Nalasopara East Constituency Offices', hi: 'वसई पश्चिम एवं नालासोपारा पूर्व जनसंपर्क कार्यालय' },
    organiser: { mr: 'भाजप वसई–विरार जिल्हा संघटना व आमदार कार्यालये', en: 'BJP Vasai–Virar District Organisation & MLA Offices', hi: 'भाजपा वसई–विरार जिला संगठन एवं विधायक कार्यालय' },
    publicContact: 'Confirm walk-in slots via Offices & Contacts directory below',
    sourceLabel: 'BJP Vasai–Virar Public Office Directory',
    featuredImage: '/images/verified/surya_regional_water_supply_project.png'
  },
  {
    id: 'vvcmc-2026-mandate-report',
    kind: 'report',
    dateIso: '2026-01-16',
    dateDisplay: { mr: 'जानेवारी २०२६ · निवडणूक अभिलेख', en: 'January 2026 · Civic Record', hi: 'जनवरी 2026 · चुनाव अभिलेख' },
    title: {
      mr: 'VVCMC २०२६ महापालिका निवडणुकीत ४३ भाजप नगरसेवक विजयी',
      en: '43 BJP Municipal Corporators Elected Across VVCMC Wards',
      hi: 'VVCMC 2026 नगर निगम चुनाव में 43 भाजपा पार्षद निर्वाचित'
    },
    summary: {
      mr: 'प्रभाग समिती A (८), B (११), D (१२), E (४), F (३), G (१) आणि H (४) मध्ये भाजपचे ४३ नगरसेवक निवडून आले असून संपूर्ण प्रभागनिहाय यादी पोर्टलवर उपलब्ध आहे.',
      en: '43 BJP corporators elected across VVCMC administrative zones A, B, D, E, F, G, and H; full ward-wise roster published in the representative finder.',
      hi: 'VVCMC के प्रशासनिक ज़ोन A, B, D, E, F, G एवं H से 43 भाजपा पार्षद निर्वाचित हुए; संपूर्ण वार्ड सूची प्रतिनिधि निर्देशिका में उपलब्ध है।'
    },
    sourceLabel: 'SEC Maharashtra / VVCMC',
    sourceUrl: 'https://vvcmc.in/'
  },
  {
    id: 'assembly-2024-mandate-report',
    kind: 'report',
    dateIso: '2024-11-23',
    dateDisplay: { mr: '२३ नोव्हेंबर २०२४ · विधानसभा निकाल', en: '23 Nov 2024 · Assembly Record', hi: '23 नवंबर 2024 · विधानसभा अभिलेख' },
    title: {
      mr: '१३२-नालासोपारा व १३३-वसई मतदारसंघात भाजप आमदारांचा विजय',
      en: 'BJP Wins 132-Nalasopara & 133-Vasai Assembly Constituencies',
      hi: '132-नालासोपारा और 133-वसई विधानसभा क्षेत्रों में भाजपा की जीत'
    },
    summary: {
      mr: 'श्री राजन बाळकृष्ण नाईक (नालासोपारा) आणि अ‍ॅड. स्नेहा दुबे पंडित (वसई) यांनी महाराष्ट्र विधानसभा निवडणुकीत विजय मिळवून नागरी कामांचा आढावा सुरू केला.',
      en: 'Shri Rajan Balkrishna Naik (132-Nalasopara) and Adv. Sneha Dube Pandit (133-Vasai) were elected to the Maharashtra Legislative Assembly (ECI official results).',
      hi: 'श्री राजन बालकृष्ण नाइक (132-नालासोपारा) और एड. स्नेहा दुबे पंडित (133-वसई) महाराष्ट्र विधानसभा के लिए निर्वाचित हुए।'
    },
    sourceLabel: 'Election Commission of India',
    sourceUrl: 'https://results.eci.gov.in/'
  },
  {
    id: 'loksabha-2024-report',
    kind: 'report',
    dateIso: '2024-06-04',
    dateDisplay: { mr: '४ जून २०२४ · लोकसभा निकाल', en: '4 June 2024 · Parliamentary Record', hi: '4 जून 2024 · लोकसभा अभिलेख' },
    title: {
      mr: 'डॉ. हेमंत विष्णू सवरा २२-पालघर (अ.ज.) लोकसभा मतदारसंघातून खासदार म्हणून निर्वाचित',
      en: 'Dr. Hemant Vishnu Savara Elected MP for 22-Palghar (ST)',
      hi: 'डॉ. हेमंत विष्णु सवरा 22-पालघर (अ.ज.) लोकसभा से सांसद निर्वाचित'
    },
    summary: {
      mr: 'पालघर जिल्ह्यातील रेल्वे, राष्ट्रीय महामार्ग व आदिवासी कल्याण प्रकल्पांच्या संसदीय पाठपुराव्यासाठी डॉ. सवरा १८ व्या लोकसभेत प्रतिनिधित्व करत आहेत.',
      en: 'Representing Palghar district in the 18th Lok Sabha, coordinating federal railway, highway, and coastal infrastructure proposals.',
      hi: '18वीं लोकसभा में पालघर जिले का प्रतिनिधित्व करते हुए रेलवे, राजमार्ग और क्षेत्रीय विकास प्रस्तावों का समन्वय।'
    },
    sourceLabel: 'Election Commission of India',
    sourceUrl: 'https://results.eci.gov.in/'
  }
];

export interface PublicServiceOfficeItem {
  id: string;
  name: LocalizedText;
  handlesWhat: LocalizedText;
  address: LocalizedText;
  contactInfo: string;
  officialUrl: string;
  directionsUrl: string;
}

export const MUNICIPAL_AND_GOV_SERVICES: readonly PublicServiceOfficeItem[] = [
  {
    id: 'vvcmc-hq',
    name: {
      mr: 'वसई–विरार शहर महानगरपालिका मुख्यालय (VVCMC)',
      en: 'Vasai–Virar City Municipal Corporation (VVCMC) HQ',
      hi: 'वसई–विरार शहर महानगरपालिका मुख्यालय (VVCMC)'
    },
    handlesWhat: {
      mr: 'पाणीपुरवठा जोडणी, मालमत्ता कर, जन्म–मृत्यू नोंदणी, रस्ते व पावसाळी निचरा, स्वच्छता तक्रारी आणि प्रभाग सेवा.',
      en: 'Handles tap water connections, property tax, birth/death certificates, municipal roads, drainage, sanitation, and ward civic grievances.',
      hi: 'पेयजल कनेक्शन, संपत्ति कर, जन्म–मृत्यु प्रमाणपत्र, नगर सड़कें, जल निकासी, स्वच्छता एवं वार्ड शिकायतें।'
    },
    address: {
      mr: 'विरार पूर्व, बाजार वॉर्ड परिसर, ता. वसई, जि. पालघर – ४०१३०५',
      en: 'Bazar Ward, Virar East, Tal. Vasai, Dist. Palghar – 401305',
      hi: 'बाजार वार्ड, विरार पूर्व, ता. वसई, जि. पालघर – 401305'
    },
    contactInfo: 'Official Portal: vvcmc.in (check ward office directory)',
    officialUrl: 'https://vvcmc.in/',
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=VVCMC+Headquarters+Virar+East'
  },
  {
    id: 'palghar-collector',
    name: {
      mr: 'जिल्हाधिकारी कार्यालय, पालघर व वसई तहसीलदार कार्यालय',
      en: 'Palghar District Collectorate & Vasai Tehsildar Office',
      hi: 'जिलाधिकारी कार्यालय, पालघर एवं वसई तहसीलदार कार्यालय'
    },
    handlesWhat: {
      mr: 'अधिवास, उत्पन्न व जात प्रमाणपत्रे, रेशन कार्ड, महसूल नोंदी, आपत्ती व्यवस्थापन व मतदार नोंदणी.',
      en: 'Handles domicile/income/caste certificates, ration cards, land revenue records, disaster management, and voter roll services.',
      hi: 'निवास, आय व जाति प्रमाणपत्र, राशन कार्ड, राजस्व अभिलेख, आपदा प्रबंधन एवं मतदाता सेवाएँ।'
    },
    address: {
      mr: 'जिल्हाधिकारी संकुल, पालघर (तहसील कार्यालय: वसई पश्चिम – ४०१२०१)',
      en: 'Collectorate Complex, Palghar (Vasai Tehsil Office: Vasai West – 401201)',
      hi: 'कलेक्टरेट परिसर, पालघर (तहसील कार्यालय: वसई पश्चिम – 401201)'
    },
    contactInfo: 'Official Portal: palghar.gov.in · Citizen Helpline: 1077 (Disaster)',
    officialUrl: 'https://palghar.gov.in/',
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=Tehsildar+Office+Vasai+West+Palghar'
  },
  {
    id: 'mahagov-emergency',
    name: {
      mr: 'महाराष्ट्र आपत्कालीन व महाडीबीटी नागरिक सेवा',
      en: 'Emergency Helplines & Maharashtra Citizen Services',
      hi: 'आपातकालीन हेल्पलाइन एवं महाराष्ट्र नागरिक सेवाएँ'
    },
    handlesWhat: {
      mr: 'तातडीची पोलीस, अग्निशमन व रुग्णवाहिका सेवा, तसेच आपले सरकार ऑनलाइन दाखले व शासकीय योजना तक्रार निवारण.',
      en: 'Handles emergency police/fire/medical dispatch and online Maharashtra Aaple Sarkar citizen certificates & scheme portals.',
      hi: 'आपातकालीन पुलिस, अग्निशमन, एम्बुलेंस सेवा तथा आपले सरकार ऑनलाइन प्रमाणपत्र व योजना सहायता।'
    },
    address: {
      mr: 'संपूर्ण वसई–विरार व पालघर जिल्हा (२४×७ ऑनलाइन व दूरध्वनी सेवा)',
      en: 'All Vasai–Virar & Palghar District (24×7 helplines & online portals)',
      hi: 'संपूर्ण वसई–विरार एवं पालघर जिला (24×7 हेल्पलाइन एवं ऑनलाइन पोर्टल)'
    },
    contactInfo: 'Emergency: 112 · Ambulance: 108 · Women Helpline: 181 · Portal: aaplesarkar.mahaonline.gov.in',
    officialUrl: 'https://aaplesarkar.mahaonline.gov.in/',
    directionsUrl: 'https://aaplesarkar.mahaonline.gov.in/'
  }
];
