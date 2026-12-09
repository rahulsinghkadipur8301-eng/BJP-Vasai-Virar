import { type LocalizedText, type WorkCategoryDossier } from './types';

export interface GovernmentSchemeRecord {
  id: string;
  level: 'central' | 'state';
  category: 'housing' | 'health' | 'agriculture' | 'livelihood' | 'water-sanitation' | 'citizen-services' | 'social-security';
  name: LocalizedText;
  department: LocalizedText;
  overview: LocalizedText;
  eligibility: LocalizedText;
  documents: LocalizedText;
  applicationProcess: LocalizedText;
  officialUrl?: string;
  portalVerificationNote?: LocalizedText;
  helpdesk: LocalizedText;
  lastVerified: string;
}

export interface PublicInitiativeCategorySlot {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
}

export const PUBLIC_INITIATIVE_CATEGORIES: readonly PublicInitiativeCategorySlot[] = [
  { id: 'healthcare-camps', title: { mr: 'आरोग्य तपासणी शिबिरे', en: 'Healthcare Camps', hi: 'स्वास्थ्य जांच शिविर' }, description: { mr: 'प्रमाणित दिनांक, ठिकाण, आयोजक संस्था व छायाचित्रांसह अद्ययावत करण्यासाठी संपादनीय श्रेणी.', en: 'Editable record slot awaiting confirmed dates, locations, organising bodies, and cleared photos.', hi: 'सत्यापित दिनांक, स्थान, आयोजक संस्था और अधिकृत चित्रों के साथ अद्यतन हेतु संपादनीय श्रेणी।' } },
  { id: 'blood-donation', title: { mr: 'रक्तदान शिबिरे', en: 'Blood Donation Camps', hi: 'रक्तदान शिविर' }, description: { mr: 'प्रमाणित शिबिर नोंदी संपादनीय टप्प्यात (काल्पनिक आकडे नाहीत).', en: 'Editable record slot — no fabricated event or donor counts displayed.', hi: 'संपादनीय श्रेणी — कोई काल्पनिक संख्या प्रदर्शित नहीं।' } },
  { id: 'scheme-sessions', title: { mr: 'शासकीय योजना मार्गदर्शन शिबिरे', en: 'Government Scheme Information Sessions', hi: 'सरकारी योजना जानकारी सत्र' }, description: { mr: 'नागरिकांना अधिकृत शासकीय योजनांची माहिती देणारे प्रमाणित उपक्रम.', en: 'Public awareness sessions guiding citizens to official government portals (scheme eligibility is independent of party affiliation).', hi: 'नागरिकों को आधिकारिक सरकारी पोर्टल की जानकारी देने वाले प्रमाणित सत्र।' } },
  { id: 'public-grievance', title: { mr: 'जनता दरबार व नागरी तक्रार निवारण सभा', en: 'Public Grievance Meetings', hi: 'जनसुनवाई एवं शिकायत निवारण बैठकें' }, description: { mr: 'प्रमाणित वेळापत्रक व ठिकाणांसह अद्ययावत करण्यासाठी संपादनीय श्रेणी.', en: 'Editable record slot pending confirmed local schedules and venues.', hi: 'सत्यापित समय-सारणी एवं स्थान हेतु संपादनीय श्रेणी।' } },
  { id: 'office-services', title: { mr: 'जनसंपर्क कार्यालय नागरी सहाय्य', en: 'Public-Contact Office Services', hi: 'जनसंपर्क कार्यालय सेवाएं' }, description: { mr: 'जनसंपर्क कार्यालयांतील प्रमाणित नागरिक सहाय्य नोंदी.', en: 'Documented citizen guidance services at confirmed representative offices.', hi: 'सत्यापित जनप्रतिनिधि कार्यालयों में नागरिक सहायता अभिलेख।' } },
  { id: 'education-programmes', title: { mr: 'शैक्षणिक उपक्रम', en: 'Educational Programmes', hi: 'शैक्षणिक कार्यक्रम' }, description: { mr: 'विद्यार्थी मार्गदर्शन व शैक्षणिक उपक्रमांच्या प्रमाणित नोंदींसाठी कक्ष.', en: 'Editable slot for verified student seminars and educational support events.', hi: 'सत्यापित शैक्षणिक कार्यक्रमों के अभिलेख हेतु श्रेणी।' } },
  { id: 'environment-activities', title: { mr: 'पर्यावरण व वृक्षारोपण उपक्रम', en: 'Environmental Activities', hi: 'पर्यावरण गतिविधियाँ' }, description: { mr: 'प्रमाणित वृक्षारोपण व पर्यावरण संवर्धन नोंदींसाठी संपादनीय कक्ष.', en: 'Editable slot for confirmed tree-plantation and conservation drives.', hi: 'सत्यापित पर्यावरण संरक्षण गतिविधियों हेतु श्रेणी।' } },
  { id: 'cleanliness-drives', title: { mr: 'स्वच्छता अभियान उपक्रम', en: 'Cleanliness Initiatives', hi: 'स्वच्छता अभियान पहल' }, description: { mr: 'प्रमाणित स्वच्छता मोहिमांच्या नोंदींसाठी संपादनीय श्रेणी.', en: 'Editable slot for verified local cleanliness drives with dates and venues.', hi: 'सत्यापित स्वच्छता अभियानों के अभिलेख हेतु श्रेणी।' } },
  { id: 'disaster-relief', title: { mr: 'आपत्ती मदत व समन्वय', en: 'Disaster Relief', hi: 'आपदा राहत कार्य' }, description: { mr: 'पावसाळी व आपत्कालीन मदत समन्वय नोंदी (शासकीय आपत्ती कक्षापासून स्वतंत्र).', en: 'Editable slot for verified local relief activities, kept distinct from statutory disaster agencies.', hi: 'सत्यापित स्थानीय राहत कार्यों हेतु संपादनीय श्रेणी।' } },
  { id: 'tribal-welfare', title: { mr: 'आदिवासी कल्याण उपक्रम', en: 'Tribal Welfare Programmes', hi: 'जनजातीय कल्याण कार्यक्रम' }, description: { mr: 'पालघर जिल्ह्यातील प्रमाणित आदिवासी कल्याण उपक्रमांसाठी संपादनीय कक्ष.', en: 'Editable slot for verified community welfare activities in Palghar’s tribal talukas.', hi: 'पालघर के जनजातीय क्षेत्रों में सत्यापित कल्याण कार्यक्रमों हेतु श्रेणी।' } },
  { id: 'womens-welfare', title: { mr: 'महिला कल्याण व सक्षमीकरण उपक्रम', en: 'Women’s Welfare Programmes', hi: 'महिला कल्याण कार्यक्रम' }, description: { mr: 'प्रमाणित महिला कल्याण उपक्रमांच्या नोंदींसाठी संपादनीय कक्ष.', en: 'Editable slot for confirmed women’s welfare and outreach activities.', hi: 'सत्यापित महिला कल्याण कार्यक्रमों हेतु संपादनीय श्रेणी।' } },
  { id: 'youth-development', title: { mr: 'युवा विकास उपक्रम', en: 'Youth Development Programmes', hi: 'युवा विकास कार्यक्रम' }, description: { mr: 'प्रमाणित युवा कौशल्य व नेतृत्व उपक्रमांसाठी संपादनीय कक्ष.', en: 'Editable slot for verified youth engagement and skill workshops.', hi: 'सत्यापित युवा विकास कार्यशालाओं हेतु श्रेणी।' } },
  { id: 'sports-cultural', title: { mr: 'क्रीडा व सांस्कृतिक उपक्रम', en: 'Sports & Cultural Events', hi: 'खेल एवं सांस्कृतिक कार्यक्रम' }, description: { mr: 'प्रमाणित क्रीडा व सांस्कृतिक कार्यक्रमांच्या नोंदींसाठी संपादनीय कक्ष.', en: 'Editable slot for documented regional sports and cultural events.', hi: 'सत्यापित खेल एवं सांस्कृतिक कार्यक्रमों हेतु श्रेणी।' } },
  { id: 'employment-assistance', title: { mr: 'रोजगार मार्गदर्शन उपक्रम', en: 'Employment Assistance Programmes', hi: 'रोजगार सहायता कार्यक्रम' }, description: { mr: 'प्रमाणित रोजगार मेळावे व करिअर मार्गदर्शन नोंदींसाठी संपादनीय कक्ष.', en: 'Editable slot for confirmed job-guidance and skill-linkage drives.', hi: 'सत्यापित रोजगार मार्गदर्शन शिविरों हेतु संपादनीय श्रेणी।' } }
];

