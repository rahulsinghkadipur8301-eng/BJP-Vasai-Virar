import { type DevelopmentProjectRecord, type LocalizedText } from './types';

export const SURYA_ALLOCATION_DATA = {
  totalMld: 403,
  vvcmcMld: 185,
  mbmcMld: 218,
  phaseOneStartDate: '15 November 2023',
  phaseOnePopulationServed: '~14 lakh (designed Phase I beneficiary population)',
  sourceUrl: 'https://mmrda.maharashtra.gov.in/'
};

export interface AdditionalInfraCategory {
  id: string;
  label: LocalizedText;
  statusNote: LocalizedText;
}

export const ADDITIONAL_INFRASTRUCTURE_CATEGORIES: readonly AdditionalInfraCategory[] = [
  { id: 'vadhvan-port', label: { mr: 'वाढवण बंदर प्रकल्प (Vadhvan Port)', en: 'Vadhvan Port', hi: 'वाढवण बंदरगाह' }, statusNote: { mr: 'संपादनीय प्रकल्प कक्ष — अधिकृत प्राधिकरण तपशील पडताळणी प्रलंबित', en: 'Editable project slot — verify latest official authority record before publication', hi: 'संपादनीय प्रकल्प — प्रकाशन से पूर्व आधिकारिक प्राधिकरण विवरण सत्यापित करें' } },
  { id: 'delhi-mumbai-exp', label: { mr: 'दिल्ली–मुंबई द्रुतगती महामार्ग जोडणी', en: 'Delhi–Mumbai Expressway Connectivity', hi: 'दिल्ली–मुंबई एक्सप्रेसवे संपर्क' }, statusNote: { mr: 'NHAI अधिकृत प्रकल्प तपशील संकलन टप्प्यात', en: 'Awaiting verified NHAI segment status & dates', hi: 'NHAI खंड स्थिति एवं तिथि सत्यापन प्रतीक्षित' } },
  { id: 'mumbai-vadodara-exp', label: { mr: 'मुंबई–वडोदरा द्रुतगती महामार्ग', en: 'Mumbai–Vadodara Expressway', hi: 'मुंबई–वडोदरा एक्सप्रेसवे' }, statusNote: { mr: 'NHAI अधिकृत तपशील पडताळणी प्रलंबित', en: 'Awaiting verified NHAI corridor summary', hi: 'NHAI कॉरिडोर विवरण सत्यापन प्रतीक्षित' } },
  { id: 'vasai-virar-metro', label: { mr: 'वसई–विरार मेट्रो जोडणी प्रस्ताव', en: 'Vasai-Virar Metro Connectivity Proposals', hi: 'वसई–विरार मेट्रो संपर्क प्रस्ताव' }, statusNote: { mr: 'MMRDA प्रस्तावित नियोजन — अधिकृत मंजुरी व DPR पडताळणी प्रलंबित', en: 'MMRDA planning stage — verify approved DPR before publishing targets', hi: 'MMRDA नियोजन चरण — स्वीकृत DPR सत्यापन प्रतीक्षित' } },
  { id: 'station-redevelopment', label: { mr: 'रेल्वे स्थानक पुनर्विकास', en: 'Railway Station Redevelopment', hi: 'रेलवे स्टेशन पुनर्विकास' }, statusNote: { mr: 'भारतीय रेल्वे / पश्चिम रेल्वे अधिकृत नोंदी प्रलंबित', en: 'Verify station-wise Western Railway & Amrit Bharat scope', hi: 'पश्चिम रेलवे एवं अमृत भारत स्टेशन विवरण सत्यापन प्रतीक्षित' } },
  { id: 'naigaon-vasai-roads', label: { mr: 'नायगाव व वसई रस्ते जोडणी', en: 'Naigaon & Vasai Road Connectivity', hi: 'नायगांव एवं वसई सड़क संपर्क' }, statusNote: { mr: 'VVCMC / MMRDA अधिकृत कार्यादेश पडताळणी प्रलंबित', en: 'Pending verified municipal/MMRDA project cards', hi: 'VVCMC / MMRDA सत्यापित विवरण प्रतीक्षित' } },
  { id: 'flyovers-bridges', label: { mr: 'उड्डाणपूल व खाडी पूल', en: 'Flyovers & Bridges', hi: 'फ्लाईओवर एवं पुल' }, statusNote: { mr: 'प्राधिकरणनिहाय अधिकृत तपशील संपादनीय', en: 'Editable tracker pending authority verification', hi: 'प्राधिकरण विवरण सत्यापन प्रतीक्षित' } },
  { id: 'govt-hospitals', label: { mr: 'प्रादेशिक शासकीय व महापालिका रुग्णालये', en: 'Regional Government & Municipal Hospitals', hi: 'क्षेत्रीय सरकारी एवं नगर निगम अस्पताल' }, statusNote: { mr: 'महाराष्ट्र आरोग्य विभाग व VVCMC नोंदी संपादनीय', en: 'Editable slot pending verified capacity & commissioning dates', hi: 'स्वास्थ्य विभाग व VVCMC सत्यापन प्रतीक्षित' } },
  { id: 'amrut-water-drainage', label: { mr: 'अमृत २.०, पिण्याचे पाणी व भूमिगत मलनिस्सारण', en: 'AMRUT 2.0, Drinking Water & Underground Drainage', hi: 'अमृत 2.0, पेयजल एवं भूमिगत सीवरेज' }, statusNote: { mr: 'VVCMC / महाराष्ट्र नगरविकास विभाग अधिकृत नोंदी प्रलंबित', en: 'Editable category pending confirmed official sanction records', hi: 'VVCMC / नगर विकास विभाग अभिलेख प्रतीक्षित' } },
  { id: 'stormwater-roads-waste', label: { mr: 'पावसाळी निचरा, महापालिका रस्ते व कचरा व्यवस्थापन', en: 'Stormwater Drainage, Municipal Roads & Waste Management', hi: 'वर्षा जल निकासी, नगर सड़कें एवं अपशिष्ट प्रबंधन' }, statusNote: { mr: 'स्थानिक महापालिका प्राधिकरण तपशील संपादनीय', en: 'Editable tracker pending verified VVCMC releases', hi: 'VVCMC आधिकारिक विवरण प्रतीक्षित' } },
  { id: 'sports-parks-coastal', label: { mr: 'क्रीडा संकुल, उद्याने, किनारपट्टी व पर्यटन पायाभूत सुविधा', en: 'Public Sports Complexes, Parks, Coastal Conservation & Tourism', hi: 'खेल परिसर, उद्यान, तटीय संरक्षण एवं पर्यटन अवसंरचना' }, statusNote: { mr: 'VVCMC / MTDC / वन विभाग नोंदी संपादनीय', en: 'Editable category pending verified implementing authority records', hi: 'संबंधित विभाग सत्यापन प्रतीक्षित' } },
  { id: 'tribal-industrial', label: { mr: 'आदिवासी विकास व बोईसर–तारापूर औद्योगिक विकास', en: 'Tribal Development & Boisar–Tarapur Industrial Development', hi: 'जनजातीय विकास एवं बोईसर–तारापुर औद्योगिक विकास' }, statusNote: { mr: 'आदिवासी विकास विभाग, जिल्हा परिषद पालघर व MIDC नोंदी संपादनीय', en: 'Editable category pending verified ITDP, ZP Palghar & MIDC records', hi: 'ITDP, जिला परिषद पालघर एवं MIDC सत्यापन प्रतीक्षित' } }
];

