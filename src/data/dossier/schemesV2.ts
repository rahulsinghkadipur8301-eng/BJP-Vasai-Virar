import { LocalizedText } from './types';

export type SchemeJurisdiction = 'national' | 'maharashtra';

export interface GovernmentSchemeCardData {
  id: string;
  jurisdiction: SchemeJurisdiction;
  category: LocalizedText;
  title: LocalizedText;
  ministryOrDept: LocalizedText;
  summary: LocalizedText;
  eligibilityOverview: LocalizedText;
  officialPortalUrl: string;
  officialPortalLabel: string;
  imageSrc: string;
}

/**
 * 8 Official National (Government of India) Public Welfare Schemes.
 * Strictly factual descriptions — zero invented cash amounts, quotas, or unofficial deadlines.
 */
export const NATIONAL_GOVERNMENT_SCHEMES: readonly GovernmentSchemeCardData[] = [
  {
    id: 'nat-pmay',
    jurisdiction: 'national',
    category: { mr: 'गृहनिर्माण', en: 'Housing', hi: 'आवास' },
    title: {
      mr: 'प्रधानमंत्री आवास योजना (PMAY)',
      en: 'Pradhan Mantri Awas Yojana (PMAY)',
      hi: 'प्रधानमंत्री आवास योजना (PMAY)'
    },
    ministryOrDept: {
      mr: 'गृहनिर्माण व शहरी कार्य मंत्रालय / ग्रामविकास मंत्रालय',
      en: 'Ministry of Housing & Urban Affairs / Rural Development',
      hi: 'आवासन एवं शहरी कार्य मंत्रालय / ग्रामीण विकास मंत्रालय'
    },
    summary: {
      mr: 'शहरी व ग्रामीण भागातील पात्र कुटुंबांना पक्के घर उपलब्ध करून देणारी केंद्र शासनाची गृहनिर्माण योजना.',
      en: 'Central government housing mission supporting eligible urban and rural households toward pucca housing through official municipal and gram panchayat channels.',
      hi: 'शहरी एवं ग्रामीण क्षेत्रों के पात्र परिवारों को पक्का मकान उपलब्ध कराने हेतु केंद्र सरकार की आवास योजना।'
    },
    eligibilityOverview: {
      mr: 'अधिकृत पोर्टलवरील अद्ययावत शहरी (PMAY-U) व ग्रामीण (PMAY-G) निकषांनुसार पात्रता तपासावी.',
      en: 'Eligibility and application windows follow current official Ministry guidelines published on pmaymis.gov.in.',
      hi: 'पात्रता एवं आवेदन प्रक्रिया pmaymis.gov.in पर प्रकाशित आधिकारिक दिशानिर्देशों के अनुसार।'
    },
    officialPortalUrl: 'https://pmaymis.gov.in/',
    officialPortalLabel: 'pmaymis.gov.in',
    imageSrc: '/images/schemes/scheme_pmay_housing.jpg'
  },
  {
    id: 'nat-pmjay',
    jurisdiction: 'national',
    category: { mr: 'आरोग्य विमा', en: 'Healthcare', hi: 'स्वास्थ्य बीमा' },
    title: {
      mr: 'आयुष्मान भारत (PM-JAY)',
      en: 'Ayushman Bharat (PM-JAY)',
      hi: 'आयुष्मान भारत (PM-JAY)'
    },
    ministryOrDept: {
      mr: 'राष्ट्रीय आरोग्य प्राधिकरण (NHA), भारत सरकार',
      en: 'National Health Authority (NHA), Govt. of India',
      hi: 'राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA), भारत सरकार'
    },
    summary: {
      mr: 'सूचीबद्ध शासकीय व खाजगी रुग्णालयांमध्ये पात्र कुटुंबांना कॅशलेस द्वितीय व तृतीय स्तरीय उपचारांचे आरोग्य संरक्षण.',
      en: 'Public health assurance providing cashless secondary and tertiary hospitalisation coverage for eligible beneficiary families at empanelled hospitals.',
      hi: 'सूचीबद्ध अस्पतालों में पात्र परिवारों को कैशलेस द्वितीयक एवं तृतीयक उपचार हेतु स्वास्थ्य सुरक्षा योजना।'
    },
    eligibilityOverview: {
      mr: 'पात्रता व आयुष्मान कार्ड तपासणीसाठी अधिकृत NHA लाभार्थी पोर्टल वापरावे.',
      en: 'Check beneficiary eligibility and hospital empanelment directly on the official NHA portal.',
      hi: 'पात्रता व अस्पताल सूची की जाँच आधिकारिक NHA पोर्टल पर करें।'
    },
    officialPortalUrl: 'https://pmjay.gov.in/',
    officialPortalLabel: 'pmjay.gov.in',
    imageSrc: '/images/conceptual/dev_achole_hospital_concept.jpg'
  },
  {
    id: 'nat-ujjwala',
    jurisdiction: 'national',
    category: { mr: 'स्वच्छ इंधन', en: 'Clean Cooking Fuel', hi: 'स्वच्छ ईंधन' },
    title: {
      mr: 'प्रधानमंत्री उज्ज्वला योजना',
      en: 'PM Ujjwala Yojana',
      hi: 'प्रधानमंत्री उज्ज्वला योजना'
    },
    ministryOrDept: {
      mr: 'पेट्रोलियम व नैसर्गिक वायू मंत्रालय',
      en: 'Ministry of Petroleum & Natural Gas',
      hi: 'पेट्रोलियम एवं प्राकृतिक गैस मंत्रालय'
    },
    summary: {
      mr: 'पात्र कुटुंबांतील महिलांना स्वच्छ स्वयंपाकासाठी LPG गॅस जोडणी उपलब्ध करून देणारी केंद्र शासनाची योजना.',
      en: 'Central welfare scheme extending clean LPG cooking-fuel connections to eligible adult women from qualifying households via public oil-marketing distributors.',
      hi: 'पात्र परिवारों की महिलाओं को स्वच्छ ईंधन हेतु LPG गैस कनेक्शन उपलब्ध कराने की केंद्रीय योजना।'
    },
    eligibilityOverview: {
      mr: 'अधिकृत पोर्टल किंवा जवळच्या अधिकृत LPG वितरकामार्फत अद्ययावत निकष व अर्ज प्रक्रिया तपासावी.',
      en: 'Confirm latest category criteria and KYC procedures on pmuy.gov.in or at authorised LPG distributors.',
      hi: 'अद्यतन पात्रता व KYC प्रक्रिया pmuy.gov.in या अधिकृत गैस वितरक से सत्यापित करें।'
    },
    officialPortalUrl: 'https://www.pmuy.gov.in/',
    officialPortalLabel: 'pmuy.gov.in',
    imageSrc: '/images/schemes/scheme_clean_lpg.jpg'
  },
  {
    id: 'nat-pmkisan',
    jurisdiction: 'national',
    category: { mr: 'कृषी सहाय्य', en: 'Farmer Support', hi: 'कृषि सहायता' },
    title: {
      mr: 'पीएम-किसान सन्मान निधी (PM-KISAN)',
      en: 'PM-KISAN Samman Nidhi',
      hi: 'पीएम-किसान सम्मान निधि (PM-KISAN)'
    },
    ministryOrDept: {
      mr: 'कृषी व शेतकरी कल्याण मंत्रालय',
      en: 'Ministry of Agriculture & Farmers Welfare',
      hi: 'कृषि एवं किसान कल्याण मंत्रालय'
    },
    summary: {
      mr: 'पात्र भूधारक शेतकरी कुटुंबांना थेट बँक खात्यात (DBT) उत्पन्न सहाय्य देणारी केंद्र शासनाची योजना.',
      en: 'Direct Benefit Transfer (DBT) income-support programme for eligible landholding farmer families across India, administered through verified land & e-KYC records.',
      hi: 'पात्र भूमिधारक किसान परिवारों को प्रत्यक्ष लाभ अंतरण (DBT) द्वारा आय सहायता प्रदान करने की केंद्रीय योजना।'
    },
    eligibilityOverview: {
      mr: 'शेतकरी नोंदणी, e-KYC व हप्ता स्थिती अधिकृत pmkisan.gov.in पोर्टलवर तपासता येते.',
      en: 'Verify farmer registration, e-KYC, and instalment status exclusively on pmkisan.gov.in.',
      hi: 'किसान पंजीकरण, e-KYC एवं किस्त की स्थिति pmkisan.gov.in पर जाँचें।'
    },
    officialPortalUrl: 'https://pmkisan.gov.in/',
    officialPortalLabel: 'pmkisan.gov.in',
    imageSrc: '/images/schemes/scheme_indian_farming.jpg'
  },
  {
    id: 'nat-jjm',
    jurisdiction: 'national',
    category: { mr: 'पेयजल पुरवठा', en: 'Drinking Water', hi: 'पेयजल आपूर्ति' },
    title: {
      mr: 'जल जीवन मिशन',
      en: 'Jal Jeevan Mission',
      hi: 'जल जीवन मिशन'
    },
    ministryOrDept: {
      mr: 'जल शक्ती मंत्रालय, भारत सरकार',
      en: 'Ministry of Jal Shakti, Govt. of India',
      hi: 'जल शक्ति मंत्रालय, भारत सरकार'
    },
    summary: {
      mr: 'ग्रामीण कुटुंबांना कार्यरत घरगुती नळ जोडणीद्वारे सुरक्षित व नियमित पिण्याचे पाणी पोहोचविण्याचे राष्ट्रीय अभियान.',
      en: 'National drinking-water mission partnering with state agencies and gram panchayats to expand functional household tap connections in rural areas.',
      hi: 'ग्रामीण परिवारों को कार्यरत नल कनेक्शन के माध्यम से सुरक्षित पेयजल पहुँचाने का राष्ट्रीय अभियान।'
    },
    eligibilityOverview: {
      mr: 'गावातील नळ जोडणी प्रगती व पाणी गुणवत्ता अहवाल जल जीवन मिशन डॅशबोर्डवर उपलब्ध आहेत.',
      en: 'Village tap-connection dashboards and water-quality reports are published on jaljeevanmission.gov.in.',
      hi: 'ग्राम स्तरीय प्रगति एवं जल गुणवत्ता विवरण jaljeevanmission.gov.in पर उपलब्ध हैं।'
    },
    officialPortalUrl: 'https://jaljeevanmission.gov.in/',
    officialPortalLabel: 'jaljeevanmission.gov.in',
    imageSrc: '/images/verified/surya_regional_water_supply_project.png'
  },
  {
    id: 'nat-vishwakarma',
    jurisdiction: 'national',
    category: { mr: 'कारागीर कौशल्य', en: 'Artisans & Skills', hi: 'कारीगर कौशल' },
    title: {
      mr: 'पीएम विश्वकर्मा योजना',
      en: 'PM Vishwakarma Yojana',
      hi: 'पीएम विश्वकर्मा योजना'
    },
    ministryOrDept: {
      mr: 'सूक्ष्म, लघु व मध्यम उद्योग मंत्रालय (MSME)',
      en: 'Ministry of Micro, Small & Medium Enterprises (MSME)',
      hi: 'सूक्ष्म, लघु एवं मध्यम उद्यम मंत्रालय (MSME)'
    },
    summary: {
      mr: 'पारंपरिक हस्तकला व कारागिरांसाठी कौशल्य प्रशिक्षण, ओळख प्रमाणपत्र, आधुनिक अवजारे व सवलतीच्या कर्ज सहाय्याची योजना.',
      en: 'End-to-end recognition, skill upskilling, toolkit support, and collateral-free credit access for traditional artisans and craftspeople across notified trades.',
      hi: 'पारंपरिक कारीगरों एवं शिल्पकारों के लिए पहचान प्रमाणपत्र, कौशल प्रशिक्षण, टूलकिट और रियायती ऋण सहायता।'
    },
    eligibilityOverview: {
      mr: 'अधिसूचित पारंपरिक व्यवसायांची यादी व CSC नोंदणी माहिती pmvishwakarma.gov.in वर उपलब्ध आहे.',
      en: 'Review covered trades and official CSC registration steps at pmvishwakarma.gov.in.',
      hi: 'अधिसूचित व्यवसायों की सूची व CSC पंजीकरण प्रक्रिया pmvishwakarma.gov.in पर देखें।'
    },
    officialPortalUrl: 'https://pmvishwakarma.gov.in/',
    officialPortalLabel: 'pmvishwakarma.gov.in',
    imageSrc: '/images/schemes/scheme_artisan_craft.jpg'
  },
  {
    id: 'nat-mudra',
    jurisdiction: 'national',
    category: { mr: 'सूक्ष्म उद्योग कर्ज', en: 'Micro-Enterprise', hi: 'सूक्ष्म उद्यम ऋण' },
    title: {
      mr: 'प्रधानमंत्री मुद्रा योजना (PMMY)',
      en: 'PM Mudra Yojana (PMMY)',
      hi: 'प्रधानमंत्री मुद्रा योजना (PMMY)'
    },
    ministryOrDept: {
      mr: 'वित्तीय सेवा विभाग, अर्थ मंत्रालय',
      en: 'Department of Financial Services, Ministry of Finance',
      hi: 'वित्तीय सेवा विभाग, वित्त मंत्रालय'
    },
    summary: {
      mr: 'लघु उद्योजक, दुकानदार व स्वयंरोजगारासाठी बँका व अधिकृत वित्तीय संस्थांमार्फत तारणमुक्त व्यवसाय कर्ज सुविधा.',
      en: 'Facilitates institutional credit from banks, NBFCs, and MFIs for non-corporate, non-farm small and micro enterprises across Shishu, Kishor, and Tarun categories.',
      hi: 'लघु एवं सूक्ष्म उद्यमियों को बैंकों व वित्तीय संस्थाओं के माध्यम से व्यवसाय ऋण सुविधा।'
    },
    eligibilityOverview: {
      mr: 'बँक व JanSamarth पोर्टलवरील अद्ययावत कर्ज श्रेणी व कागदपत्रे तपासावीत.',
      en: 'Review current loan categories and participating lenders directly on mudra.org.in.',
      hi: 'अद्यतन ऋण श्रेणियाँ एवं सहभागी बैंकों का विवरण mudra.org.in पर देखें।'
    },
    officialPortalUrl: 'https://www.mudra.org.in/',
    officialPortalLabel: 'mudra.org.in',
    imageSrc: '/images/schemes/scheme_women_welfare.jpg'
  },
  {
    id: 'nat-svanidhi',
    jurisdiction: 'national',
    category: { mr: 'पथविक्रेते', en: 'Street Vendors', hi: 'पथ विक्रेता' },
    title: {
      mr: 'पीएम स्वनिधी योजना (PM SVANidhi)',
      en: 'PM SVANidhi',
      hi: 'पीएम स्वनिधि योजना (PM SVANidhi)'
    },
    ministryOrDept: {
      mr: 'गृहनिर्माण व शहरी कार्य मंत्रालय (MoHUA)',
      en: 'Ministry of Housing & Urban Affairs (MoHUA)',
      hi: 'आवासन एवं शहरी कार्य मंत्रालय (MoHUA)'
    },
    summary: {
      mr: 'शहरी पथविक्रेत्यांना व्यवसायासाठी खेळते भांडवल कर्ज व डिजिटल व्यवहारांना प्रोत्साहन देणारी सूक्ष्म कर्ज योजना.',
      en: 'Micro-credit facility supporting urban street vendors with formal working-capital loans and incentives for digital payment adoption through municipal ULBs.',
      hi: 'शहरी पथ विक्रेताओं को कार्यशील पूंजी ऋण एवं डिजिटल लेन-देन प्रोत्साहन प्रदान करने की सूक्ष्म ऋण योजना।'
    },
    eligibilityOverview: {
      mr: 'महापालिका प्रमाणपत्र/शिफारस पत्र व अर्ज स्थिती pmsvanidhi.mohua.gov.in वर उपलब्ध आहे.',
      en: 'Check urban local body vendor documentation and loan application guidance on pmsvanidhi.mohua.gov.in.',
      hi: 'नगर निकाय पंजीकरण एवं आवेदन मार्गदर्शन pmsvanidhi.mohua.gov.in पर उपलब्ध है।'
    },
    officialPortalUrl: 'https://pmsvanidhi.mohua.gov.in/',
    officialPortalLabel: 'pmsvanidhi.mohua.gov.in',
    imageSrc: '/images/schemes/scheme_artisan_craft.jpg'
  }
];