export const GOVERNMENT_SCHEMES_DISCLAIMER: LocalizedText = {
  mr: 'महत्त्वाचे स्पष्टीकरण: खालील सर्व केंद्र व महाराष्ट्र शासनाच्या अधिकृत कल्याणकारी योजना आहेत. या योजनांचा लाभ व पात्रता पूर्णपणे संबंधित शासकीय विभागांच्या नियमांनुसार ठरते आणि ती कोणत्याही राजकीय पक्षाच्या सदस्यत्वावर किंवा संलग्नतेवर अवलंबून नाही.',
  en: 'Important Public Notice: All schemes listed below are official Government of India and Government of Maharashtra public welfare programmes. Scheme eligibility and benefits are determined strictly by government criteria and are NEVER dependent on BJP membership or political affiliation.',
  hi: 'महत्वपूर्ण जनसूचना: नीचे सूचीबद्ध सभी योजनाएं भारत सरकार एवं महाराष्ट्र सरकार की आधिकारिक जनकल्याण योजनाएं हैं। इनकी पात्रता पूर्णतः सरकारी मानदंडों पर आधारित है और किसी भी राजनीतिक दल की सदस्यता या संबद्धता पर निर्भर नहीं करती।'
};

export const GOVERNMENT_SCHEMES: readonly GovernmentSchemeRecord[] = [
  {
    id: 'pmay-urban',
    level: 'central',
    category: 'housing',
    name: { mr: 'प्रधानमंत्री आवास योजना (PMAY-Urban)', en: 'Pradhan Mantri Awas Yojana (PMAY-Urban)', hi: 'प्रधानमंत्री आवास योजना (PMAY-शहरी)' },
    department: { mr: 'गृहनिर्माण व शहरी कार्य मंत्रालय, भारत सरकार', en: 'Ministry of Housing & Urban Affairs, Government of India', hi: 'आवासन और शहरी कार्य मंत्रालय, भारत सरकार' },
    overview: { mr: 'शहरी भागातील पात्र आर्थिकदृष्ट्या दुर्बल व अल्प-उत्पन्न कुटुंबांसाठी परवडणारी पक्की घरे उपलब्ध करून देणारी राष्ट्रीय आवास योजना.', en: 'Flagship Government of India urban housing mission supporting eligible Economically Weaker Section (EWS), Low Income Group (LIG) and Middle Income Group households.', hi: 'शहरी क्षेत्रों में पात्र आर्थिक रूप से कमजोर एवं निम्न आय वर्ग के परिवारों हेतु पक्के आवास की राष्ट्रीय योजना।' },
    eligibility: { mr: 'अधिकृत PMAY-U मार्गदर्शक तत्त्वांनुसार उत्पन्न गट व स्वतःचे पक्के घर नसलेल्या पात्र शहरी कुटुंबांसाठी.', en: 'As per official PMAY-Urban income-group and no-pucca-house guidelines on pmay-urban.gov.in.', hi: 'pmay-urban.gov.in पर प्रकाशित आधिकारिक आय-वर्ग और पात्रता मानदंडों के अनुसार।' },
    documents: { mr: 'आधार कार्ड, उत्पन्न प्रमाणपत्र, रहिवासी पुरावा व बँक खाते तपशील (अधिकृत पोर्टलनुसार).', en: 'Aadhaar, income proof, residence/land records & bank details (verify exact checklist on official portal).', hi: 'आधार, आय प्रमाण पत्र, निवास प्रमाण एवं बैंक विवरण (आधिकारिक पोर्टल से जांचें)।' },
    applicationProcess: { mr: 'अधिकृत PMAY-Urban पोर्टल किंवा महापालिका / CSC केंद्राद्वारे ऑनलाइन अर्ज.', en: 'Apply online via pmay-urban.gov.in or authorised municipal / Common Service Centres (CSC).', hi: 'pmay-urban.gov.in या अधिकृत नगर निगम / CSC केंद्र के माध्यम से ऑनलाइन आवेदन।' },
    officialUrl: 'https://pmay-urban.gov.in/',
    helpdesk: { mr: 'अधिकृत पोर्टल हेल्पडेस्क व स्थानिक महापालिका आवास कक्ष', en: 'Official portal helpdesk & municipal ULB housing desk', hi: 'आधिकारिक पोर्टल हेल्पडेस्क एवं नगर निगम आवास कक्ष' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'ayushman-bharat-pmjay',
    level: 'central',
    category: 'health',
    name: { mr: 'आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (PM-JAY)', en: 'Ayushman Bharat PM-JAY', hi: 'आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (PM-JAY)' },
    department: { mr: 'राष्ट्रीय आरोग्य प्राधिकरण (NHA), आरोग्य व कुटुंब कल्याण मंत्रालय', en: 'National Health Authority (NHA), Ministry of Health & Family Welfare', hi: 'राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA), स्वास्थ्य मंत्रालय' },
    overview: { mr: 'पात्र कुटुंबांना सूचीबद्ध शासकीय व खाजगी रुग्णालयांत कॅशलेस दुय्यम व तृतीय स्तरीय उपचारांसाठी आरोग्य संरक्षण देणारी राष्ट्रीय योजना.', en: 'National health assurance scheme offering cashless secondary and tertiary hospitalisation cover to eligible beneficiary families at empanelled hospitals.', hi: 'सूचीबद्ध अस्पतालों में पात्र परिवारों को कैशलेस स्वास्थ्य उपचार सुरक्षा प्रदान करने वाली राष्ट्रीय योजना।' },
    eligibility: { mr: 'अधिकृत PM-JAY / महाराष्ट्र एकात्मिक आरोग्य योजना पात्रता यादीनुसार (pmjay.gov.in वर तपासणीयोग्य).', en: 'Verify family eligibility directly via official PM-JAY beneficiary portal (pmjay.gov.in).', hi: 'pmjay.gov.in पोर्टल पर आधिकारिक पात्रता सूची की जांच करें।' },
    documents: { mr: 'आधार कार्ड, रेशन कार्ड व कुटुंब ओळख पुरावा.', en: 'Aadhaar card, ration card / family ID as specified on pmjay.gov.in.', hi: 'आधार कार्ड, राशन कार्ड एवं परिवार पहचान दस्तावेज़।' },
    applicationProcess: { mr: 'अधिकृत पोर्टलवर पात्रता तपासा व सूचीबद्ध रुग्णालय / आयुष्मान मित्र केंद्रात ई-केवायसी पूर्ण करा.', en: 'Check eligibility on pmjay.gov.in and complete e-KYC at empanelled hospitals or CSCs.', hi: 'pmjay.gov.in पर पात्रता जांचें और सूचीबद्ध अस्पताल / CSC में ई-केवाईसी कराएं।' },
    officialUrl: 'https://pmjay.gov.in/',
    helpdesk: { mr: 'राष्ट्रीय आरोग्य हेल्पलाइन १४५५५ (pmjay.gov.in वर पडताळा)', en: 'Official PM-JAY helpdesk (confirm helpline on pmjay.gov.in)', hi: 'आधिकारिक PM-JAY हेल्पडेस्क (pmjay.gov.in देखें)' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'pm-kisan',
    level: 'central',
    category: 'agriculture',
    name: { mr: 'प्रधानमंत्री किसान सन्मान निधी (PM-KISAN)', en: 'PM Kisan Samman Nidhi', hi: 'प्रधानमंत्री किसान सम्मान निधि (PM-KISAN)' },
    department: { mr: 'कृषी व शेतकरी कल्याण मंत्रालय, भारत सरकार', en: 'Ministry of Agriculture & Farmers Welfare, Government of India', hi: 'कृषि एवं किसान कल्याण मंत्रालय, भारत सरकार' },
    overview: { mr: 'पात्र शेतकरी कुटुंबांना थेट बँक खात्यात (DBT) वार्षिक आर्थिक सहाय्य देणारी केंद्र शासन योजना.', en: 'Central sector income-support scheme transferring direct benefit instalments to eligible landholding farmer families.', hi: 'पात्र किसान परिवारों को प्रत्यक्ष लाभ अंतरण (DBT) के माध्यम से वित्तीय सहायता की केंद्रीय योजना।' },
    eligibility: { mr: 'अधिकृत PM-KISAN मार्गदर्शक तत्त्वांनुसार पात्र जमीनधारक शेतकरी कुटुंबे.', en: 'Eligible landholding farmer families per guidelines on pmkisan.gov.in.', hi: 'pmkisan.gov.in के दिशानिर्देशों के अनुसार पात्र भूमिधारक किसान परिवार।' },
    documents: { mr: 'आधार, ७/१२ जमीन नोंद, बँक खाते (आधार संलग्न) व ई-केवायसी.', en: 'Aadhaar, land ownership record (7/12), Aadhaar-seeded bank account & e-KYC.', hi: 'आधार, भूमि अभिलेख, आधार-लिंक्ड बैंक खाता एवं ई-केवाईसी।' },
    applicationProcess: { mr: 'pmkisan.gov.in वर नवीन शेतकरी नोंदणी किंवा स्थानिक कृषी / CSC केंद्रामार्फत अर्ज.', en: 'Register online via pmkisan.gov.in or local CSC / Revenue & Agriculture offices.', hi: 'pmkisan.gov.in या स्थानीय CSC / कृषि कार्यालय के माध्यम से पंजीकरण।' },
    officialUrl: 'https://pmkisan.gov.in/',
    helpdesk: { mr: 'pmkisan.gov.in अधिकृत हेल्पडेस्क व तालुका कृषी कार्यालय', en: 'Official pmkisan.gov.in portal helpdesk & taluka agriculture office', hi: 'pmkisan.gov.in हेल्पडेस्क एवं तालुका कृषि कार्यालय' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'pm-vishwakarma',
    level: 'central',
    category: 'livelihood',
    name: { mr: 'पीएम विश्वकर्मा योजना (PM Vishwakarma)', en: 'PM Vishwakarma', hi: 'पीएम विश्वकर्मा योजना' },
    department: { mr: 'सूक्ष्म, लघु व मध्यम उद्योग मंत्रालय (MSME), भारत सरकार', en: 'Ministry of Micro, Small & Medium Enterprises (MSME), Govt. of India', hi: 'सूक्ष्म, लघु एवं मध्यम उद्यम मंत्रालय (MSME), भारत सरकार' },
    overview: { mr: 'पारंपरिक कारागीर व हस्तशिल्प व्यावसायिकांना ओळखपत्र, कौशल्य प्रशिक्षण, टूलकिट प्रोत्साहन व सवलतीच्या कर्ज सहाय्यासाठी केंद्र शासन योजना.', en: 'Supports traditional artisans and craftspeople across recognised trades with recognition certificates, skill training, toolkit incentives, and credit support.', hi: 'पारंपरिक कारीगरों और शिल्पकारों को पहचान, कौशल प्रशिक्षण, टूलकिट व ऋण सहायता प्रदान करने वाली योजना।' },
    eligibility: { mr: 'अधिकृत पोर्टलवर सूचीबद्ध पारंपरिक कारागीर व स्व-रोजगार व्यावसायिक.', en: 'Artisans working with hands and tools in eligible traditional trades listed on pmvishwakarma.gov.in.', hi: 'pmvishwakarma.gov.in पर सूचीबद्ध पारंपरिक व्यवसायों में कार्यरत कारीगर।' },
    documents: { mr: 'आधार, मोबाईल क्रमांक, बँक खाते व रेशन कार्ड तपशील.', en: 'Aadhaar, mobile number, bank account details & ration card.', hi: 'आधार, मोबाइल नंबर, बैंक खाता एवं राशन कार्ड विवरण।' },
    applicationProcess: { mr: 'अधिकृत pmvishwakarma.gov.in पोर्टल किंवा जवळच्या CSC केंद्राद्वारे बायोमेट्रिक नोंदणी.', en: 'Register through CSC centres on pmvishwakarma.gov.in with Aadhaar biometric verification.', hi: 'CSC केंद्र के माध्यम से pmvishwakarma.gov.in पर आधार बायोमेट्रिक पंजीकरण।' },
    officialUrl: 'https://pmvishwakarma.gov.in/',
    helpdesk: { mr: 'pmvishwakarma.gov.in अधिकृत सहाय्य कक्ष', en: 'Official pmvishwakarma.gov.in portal helpdesk', hi: 'pmvishwakarma.gov.in आधिकारिक हेल्पडेस्क' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'pm-ujjwala',
    level: 'central',
    category: 'social-security',
    name: { mr: 'प्रधानमंत्री उज्ज्वला योजना (PMUY)', en: 'PM Ujjwala Yojana', hi: 'प्रधानमंत्री उज्ज्वला योजना (PMUY)' },
    department: { mr: 'पेट्रोलियम व नैसर्गिक वायू मंत्रालय, भारत सरकार', en: 'Ministry of Petroleum & Natural Gas, Government of India', hi: 'पेट्रोलियम एवं प्राकृतिक गैस मंत्रालय, भारत सरकार' },
    overview: { mr: 'पात्र कुटुंबांतील प्रौढ महिलांना स्वच्छ स्वयंपाक इंधन (LPG जोडणी) उपलब्ध करून देणारी केंद्र शासन योजना.', en: 'Provides deposit-free LPG connections to adult women from eligible households for clean cooking fuel.', hi: 'पात्र परिवारों की वयस्क महिलाओं को स्वच्छ रसोई ईंधन (एलपीजी कनेक्शन) उपलब्ध कराने की केंद्रीय योजना।' },
    eligibility: { mr: 'अधिकृत pmuy.gov.in निकषांनुसार पात्र कुटुंबांतील १८+ वर्षे वयोगटातील महिला.', en: 'Adult women meeting official household eligibility criteria listed on pmuy.gov.in.', hi: 'pmuy.gov.in के आधिकारिक मानदंडों के अनुसार पात्र परिवार की वयस्क महिला।' },
    documents: { mr: 'आधार, रेशन कार्ड / कुटुंब रचना पुरावा, पत्ता पुरावा व बँक खाते.', en: 'KYC form, Aadhaar, ration card / family composition proof & bank details.', hi: 'केवाईसी फॉर्म, आधार, राशन कार्ड एवं बैंक विवरण।' },
    applicationProcess: { mr: 'pmuy.gov.in द्वारे ऑनलाइन किंवा अधिकृत LPG वितरकाकडे अर्ज.', en: 'Apply online via pmuy.gov.in or at an authorised LPG distributor.', hi: 'pmuy.gov.in पर ऑनलाइन या अधिकृत एलपीजी वितरक के पास आवेदन।' },
    officialUrl: 'https://www.pmuy.gov.in/',
    helpdesk: { mr: 'pmuy.gov.in अधिकृत ग्राहक सहाय्य', en: 'Official pmuy.gov.in & OMC customer care', hi: 'pmuy.gov.in आधिकारिक सहायता केंद्र' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'pm-mudra',
    level: 'central',
    category: 'livelihood',
    name: { mr: 'प्रधानमंत्री मुद्रा योजना (PMMY)', en: 'PM Mudra Yojana', hi: 'प्रधानमंत्री मुद्रा योजना (PMMY)' },
    department: { mr: 'वित्तीय सेवा विभाग, वित्त मंत्रालय, भारत सरकार', en: 'Department of Financial Services, Ministry of Finance, Govt. of India', hi: 'वित्तीय सेवा विभाग, वित्त मंत्रालय, भारत सरकार' },
    overview: { mr: 'लघु व सूक्ष्म गैर-कृषी व्यावसायिकांना शिशु, किशोर व तरुण श्रेणींमध्ये तारणमुक्त व्यवसाय कर्ज सहाय्य.', en: 'Facilitates institutional micro-enterprise business loans through banks, NBFCs and MFIs for non-corporate small businesses.', hi: 'लघु एवं सूक्ष्म गैर-कृषि व्यवसायों के लिए बैंकों व वित्तीय संस्थानों के माध्यम से ऋण सहायता।' },
    eligibility: { mr: 'पात्र भारतीय नागरिक व सूक्ष्म व्यवसाय योजना असलेले उद्योजक (mudra.org.in नुसार).', en: 'Any Indian citizen with a viable non-farm micro/small business plan per mudra.org.in.', hi: 'mudra.org.in के अनुसार सूक्ष्म व्यवसाय योजना वाले पात्र भारतीय नागरिक।' },
    documents: { mr: 'ओळखपत्र, पत्ता पुरावा, व्यवसाय तपशील व बँक केवायसी.', en: 'Identity & address proof, business plan/registration & lender KYC documents.', hi: 'पहचान एवं पता प्रमाण, व्यवसाय विवरण और बैंक केवाईसी।' },
    applicationProcess: { mr: 'अधिकृत बँक शाखा किंवा जनसमर्थ / mudra.org.in मार्गदर्शनानुसार अर्ज.', en: 'Apply via participating public/private banks, RRBs, MFIs or official portal guidance.', hi: 'सहभागी बैंक शाखा या आधिकारिक पोर्टल मार्गदर्शन के माध्यम से आवेदन।' },
    officialUrl: 'https://www.mudra.org.in/',
    helpdesk: { mr: 'mudra.org.in व संबंधित बँक शाखा', en: 'Official mudra.org.in & participating bank branches', hi: 'mudra.org.in एवं सहभागी बैंक शाखाएं' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'jal-jeevan-mission',
    level: 'central',
    category: 'water-sanitation',
    name: { mr: 'जल जीवन मिशन (Jal Jeevan Mission)', en: 'Jal Jeevan Mission', hi: 'जल जीवन मिशन' },
    department: { mr: 'जलशक्ती मंत्रालय, भारत सरकार व राज्य पाणीपुरवठा विभाग', en: 'Ministry of Jal Shakti, Govt. of India & State Water Supply Dept', hi: 'जल शक्ति मंत्रालय, भारत सरकार एवं राज्य पेयजल विभाग' },
    overview: { mr: 'ग्रामीण घरांपर्यंत कार्यरत नळ जोडणीद्वारे सुरक्षित पिण्याचे पाणी पोहोचवण्याचा राष्ट्रीय कार्यक्रम.', en: 'National rural drinking-water mission providing functional household tap connections (FHTC) in rural areas including Palghar talukas.', hi: 'ग्रामीण परिवारों तक कार्यात्मक नल कनेक्शन द्वारा सुरक्षित पेयजल पहुंचाने का राष्ट्रीय मिशन।' },
    eligibility: { mr: 'ग्रामीण कुटुंबे व ग्रामपंचायत पाणीपुरवठा समित्या.', en: 'Rural households and Village Water & Sanitation Committees (VWSC).', hi: 'ग्रामीण परिवार एवं ग्राम जल और स्वच्छता समितियां।' },
    documents: { mr: 'ग्रामपंचायत स्तरावरील नळ जोडणी नोंदणी तपशील.', en: 'Handled via Gram Panchayat / Zilla Parishad water-supply records.', hi: 'ग्राम पंचायत / जिला परिषद जलापूर्ति अभिलेखों के माध्यम से।' },
    applicationProcess: { mr: 'संबंधित ग्रामपंचायत व जिल्हा परिषद पालघर ग्रामीण पाणीपुरवठा विभागामार्फत समन्वय.', en: 'Coordinated through Gram Panchayats and Zilla Parishad Palghar; track progress on jaljeevanmission.gov.in.', hi: 'ग्राम पंचायत व जिला परिषद पालघर के माध्यम से समन्वय; jaljeevanmission.gov.in पर विवरण देखें।' },
    officialUrl: 'https://jaljeevanmission.gov.in/',
    helpdesk: { mr: 'jaljeevanmission.gov.in व जिल्हा परिषद पालघर', en: 'jaljeevanmission.gov.in & Zilla Parishad Palghar', hi: 'jaljeevanmission.gov.in एवं जिला परिषद पालघर' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'skill-india',
    level: 'central',
    category: 'livelihood',
    name: { mr: 'स्किल इंडिया मिशन (Skill India)', en: 'Skill India', hi: 'स्किल इंडिया मिशन' },
    department: { mr: 'कौशल्य विकास व उद्योजकता मंत्रालय (MSDE), भारत सरकार', en: 'Ministry of Skill Development & Entrepreneurship (MSDE)', hi: 'कौशल विकास और उद्यमिता मंत्रालय (MSDE)' },
    overview: { mr: 'युवकांसाठी उद्योगानुरूप अल्पकालीन कौशल्य प्रशिक्षण, प्रमाणपत्र व रोजगार जोडणी उपक्रम.', en: 'National vocational training and certification ecosystem equipping youth with industry-aligned skills.', hi: 'युवाओं को उद्योग-अनुरूप व्यावसायिक प्रशिक्षण एवं प्रमाणन प्रदान करने वाला राष्ट्रीय मंच।' },
    eligibility: { mr: 'अधिकृत अभ्यासक्रमांनुसार पात्र युवक-युवती व कामगार.', en: 'Indian youth and workers meeting course-specific prerequisites on skillindia.gov.in.', hi: 'skillindia.gov.in पर पाठ्यक्रम मानदंडों के अनुसार पात्र युवा।' },
    documents: { mr: 'आधार, शैक्षणिक प्रमाणपत्र व बँक तपशील.', en: 'Aadhaar, educational certificates & basic KYC.', hi: 'आधार, शैक्षणिक प्रमाणपत्र एवं केवाईसी विवरण।' },
    applicationProcess: { mr: 'skillindia.gov.in किंवा अधिकृत प्रशिक्षण केंद्राद्वारे नोंदणी.', en: 'Explore courses and enrol online via skillindia.gov.in.', hi: 'skillindia.gov.in के माध्यम से ऑनलाइन पंजीकरण।' },
    officialUrl: 'https://www.skillindia.gov.in/',
    helpdesk: { mr: 'skillindia.gov.in अधिकृत सहाय्य पोर्टल', en: 'Official skillindia.gov.in portal helpdesk', hi: 'skillindia.gov.in आधिकारिक हेल्पडेस्क' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'maharashtra-dbt',
    level: 'state',
    category: 'citizen-services',
    name: { mr: 'महाराष्ट्र महाडीबीटी पोर्टल (MahaDBT)', en: 'Maharashtra DBT (MahaDBT)', hi: 'महाराष्ट्र डीबीटी पोर्टल (MahaDBT)' },
    department: { mr: 'महाराष्ट्र शासन (विविध विभाग — शिष्यवृत्ती, कृषी व कल्याण)', en: 'Government of Maharashtra (Scholarships, Agriculture & Welfare Depts)', hi: 'महाराष्ट्र शासन (छात्रवृत्ति, कृषि एवं कल्याण विभाग)' },
    overview: { mr: 'महाराष्ट्र शासनाच्या शिष्यवृत्ती, कृषी अनुदान व विविध थेट लाभ योजनांसाठी एकल ऑनलाइन पोर्टल.', en: 'Unified Government of Maharashtra Direct Benefit Transfer portal for student scholarships, farmer subsidies and citizen welfare grants.', hi: 'महाराष्ट्र सरकार की छात्रवृत्ति, कृषि अनुदान एवं जनकल्याण योजनाओं हेतु एकीकृत ऑनलाइन पोर्टल।' },
    eligibility: { mr: 'संबंधित योजनेच्या शासकीय शासन निर्णयानुसार (GR) पात्र महाराष्ट्र रहिवासी.', en: 'Maharashtra residents meeting scheme-specific Government Resolution (GR) eligibility.', hi: 'संबंधित योजना के शासन निर्णय (GR) के अनुसार पात्र महाराष्ट्र निवासी।' },
    documents: { mr: 'आधार, रहिवासी प्रमाणपत्र, उत्पन्न व जात/शैक्षणिक प्रमाणपत्रे (योजनेनुसार).', en: 'Aadhaar, domicile, income/caste/academic documents depending on selected scheme.', hi: 'आधार, निवास, आय/शैक्षणिक प्रमाणपत्र (योजना अनुसार)।' },
    applicationProcess: { mr: 'mahadbt.maharashtra.gov.in वर थेट ऑनलाइन नोंदणी व अर्ज.', en: 'Register and submit applications directly on mahadbt.maharashtra.gov.in.', hi: 'mahadbt.maharashtra.gov.in पर सीधे ऑनलाइन पंजीकरण और आवेदन।' },
    officialUrl: 'https://mahadbt.maharashtra.gov.in/',
    helpdesk: { mr: 'mahadbt.maharashtra.gov.in अधिकृत हेल्पडेस्क', en: 'Official MahaDBT portal helpdesk', hi: 'आधिकारिक महाडीबीटी पोर्टल हेल्पडेस्क' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'aaple-sarkar',
    level: 'state',
    category: 'citizen-services',
    name: { mr: 'आपले सरकार नागरिक सेवा पोर्टल (Aaple Sarkar)', en: 'Aaple Sarkar', hi: 'आपले सरकार नागरिक सेवा पोर्टल' },
    department: { mr: 'महाराष्ट्र शासन (महाराष्ट्र लोकसेवा हक्क कायदा)', en: 'Government of Maharashtra (Right to Public Services Act)', hi: 'महाराष्ट्र शासन (लोक सेवा अधिकार अधिनियम)' },
    overview: { mr: 'उत्पन्न, रहिवासी, जातीचे दाखले व विविध शासकीय प्रमाणपत्रांसाठी महाराष्ट्र शासनाचे अधिकृत ऑनलाइन सेवा पोर्टल.', en: 'Official Government of Maharashtra online portal providing time-bound statutory certificates (income, domicile, non-creamy layer, etc.) and citizen services.', hi: 'आय, निवास एवं विभिन्न सरकारी प्रमाणपत्रों हेतु महाराष्ट्र शासन का आधिकारिक ऑनलाइन सेवा पोर्टल।' },
    eligibility: { mr: 'महाराष्ट्र राज्यातील सर्व पात्र नागरिक.', en: 'All eligible residents of Maharashtra.', hi: 'महाराष्ट्र राज्य के सभी पात्र नागरिक।' },
    documents: { mr: 'ओळखपत्र, पत्ता पुरावा व संबंधित प्रमाणपत्रासाठी विहित कागदपत्रे.', en: 'Identity proof, address proof & service-specific supporting records.', hi: 'पहचान प्रमाण, पता प्रमाण एवं सेवा-विशिष्ट दस्तावेज़।' },
    applicationProcess: { mr: 'aaplesarkar.mahaonline.gov.in किंवा जवळच्या आपले सरकार सेवा केंद्राद्वारे अर्ज.', en: 'Apply directly at aaplesarkar.mahaonline.gov.in or via authorised Aaple Sarkar Seva Kendras.', hi: 'aaplesarkar.mahaonline.gov.in या निकटतम आपले सरकार सेवा केंद्र से आवेदन।' },
    officialUrl: 'https://aaplesarkar.mahaonline.gov.in/',
    helpdesk: { mr: 'आपले सरकार अधिकृत ऑनलाइन हेल्पडेस्क', en: 'Official Aaple Sarkar portal helpdesk', hi: 'आधिकारिक आपले सरकार पोर्टल हेल्पडेस्क' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'swachh-bharat-mission',
    level: 'central',
    category: 'water-sanitation',
    name: { mr: 'स्वच्छ भारत अभियान (Swachh Bharat Mission)', en: 'Swachh Bharat Mission', hi: 'स्वच्छ भारत मिशन' },
    department: { mr: 'गृहनिर्माण व शहरी कार्य मंत्रालय / जलशक्ती मंत्रालय, भारत सरकार', en: 'MoHUA (Urban) & Ministry of Jal Shakti (Gramin), Govt. of India', hi: 'आवासन एवं शहरी कार्य मंत्रालय / जल शक्ति मंत्रालय' },
    overview: { mr: 'शहरी व ग्रामीण स्वच्छता, शौचालय सुविधा व घनकचरा व्यवस्थापनासाठी राष्ट्रीय अभियान.', en: 'National urban and rural sanitation, toilet infrastructure, and solid-waste management mission.', hi: 'शहरी और ग्रामीण स्वच्छता एवं ठोस अपशिष्ट प्रबंधन का राष्ट्रीय अभियान।' },
    eligibility: { mr: 'स्थानिक महापालिका (VVCMC) व ग्रामपंचायत स्तरावरील पात्र नागरिक व संस्था.', en: 'Eligible urban and rural households through municipal (VVCMC) and Gram Panchayat bodies.', hi: 'नगर निगम (VVCMC) व ग्राम पंचायत स्तर पर पात्र नागरिक।' },
    documents: { mr: 'अधिकृत योजना पोर्टल व स्थानिक नागरी संस्थेनुसार आवश्यक कागदपत्रे.', en: 'As notified by local municipal / gram panchayat authorities.', hi: 'स्थानीय नगर निगम / ग्राम पंचायत के दिशानिर्देशों के अनुसार।' },
    applicationProcess: { mr: 'संबंधित अधिकृत शासकीय पोर्टल किंवा VVCMC / ग्रामपंचायत स्वच्छता विभागामार्फत.', en: 'Verify official scheme portal via myscheme.gov.in or apply through VVCMC / Gram Panchayat.', hi: 'myscheme.gov.in से आधिकारिक पोर्टल सत्यापित करें अथवा VVCMC / ग्राम पंचायत से संपर्क करें।' },
    portalVerificationNote: { mr: 'अधिकृत योजना पोर्टल लिंक पडताळणीयोग्य (संदर्भ: myscheme.gov.in)', en: 'Verify official scheme portal URL (reference: myscheme.gov.in)', hi: 'आधिकारिक योजना पोर्टल लिंक सत्यापन योग्य (संदर्भ: myscheme.gov.in)' },
    helpdesk: { mr: 'VVCMC स्वच्छता विभाग / myScheme पोर्टल', en: 'VVCMC Sanitation Dept / myscheme.gov.in', hi: 'VVCMC स्वच्छता विभाग / myscheme.gov.in' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'pm-svanidhi',
    level: 'central',
    category: 'livelihood',
    name: { mr: 'पीएम स्वनिधी योजना (PM SVANidhi)', en: 'PM SVANidhi', hi: 'पीएम स्वनिधि योजना' },
    department: { mr: 'गृहनिर्माण व शहरी कार्य मंत्रालय, भारत सरकार', en: 'Ministry of Housing & Urban Affairs, Government of India', hi: 'आवासन और शहरी कार्य मंत्रालय, भारत सरकार' },
    overview: { mr: 'शहरी पथविक्रेत्यांना खेळत्या भांडवलासाठी सूक्ष्म कर्ज सहाय्य देणारी केंद्र शासन योजना.', en: 'Micro-credit facility supporting urban street vendors with affordable working-capital loans.', hi: 'शहरी पथ विक्रेताओं को कार्यशील पूंजी हेतु सूक्ष्म ऋण प्रदान करने वाली केंद्रीय योजना।' },
    eligibility: { mr: 'शहरी स्थानिक स्वराज्य संस्थेकडे ओळखपत्र / विक्री प्रमाणपत्र असलेले पात्र पथविक्रेते.', en: 'Eligible urban street vendors with Certificate of Vending / Letter of Recommendation from ULB (VVCMC).', hi: 'नगर निगम से प्रमाणित पात्र शहरी पथ विक्रेता।' },
    documents: { mr: 'विक्री प्रमाणपत्र / शिफारस पत्र, आधार व बँक खाते.', en: 'Vending certificate / ULB recommendation, Aadhaar & bank account.', hi: 'विक्रय प्रमाणपत्र, आधार एवं बैंक खाता।' },
    applicationProcess: { mr: 'अधिकृत योजना पोर्टलची पडताळणी करून ऑनलाइन किंवा VVCMC नागरी उपजीविका केंद्रामार्फत अर्ज.', en: 'Verify official PM SVANidhi portal via myscheme.gov.in or contact VVCMC urban livelihood desk.', hi: 'myscheme.gov.in पर आधिकारिक पोर्टल सत्यापित करें या VVCMC कार्यालय से संपर्क करें।' },
    portalVerificationNote: { mr: 'अधिकृत योजना पोर्टल लिंक पडताळणीयोग्य (संदर्भ: myscheme.gov.in)', en: 'Verify official scheme portal URL (reference: myscheme.gov.in)', hi: 'आधिकारिक योजना पोर्टल लिंक सत्यापन योग्य (संदर्भ: myscheme.gov.in)' },
    helpdesk: { mr: 'VVCMC शहरी उपजीविका कक्ष / myscheme.gov.in', en: 'VVCMC Urban Livelihoods Desk / myscheme.gov.in', hi: 'VVCMC शहरी आजीविका कक्ष / myscheme.gov.in' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'atal-pension-yojana',
    level: 'central',
    category: 'social-security',
    name: { mr: 'अटल पेन्शन योजना (Atal Pension Yojana)', en: 'Atal Pension Yojana', hi: 'अटल पेंशन योजना' },
    department: { mr: 'वित्तीय सेवा विभाग (PFRDA), भारत सरकार', en: 'Department of Financial Services / PFRDA, Government of India', hi: 'वित्तीय सेवा विभाग / PFRDA, भारत सरकार' },
    overview: { mr: 'असंघटित क्षेत्रातील पात्र नागरिकांसाठी ६० वर्षांनंतर निश्चित मासिक निवृत्तीवेतन देणारी सामाजिक सुरक्षा योजना.', en: 'Voluntary contributory pension scheme administered by PFRDA providing guaranteed monthly pension after age 60.', hi: 'असंगठित क्षेत्र के नागरिकों के लिए 60 वर्ष की आयु के बाद सुनिश्चित पेंशन हेतु सामाजिक सुरक्षा योजना।' },
    eligibility: { mr: 'अधिकृत PFRDA नियमांनुसार १८ ते ४० वयोगटातील पात्र बँक खातेधारक भारतीय नागरिक.', en: 'Eligible Indian citizens aged 18–40 with a savings bank account per current PFRDA rules.', hi: 'PFRDA नियमों के अनुसार 18 से 40 वर्ष के पात्र भारतीय नागरिक।' },
    documents: { mr: 'बचत बँक खाते, आधार व मोबाईल क्रमांक.', en: 'Savings bank / post office account, Aadhaar & mobile number.', hi: 'बचत बैंक खाता, आधार एवं मोबाइल नंबर।' },
    applicationProcess: { mr: 'अधिकृत बँक शाखा, पोस्ट ऑफिस किंवा नेट बँकिंगद्वारे नोंदणी.', en: 'Enrol through your bank branch, India Post or official PFRDA / NPS portal.', hi: 'अपनी बैंक शाखा, डाकघर या आधिकारिक PFRDA पोर्टल के माध्यम से नामांकन।' },
    portalVerificationNote: { mr: 'अधिकृत PFRDA / योजना पोर्टल पडताळणीयोग्य (संदर्भ: myscheme.gov.in)', en: 'Verify official scheme portal URL (reference: myscheme.gov.in)', hi: 'आधिकारिक योजना पोर्टल लिंक सत्यापन योग्य (संदर्भ: myscheme.gov.in)' },
    helpdesk: { mr: 'संबंधित बँक शाखा व PFRDA अधिकृत पोर्टल', en: 'Participating bank branches & official PFRDA helpdesk', hi: 'संबंधित बैंक शाखा एवं आधिकारिक PFRDA हेल्पडेस्क' },
    lastVerified: '2026-12-09'
  },
  {
    id: 'ladki-bahin-yojana',
    level: 'state',
    category: 'social-security',
    name: { mr: 'मुख्यमंत्री माझी लाडकी बहीण योजना', en: 'Mukhyamantri Majhi Ladki Bahin Yojana', hi: 'मुख्यमंत्री माझी लाडकी बहीण योजना' },
    department: { mr: 'महिला व बाल विकास विभाग, महाराष्ट्र शासन', en: 'Women & Child Development Department, Government of Maharashtra', hi: 'महिला एवं बाल विकास विभाग, महाराष्ट्र शासन' },
    overview: { mr: 'महाराष्ट्र राज्यातील पात्र महिलांच्या आर्थिक स्वावलंबनासाठी राज्य शासनाची कल्याणकारी योजना.', en: 'Government of Maharashtra welfare initiative supporting eligible women residents per official State Government Resolutions.', hi: 'महाराष्ट्र राज्य की पात्र महिलाओं के आर्थिक सशक्तिकरण हेतु राज्य सरकार की कल्याणकारी योजना।' },
    eligibility: { mr: 'महाराष्ट्र शासनाच्या अद्ययावत शासन निर्णयातील वय, रहिवासी व उत्पन्न निकषांनुसार पात्र महिला.', en: 'Verify latest age, domicile and income eligibility criteria directly on official Government of Maharashtra notifications.', hi: 'महाराष्ट्र शासन के अद्यतन शासन निर्णय (GR) के अनुसार पात्र महिलाएं।' },
    documents: { mr: 'आधार, महाराष्ट्र रहिवासी पुरावा, उत्पन्न प्रमाणपत्र व आधार-संलग्न बँक खाते.', en: 'Aadhaar, Maharashtra domicile proof, income certificate & Aadhaar-linked bank account.', hi: 'आधार, महाराष्ट्र निवास प्रमाण, आय प्रमाणपत्र एवं आधार-लिंक्ड बैंक खाता।' },
    applicationProcess: { mr: 'अधिकृत महाराष्ट्र शासन पोर्टल किंवा अंगणवाडी / सेतू सेवा केंद्रामार्फत.', en: 'Verify official Maharashtra portal via maharashtra.gov.in or authorised Setu / Anganwadi centres.', hi: 'maharashtra.gov.in पर आधिकारिक पोर्टल सत्यापित करें अथवा सेतु / आंगनवाड़ी केंद्र से संपर्क करें।' },
    portalVerificationNote: { mr: 'अधिकृत महाराष्ट्र शासन पोर्टल लिंक पडताळणीयोग्य (संदर्भ: maharashtra.gov.in)', en: 'Verify official Maharashtra portal URL (reference: maharashtra.gov.in)', hi: 'आधिकारिक महाराष्ट्र पोर्टल लिंक सत्यापन योग्य (संदर्भ: maharashtra.gov.in)' },
    helpdesk: { mr: 'महाराष्ट्र शासन महिला व बाल विकास विभाग (maharashtra.gov.in)', en: 'Women & Child Development Dept, Maharashtra (maharashtra.gov.in)', hi: 'महिला एवं बाल विकास विभाग, महाराष्ट्र (maharashtra.gov.in)' },
    lastVerified: '2026-12-09'
  }
];

/** Preserved WorkCategoryDossier export for reusable components */
export const WORK_CATEGORIES: WorkCategoryDossier[] = [
  {
    id: 'social-welfare',
    title: {
      mr: 'शासकीय योजना माहिती व सार्वजनिक उपक्रम',
      en: 'Public Initiatives & Government Schemes Awareness',
      hi: 'जन पहल एवं सरकारी योजना जानकारी'
    },
    subtitle: {
      mr: '१४ अधिकृत केंद्र व राज्य शासकीय योजना निर्देशिका आणि १४ संपादनीय सार्वजनिक उपक्रम श्रेणी',
      en: '14 Official Central & State Government Schemes Directory alongside 14 structured public-initiative categories',
      hi: '14 आधिकारिक केंद्र व राज्य सरकारी योजनाएं और 14 संरचित जन-पहल श्रेणियाँ'
    },
    intro: {
      mr: 'या विभागात नागरिकांना केंद्र व महाराष्ट्र शासनाच्या प्रमुख कल्याणकारी योजनांची अधिकृत पोर्टल माहिती उपलब्ध करून दिली आहे. स्थानिक पातळीवरील आरोग्य शिबिरे, रक्तदान, जनजागृती व सार्वजनिक उपक्रमांच्या नोंदी केवळ प्रमाणित दिनांक, ठिकाण व स्रोतासह प्रकाशित करण्याची पारदर्शक चौकट येथे तयार केली आहे.',
      en: 'This section provides structured, factual public access to 14 Central and Maharashtra Government welfare schemes alongside an editable public-initiatives directory that publishes local activities only once dates, venues, organising bodies, and sources are verified.',
      hi: 'इस अनुभाग में 14 आधिकारिक केंद्रीय व राज्य सरकारी योजनाओं की जानकारी तथा प्रमाणित दिनांक व स्रोत के साथ अद्यतन होने वाली जन-पहल श्रेणियाँ उपलब्ध हैं।'
    },
    attributionNotice: GOVERNMENT_SCHEMES_DISCLAIMER,
    imageSrc: '/images/verified/surya_aerial_treatment_plant.png',
    isConceptual: false,
    imageCaption: {
      mr: 'प्रादेशिक सार्वजनिक पायाभूत व नागरिक कल्याण संदर्भ (पालघर जिल्हा)',
      en: 'Regional Public Infrastructure & Citizen Welfare Context (Palghar District)',
      hi: 'क्षेत्रीय सार्वजनिक अवसंरचना एवं नागरिक कल्याण संदर्भ (पालघर जिला)'
    },
    highlights: [
      {
        id: 'central-schemes-desk',
        title: { mr: 'केंद्र शासन कल्याणकारी योजना माहिती निर्देशिका', en: 'Central Government Welfare Schemes Directory', hi: 'केंद्र सरकार की कल्याणकारी योजना निर्देशिका' },
        organizer: { mr: 'संबंधित केंद्र शासन मंत्रालये व myScheme', en: 'Respective Union Ministries & myScheme (Govt. of India)', hi: 'संबंधित केंद्रीय मंत्रालय एवं myScheme' },
        period: { mr: 'सद्यस्थितीतील अधिकृत शासकीय पोर्टल्स', en: 'Active Official Government Portals', hi: 'सक्रिय आधिकारिक सरकारी पोर्टल' },
        location: { mr: 'वसई, विरार, नालासोपारा व पालघर जिल्हा', en: 'Vasai, Virar, Nalasopara & Palghar District', hi: 'वसई, विरार, नालासोपारा एवं पालघर जिला' },
        description: { mr: 'PMAY, आयुष्मान भारत PM-JAY, PM-KISAN, पीएम विश्वकर्मा, उज्ज्वला, मुद्रा, जल जीवन मिशन, स्किल इंडिया, स्वच्छ भारत, पीएम स्वनिधी व अटल पेन्शन योजना यांचे अधिकृत संदर्भ.', en: 'Official portal links, eligibility guidance, and documentation checklists for PMAY, Ayushman Bharat, PM-KISAN, PM Vishwakarma, Ujjwala, Mudra, Jal Jeevan Mission, Skill India, Swachh Bharat, PM SVANidhi & Atal Pension Yojana.', hi: 'PMAY, आयुष्मान भारत, PM-KISAN, पीएम विश्वकर्मा, उज्ज्वला, मुद्रा, जल जीवन मिशन, स्किल इंडिया, स्वच्छ भारत, पीएम स्वनिधि एवं अटल पेंशन योजना का आधिकारिक संदर्भ।' },
        contentStatus: 'verified',
        sourceIds: ['myscheme-gov', 'pib-gov']
      },
      {
        id: 'maharashtra-schemes-desk',
        title: { mr: 'महाराष्ट्र शासन नागरिक सेवा व डीबीटी योजना', en: 'Government of Maharashtra Citizen Services & DBT Schemes', hi: 'महाराष्ट्र शासन नागरिक सेवा एवं डीबीटी योजनाएं' },
        organizer: { mr: 'महाराष्ट्र शासन (आपले सरकार व महाडीबीटी)', en: 'Government of Maharashtra (Aaple Sarkar & MahaDBT)', hi: 'महाराष्ट्र शासन (आपले सरकार एवं महाडीबीटी)' },
        period: { mr: 'अधिकृत राज्य शासन सेवा पोर्टल्स', en: 'Official State Citizen Portals', hi: 'आधिकारिक राज्य नागरिक पोर्टल' },
        location: { mr: 'संपूर्ण पालघर जिल्हा (८ तालुके)', en: 'All 8 Talukas of Palghar District', hi: 'संपूर्ण पालघर जिला (8 तालुके)' },
        description: { mr: 'महाराष्ट्र डीबीटी शिष्यवृत्ती व कृषी योजना, आपले सरकार प्रमाणपत्र सेवा आणि मुख्यमंत्री माझी लाडकी बहीण योजनेसाठी अधिकृत शासकीय संदर्भ.', en: 'Official links and verification references for MahaDBT, Aaple Sarkar statutory citizen services, and Mukhyamantri Majhi Ladki Bahin Yojana.', hi: 'महाडीबीटी, आपले सरकार सेवाएं और मुख्यमंत्री माझी लाडकी बहीण योजना के आधिकारिक संदर्भ।' },
        contentStatus: 'verified',
        sourceIds: ['aaplesarkar-gov', 'maharashtra-gov']
      }
    ],
    sourceIds: ['myscheme-gov', 'aaplesarkar-gov', 'maharashtra-gov']
  }
];