export const DEVELOPMENT_PROJECTS: DevelopmentProjectRecord[] = [
  {
    id: 'surya-water-supply',
    slug: 'surya-regional-water-supply-project',
    sector: 'water',
    sectorLabel: {
      mr: 'पाणीपुरवठा पायाभूत सुविधा',
      en: 'Water Supply Infrastructure',
      hi: 'जल आपूर्ति अवसंरचना'
    },
    title: {
      mr: 'सूर्य प्रादेशिक पाणीपुरवठा योजना (४०३ MLD — MMRDA)',
      en: 'Surya Regional Water Supply Project (403 MLD — MMRDA)',
      hi: 'सूर्य क्षेत्रीय जल आपूर्ति योजना (403 MLD — MMRDA)'
    },
    shortSummary: {
      mr: 'MMRDA द्वारे कार्यान्वित ४०३ MLD एकूण क्षमतेचा प्रादेशिक पेयजल प्रकल्प; वसई–विरारसाठी १८५ MLD वाटप (संशोधन नोंद), १५ नोव्हेंबर २०२३ पासून टप्पा १ नियमित पुरवठा व सुमारे १४ लाख नियोजित लाभार्थी.',
      en: 'Implemented by MMRDA with 403 MLD designed total capacity and 185 MLD Vasai-Virar allocation per project seed records. Regular Phase I supply began on 15 November 2023 serving an estimated 14 lakh population.',
      hi: 'MMRDA द्वारा कार्यान्वित 403 MLD कुल क्षमता एवं वसई–विरार हेतु 185 MLD आवंटन की क्षेत्रीय पेयजल परियोजना। 15 नवंबर 2023 से चरण 1 नियमित आपूर्ति प्रारंभ (लगभग 14 लाख नियोजित लाभार्थी)।'
    },
    location: {
      mr: 'सूर्य धरण → वेती जलशुद्धीकरण केंद्र → काशिदकोपर → वसई–विरार व पालघर परिसर',
      en: 'Surya Dam → Veti Water Treatment Plant → Kashidkopar → Vasai–Virar & Palghar Region',
      hi: 'सूर्य बांध → वेती जल शोधन संयंत्र → काशिदकोपर → वसई–विरार एवं पालघर क्षेत्र'
    },
    historicalBackground: {
      mr: 'मुंबई महानगर प्रदेशातील वाढत्या शहरी लोकसंख्येसाठी शाश्वत पेयजल पुरवठा निर्माण करण्याकरिता MMRDA ने हा प्रादेशिक जल प्रकल्प हाती घेतला. सर्व अभियांत्रिकी व अंमलबजावणी जबाबदारी MMRDA ची आहे.',
      en: 'Undertaken by the Mumbai Metropolitan Region Development Authority (MMRDA) to create bulk drinking-water infrastructure for rapid urban growth across Palghar and northern MMR.',
      hi: 'पालघर व उत्तरी मुंबई महानगर क्षेत्र की बढ़ती आबादी हेतु स्थायी पेयजल उपलब्ध कराने के लिए MMRDA द्वारा यह क्षेत्रीय परियोजना प्रारंभ की गई।'
    },
    implementingAuthority: {
      mr: 'मुंबई महानगर प्रदेश विकास प्राधिकरण (MMRDA)',
      en: 'Mumbai Metropolitan Region Development Authority (MMRDA)',
      hi: 'मुंबई महानगर क्षेत्र विकास प्राधिकरण (MMRDA)'
    },
    fundingAuthority: {
      mr: 'MMRDA व महाराष्ट्र शासन प्रादेशिक पायाभूत निधी',
      en: 'MMRDA & Government of Maharashtra Regional Infrastructure Funding',
      hi: 'MMRDA एवं महाराष्ट्र शासन क्षेत्रीय अवसंरचना निधि'
    },
    politicalAssociation: {
      mr: 'स्पष्ट श्रेय विभाजन: हा MMRDA चा अधिकृत शासकीय पायाभूत प्रकल्प असून त्याचे श्रेय थेट कोणत्याही एका राजकीय पक्षाला किंवा व्यक्तीला दिलेले नाही.',
      en: 'Strict Authority Attribution: This is an official MMRDA public infrastructure project and is attributed to its implementing authority rather than automatically to any political party or individual.',
      hi: 'स्पष्ट श्रेय नियम: यह MMRDA की आधिकारिक सरकारी परियोजना है जिसे इसके कार्यान्वयन प्राधिकरण को श्रेय दिया गया है।'
    },
    period: 'Phase I Regular Supply: 15 November 2023 (per project reporting)',
    projectStatus: 'under-construction',
    contentStatus: 'verified',
    keyFacts: [
      { label: { mr: 'नियोजित एकूण क्षमता', en: 'Designed Total Capacity', hi: 'नियोजित कुल क्षमता' }, value: { mr: '४०३ MLD', en: '403 MLD', hi: '403 MLD' } },
      { label: { mr: 'वसई–विरार वाटप (संशोधन नोंद)', en: 'Vasai-Virar Allocation (Seed Record)', hi: 'वसई–विरार आवंटन (शोध अभिलेख)' }, value: { mr: '१८५ MLD (MMRDA तांत्रिक तक्त्याशी पडताळणीयोग्य)', en: '185 MLD (verify current phased split on mmrda.maharashtra.gov.in)', hi: '185 MLD (mmrda.maharashtra.gov.in से सत्यापन योग्य)' } },
      { label: { mr: 'टप्पा १ नियमित पुरवठा प्रारंभ', en: 'Phase I Regular Supply Start', hi: 'चरण 1 नियमित आपूर्ति प्रारंभ' }, value: { mr: '१५ नोव्हेंबर २०२३', en: '15 November 2023', hi: '15 नवंबर 2023' } },
      { label: { mr: 'नियोजित टप्पा १ लाभार्थी लोकसंख्या', en: 'Designed Phase I Beneficiaries', hi: 'नियोजित चरण 1 लाभार्थी आबादी' }, value: { mr: 'सुमारे १४ लाख नागरिक', en: 'Approximately 14 lakh residents', hi: 'लगभग 14 लाख नागरिक' } }
    ],
    cautionNote: {
      mr: 'तथ्यात्मक टीप: अद्ययावत टप्पा २ पूर्णत्व तारीख व मंजूर खर्चाची रक्कम थेट MMRDA अधिकृत पोर्टलवरून (mmrda.maharashtra.gov.in) पडताळावी.',
      en: 'Verification Note: Confirm latest approved cost figures and Phase II completion milestones directly on mmrda.maharashtra.gov.in.',
      hi: 'सत्यापन नोट: अद्यतन स्वीकृत लागत एवं चरण 2 की स्थिति सीधे mmrda.maharashtra.gov.in से सत्यापित करें।'
    },
    imageSrc: '/images/verified/surya_regional_water_supply_project.png',
    imageCaption: {
      mr: 'MMRDA सूर्य प्रादेशिक पाणीपुरवठा प्रकल्प (४०३ MLD) — जलशुद्धीकरण व वितरण सुविधा',
      en: 'MMRDA Surya Regional Water Supply Project (403 MLD) — Treatment & Distribution Facility',
      hi: 'MMRDA सूर्य क्षेत्रीय जल आपूर्ति परियोजना (403 MLD) — शोधन एवं वितरण सुविधा'
    },
    has3DViewer: true,
    sourceIds: ['mmrda-portal', 'vvcmc-portal']
  },
  {
    id: 'virar-dahanu-quadrupling',
    slug: 'virar-dahanu-railway-quadrupling',
    sector: 'roads',
    sectorLabel: {
      mr: 'रेल्वे वाहतूक पायाभूत सुविधा',
      en: 'Suburban Rail Infrastructure',
      hi: 'उपनगरीय रेल अवसंरचना'
    },
    title: {
      mr: 'विरार–डहाणू रेल्वे चौपदरीकरण (MUTP टप्पा ३ — MRVC)',
      en: 'Virar–Dahanu Railway Quadrupling (MUTP Phase III — MRVC)',
      hi: 'विरार–डहाणू रेलवे चौहरीकरण (MUTP चरण III — MRVC)'
    },
    shortSummary: {
      mr: 'मुंबई रेल्वे विकास महामंडळ (MRVC) द्वारे MUTP टप्पा ३ अंतर्गत राबवला जाणारा सुमारे ६४ किमी लांबीचा विरार ते डहाणू रोड दोन मार्गिकांवरून चार मार्गिका विस्तार प्रकल्प.',
      en: 'Approximately 64 km rail capacity expansion from two tracks to four tracks between Virar and Dahanu Road, implemented by Mumbai Railway Vikas Corporation (MRVC) under MUTP Phase III.',
      hi: 'मुंबई रेलवे विकास निगम (MRVC) द्वारा MUTP चरण III के अंतर्गत विरार से डहाणू रोड तक लगभग 64 किमी मार्ग का दो से चार लाइनों में विस्तार।'
    },
    location: {
      mr: 'विरार → वैतरणा → सफाळे → केळवे रोड → पालघर → उमरोळी → बोईसर → वाणगाव → डहाणू रोड (पालघर जिल्हा)',
      en: 'Virar → Vaitarna → Saphale → Kelve Road → Palghar → Umroli → Boisar → Vangaon → Dahanu Road',
      hi: 'विरार → वैतरणा → सफाले → केलवा रोड → पालघर → उमरोली → बोईसर → वाणगांव → डहाणू रोड'
    },
    historicalBackground: {
      mr: 'वसई–विरारच्या उत्तरेकडील पालघर, बोईसर आणि डहाणू उपनगरीय प्रवाशांसाठी स्वतंत्र लोकल व लांब पल्ल्याच्या गाड्यांचा वेगळा मार्ग उपलब्ध करण्यासाठी MUTP टप्पा ३ मध्ये हा प्रकल्प समाविष्ट केला गेला.',
      en: 'Conceived under Mumbai Urban Transport Project (MUTP) Phase III to separate suburban EMU services from long-distance express and freight traffic along the Palghar coastal corridor.',
      hi: 'पालघर, बोईसर और डहाणू के दैनिक यात्रियों हेतु उपनगरीय व लंबी दूरी की ट्रेनों के सुगम संचालन के लिए MUTP चरण III में यह परियोजना सम्मिलित है।'
    },
    implementingAuthority: {
      mr: 'मुंबई रेल्वे विकास महामंडळ (MRVC — रेल्वे मंत्रालय व महाराष्ट्र शासन संयुक्त उपक्रम)',
      en: 'Mumbai Railway Vikas Corporation (MRVC — Ministry of Railways & Govt. of Maharashtra)',
      hi: 'मुंबई रेलवे विकास निगम (MRVC — रेल मंत्रालय एवं महाराष्ट्र सरकार)'
    },
    fundingAuthority: {
      mr: 'रेल्वे मंत्रालय (भारत सरकार) व महाराष्ट्र शासन (MUTP टप्पा ३)',
      en: 'Ministry of Railways (Govt. of India) & Government of Maharashtra (MUTP Phase III)',
      hi: 'रेल मंत्रालय (भारत सरकार) एवं महाराष्ट्र सरकार (MUTP चरण III)'
    },
    politicalAssociation: {
      mr: 'स्पष्ट श्रेय विभाजन: हा MRVC आणि भारतीय रेल्वेचा अधिकृत सार्वजनिक वाहतूक प्रकल्प आहे.',
      en: 'Strict Authority Attribution: Executed by MRVC under MUTP Phase III; attributed strictly to its statutory railway implementing agency.',
      hi: 'स्पष्ट श्रेय नियम: यह MRVC एवं भारतीय रेलवे द्वारा कार्यान्वित आधिकारिक सार्वजनिक परियोजना है।'
    },
    period: 'Ongoing under MUTP Phase III (check MRVC for latest progress)',
    projectStatus: 'under-construction',
    contentStatus: 'verified',
    keyFacts: [
      { label: { mr: 'अंदाजे मार्ग लांबी', en: 'Approximate Corridor Length', hi: 'अनुमानित मार्ग लंबाई' }, value: { mr: 'सुमारे ६४ किमी', en: 'Approximately 64 km', hi: 'लगभग 64 किमी' } },
      { label: { mr: 'कार्यक्रम', en: 'Programme', hi: 'कार्यक्रम' }, value: { mr: 'MUTP टप्पा ३ (MUTP Phase III)', en: 'MUTP Phase III', hi: 'MUTP चरण III' } },
      { label: { mr: 'उद्दिष्ट', en: 'Objective', hi: 'उद्देश्य' }, value: { mr: '२ रेल्वे मार्गिकांवरून ४ मार्गिका विस्तार', en: 'Expansion from 2 tracks to 4 tracks', hi: '2 ट्रैक से 4 ट्रैक में विस्तार' } },
      { label: { mr: 'अंमलबजावणी प्राधिकरण', en: 'Implementing Authority', hi: 'कार्यान्वयन प्राधिकरण' }, value: { mr: 'MRVC (mrvc.indianrailways.gov.in)', en: 'Mumbai Railway Vikas Corporation (MRVC)', hi: 'मुंबई रेलवे विकास निगम (MRVC)' } }
    ],
    cautionNote: {
      mr: 'स्थिती टीप: अद्ययावत भौतिक प्रगती व अधिकृत पूर्णत्व वेळापत्रक थेट MRVC पोर्टलवर (mrvc.indianrailways.gov.in) तपासावे.',
      en: 'Status Note: Official completion timelines and latest financial progress must be checked directly on mrvc.indianrailways.gov.in.',
      hi: 'स्थिति नोट: अद्यतन प्रगति एवं पूर्णता समय-सारणी सीधे mrvc.indianrailways.gov.in पर देखें।'
    },
    imageSrc: '/images/verified/vasai_creek_bridge.jpg',
    imageCaption: {
      mr: 'पश्चिम रेल्वे पालघर–वसई कॉरिडॉर संदर्भ (सत्यापित प्रादेशिक छायाचित्र)',
      en: 'Western Railway Vasai–Palghar Corridor Reference (Verified Regional Photograph)',
      hi: 'पश्चिम रेलवे वसई–पालघर कॉरिडोर संदर्भ (सत्यापित क्षेत्रीय चित्र)'
    },
    sourceIds: ['mrvc-portal', 'palghar-district']
  },
  {
    id: 'mumbai-ahmedabad-hsr',
    slug: 'mumbai-ahmedabad-high-speed-rail',
    sector: 'roads',
    sectorLabel: {
      mr: 'हाय-स्पीड रेल्वे कॉरिडॉर',
      en: 'High-Speed Rail Infrastructure',
      hi: 'हाई-स्पीड रेल अवसंरचना'
    },
    title: {
      mr: 'मुंबई–अहमदाबाद हाय-स्पीड रेल्वे / बुलेट ट्रेन प्रकल्प (NHSRCL)',
      en: 'Mumbai–Ahmedabad High-Speed Rail Project (NHSRCL)',
      hi: 'मुंबई–अहमदाबाद हाई-स्पीड रेल / बुलेट ट्रेन परियोजना (NHSRCL)'
    },
    shortSummary: {
      mr: 'NHSRCL द्वारे उभारला जाणारा सुमारे ५०८ किमी लांबीचा व १२ स्थानकांचा राष्ट्रीय हाय-स्पीड रेल्वे प्रकल्प; ज्यामध्ये पालघर जिल्ह्यात विरार आणि बोईसर ही दोन प्रादेशिक स्थानके नियोजित आहेत.',
      en: 'Approximately 508 km high-speed rail corridor with 12 planned stations implemented by NHSRCL, featuring two regional stations inside Palghar district: Virar and Boisar.',
      hi: 'NHSRCL द्वारा निर्मित लगभग 508 किमी लंबा एवं 12 स्टेशनों वाला हाई-स्पीड रेल कॉरिडोर, जिसमें पालघर जिले में विरार और बोईसर दो क्षेत्रीय स्टेशन नियोजित हैं।'
    },
    location: {
      mr: 'पालघर जिल्ह्यातील नियोजित स्थानके: विरार आणि बोईसर (मुंबई–अहमदाबाद ५०८ किमी मार्ग)',
      en: 'Regional Stations: Virar & Boisar (within the ~508 km Mumbai–Ahmedabad corridor)',
      hi: 'क्षेत्रीय स्टेशन: विरार एवं बोईसर (~508 किमी मुंबई–अहमदाबाद गलियारा)'
    },
    historicalBackground: {
      mr: 'नॅशनल हाय स्पीड रेल कॉर्पोरेशन लिमिटेड (NHSRCL) मार्फत भारतातील पहिल्या हाय-स्पीड रेल्वे मार्गाची बांधणी सुरू असून महाराष्ट्रातील पालघर जिल्ह्यात विरार व बोईसर येथे महत्त्वाची स्थानके व बोगदे उभारले जात आहेत.',
      en: 'Implemented by National High Speed Rail Corporation Limited (NHSRCL), connecting Mumbai and Ahmedabad with regional high-speed rail stations planned at Virar and Boisar.',
      hi: 'नेशनल हाई स्पीड रेल कॉर्पोरेशन लिमिटेड (NHSRCL) द्वारा संचालित इस परियोजना के तहत विरार और बोईसर में क्षेत्रीय स्टेशन निर्माण कार्य प्रगति पर है।'
    },
    implementingAuthority: {
      mr: 'नॅशनल हाय स्पीड रेल कॉर्पोरेशन लिमिटेड (NHSRCL)',
      en: 'National High Speed Rail Corporation Limited (NHSRCL)',
      hi: 'नेशनल हाई स्पीड रेल कॉर्पोरेशन लिमिटेड (NHSRCL)'
    },
    fundingAuthority: {
      mr: 'भारत सरकार (रेल्वे मंत्रालय), महाराष्ट्र व गुजरात राज्ये व आंतरराष्ट्रीय प्रकल्प वित्तपुरवठा',
      en: 'Government of India (Ministry of Railways), State Governments & Project Financing (per NHSRCL)',
      hi: 'भारत सरकार (रेल मंत्रालय), संबंधित राज्य सरकारें एवं परियोजना वित्तपोषण'
    },
    politicalAssociation: {
      mr: 'स्पष्ट श्रेय विभाजन: NHSRCL चा अधिकृत राष्ट्रीय पायाभूत सुविधा प्रकल्प.',
      en: 'Strict Authority Attribution: Official national infrastructure project executed by NHSRCL.',
      hi: 'स्पष्ट श्रेय नियम: NHSRCL द्वारा कार्यान्वित आधिकारिक राष्ट्रीय परियोजना।'
    },
    period: 'Under Construction (verify section timelines on nhsrcl.in)',
    projectStatus: 'under-construction',
    contentStatus: 'verified',
    keyFacts: [
      { label: { mr: 'एकूण कॉरिडॉर लांबी', en: 'Total Corridor Length', hi: 'कुल गलियारा लंबाई' }, value: { mr: 'सुमारे ५०८ किमी', en: 'Approximately 508 km', hi: 'लगभग 508 किमी' } },
      { label: { mr: 'नियोजित स्थानके', en: 'Planned Stations', hi: 'नियोजित स्टेशन' }, value: { mr: '१२ स्थानके (प्रादेशिक: विरार व बोईसर)', en: '12 stations (Regional: Virar & Boisar)', hi: '12 स्टेशन (क्षेत्रीय: विरार एवं बोईसर)' } },
      { label: { mr: 'अंमलबजावणी प्राधिकरण', en: 'Implementing Authority', hi: 'कार्यान्वयन प्राधिकरण' }, value: { mr: 'NHSRCL (nhsrcl.in)', en: 'NHSRCL (nhsrcl.in)', hi: 'NHSRCL (nhsrcl.in)' } }
    ],
    cautionNote: {
      mr: 'स्थिती टीप: अधिकृत उद्घाटन किंवा पूर्णत्व तारीख केवळ NHSRCL च्या अधिकृत प्रसिद्धीपत्रकानुसारच प्रमाणित मानली जाते.',
      en: 'Status Note: Official commissioning dates are reported only when formally established by NHSRCL.',
      hi: 'स्थिति नोट: आधिकारिक पूर्णता तिथि केवल NHSRCL की औपचारिक घोषणा के आधार पर ही दर्शायी जाती है।'
    },
    imageSrc: '/images/conceptual/dev_flyover_roads_concept.jpg',
    isConceptual: true,
    imageCaption: {
      mr: 'संकल्पनात्मक चित्र · मुंबई–अहमदाबाद हाय-स्पीड रेल कॉरिडॉर (विरार व बोईसर स्थानके — NHSRCL)',
      en: 'Conceptual Illustration · Mumbai–Ahmedabad High-Speed Rail Corridor (Virar & Boisar — NHSRCL)',
      hi: 'संकल्पनात्मक चित्र · मुंबई–अहमदाबाद हाई-स्पीड रेल कॉरिडोर (विरार एवं बोईसर — NHSRCL)'
    },
    sourceIds: ['nhsrcl-portal', 'pib-gov']
  },
  {
    id: 'borivali-virar-5th-6th-line',
    slug: 'borivali-virar-railway-expansion',
    sector: 'roads',
    sectorLabel: {
      mr: 'उपनगरीय रेल्वे विस्तार',
      en: 'Suburban Rail Capacity Expansion',
      hi: 'उपनगरीय रेल क्षमता विस्तार'
    },
    title: {
      mr: 'बोरिवली–विरार ५ वी आणि ६ वी रेल्वे मार्गिका विस्तार (MRVC)',
      en: 'Borivali–Virar 5th & 6th Railway Line Expansion (MRVC)',
      hi: 'बोरिवली–विरार 5वीं एवं 6ठी रेलवे लाइन विस्तार (MRVC)'
    },
    shortSummary: {
      mr: 'बोरिवली ते विरार दरम्यान प्रस्तावित ५ वी आणि ६ वी अतिरिक्त रेल्वे मार्गिका — वसई, नायगाव, नालासोपारा व विरार प्रवाशांसाठी उपनगरीय रेल्वे क्षमता वाढवण्याचा MRVC प्रकल्प.',
      en: 'Proposed fifth and sixth railway lines between Borivali and Virar implemented by MRVC to segregate suburban and mail/express traffic and increase commuter capacity.',
      hi: 'बोरिवली से विरार के बीच प्रस्तावित 5वीं और 6ठी रेलवे लाइन, जिसका उद्देश्य वसई–विरार के दैनिक यात्रियों हेतु उपनगरीय क्षमता बढ़ाना है (MRVC)।'
    },
    location: {
      mr: 'बोरिवली → दहिसर → मीरा रोड → भाईंदर → नायगाव → वसई रोड → नालासोपारा → विरार',
      en: 'Borivali → Dahisar → Mira Road → Bhayandar → Naigaon → Vasai Road → Nalasopara → Virar',
      hi: 'बोरिवली → दहिसर → मीरा रोड → भाईंदर → नायगांव → वसई रोड → नालासोपारा → विरार'
    },
    historicalBackground: {
      mr: 'वसई–विरारमधून मुंबईत दररोज प्रवास करणाऱ्या लाखो प्रवाशांसाठी अतिरिक्त लोकल फेऱ्या उपलब्ध करून देण्याकरिता बोरिवली–विरार ५ वी व ६ वी मार्गिका नियोजित केली आहे.',
      en: 'Planned under MUTP railway expansion frameworks to relieve congestion along one of India’s busiest suburban rail corridors serving Naigaon, Vasai Road, Nalasopara, and Virar.',
      hi: 'नायगांव, वसई रोड, नालासोपारा और विरार के लाखों दैनिक यात्रियों के लिए अतिरिक्त लोकल सेवाएं संभव बनाने हेतु यह विस्तार परियोजना नियोजित है।'
    },
    implementingAuthority: {
      mr: 'मुंबई रेल्वे विकास महामंडळ (MRVC)',
      en: 'Mumbai Railway Vikas Corporation (MRVC)',
      hi: 'मुंबई रेलवे विकास निगम (MRVC)'
    },
    fundingAuthority: {
      mr: 'रेल्वे मंत्रालय (भारत सरकार) व महाराष्ट्र शासन',
      en: 'Ministry of Railways (Govt. of India) & Government of Maharashtra',
      hi: 'रेल मंत्रालय (भारत सरकार) एवं महाराष्ट्र सरकार'
    },
    politicalAssociation: {
      mr: 'स्पष्ट श्रेय विभाजन: हा MRVC आणि भारतीय रेल्वेचा अधिकृत रेल्वे विस्तार प्रकल्प आहे.',
      en: 'Strict Authority Attribution: Official railway infrastructure project managed by MRVC.',
      hi: 'स्पष्ट श्रेय नियम: यह MRVC एवं भारतीय रेलवे की आधिकारिक परियोजना है।'
    },
    period: 'In Progress / Phased Implementation (verify on MRVC portal)',
    projectStatus: 'approved',
    contentStatus: 'verified',
    keyFacts: [
      { label: { mr: 'प्रकल्प व्याप्ती', en: 'Project Scope', hi: 'परियोजना क्षेत्र' }, value: { mr: 'बोरिवली–विरार ५ वी व ६ वी रेल्वे मार्गिका', en: 'Proposed 5th & 6th railway lines (Borivali–Virar)', hi: 'बोरिवली–विरार 5वीं व 6ठी रेलवे लाइन' } },
      { label: { mr: 'मुख्य उद्दिष्ट', en: 'Primary Objective', hi: 'मुख्य उद्देश्य' }, value: { mr: 'अतिरिक्त उपनगरीय रेल्वे क्षमता व वेगळे मार्ग', en: 'Additional suburban railway capacity', hi: 'अतिरिक्त उपनगरीय रेलवे क्षमता' } },
      { label: { mr: 'अंमलबजावणी प्राधिकरण', en: 'Implementing Authority', hi: 'कार्यान्वयन प्राधिकरण' }, value: { mr: 'MRVC (mrvc.indianrailways.gov.in)', en: 'Mumbai Railway Vikas Corporation (MRVC)', hi: 'मुंबई रेलवे विकास निगम (MRVC)' } }
    ],
    cautionNote: {
      mr: 'स्थिती टीप: जमीन संपादन, निविदा व पूर्णत्व वेळापत्रकाची अद्ययावत माहिती MRVC अधिकृत संकेतस्थळावरून तपासावी.',
      en: 'Status Note: Refer directly to mrvc.indianrailways.gov.in for official tender, land-acquisition and completion updates.',
      hi: 'स्थिति नोट: अद्यतन निविदा एवं पूर्णता जानकारी सीधे mrvc.indianrailways.gov.in पर देखें।'
    },
    imageSrc: '/images/verified/vasai_road_station.jpg',
    imageCaption: {
      mr: 'वसई रोड रेल्वे स्थानक — बोरिवली–विरार उपनगरीय कॉरिडॉर (सत्यापित छायाचित्र)',
      en: 'Vasai Road Railway Station — Borivali–Virar Suburban Rail Corridor (Verified Photograph)',
      hi: 'वसई रोड रेलवे स्टेशन — बोरिवली–विरार उपनगरीय गलियारा (सत्यापित चित्र)'
    },
    sourceIds: ['mrvc-portal', 'vvcmc-portal']
  }
];