/**
 * 8 Official Government of Maharashtra Public Welfare Schemes.
 * Strictly factual summaries linking to verified maharashtra.gov.in portals.
 */
export const MAHARASHTRA_GOVERNMENT_SCHEMES: readonly GovernmentSchemeCardData[] = [
  {
    id: 'mh-ladki-bahin',
    jurisdiction: 'maharashtra',
    category: { mr: 'महिला सक्षमीकरण', en: 'Women Welfare', hi: 'महिला कल्याण' },
    title: {
      mr: 'मुख्यमंत्री माझी लाडकी बहीण योजना',
      en: 'Mukhyamantri Majhi Ladki Bahin Yojana',
      hi: 'मुख्यमंत्री माझी लाडकी बहीण योजना'
    },
    ministryOrDept: {
      mr: 'महिला व बाल विकास विभाग, महाराष्ट्र शासन',
      en: 'Women & Child Development Dept., Govt. of Maharashtra',
      hi: 'महिला एवं बाल विकास विभाग, महाराष्ट्र शासन'
    },
    summary: {
      mr: 'महाराष्ट्रातील पात्र महिलांच्या आर्थिक स्वावलंबनासाठी व आरोग्य-पोषण सुधारणेसाठी थेट लाभ हस्तांतरण (DBT) राज्य योजना.',
      en: 'State direct-benefit welfare programme designed to strengthen financial independence, nutrition, and family decision-making for eligible women residents of Maharashtra.',
      hi: 'महाराष्ट्र की पात्र महिलाओं के आर्थिक स्वावलंबन और पोषण सुधार हेतु राज्य की प्रत्यक्ष लाभ योजना।'
    },
    eligibilityOverview: {
      mr: 'अद्ययावत शासन निर्णय (GR), पात्रता व e-KYC सूचना अधिकृत पोर्टलवर तपासाव्यात.',
      en: 'Verify current Government Resolutions (GRs), income criteria, and status updates on ladakibahin.maharashtra.gov.in.',
      hi: 'अद्यतन शासनादेश (GR), पात्रता एवं आवेदन स्थिति ladakibahin.maharashtra.gov.in पर जाँचें।'
    },
    officialPortalUrl: 'https://ladakibahin.maharashtra.gov.in/',
    officialPortalLabel: 'ladakibahin.maharashtra.gov.in',
    imageSrc: '/images/schemes/scheme_women_welfare.jpg'
  },
  {
    id: 'mh-lek-ladki',
    jurisdiction: 'maharashtra',
    category: { mr: 'मुलींचे शिक्षण', en: 'Girl Child Education', hi: 'बालिका शिक्षा' },
    title: {
      mr: 'लेक लाडकी योजना',
      en: 'Lek Ladki Yojana',
      hi: 'लेक लाडकी योजना'
    },
    ministryOrDept: {
      mr: 'महिला व बाल विकास विभाग, महाराष्ट्र शासन',
      en: 'Women & Child Development Dept., Govt. of Maharashtra',
      hi: 'महिला एवं बाल विकास विभाग, महाराष्ट्र शासन'
    },
    summary: {
      mr: 'पिवळ्या व केशरी शिधापत्रिकाधारक पात्र कुटुंबांतील मुलींच्या जन्मापासून शिक्षणापर्यंत टप्प्याटप्प्याने आर्थिक सहाय्य देणारी राज्य योजना.',
      en: 'Phased state financial-assistance scheme supporting the birth, schooling, and higher education of girls in eligible yellow and orange ration-card households in Maharashtra.',
      hi: 'पात्र पीले एवं केसरिया राशन कार्ड परिवारों की बालिकाओं के जन्म से शिक्षा तक चरणबद्ध राज्य वित्तीय सहायता।'
    },
    eligibilityOverview: {
      mr: 'अंगणवाडी सेविका व अधिकृत महिला व बाल विकास विभागाच्या शासन निर्णयानुसार अर्ज प्रक्रिया.',
      en: 'Applications and milestone verifications are processed through Anganwadi centres under WCD Maharashtra rules.',
      hi: 'आवेदन एवं सत्यापन आंगनवाड़ी केंद्रों व महिला एवं बाल विकास विभाग के नियमों के अनुसार।'
    },
    officialPortalUrl: 'https://womenchild.maharashtra.gov.in/',
    officialPortalLabel: 'womenchild.maharashtra.gov.in',
    imageSrc: '/images/conceptual/vision_university_campus.jpg'
  },
  {
    id: 'mh-namo-shetkari',
    jurisdiction: 'maharashtra',
    category: { mr: 'शेतकरी सहाय्य', en: 'Farmer Income Support', hi: 'किसान सहायता' },
    title: {
      mr: 'नमो शेतकरी महासन्मान निधी योजना',
      en: 'Namo Shetkari Mahasanman Nidhi',
      hi: 'नमो शेतकरी महासम्मान निधि योजना'
    },
    ministryOrDept: {
      mr: 'कृषी विभाग, महाराष्ट्र शासन',
      en: 'Department of Agriculture, Govt. of Maharashtra',
      hi: 'कृषि विभाग, महाराष्ट्र शासन'
    },
    summary: {
      mr: 'पीएम-किसान पात्र महाराष्ट्रातील शेतकऱ्यांना राज्य शासनाकडून अतिरिक्त थेट उत्पन्न सहाय्य देणारी योजना.',
      en: 'State top-up income-support scheme providing supplementary direct benefit transfers to eligible PM-KISAN beneficiary farmers registered in Maharashtra.',
      hi: 'महाराष्ट्र के पीएम-किसान पात्र किसानों को राज्य शासन की ओर से अतिरिक्त प्रत्यक्ष आय सहायता योजना।'
    },
    eligibilityOverview: {
      mr: 'लाभार्थी स्थिती व हप्त्यांची माहिती अधिकृत महाडीबीटी / नमो शेतकरी पोर्टलवर तपासावी.',
      en: 'Check beneficiary status and state DBT updates directly on nsmny.mahait.org.',
      hi: 'लाभार्थी स्थिति एवं राज्य DBT विवरण nsmny.mahait.org पर देखें।'
    },
    officialPortalUrl: 'https://nsmny.mahait.org/',
    officialPortalLabel: 'nsmny.mahait.org',
    imageSrc: '/images/schemes/scheme_indian_farming.jpg'
  },
  {
    id: 'mh-yuva-karya',
    jurisdiction: 'maharashtra',
    category: { mr: 'युवक प्रशिक्षण', en: 'Youth Apprenticeship', hi: 'युवा प्रशिक्षण' },
    title: {
      mr: 'मुख्यमंत्री युवा कार्य प्रशिक्षण योजना',
      en: 'Mukhyamantri Yuva Karya Prashikshan Yojana',
      hi: 'मुख्यमंत्री युवा कार्य प्रशिक्षण योजना'
    },
    ministryOrDept: {
      mr: 'कौशल्य, रोजगार, उद्योजकता व नाविन्यता विभाग',
      en: 'Skill, Employment, Entrepreneurship & Innovation Dept.',
      hi: 'कौशल, रोजगार, उद्यमिता एवं नवाचार विभाग'
    },
    summary: {
      mr: 'राज्यातील पात्र सुशिक्षित युवकांना उद्योग व शासकीय आस्थापनांमध्ये प्रत्यक्ष कार्य अनुभव व विद्यावेतन प्रशिक्षण देणारी योजना.',
      en: 'State on-the-job internship and practical workplace training initiative connecting eligible educated youth in Maharashtra with participating establishments.',
      hi: 'राज्य के पात्र शिक्षित युवाओं को उद्योगों व प्रतिष्ठानों में व्यावहारिक कार्य प्रशिक्षण देने की योजना।'
    },
    eligibilityOverview: {
      mr: 'युवक व आस्थापना नोंदणीसाठी अधिकृत महास्वयम रोजगार पोर्टल वापरावे.',
      en: 'Candidate and establishment registration is administered on rojgar.mahaswayam.gov.in.',
      hi: 'अभ्यर्थी एवं प्रतिष्ठान पंजीकरण rojgar.mahaswayam.gov.in पर किया जाता है।'
    },
    officialPortalUrl: 'https://rojgar.mahaswayam.gov.in/',
    officialPortalLabel: 'rojgar.mahaswayam.gov.in',
    imageSrc: '/images/conceptual/timeline_2013_employment.jpg'
  },
  {
    id: 'mh-annapurna',
    jurisdiction: 'maharashtra',
    category: { mr: 'गृह इंधन सहाय्य', en: 'Household LPG Support', hi: 'घरेलू ईंधन सहायता' },
    title: {
      mr: 'मुख्यमंत्री अन्नपूर्णा योजना',
      en: 'Mukhyamantri Annapurna Yojana',
      hi: 'मुख्यमंत्री अन्नपूर्णा योजना'
    },
    ministryOrDept: {
      mr: 'अन्न, नागरी पुरवठा व ग्राहक संरक्षण विभाग',
      en: 'Food, Civil Supplies & Consumer Protection Dept.',
      hi: 'खाद्य, नागरिक आपूर्ति एवं उपभोक्ता संरक्षण विभाग'
    },
    summary: {
      mr: 'पात्र उज्ज्वला व माझी लाडकी बहीण लाभार्थी कुटुंबांना घरगुती गॅस सिलेंडर रिफिल सहाय्य देणारी महाराष्ट्र राज्य योजना.',
      en: 'Maharashtra state welfare initiative extending annual domestic LPG cylinder refill support to eligible qualifying households under state Food & Civil Supplies norms.',
      hi: 'पात्र परिवारों को घरेलू गैस सिलेंडर रिफिल सहायता प्रदान करने वाली महाराष्ट्र शासन की योजना।'
    },
    eligibilityOverview: {
      mr: 'पात्रता व अनुदान वितरणाचे अद्ययावत शासन निर्णय mahafood.gov.in वर उपलब्ध आहेत.',
      en: 'Official government resolutions and distribution guidelines are published on mahafood.gov.in.',
      hi: 'आधिकारिक शासनादेश एवं वितरण नियम mahafood.gov.in पर उपलब्ध हैं।'
    },
    officialPortalUrl: 'https://mahafood.gov.in/',
    officialPortalLabel: 'mahafood.gov.in',
    imageSrc: '/images/schemes/scheme_clean_lpg.jpg'
  },
  {
    id: 'mh-vayoshri',
    jurisdiction: 'maharashtra',
    category: { mr: 'ज्येष्ठ नागरिक', en: 'Senior Citizens', hi: 'वरिष्ठ नागरिक' },
    title: {
      mr: 'मुख्यमंत्री वयोश्री योजना',
      en: 'Mukhyamantri Vayoshri Yojana',
      hi: 'मुख्यमंत्री वयोश्री योजना'
    },
    ministryOrDept: {
      mr: 'सामाजिक न्याय व विशेष सहाय्य विभाग, महाराष्ट्र',
      en: 'Social Justice & Special Assistance Dept., Maharashtra',
      hi: 'सामाजिक न्याय एवं विशेष सहायता विभाग, महाराष्ट्र'
    },
    summary: {
      mr: 'राज्यातील पात्र ज्येष्ठ नागरिकांना वयोमानपरत्वे आवश्यक सहाय्यक उपकरणे व आरोग्य सुविधांसाठी थेट अर्थसहाय्य देणारी योजना.',
      en: 'State support scheme helping eligible senior citizens in Maharashtra acquire age-related assistive aids and physical wellness devices through DBT.',
      hi: 'महाराष्ट्र के पात्र वरिष्ठ नागरिकों को आयु-संबंधी सहायक उपकरणों हेतु राज्य वित्तीय सहायता योजना।'
    },
    eligibilityOverview: {
      mr: 'वयोमर्यादा, उत्पन्न निकष व अर्ज प्रक्रिया सामाजिक न्याय विभागाच्या अधिकृत संकेतस्थळावर तपासावी.',
      en: 'Review age and income eligibility rules on the Department of Social Justice portal (sjsa.maharashtra.gov.in).',
      hi: 'आयु, आय पात्रता एवं आवेदन प्रक्रिया sjsa.maharashtra.gov.in पर सत्यापित करें।'
    },
    officialPortalUrl: 'https://sjsa.maharashtra.gov.in/',
    officialPortalLabel: 'sjsa.maharashtra.gov.in',
    imageSrc: '/images/schemes/scheme_senior_wellness.jpg'
  },
  {
    id: 'mh-tirth-darshan',
    jurisdiction: 'maharashtra',
    category: { mr: 'ज्येष्ठ नागरिक यात्रा', en: 'Senior Pilgrimage', hi: 'वरिष्ठ तीर्थ यात्रा' },
    title: {
      mr: 'मुख्यमंत्री तीर्थ दर्शन योजना',
      en: 'Mukhyamantri Tirth Darshan Yojana',
      hi: 'मुख्यमंत्री तीर्थ दर्शन योजना'
    },
    ministryOrDept: {
      mr: 'सामाजिक न्याय व विशेष सहाय्य विभाग, महाराष्ट्र',
      en: 'Social Justice & Special Assistance Dept., Maharashtra',
      hi: 'सामाजिक न्याय एवं विशेष सहायता विभाग, महाराष्ट्र'
    },
    summary: {
      mr: 'महाराष्ट्रातील सर्व धर्मांतील पात्र ज्येष्ठ नागरिकांना अधिसूचित तीर्थक्षेत्रांच्या यात्रेसाठी राज्य शासनाची सहाय्य योजना.',
      en: 'Inclusive state scheme enabling eligible senior citizens across faiths in Maharashtra to undertake journeys to notified pilgrimage sites under official department guidelines.',
      hi: 'महाराष्ट्र के सभी धर्मों के पात्र वरिष्ठ नागरिकों को अधिसूचित तीर्थस्थलों की यात्रा हेतु राज्य सहायता योजना।'
    },
    eligibilityOverview: {
      mr: 'अधिसूचित तीर्थस्थळांची यादी व जिल्हास्तरीय निवड प्रक्रिया सामाजिक न्याय विभागामार्फत प्रकाशित केली जाते.',
      en: 'Notified pilgrimage lists and district selection norms are published by Social Justice & Special Assistance Dept.',
      hi: 'अधिसूचित तीर्थस्थलों की सूची व जिला चयन प्रक्रिया सामाजिक न्याय विभाग द्वारा जारी की जाती है।'
    },
    officialPortalUrl: 'https://sjsa.maharashtra.gov.in/',
    officialPortalLabel: 'sjsa.maharashtra.gov.in',
    imageSrc: '/images/verified/jivdani_virar.jpg'
  },
  {
    id: 'mh-baliraja-vij',
    jurisdiction: 'maharashtra',
    category: { mr: 'कृषी वीज सवलत', en: 'Agricultural Power', hi: 'कृषि बिजली राहत' },
    title: {
      mr: 'मुख्यमंत्री बळीराजा मोफत वीज योजना',
      en: 'Mukhyamantri Baliraja Vij Savlat Yojana',
      hi: 'मुख्यमंत्री बलीराजा बिजली राहत योजना'
    },
    ministryOrDept: {
      mr: 'ऊर्जा विभाग, महाराष्ट्र शासन (महावितरण)',
      en: 'Energy Department, Govt. of Maharashtra (MSEDCL)',
      hi: 'ऊर्जा विभाग, महाराष्ट्र शासन (महावितरण)'
    },
    summary: {
      mr: 'राज्यातील पात्र कृषी पंपधारक शेतकऱ्यांना वीज बिलात सवलत देणारी महाराष्ट्र शासनाची कृषी ऊर्जा सहाय्य योजना.',
      en: 'State agricultural power-tariff relief programme administered via MSEDCL for eligible farm-pump consumers in Maharashtra per official Energy Department notifications.',
      hi: 'महाराष्ट्र के पात्र कृषि पंप उपभोक्ता किसानों को बिजली बिल में राहत प्रदान करने की राज्य ऊर्जा योजना।'
    },
    eligibilityOverview: {
      mr: 'कृषी पंप अश्वशक्ती निकष व बिल सवलत तपशील महावितरण (mahadiscom.in) पोर्टलवर उपलब्ध आहेत.',
      en: 'Verify pump-capacity criteria and tariff relief details on mahadiscom.in.',
      hi: 'कृषि पंप क्षमता मानदंड एवं बिल राहत विवरण mahadiscom.in पर देखें।'
    },
    officialPortalUrl: 'https://www.mahadiscom.in/',
    officialPortalLabel: 'mahadiscom.in',
    imageSrc: '/images/conceptual/dev_solar_utilities_concept.jpg'
  }
];
