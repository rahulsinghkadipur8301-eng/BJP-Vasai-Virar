import { LocalizedText } from './types';

export type NationalMilestoneCategory =
  | 'reforms'
  | 'landmarks'
  | 'economy'
  | 'public-services';

export type NationalMilestoneFilter = 'all' | NationalMilestoneCategory;

export interface NationalMilestoneSource {
  label: LocalizedText;
  url: string;
}

export interface NationalMilestoneRecord {
  number: string;
  id: string;
  year: string;
  category: NationalMilestoneCategory;
  title: LocalizedText;
  preview: LocalizedText;
  summary: LocalizedText;
  institutionalNote: LocalizedText;
  imageSrc: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: LocalizedText;
  archivalPhotoYear?: string;
  imageCredit: LocalizedText;
  photoProvenanceNote: LocalizedText;
  verifiedSource?: NationalMilestoneSource;
}

export const NATIONAL_MILESTONE_CATEGORY_META: Record<
  NationalMilestoneFilter,
  LocalizedText
> = {
  all: {
    en: 'All',
    mr: 'सर्व',
    hi: 'सभी'
  },
  reforms: {
    en: 'Reforms',
    mr: 'सुधारणा',
    hi: 'सुधार'
  },
  landmarks: {
    en: 'Landmarks',
    mr: 'महत्त्वाचे टप्पे',
    hi: 'प्रमुख पड़ाव'
  },
  economy: {
    en: 'Economy',
    mr: 'अर्थव्यवस्था',
    hi: 'अर्थव्यवस्था'
  },
  'public-services': {
    en: 'Public services',
    mr: 'लोकसेवा',
    hi: 'जन सेवाएँ'
  }
};

export const NATIONAL_MILESTONES_COPY = {
  eyebrow: {
    en: 'Union Governance Record · 2014–2026',
    mr: 'केंद्र शासन नोंदी · २०१४–२०२६',
    hi: 'केंद्र शासन अभिलेख · 2014–2026'
  },
  title: {
    en: 'National Milestones Since 2014',
    mr: '२०१४ पासूनचे राष्ट्रीय महत्त्वाचे टप्पे',
    hi: '2014 के बाद से राष्ट्रीय मील के पत्थर'
  },
  subtitle: {
    en: 'Explore 20 laws, public programmes and national events during the BJP-led Union government.',
    mr: 'भाजपच्या नेतृत्वाखालील केंद्र सरकारच्या काळातील २० कायदे, लोककल्याणकारी योजना आणि राष्ट्रीय घटनांची माहिती पहा.',
    hi: 'भाजपा के नेतृत्व वाली केंद्र सरकार के दौरान 20 कानूनों, जन कार्यक्रमों और राष्ट्रीय घटनाओं को जानें।'
  },
  heroFeatureFacts: {
    womenReservation: {
      en: 'One-third reserved for women',
      mr: 'महिलांसाठी एक-तृतीयांश आरक्षण',
      hi: 'महिलाओं के लिए एक-तिहाई आरक्षण'
    },
    lokSabhaCeiling: {
      en: '850-seat Lok Sabha ceiling',
      mr: 'लोकसभेची ८५० जागांची कमाल मर्यादा',
      hi: 'लोकसभा की 850 सीटों की अधिकतम सीमा'
    },
    delimitationNote: {
      en: 'Final allocation follows delimitation',
      mr: 'अंतिम जागावाटप परिसीमनानंतर निश्चित होईल',
      hi: 'अंतिम आवंटन परिसीमन के बाद तय होगा'
    }
  },
  archivalLabel: {
    en: 'Archival photograph',
    mr: 'संग्रहीत छायाचित्र',
    hi: 'अभिलेखीय छायाचित्र'
  },
  resetFilter: {
    en: 'Reset',
    mr: 'रीसेट करा',
    hi: 'रीसेट करें'
  },
  readSummary: {
    en: 'Read details',
    mr: 'तपशील पहा',
    hi: 'विवरण पढ़ें'
  },
  viewAllCta: {
    en: 'Explore All 20 National Milestones',
    mr: 'सर्व २० राष्ट्रीय टप्पे पहा',
    hi: 'सभी 20 राष्ट्रीय मील के पत्थर देखें'
  },
  localProjectsLink: {
    en: 'View Local Vasai–Virar Projects',
    mr: 'वसई–विरार स्थानिक प्रकल्प पहा',
    hi: 'स्थानीय वसई–विरार परियोजनाएँ देखें'
  }
} as const;

export const NATIONAL_MILESTONES: readonly NationalMilestoneRecord[] = [
  {
    number: '01',
    id: 'womens-reservation-lok-sabha-expansion',
    year: '2023–2026',
    category: 'reforms',
    title: {
      en: 'Women’s Reservation & Lok Sabha Expansion',
      mr: 'महिला आरक्षण व लोकसभा विस्तार',
      hi: 'महिला आरक्षण एवं लोकसभा विस्तार'
    },
    preview: {
      en: 'One-third reservation for women in legislatures alongside the 2026 expansion package setting an 850-seat Lok Sabha ceiling after delimitation.',
      mr: 'लोकसभा व विधानसभांत महिलांसाठी एक-तृतीयांश आरक्षण आणि २०२६ च्या विस्तार कायद्यान्वये परिसीमनानंतर लोकसभेची ८५० जागांची कमाल मर्यादा.',
      hi: 'लोकसभा व विधानसभाओं में महिलाओं के लिए एक-तिहाई आरक्षण तथा 2026 के विस्तार पैकेज के तहत परिसीमन के बाद लोकसभा की 850 सीटों की सीमा।'
    },
    summary: {
      en: 'The laws provide for one-third reservation for women in the Lok Sabha and state assemblies. The 2026 package provides for a 50% seat increase through delimitation. The Lok Sabha ceiling is 850 seats. The final allocation is pending.',
      mr: 'या कायद्यांनुसार लोकसभा आणि राज्य विधानसभांमध्ये महिलांसाठी एक-तृतीयांश आरक्षण तरतूद आहे. २०२६ च्या कायदेविषयक पॅकेजमध्ये परिसीमनाद्वारे ५०% जागा वाढीची तरतूद आहे. लोकसभेची कमाल मर्यादा ८५० जागा आहे. अंतिम जागावाटप प्रलंबित आहे.',
      hi: 'ये कानून लोकसभा और राज्य विधानसभाओं में महिलाओं के लिए एक-तिहाई आरक्षण का प्रावधान करते हैं। 2026 के पैकेज में परिसीमन के माध्यम से 50% सीट वृद्धि का प्रावधान है। लोकसभा की अधिकतम सीमा 850 सीटें हैं। अंतिम आवंटन अभी लंबित है।'
    },
    institutionalNote: {
      en: 'Parliamentary legislation: keeps the 2023 Women’s Reservation law (Nari Shakti Vandan Adhiniyam) distinct from the 2026 Lok Sabha expansion legislation. Final seat allocation takes effect only after statutory delimitation.',
      mr: 'संसदीय कायदे: २०२३ चा महिला आरक्षण कायदा आणि २०२६ चे लोकसभा विस्तार कायदे हे दोन स्वतंत्र संसदीय टप्पे आहेत. अंतिम जागावाटप वैधानिक परिसीमनानंतर लागू होईल.',
      hi: 'संसदीय विधान: 2023 का महिला आरक्षण कानून और 2026 का लोकसभा विस्तार कानून अलग-अलग विधायी कदम हैं। अंतिम सीट आवंटन वैधानिक परिसीमन के बाद लागू होगा।'
    },
    imageSrc: '/images/milestones/milestone-01.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Interior view of the Lok Sabha chamber inside the new Parliament building in New Delhi',
      mr: 'नवी दिल्लीतील नव्या संसद भवनातील लोकसभा सभागृहाचे आतील दृश्य',
      hi: 'नई दिल्ली स्थित नए संसद भवन के लोकसभा कक्ष का आंतरिक दृश्य'
    },
    archivalPhotoYear: '2023',
    imageCredit: {
      en: 'Press Information Bureau / Wikimedia Commons (GODL-India)',
      mr: 'पत्र सूचना कार्यालय (PIB) / विकिमीडिया कॉमन्स (GODL-India)',
      hi: 'पत्र सूचना कार्यालय (PIB) / विकिमीडिया कॉमन्स (GODL-India)'
    },
    photoProvenanceNote: {
      en: 'Archival 2023 Government of India photograph of the Lok Sabha chamber (used because the media candidate image restricted hotlinking).',
      mr: 'लोकसभा सभागृहाचे २०२३ मधील अधिकृत शासकीय संग्रहीत छायाचित्र.',
      hi: 'लोकसभा कक्ष का 2023 का आधिकारिक सरकारी अभिलेखीय छायाचित्र।'
    },
    verifiedSource: {
      label: {
        en: 'PIB Government Briefing (12 December 2026)',
        mr: 'पीआयबी शासकीय निवेदन (१२ डिसेंबर २०२६)',
        hi: 'पीआईबी सरकारी ब्रीफिंग (12 दिसंबर 2026)'
      },
      url: 'https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=161045&id=161045&lang=1&reg=3'
    }
  },
  {
    number: '02',
    id: 'article-370-jammu-and-kashmir',
    year: '2019',
    category: 'reforms',
    title: {
      en: 'Article 370 & Jammu and Kashmir',
      mr: 'कलम ३७० व जम्मू आणि काश्मीर',
      hi: 'अनुच्छेद 370 और जम्मू-कश्मीर'
    },
    preview: {
      en: 'Ended Jammu and Kashmir’s special constitutional status and reorganised the former state into two Union Territories.',
      mr: 'जम्मू आणि काश्मीरचा विशेष घटनात्मक दर्जा समाप्त करून राज्याची जम्मू-काश्मीर आणि लडाख अशा दोन केंद्रशासित प्रदेशांत पुनर्रचना केली.',
      hi: 'जम्मू और कश्मीर का विशेष संवैधानिक दर्जा समाप्त किया गया और पूर्व राज्य को जम्मू-कश्मीर व लद्दाख केंद्रशासित प्रदेशों में पुनर्गठित किया गया।'
    },
    summary: {
      en: 'The Centre ended Jammu and Kashmir’s special constitutional status. Parliament also passed legislation reorganising the former state into the Union Territories of Jammu and Kashmir and Ladakh.',
      mr: 'केंद्र सरकारने जम्मू आणि काश्मीरचा विशेष घटनात्मक दर्जा समाप्त केला. संसदेने या पूर्व राज्याची जम्मू आणि काश्मीर तसेच लडाख या केंद्रशासित प्रदेशांमध्ये पुनर्रचना करणारा कायदा मंजूर केला.',
      hi: 'केंद्र ने जम्मू और कश्मीर का विशेष संवैधानिक दर्जा समाप्त किया। संसद ने पूर्व राज्य को जम्मू-कश्मीर और लद्दाख केंद्रशासित प्रदेशों में पुनर्गठित करने वाला कानून भी पारित किया।'
    },
    institutionalNote: {
      en: 'Constitutional Presidential Order and Parliamentary enactment (Jammu and Kashmir Reorganisation Act, 2019).',
      mr: 'घटनात्मक राष्ट्रपती आदेश व संसदीय कायदा (जम्मू आणि काश्मीर पुनर्रचना कायदा, २०१९).',
      hi: 'संवैधानिक राष्ट्रपति आदेश और संसदीय अधिनियम (जम्मू और कश्मीर पुनर्गठन अधिनियम, 2019)।'
    },
    imageSrc: '/images/milestones/milestone-02.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Members of Parliament exchanging greetings on the floor of the Lok Sabha during the August 2019 session',
      mr: 'ऑगस्ट २०१९ च्या लोकसभा अधिवेशनात खासदार एकमेकांना शुभेच्छा देताना',
      hi: 'अगस्त 2019 के लोकसभा सत्र के दौरान सदन में अभिवादन करते सांसद'
    },
    archivalPhotoYear: '2019',
    imageCredit: {
      en: 'Photo reference via Rediff News archive (August 2019 · commercial clearance pending)',
      mr: 'छायाचित्र संदर्भ: रेडिफ न्यूज संग्रह (ऑगस्ट २०१९)',
      hi: 'छायाचित्र संदर्भ: रेडिफ न्यूज़ अभिलेख (अगस्त 2019)'
    },
    photoProvenanceNote: {
      en: 'Archival Lok Sabha floor photograph from August 2019 supplied as photo provenance.',
      mr: 'ऑगस्ट २०१९ मधील लोकसभा अधिवेशनाचे संग्रहीत छायाचित्र (केवळ छायाचित्र संदर्भ).',
      hi: 'अगस्त 2019 के लोकसभा सत्र का अभिलेखीय छायाचित्र (केवल फोटो संदर्भ)।'
    }
  },
  {
    number: '03',
    id: 'ram-mandir-ayodhya',
    year: '2024',
    category: 'landmarks',
    title: {
      en: 'Ram Mandir, Ayodhya',
      mr: 'राम मंदिर, अयोध्या',
      hi: 'राम मंदिर, अयोध्या'
    },
    preview: {
      en: 'Built under the oversight of the temple trust following the 2019 Supreme Court judgment; consecration held on 22 January 2024.',
      mr: 'सर्वोच्च न्यायालयाच्या २०१९ च्या निकालानंतर मंदिर न्यासाच्या देखरेखीखाली बांधकाम; २२ जानेवारी २०२४ रोजी रामलल्ला प्राणप्रतिष्ठा सोहळा.',
      hi: 'सुप्रीम कोर्ट के 2019 के फैसले के बाद मंदिर ट्रस्ट की देखरेख में निर्माण; 22 जनवरी 2024 को रामलला प्राण-प्रतिष्ठा संपन्न।'
    },
    summary: {
      en: 'Following the Supreme Court’s 2019 judgment, the temple trust oversaw construction. Prime Minister Narendra Modi participated in the Ram Lalla consecration on 22 January 2024.',
      mr: 'सर्वोच्च न्यायालयाच्या २०१९ च्या निकालानंतर मंदिर न्यासाने (श्री राम जन्मभूमी तीर्थ क्षेत्र) बांधकामाची देखरेख केली. पंतप्रधान नरेंद्र मोदी २२ जानेवारी २०२४ रोजी रामलल्ला प्राणप्रतिष्ठा सोहळ्यात सहभागी झाले.',
      hi: 'सुप्रीम कोर्ट के 2019 के फैसले के बाद मंदिर ट्रस्ट ने निर्माण की देखरेख की। प्रधानमंत्री नरेंद्र मोदी 22 जनवरी 2024 को रामलला प्राण-प्रतिष्ठा समारोह में शामिल हुए।'
    },
    institutionalNote: {
      en: 'Independent judiciary & trust-led event: constructed under Shri Ram Janmabhoomi Teerth Kshetra trust following the 2019 Supreme Court verdict — not a government-built structure.',
      mr: 'स्वतंत्र न्यायपालिका व न्यास-नेतृत्वाखालील उपक्रम: २०१९ च्या सर्वोच्च न्यायालयाच्या निकालानंतर मंदिर न्यासाने बांधकाम केले; हे शासनाने बांधलेले मंदिर नाही.',
      hi: 'स्वतंत्र न्यायपालिका एवं ट्रस्ट-संचालित आयोजन: 2019 के सुप्रीम कोर्ट के निर्णय के उपरांत मंदिर ट्रस्ट द्वारा निर्माण किया गया; यह सरकार द्वारा निर्मित नहीं है।'
    },
    imageSrc: '/images/milestones/milestone-03.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Exterior facade and approach walkway of the sandstone Ram Mandir complex in Ayodhya with visitors',
      mr: 'अयोध्येतील भव्य दगडी राम मंदिराचे बाह्य दृश्य व प्रवेश मार्ग',
      hi: 'अयोध्या में बलुआ पत्थर से निर्मित राम मंदिर परिसर का बाहरी दृश्य और प्रवेश मार्ग'
    },
    archivalPhotoYear: '2024',
    imageCredit: {
      en: 'Photo reference via Rediff News archive (commercial clearance pending)',
      mr: 'छायाचित्र संदर्भ: रेडिफ न्यूज संग्रह',
      hi: 'छायाचित्र संदर्भ: रेडिफ न्यूज़ अभिलेख'
    },
    photoProvenanceNote: {
      en: 'Supplied exterior view of the Ayodhya temple complex used strictly as photo provenance.',
      mr: 'अयोध्या मंदिर परिसराचे बाह्य छायाचित्र (केवळ छायाचित्र संदर्भ).',
      hi: 'अयोध्या मंदिर परिसर का बाहरी दृश्य (केवल फोटो संदर्भ)।'
    }
  },
  {
    number: '04',
    id: 'instant-triple-talaq-law',
    year: '2019',
    category: 'reforms',
    title: {
      en: 'Instant Triple Talaq Law',
      mr: 'तिहेरी तलाक प्रतिबंधक कायदा',
      hi: 'तत्काल तीन तलाक कानून'
    },
    preview: {
      en: 'The Muslim Women (Protection of Rights on Marriage) Act declared instant triple talaq void and made it a criminal offence.',
      mr: 'मुस्लिम महिला (विवाह हक्क संरक्षण) कायद्याने तात्काळ तिहेरी तलाक बेकायदेशीर व दंडनीय गुन्हा ठरवला.',
      hi: 'मुस्लिम महिला (विवाह पर अधिकारों का संरक्षण) अधिनियम ने तत्काल तीन तलाक को शून्य और दंडनीय अपराध घोषित किया।'
    },
    summary: {
      en: 'The Muslim Women (Protection of Rights on Marriage) Act made the pronouncement of instant triple talaq a criminal offence and declared it void.',
      mr: 'मुस्लिम महिला (विवाह हक्क संरक्षण) कायद्याने तात्काळ तिहेरी तलाक उच्चारणे हा फौजदारी गुन्हा ठरवून तो कायदेशीरदृष्ट्या अवैध घोषित केला.',
      hi: 'मुस्लिम महिला (विवाह पर अधिकारों का संरक्षण) अधिनियम ने तत्काल तीन तलाक के उच्चारण को आपराधिक कृत्य बनाया और इसे अमान्य घोषित किया।'
    },
    institutionalNote: {
      en: 'Parliamentary statute enacted in 2019 following constitutional jurisprudence on instant talaq-e-biddat.',
      mr: 'तात्काळ तिहेरी तलाक संदर्भातील घटनात्मक निकालानंतर संसदेने २०१९ मध्ये मंजूर केलेला कायदा.',
      hi: 'तत्काल तलाक-ए-बिद्दत पर संवैधानिक निर्णय के बाद संसद द्वारा 2019 में पारित अधिनियम।'
    },
    imageSrc: '/images/milestones/milestone-04.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Exterior facade and central dome of the Supreme Court of India building in New Delhi',
      mr: 'नवी दिल्लीतील भारताच्या सर्वोच्च न्यायालयाच्या इमारतीचे बाह्य दृश्य व मुख्य घुमट',
      hi: 'नई दिल्ली में भारत के सर्वोच्च न्यायालय भवन का बाहरी दृश्य और मुख्य गुंबद'
    },
    imageCredit: {
      en: 'Wikimedia Commons (CC BY-SA 4.0) · Supreme Court of India',
      mr: 'विकिमीडिया कॉमन्स (CC BY-SA 4.0) · भारताचे सर्वोच्च न्यायालय',
      hi: 'विकिमीडिया कॉमन्स (CC BY-SA 4.0) · भारत का सर्वोच्च न्यायालय'
    },
    photoProvenanceNote: {
      en: 'Neutral legal institution photograph (CC BY-SA 4.0) selected to replace the restricted editorial protest image.',
      mr: 'तटस्थ कायदेशीर संस्थेचे परवानाधारक छायाचित्र (CC BY-SA 4.0).',
      hi: 'प्रतिबंधित संपादकीय छवि के स्थान पर निष्पक्ष विधिक संस्था का लाइसेंस प्राप्त छायाचित्र (CC BY-SA 4.0)।'
    }
  },
  {
    number: '05',
    id: 'citizenship-amendment-act',
    year: '2019–2024',
    category: 'reforms',
    title: {
      en: 'Citizenship Amendment Act',
      mr: 'नागरिकत्व सुधारणा कायदा (CAA)',
      hi: 'नागरिकता संशोधन अधिनियम (CAA)'
    },
    preview: {
      en: '2024 rules enabled applications under the 2019 law for eligible persecuted minority migrants who entered India by 31 December 2014.',
      mr: '३१ डिसेंबर २०१४ पूर्वी भारतात आलेल्या पात्र स्थलांतरितांसाठी २०१९ च्या कायद्यांतर्गत २०२४ च्या नियमांद्वारे अर्ज प्रक्रिया सुरू.',
      hi: '2024 के नियमों ने 31 दिसंबर 2014 तक भारत आए पात्र प्रवासियों के लिए 2019 के कानून के तहत आवेदन प्रक्रिया शुरू की।'
    },
    summary: {
      en: 'The 2024 rules enabled applications under the 2019 law for eligible Hindu, Sikh, Buddhist, Jain, Parsi and Christian migrants from Afghanistan, Bangladesh and Pakistan who entered India by 31 December 2014, subject to statutory conditions and exclusions.',
      mr: '२०२४ च्या नियमांद्वारे ३१ डिसेंबर २०१४ पर्यंत अफगाणिस्तान, बांगलादेश आणि पाकिस्तानमधून भारतात आलेल्या पात्र हिंदू, शीख, बौद्ध, जैन, पारशी आणि ख्रिश्चन स्थलांतरितांना वैधानिक अटी व अपवादांच्या अधीन राहून २०१९ च्या कायद्यांतर्गत अर्ज करण्याची सुविधा उपलब्ध झाली.',
      hi: '2024 के नियमों ने अफगानिस्तान, बांग्लादेश और पाकिस्तान से 31 दिसंबर 2014 तक भारत आए पात्र हिंदू, सिख, बौद्ध, जैन, पारसी और ईसाई प्रवासियों को वैधानिक शर्तों और अपवादों के अधीन 2019 के कानून के तहत आवेदन की सुविधा दी।'
    },
    institutionalNote: {
      en: 'Parliamentary statute (2019) and notified Ministry of Home Affairs rules (2024), subject to statutory conditions and Sixth Schedule / Inner Line exclusions.',
      mr: 'संसदीय कायदा (२०१९) आणि केंद्रीय गृह मंत्रालयाचे अधिसूचित नियम (२०२४), वैधानिक अटी व अपवादांच्या अधीन.',
      hi: 'संसदीय अधिनियम (2019) और गृह मंत्रालय द्वारा अधिसूचित नियम (2024), वैधानिक शर्तों व अपवादों के अधीन।'
    },
    imageSrc: '/images/milestones/milestone-05.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Official government ceremony presenting Indian citizenship certificates to eligible applicants',
      mr: 'पात्र अर्जदारांना भारतीय नागरिकत्व प्रमाणपत्र वितरण सोहळा',
      hi: 'पात्र आवेदकों को भारतीय नागरिकता प्रमाण-पत्र प्रदान करने का आधिकारिक समारोह'
    },
    archivalPhotoYear: '2024',
    imageCredit: {
      en: 'Press Information Bureau (PIB), Government of India',
      mr: 'पत्र सूचना कार्यालय (PIB), भारत सरकार',
      hi: 'पत्र सूचना कार्यालय (PIB), भारत सरकार'
    },
    photoProvenanceNote: {
      en: 'Official PIB ceremony photograph accompanying the 2024 citizenship certificate distribution.',
      mr: '२०२४ मधील नागरिकत्व प्रमाणपत्र वितरणाचे पीआयबीचे अधिकृत छायाचित्र.',
      hi: '2024 में नागरिकता प्रमाण-पत्र वितरण का आधिकारिक पीआईबी छायाचित्र।'
    },
    verifiedSource: {
      label: {
        en: 'PIB Official Press Release (PRID 2046432)',
        mr: 'पीआयबी अधिकृत प्रसिद्धीपत्रक (PRID 2046432)',
        hi: 'पीआईबी आधिकारिक प्रेस विज्ञप्ति (PRID 2046432)'
      },
      url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2046432'
    }
  },
  {
    number: '06',
    id: 'new-parliament-building',
    year: '2023',
    category: 'landmarks',
    title: {
      en: 'New Parliament Building',
      mr: 'नवे संसद भवन',
      hi: 'नया संसद भवन'
    },
    preview: {
      en: 'Inaugurated in New Delhi on 28 May 2023, housing the expanded Lok Sabha and Rajya Sabha chambers.',
      mr: '२८ मे २०२३ रोजी नवी दिल्लीत उद्घाटन झालेले नवे संसद भवन, ज्यामध्ये लोकसभा आणि राज्यसभा सभागृहे आहेत.',
      hi: '28 मई 2023 को नई दिल्ली में उद्घाटित नया संसद भवन, जिसमें लोकसभा और राज्यसभा कक्ष स्थित हैं।'
    },
    summary: {
      en: 'Prime Minister Modi inaugurated the new Parliament building in New Delhi on 28 May 2023. It houses the Lok Sabha and Rajya Sabha chambers.',
      mr: 'पंतप्रधान नरेंद्र मोदी यांनी २८ मे २०२३ रोजी नवी दिल्ली येथे नव्या संसद भवनाचे उद्घाटन केले. यामध्ये लोकसभा आणि राज्यसभा सभागृहे आहेत.',
      hi: 'प्रधानमंत्री नरेंद्र मोदी ने 28 मई 2023 को नई दिल्ली में नए संसद भवन का उद्घाटन किया। इसमें लोकसभा और राज्यसभा के कक्ष स्थित हैं।'
    },
    institutionalNote: {
      en: 'Central Vista public civic infrastructure project executed by CPWD for the Parliament of India.',
      mr: 'भारतीय संसदेसाठी केंद्रीय सार्वजनिक बांधकाम विभागामार्फत (CPWD) उभारलेली सार्वजनिक इमारत.',
      hi: 'भारतीय संसद के लिए केंद्रीय लोक निर्माण विभाग (CPWD) द्वारा निर्मित सार्वजनिक भवन।'
    },
    imageSrc: '/images/milestones/milestone-06.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Aerial view of the triangular new Parliament building adjacent to the circular former Parliament House in New Delhi',
      mr: 'नवी दिल्लीतील जुन्या गोलाकार संसदेजवळील त्रिकोणी नव्या संसद भवनाचे हवाई दृश्य',
      hi: 'नई दिल्ली में पुराने गोलाकार संसद भवन के समीप त्रिकोणीय नए संसद भवन का हवाई दृश्य'
    },
    archivalPhotoYear: '2023',
    imageCredit: {
      en: 'Photo reference via ABP Live archive (May 2023 · commercial clearance pending)',
      mr: 'छायाचित्र संदर्भ: एबीपी लाईव्ह संग्रह (मे २०२३)',
      hi: 'छायाचित्र संदर्भ: एबीपी लाइव अभिलेख (मई 2023)'
    },
    photoProvenanceNote: {
      en: 'Aerial view of the New Parliament complex supplied as photo provenance.',
      mr: 'नव्या संसद भवन परिसराचे हवाई छायाचित्र (केवळ छायाचित्र संदर्भ).',
      hi: 'नए संसद भवन परिसर का हवाई दृश्य (केवल फोटो संदर्भ)।'
    }
  },
  {
    number: '07',
    id: 'three-new-criminal-laws',
    year: '2024',
    category: 'reforms',
    title: {
      en: 'Three New Criminal Laws',
      mr: 'तीन नवे फौजदारी कायदे',
      hi: 'तीन नए आपराधिक कानून'
    },
    preview: {
      en: 'Bharatiya Nyaya Sanhita, Bharatiya Nagarik Suraksha Sanhita and Bharatiya Sakshya Adhiniyam took effect on 1 July 2024.',
      mr: 'भारतीय न्याय संहिता, भारतीय नागरिक सुरक्षा संहिता आणि भारतीय साक्ष अधिनियम १ जुलै २०२४ पासून लागू.',
      hi: 'भारतीय न्याय संहिता, भारतीय नागरिक सुरक्षा संहिता और भारतीय साक्ष्य अधिनियम 1 जुलाई 2024 से लागू हुए।'
    },
    summary: {
      en: 'The Bharatiya Nyaya Sanhita, Bharatiya Nagarik Suraksha Sanhita and Bharatiya Sakshya Adhiniyam came into force on 1 July 2024, with specified exceptions. They cover offences, criminal procedure and evidence.',
      mr: 'भारतीय न्याय संहिता, भारतीय नागरिक सुरक्षा संहिता आणि भारतीय साक्ष अधिनियम हे कायदे काही विनिर्दिष्ट अपवादांसह १ जुलै २०२४ पासून अंमलात आले. यामध्ये गुन्हे, फौजदारी कार्यपद्धती आणि पुराव्यांच्या तरतुदी आहेत.',
      hi: 'भारतीय न्याय संहिता, भारतीय नागरिक सुरक्षा संहिता और भारतीय साक्ष्य अधिनियम निर्दिष्ट अपवादों के साथ 1 जुलाई 2024 को लागू हुए। ये अपराध, आपराधिक प्रक्रिया और साक्ष्य को कवर करते हैं।'
    },
    institutionalNote: {
      en: 'Parliamentary statutes replacing the IPC, CrPC and Indian Evidence Act, implemented with notified statutory exceptions.',
      mr: 'IPC, CrPC आणि भारतीय पुरावा कायद्याच्या जागी संसदेने मंजूर केलेले तीन नवे कायदे.',
      hi: 'आईपीसी, सीआरपीसी और भारतीय साक्ष्य अधिनियम के स्थान पर संसद द्वारा अधिनियमित तीन नए कानून।'
    },
    imageSrc: '/images/milestones/milestone-07.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Illustration showing three red statute volumes titled Bharatiya Nyaya Sanhita, Bharatiya Nagarik Suraksha Sanhita and Bharatiya Sakshya Adhiniyam 2023',
      mr: 'भारतीय न्याय संहिता, भारतीय नागरिक सुरक्षा संहिता व भारतीय साक्ष अधिनियम २०२३ या तीन कायदेग्रंथांचे चित्रण',
      hi: 'भारतीय न्याय संहिता, भारतीय नागरिक सुरक्षा संहिता और भारतीय साक्ष्य अधिनियम 2023 की तीन विधि पुस्तकों का चित्रण'
    },
    imageCredit: {
      en: 'Photo illustration reference via India TV (July 2024 · commercial clearance pending)',
      mr: 'छायाचित्र संदर्भ: इंडिया टीव्ही (जुलै २०२४)',
      hi: 'छायाचित्र संदर्भ: इंडिया टीवी (जुलाई 2024)'
    },
    photoProvenanceNote: {
      en: 'Illustrative depiction of the three 2023 statutes supplied as photo provenance.',
      mr: 'तीन नव्या फौजदारी कायद्यांचे प्रातिनिधिक चित्रण (केवळ छायाचित्र संदर्भ).',
      hi: 'तीन नए कानूनों का प्रतीकात्मक चित्रण (केवल फोटो संदर्भ)।'
    }
  },
  {
    number: '08',
    id: 'digital-india-and-upi',
    year: '2015–present',
    category: 'economy',
    title: {
      en: 'Digital India & UPI',
      mr: 'डिजिटल इंडिया व यूपीआय (UPI)',
      hi: 'डिजिटल इंडिया एवं यूपीआई (UPI)'
    },
    preview: {
      en: 'Digital India launched in 2015; NPCI launched UPI in 2016 under RBI oversight for instant inter-bank transfers.',
      mr: '२०१५ मध्ये डिजिटल इंडिया सुरू झाले; २०१६ मध्ये RBI च्या देखरेखीखाली NPCI ने तत्काळ बँक व्यवहारासाठी UPI सुरू केले.',
      hi: '2015 में डिजिटल इंडिया शुरू हुआ; 2016 में RBI की निगरानी में NPCI ने त्वरित बैंक हस्तांतरण के लिए UPI शुरू किया।'
    },
    summary: {
      en: 'Digital India launched in 2015. In 2016, the National Payments Corporation of India launched UPI under RBI oversight, enabling instant transfers between bank accounts.',
      mr: 'डिजिटल इंडिया उपक्रम २०१५ मध्ये सुरू झाला. २०१६ मध्ये भारतीय राष्ट्रीय देयके महामंडळाने (NPCI) भारतीय रिझर्व्ह बँकेच्या (RBI) देखरेखीखाली यूपीआय (UPI) सुरू केले, ज्यामुळे बँक खात्यांमधील तत्काळ व्यवहार शक्य झाले.',
      hi: 'डिजिटल इंडिया की शुरुआत 2015 में हुई। 2016 में भारतीय राष्ट्रीय भुगतान निगम (NPCI) ने भारतीय रिजर्व बैंक (RBI) की देखरेख में UPI लॉन्च किया, जिससे बैंक खातों के बीच त्वरित हस्तांतरण संभव हुआ।'
    },
    institutionalNote: {
      en: 'Institutional distinction: Digital India is a Union government initiative (2015); UPI was developed and launched by NPCI in 2016 under Reserve Bank of India (RBI) regulatory oversight.',
      mr: 'संस्थात्मक स्पष्टता: डिजिटल इंडिया हा केंद्र शासनाचा उपक्रम आहे, तर यूपीआय (UPI) ही प्रणाली २०१६ मध्ये RBI च्या नियामक देखरेखीखाली NPCI ने सुरू केली.',
      hi: 'संस्थागत स्पष्टता: डिजिटल इंडिया केंद्र सरकार की पहल है, जबकि UPI को 2016 में भारतीय रिजर्व बैंक (RBI) की निगरानी में NPCI द्वारा शुरू किया गया।'
    },
    imageSrc: '/images/milestones/milestone-08.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Illustrative retail counter scene of a shopper paying with a smartphone while payment codes remain blurred',
      mr: 'दुकानाच्या काउंटरवर स्मार्टफोनद्वारे डिजिटल पेमेंट करतानाचे प्रातिनिधिक दृश्य (QR कोड अस्पष्ट केलेले)',
      hi: 'दुकान के काउंटर पर स्मार्टफोन से डिजिटल भुगतान का प्रतीकात्मक दृश्य (भुगतान कोड धुंधले किए गए)'
    },
    imageCredit: {
      en: 'Illustrative retail photograph (payment codes obscured · commercial clearance pending)',
      mr: 'प्रातिनिधिक छायाचित्र (पेमेंट कोड अस्पष्ट केलेले)',
      hi: 'प्रतीकात्मक छायाचित्र (भुगतान कोड धुंधले किए गए)'
    },
    photoProvenanceNote: {
      en: 'Illustrative scene only; does not depict party endorsement and all scannable payment QR codes have been blurred.',
      mr: 'केवळ प्रातिनिधिक दृश्य; कोणताही स्कॅन करण्यायोग्य QR कोड प्रदर्शित केलेला नाही.',
      hi: 'केवल प्रतीकात्मक दृश्य; किसी भी स्कैन योग्य भुगतान कोड को पूरी तरह धुंधला कर दिया गया है।'
    }
  },
  {
    number: '09',
    id: 'goods-and-services-tax',
    year: '2017',
    category: 'reforms',
    title: {
      en: 'Goods and Services Tax',
      mr: 'वस्तू व सेवा कर (GST)',
      hi: 'वस्तु एवं सेवा कर (GST)'
    },
    preview: {
      en: 'Introduced on 1 July 2017 by the Centre and states to unify multiple indirect taxes into a shared national framework.',
      mr: '१ जुलै २०१७ रोजी केंद्र व राज्यांनी संयुक्तपणे अनेक अप्रत्यक्ष कर एकाच कर प्रणालीत आणण्यासाठी जीएसटी लागू केला.',
      hi: '1 जुलाई 2017 को केंद्र और राज्यों ने कई अप्रत्यक्ष करों को एक साझा ढाँचे में लाने के लिए जीएसटी लागू किया।'
    },
    summary: {
      en: 'The Centre and states introduced GST on 1 July 2017. It brought several central and state indirect taxes under a common framework.',
      mr: 'केंद्र आणि राज्यांनी १ जुलै २०१७ रोजी वस्तू व सेवा कर (GST) लागू केला. त्यामुळे अनेक केंद्रीय आणि राज्यस्तरीय अप्रत्यक्ष कर एकाच सामाईक प्रणालीअंतर्गत आले.',
      hi: 'केंद्र और राज्यों ने 1 जुलाई 2017 को जीएसटी लागू किया। इसने कई केंद्रीय और राज्य अप्रत्यक्ष करों को एक समान ढाँचे के अंतर्गत लाया।'
    },
    institutionalNote: {
      en: 'Cooperative federalism reform governed jointly by the Union and State Governments through the constitutional GST Council.',
      mr: 'केंद्र व राज्य सरकारांच्या संयुक्त घटनात्मक जीएसटी परिषदेमार्फत राबवलेली कर सुधारणा.',
      hi: 'केंद्र और राज्य सरकारों की संयुक्त संवैधानिक जीएसटी परिषद द्वारा संचालित कर सुधार।'
    },
    imageSrc: '/images/milestones/milestone-09.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'President Pranab Mukherjee addressing the Goods and Services Tax launch ceremony in the Central Hall of Parliament in New Delhi in 2017',
      mr: '२०१७ मध्ये नवी दिल्लीतील संसदेच्या मध्यवर्ती सभागृहात जीएसटी शुभारंभप्रसंगी राष्ट्रपती प्रणव मुखर्जी संबोधित करताना',
      hi: '2017 में नई दिल्ली में संसद के सेंट्रल हॉल में जीएसटी शुभारंभ समारोह को संबोधित करते राष्ट्रपति प्रणब मुखर्जी'
    },
    archivalPhotoYear: '2017',
    imageCredit: {
      en: 'Press Information Bureau / Wikimedia Commons (GODL-India)',
      mr: 'पत्र सूचना कार्यालय (PIB) / विकिमीडिया कॉमन्स (GODL-India)',
      hi: 'पत्र सूचना कार्यालय (PIB) / विकिमीडिया कॉमन्स (GODL-India)'
    },
    photoProvenanceNote: {
      en: 'Archival 2017 PIB photograph from the Central Hall of Parliament.',
      mr: 'संसदेच्या मध्यवर्ती सभागृहातील २०१७ मधील पीआयबीचे संग्रहीत छायाचित्र.',
      hi: 'संसद के सेंट्रल हॉल का 2017 का आधिकारिक पीआईबी अभिलेखीय छायाचित्र।'
    }
  },
  {
    number: '10',
    id: 'national-transport-infrastructure',
    year: '2014–present',
    category: 'landmarks',
    title: {
      en: 'National Transport Infrastructure',
      mr: 'राष्ट्रीय वाहतूक पायाभूत सुविधा',
      hi: 'राष्ट्रीय परिवहन अवसंरचना'
    },
    preview: {
      en: 'National highways grew from 91,287 km in FY 2013–14 to 1,46,572 km in March 2026 alongside Vande Bharat train services.',
      mr: 'राष्ट्रीय महामार्ग जाळे २०१३–१४ मधील ९१,२८७ किमीवरून मार्च २०२६ मध्ये १,४६,५७२ किमीपर्यंत वाढले; वंदे भारत रेल्वे सेवा सुरू.',
      hi: 'राष्ट्रीय राजमार्ग नेटवर्क वित्त वर्ष 2013–14 में 91,287 किमी से बढ़कर मार्च 2026 में 1,46,572 किमी हुआ; वंदे भारत ट्रेनें शुरू हुईं।'
    },
    summary: {
      en: 'India’s national highway network grew from 91,287 km in FY 2013–14 to 1,46,572 km in March 2026. Indian Railways also introduced Vande Bharat trains.',
      mr: 'भारताचे राष्ट्रीय महामार्ग जाळे आर्थिक वर्ष २०१३–१४ मधील ९१,२८७ किमीवरून मार्च २०२६ मध्ये १,४६,५७२ किमीपर्यंत विस्तारले. भारतीय रेल्वेने वंदे भारत गाड्या देखील सुरू केल्या.',
      hi: 'भारत का राष्ट्रीय राजमार्ग नेटवर्क वित्त वर्ष 2013–14 में 91,287 किमी से बढ़कर मार्च 2026 में 1,46,572 किमी हो गया। भारतीय रेलवे ने वंदे भारत ट्रेनें भी शुरू कीं।'
    },
    institutionalNote: {
      en: 'Public transport infrastructure executed by the Ministry of Road Transport and Highways (NHAI) and Indian Railways.',
      mr: 'केंद्रीय रस्ते वाहतूक व महामार्ग मंत्रालय (NHAI) आणि भारतीय रेल्वेमार्फत राबवलेली सार्वजनिक वाहतूक पायाभूत सुविधा.',
      hi: 'सड़क परिवहन और राजमार्ग मंत्रालय (NHAI) तथा भारतीय रेलवे द्वारा कार्यान्वित सार्वजनिक अवसंरचना।'
    },
    imageSrc: '/images/milestones/milestone-10.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'White and blue Vande Bharat Express semi-high-speed train running on an electrified Indian Railways track',
      mr: 'भारतीय रेल्वेच्या विद्युतीकृत मार्गावरून धावणारी पांढऱ्या व निळ्या रंगाची वंदे भारत एक्सप्रेस गाडी',
      hi: 'भारतीय रेलवे के विद्युतीकृत ट्रैक पर चलती सफेद और नीले रंग की वंदे भारत एक्सप्रेस ट्रेन'
    },
    imageCredit: {
      en: 'Photo reference via eRail archive (commercial clearance pending)',
      mr: 'छायाचित्र संदर्भ: ई-रेल संग्रह',
      hi: 'छायाचित्र संदर्भ: ई-रेल अभिलेख'
    },
    photoProvenanceNote: {
      en: 'Photograph of a Vande Bharat Express train supplied as photo provenance.',
      mr: 'वंदे भारत एक्सप्रेस गाडीचे छायाचित्र (केवळ छायाचित्र संदर्भ).',
      hi: 'वंदे भारत एक्सप्रेस ट्रेन का छायाचित्र (केवल फोटो संदर्भ)।'
    }
  },
  {
    number: '11',
    id: 'atmanirbhar-bharat',
    year: '2020',
    category: 'economy',
    title: {
      en: 'Atmanirbhar Bharat',
      mr: 'आत्मनिर्भर भारत',
      hi: 'आत्मनिर्भर भारत'
    },
    preview: {
      en: 'Economic measures announced in 2020 to support enterprises, strengthen local supply chains and expand domestic manufacturing.',
      mr: 'उद्योगांना आधार देण्यासाठी, स्थानिक पुरवठा साखळी मजबूत करण्यासाठी आणि देशांतर्गत उत्पादन वाढवण्यासाठी २०२० मध्ये जाहीर केलेले आर्थिक पॅकेज.',
      hi: 'व्यवसायों को सहारा देने, स्थानीय आपूर्ति श्रृंखला मजबूत करने और घरेलू उत्पादन बढ़ाने हेतु 2020 में घोषित आर्थिक उपाय।'
    },
    summary: {
      en: 'The government announced a package of economic measures to support businesses, strengthen local supply chains and expand domestic production.',
      mr: 'उद्योगांना साहाय्य करण्यासाठी, स्थानिक पुरवठा साखळी बळकट करण्यासाठी आणि देशांतर्गत उत्पादनाचा विस्तार करण्यासाठी केंद्र सरकारने आर्थिक उपाययोजनांचे पॅकेज जाहीर केले.',
      hi: 'सरकार ने व्यवसायों का समर्थन करने, स्थानीय आपूर्ति श्रृंखलाओं को मजबूत करने और घरेलू उत्पादन का विस्तार करने के लिए आर्थिक उपायों के एक पैकेज की घोषणा की।'
    },
    institutionalNote: {
      en: 'Union Government economic policy package announced across multiple tranches beginning May 2020.',
      mr: 'मे २०२० पासून विविध टप्प्यांत जाहीर केलेले केंद्र शासनाचे आर्थिक धोरण पॅकेज.',
      hi: 'मई 2020 से कई चरणों में घोषित केंद्र सरकार का आर्थिक नीति पैकेज।'
    },
    imageSrc: '/images/milestones/milestone-11.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Illustrative photograph of an engineer wearing a hard hat and safety vest inspecting heavy machinery inside a modern Indian manufacturing plant',
      mr: 'आधुनिक भारतीय उत्पादन कारखान्यात सुरक्षा हेल्मेट व जॅकेट परिधान केलेले अभियंते यंत्रसामग्रीची तपासणी करतानाचे प्रातिनिधिक चित्र',
      hi: 'आधुनिक भारतीय विनिर्माण संयंत्र में सुरक्षा हेलमेट और जैकेट पहने इंजीनियर द्वारा भारी मशीनरी का निरीक्षण करने का प्रतीकात्मक दृश्य'
    },
    imageCredit: {
      en: 'Illustrative industrial photograph via TIL India (commercial clearance pending)',
      mr: 'प्रातिनिधिक औद्योगिक छायाचित्र संदर्भ: टीआयएल इंडिया',
      hi: 'प्रतीकात्मक औद्योगिक छायाचित्र संदर्भ: टीआईएल इंडिया'
    },
    photoProvenanceNote: {
      en: 'Illustrative industrial manufacturing photograph only; does not imply company or individual endorsement.',
      mr: 'केवळ प्रातिनिधिक उत्पादन कारखान्याचे छायाचित्र; कोणत्याही संस्थेचे समर्थन सूचित करत नाही.',
      hi: 'केवल प्रतीकात्मक औद्योगिक दृश्य; किसी कंपनी या व्यक्ति के समर्थन का संकेत नहीं है।'
    }
  },
  {
    number: '12',
    id: 'make-in-india',
    year: '2014',
    category: 'economy',
    title: {
      en: 'Make in India',
      mr: 'मेक इन इंडिया',
      hi: 'मेक इन इंडिया'
    },
    preview: {
      en: 'National industrial initiative promoting investment, domestic manufacturing, design and innovation across India.',
      mr: 'भारतातील गुंतवणूक, उत्पादन, डिझाइन आणि नवकल्पना यांना प्रोत्साहन देणारा राष्ट्रीय औद्योगिक उपक्रम.',
      hi: 'भारत में निवेश, विनिर्माण, डिज़ाइन और नवाचार को बढ़ावा देने वाली राष्ट्रीय पहल।'
    },
    summary: {
      en: 'The initiative promotes investment, manufacturing, design and innovation in India.',
      mr: 'हा उपक्रम भारतातील गुंतवणूक, उत्पादन क्षेत्र, अभिकल्पन (डिझाइन) आणि नवकल्पना यांना प्रोत्साहन देतो.',
      hi: 'यह पहल भारत में निवेश, विनिर्माण, डिज़ाइन और नवाचार को बढ़ावा देती है।'
    },
    institutionalNote: {
      en: 'Union Government industrial promotion programme coordinated by the Department for Promotion of Industry and Internal Trade (DPIIT).',
      mr: 'केंद्रीय उद्योग व अंतर्गत व्यापार प्रोत्साहन विभागामार्फत (DPIIT) राबवला जाणारा शासकीय उपक्रम.',
      hi: 'उद्योग संवर्धन और आंतरिक व्यापार विभाग (DPIIT) द्वारा समन्वित केंद्र सरकार का कार्यक्रम।'
    },
    imageSrc: '/images/milestones/milestone-12.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Mechanical gear-patterned lion sculpture displayed during Make in India Week in Mumbai in 2016',
      mr: '२०१६ मध्ये मुंबईतील मेक इन इंडिया सप्ताहादरम्यान प्रदर्शित करण्यात आलेले यांत्रिक सिंहाचे शिल्प',
      hi: '2016 में मुंबई में मेक इन इंडिया सप्ताह के दौरान प्रदर्शित यांत्रिक गियर से बनी सिंह की प्रतिमा'
    },
    archivalPhotoYear: '2016',
    imageCredit: {
      en: 'Photo reference via W+K Make in India Week archive (2016 · commercial clearance pending)',
      mr: 'छायाचित्र संदर्भ: मेक इन इंडिया सप्ताह, मुंबई (२०१६)',
      hi: 'छायाचित्र संदर्भ: मेक इन इंडिया सप्ताह, मुंबई (2016)'
    },
    photoProvenanceNote: {
      en: 'Archival 2016 Make in India Week installation photograph in Mumbai.',
      mr: 'मुंबईतील २०१६ मधील मेक इन इंडिया सप्ताहाचे संग्रहीत छायाचित्र.',
      hi: 'मुंबई में 2016 के मेक इन इंडिया सप्ताह का अभिलेखीय छायाचित्र।'
    }
  },
  {
    number: '13',
    id: 'ayushman-bharat-pm-jay',
    year: '2018',
    category: 'public-services',
    title: {
      en: 'Ayushman Bharat – PM-JAY',
      mr: 'आयुष्मान भारत – पीएम-जय (PM-JAY)',
      hi: 'आयुष्मान भारत – पीएम-जय (PM-JAY)'
    },
    preview: {
      en: 'Covers eligible families for up to ₹5 lakh a year for specified hospital care at empanelled hospitals.',
      mr: 'पात्र कुटुंबांना नोंदणीकृत रुग्णालयांमध्ये विनिर्दिष्ट उपचारांसाठी दरवर्षी ₹५ लाखांपर्यंत आरोग्य विमा संरक्षण.',
      hi: 'पात्र परिवारों को सूचीबद्ध अस्पतालों में निर्दिष्ट उपचार के लिए प्रति वर्ष ₹5 लाख तक का स्वास्थ्य कवरेज।'
    },
    summary: {
      en: 'PM-JAY covers eligible families for up to ₹5 lakh a year for specified hospital care at participating hospitals.',
      mr: 'प्रधानमंत्री जन आरोग्य योजना (PM-JAY) पात्र कुटुंबांना सहभागी रुग्णालयांमध्ये विनिर्दिष्ट रुग्णालयीन उपचारांसाठी दरवर्षी ₹५ लाखांपर्यंत आरोग्य संरक्षण देते.',
      hi: 'पीएम-जय पात्र परिवारों को सहभागी अस्पतालों में निर्दिष्ट अस्पताल देखभाल के लिए प्रति वर्ष ₹5 लाख तक का कवरेज प्रदान करती है।'
    },
    institutionalNote: {
      en: 'Public health assurance programme implemented jointly with states by the National Health Authority (NHA).',
      mr: 'राष्ट्रीय आरोग्य प्राधिकरणाद्वारे (NHA) राज्यांच्या सहकार्याने राबवली जाणारी सार्वजनिक आरोग्य विमा योजना.',
      hi: 'राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA) द्वारा राज्यों के सहयोग से संचालित सार्वजनिक स्वास्थ्य बीमा योजना।'
    },
    imageSrc: '/images/milestones/milestone-13.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Public launch presentation of an Ayushman Bharat health card with all personal details and codes obscured',
      mr: 'वैयक्तिक तपशील व कोड अस्पष्ट केलेल्या आयुष्मान भारत आरोग्य कार्डचे सार्वजनिक सादरीकरण',
      hi: 'व्यक्तिगत विवरण और कोड धुंधले किए गए आयुष्मान भारत स्वास्थ्य कार्ड का सार्वजनिक वितरण दृश्य'
    },
    imageCredit: {
      en: 'Photo reference via Aaj Tak archive (personal details & QR obscured · clearance pending)',
      mr: 'छायाचित्र संदर्भ: आज तक संग्रह (वैयक्तिक तपशील अस्पष्ट केलेले)',
      hi: 'छायाचित्र संदर्भ: आज तक अभिलेख (व्यक्तिगत विवरण धुंधले किए गए)'
    },
    photoProvenanceNote: {
      en: 'Personal identifiers, portrait and QR code on the displayed card have been blurred for privacy compliance.',
      mr: 'गोपनीयतेसाठी कार्डवरील सर्व वैयक्तिक माहिती व QR कोड अस्पष्ट करण्यात आले आहेत.',
      hi: 'गोपनीयता अनुपालन हेतु कार्ड पर सभी व्यक्तिगत विवरण और QR कोड धुंधले किए गए हैं।'
    }
  },
  {
    number: '14',
    id: 'pradhan-mantri-awas-yojana',
    year: '2015–2016',
    category: 'public-services',
    title: {
      en: 'Pradhan Mantri Awas Yojana',
      mr: 'प्रधानमंत्री आवास योजना (PMAY)',
      hi: 'प्रधानमंत्री आवास योजना (PMAY)'
    },
    preview: {
      en: 'PMAY-Urban (2015) and PMAY-Gramin (2016) assist eligible urban and rural households in obtaining permanent homes.',
      mr: 'पीएमएवाय-शहरी (२०१५) व पीएमएवाय-ग्रामीण (२०१६) या योजना पात्र शहरी व ग्रामीण कुटुंबांना पक्के घर मिळण्यास मदत करतात.',
      hi: 'पीएमएवाई-शहरी (2015) और पीएमएवाई-ग्रामीण (2016) पात्र शहरी व ग्रामीण परिवारों को पक्का आवास दिलाने में सहायता करती हैं।'
    },
    summary: {
      en: 'PMAY-Urban launched in 2015 and PMAY-Gramin in 2016. The two programmes support eligible urban and rural households in obtaining permanent housing.',
      mr: 'प्रधानमंत्री आवास योजना-शहरी २०१५ मध्ये आणि प्रधानमंत्री आवास योजना-ग्रामीण २०१६ मध्ये सुरू झाली. या दोन्ही योजना पात्र शहरी व ग्रामीण कुटुंबांना पक्के घर बांधण्यासाठी आर्थिक मदत देतात.',
      hi: 'पीएमएवाई-शहरी 2015 में और पीएमएवाई-ग्रामीण 2016 में शुरू हुई। ये दोनों कार्यक्रम पात्र शहरी और ग्रामीण परिवारों को पक्का आवास प्राप्त करने में सहायता करते हैं।'
    },
    institutionalNote: {
      en: 'Union Government housing missions implemented with state governments and local bodies through MoHUA and MoRD.',
      mr: 'केंद्रीय गृहनिर्माण व शहरी व्यवहार मंत्रालय आणि ग्रामविकास मंत्रालयामार्फत राज्य सरकारांच्या सहकार्याने राबवली जाणारी योजना.',
      hi: 'आवासन एवं शहरी कार्य मंत्रालय तथा ग्रामीण विकास मंत्रालय द्वारा राज्य सरकारों के सहयोग से संचालित आवास योजनाएँ।'
    },
    imageSrc: '/images/milestones/milestone-14.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Completed brick-and-mortar rural residence constructed under Pradhan Mantri Awas Yojana-Gramin',
      mr: 'प्रधानमंत्री आवास योजना-ग्रामीण अंतर्गत पूर्ण झालेले पक्के ग्रामीण घर',
      hi: 'प्रधानमंत्री आवास योजना-ग्रामीण के अंतर्गत निर्मित पक्का ग्रामीण आवास'
    },
    imageCredit: {
      en: 'Press Information Bureau (PIB), Government of India',
      mr: 'पत्र सूचना कार्यालय (PIB), भारत सरकार',
      hi: 'पत्र सूचना कार्यालय (PIB), भारत सरकार'
    },
    photoProvenanceNote: {
      en: 'Official PIB photograph illustrating completed rural housing under PMAY-G.',
      mr: 'पीएमएवाय-ग्रामीण अंतर्गत पूर्ण घराचे पीआयबीचे अधिकृत छायाचित्र.',
      hi: 'पीएमएवाई-ग्रामीण के अंतर्गत पूर्ण आवास का आधिकारिक पीआईबी छायाचित्र।'
    },
    verifiedSource: {
      label: {
        en: 'PIB Official Press Release (PRID 1773447)',
        mr: 'पीआयबी अधिकृत प्रसिद्धीपत्रक (PRID 1773447)',
        hi: 'पीआईबी आधिकारिक प्रेस विज्ञप्ति (PRID 1773447)'
      },
      url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1773447'
    }
  },
  {
    number: '15',
    id: 'swachh-bharat-mission',
    year: '2014',
    category: 'public-services',
    title: {
      en: 'Swachh Bharat Mission',
      mr: 'स्वच्छ भारत अभियान',
      hi: 'स्वच्छ भारत मिशन'
    },
    preview: {
      en: 'Supports household toilet construction, rural and urban sanitation, and community waste management.',
      mr: 'ग्रामीण आणि शहरी भागात शौचालय बांधकाम, स्वच्छता आणि कचरा व्यवस्थापनाला प्रोत्साहन देणारे अभियान.',
      hi: 'ग्रामीण और शहरी समुदायों में शौचालय निर्माण, स्वच्छता और अपशिष्ट प्रबंधन को बढ़ावा देने वाला मिशन।'
    },
    summary: {
      en: 'The mission supports toilet construction, sanitation and waste management in rural and urban communities.',
      mr: 'हे अभियान ग्रामीण आणि शहरी समुदायांमध्ये शौचालय बांधकाम, स्वच्छता सुविधा आणि घनकचरा व्यवस्थापनाला मदत करते.',
      hi: 'यह मिशन ग्रामीण और शहरी समुदायों में शौचालय निर्माण, स्वच्छता और कचरा प्रबंधन में सहायता करता है।'
    },
    institutionalNote: {
      en: 'National sanitation programme implemented across states and urban/rural local bodies by the Ministries of Jal Shakti and Housing & Urban Affairs.',
      mr: 'जलशक्ती मंत्रालय आणि गृहनिर्माण व शहरी व्यवहार मंत्रालयामार्फत स्थानिक स्वराज्य संस्थांच्या सहकार्याने राबवलेले राष्ट्रीय स्वच्छता अभियान.',
      hi: 'जल शक्ति मंत्रालय और आवासन एवं शहरी कार्य मंत्रालय द्वारा स्थानीय निकायों के सहयोग से संचालित राष्ट्रीय स्वच्छता कार्यक्रम।'
    },
    imageSrc: '/images/milestones/milestone-15.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Public officials and local participants gathered during a Swachhata Hi Seva cleanliness drive in Delhi',
      mr: 'दिल्लीतील स्वच्छता ही सेवा अभियानादरम्यान लोकप्रतिनिधी व नागरिकांचा सहभाग',
      hi: 'दिल्ली में स्वच्छता ही सेवा अभियान के दौरान जनप्रतिनिधि एवं स्थानीय प्रतिभागी'
    },
    archivalPhotoYear: '2017',
    imageCredit: {
      en: 'Press Information Bureau / Wikimedia Commons (GODL-India)',
      mr: 'पत्र सूचना कार्यालय (PIB) / विकिमीडिया कॉमन्स (GODL-India)',
      hi: 'पत्र सूचना कार्यालय (PIB) / विकिमीडिया कॉमन्स (GODL-India)'
    },
    photoProvenanceNote: {
      en: 'Archival PIB GODL-India photograph from a Swachhata Hi Seva cleanliness campaign.',
      mr: 'स्वच्छता ही सेवा अभियानाचे पीआयबी (GODL-India) संग्रहीत छायाचित्र.',
      hi: 'स्वच्छता ही सेवा स्वच्छता अभियान का आधिकारिक पीआईबी (GODL-India) छायाचित्र।'
    }
  },
  {
    number: '16',
    id: 'jal-jeevan-mission',
    year: '2019',
    category: 'public-services',
    title: {
      en: 'Jal Jeevan Mission',
      mr: 'जल जीवन मिशन',
      hi: 'जल जीवन मिशन'
    },
    preview: {
      en: 'Works in partnership with states to provide rural households with drinking water through functional household tap connections.',
      mr: 'राज्यांच्या सहकार्याने ग्रामीण घरांपर्यंत नळजोडणीद्वारे स्वच्छ पिण्याचे पाणी पोहोचवणारे अभियान.',
      hi: 'राज्यों के सहयोग से ग्रामीण परिवारों को घरेलू नल कनेक्शन के माध्यम से पेयजल उपलब्ध कराने वाला मिशन।'
    },
    summary: {
      en: 'The mission works with states to provide rural households with drinking water through household tap connections.',
      mr: 'हे अभियान राज्य सरकारांच्या सहकार्याने ग्रामीण कुटुंबांना घरगुती नळजोडणीद्वारे नियमित व सुरक्षित पिण्याचे पाणी उपलब्ध करून देण्यासाठी कार्य करते.',
      hi: 'यह मिशन राज्यों के साथ मिलकर ग्रामीण परिवारों को घरेलू नल कनेक्शन के माध्यम से पेयजल उपलब्ध कराने के लिए काम करता है।'
    },
    institutionalNote: {
      en: 'Centrally sponsored drinking-water programme executed jointly with state water supply departments and Gram Panchayats.',
      mr: 'राज्य पाणीपुरवठा विभाग आणि ग्रामपंचायतींच्या सहकार्याने राबवली जाणारी केंद्र पुरस्कृत पेयजल योजना.',
      hi: 'राज्य जल आपूर्ति विभागों और ग्राम पंचायतों के सहयोग से कार्यान्वित केंद्र प्रायोजित पेयजल कार्यक्रम।'
    },
    imageSrc: '/images/milestones/milestone-16.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Illustrative rural scene showing clean drinking water flowing from an outdoor household tap into a metal vessel',
      mr: 'ग्रामीण भागात नळाद्वारे स्वच्छ पिण्याचे पाणी भरण्याचे प्रातिनिधिक दृश्य',
      hi: 'ग्रामीण क्षेत्र में घरेलू नल से स्वच्छ पेयजल भरने का प्रतीकात्मक दृश्य'
    },
    imageCredit: {
      en: 'Photo reference via Swarajya archive (illustrative · commercial clearance pending)',
      mr: 'छायाचित्र संदर्भ: स्वराज्य संग्रह (प्रातिनिधिक)',
      hi: 'छायाचित्र संदर्भ: स्वराज्य अभिलेख (प्रतीकात्मक)'
    },
    photoProvenanceNote: {
      en: 'Illustrative rural tap-water scene supplied as photo provenance; does not imply individual endorsement.',
      mr: 'केवळ प्रातिनिधिक ग्रामीण नळजोडणी दृश्य; कोणाचेही वैयक्तिक समर्थन सूचित करत नाही.',
      hi: 'केवल प्रतीकात्मक ग्रामीण नल-जल दृश्य; किसी व्यक्ति के समर्थन का संकेत नहीं है।'
    }
  },
  {
    number: '17',
    id: 'pradhan-mantri-ujjwala-yojana',
    year: '2016',
    category: 'public-services',
    title: {
      en: 'Pradhan Mantri Ujjwala Yojana',
      mr: 'प्रधानमंत्री उज्ज्वला योजना',
      hi: 'प्रधानमंत्री उज्ज्वला योजना'
    },
    preview: {
      en: 'Provides deposit-free LPG cooking gas connections to eligible women from low-income households.',
      mr: 'कमी उत्पन्न गटातील पात्र महिलांना अनामत शुल्कमुक्त एलपीजी स्वयंपाकाचा गॅस जोडणी देणारी योजना.',
      hi: 'कम आय वाले परिवारों की पात्र महिलाओं को बिना जमानत राशि के एलपीजी कनेक्शन उपलब्ध कराने वाली योजना।'
    },
    summary: {
      en: 'The scheme provides deposit-free LPG connections to eligible women from low-income households.',
      mr: 'ही योजना कमी उत्पन्न गटातील पात्र महिलांना अनामत शुल्काशिवाय स्वच्छ स्वयंपाकासाठी एलपीजी गॅस जोडणी उपलब्ध करून देते.',
      hi: 'यह योजना कम आय वाले परिवारों की पात्र महिलाओं को बिना किसी जमानत राशि के एलपीजी कनेक्शन प्रदान करती है।'
    },
    institutionalNote: {
      en: 'Clean-cooking welfare scheme administered by the Ministry of Petroleum and Natural Gas through public-sector oil marketing companies.',
      mr: 'केंद्रीय पेट्रोलियम व नैसर्गिक वायू मंत्रालयामार्फत सार्वजनिक तेल विपणन कंपन्यांच्या सहकार्याने राबवली जाणारी योजना.',
      hi: 'पेट्रोलियम और प्राकृतिक गैस मंत्रालय द्वारा सार्वजनिक क्षेत्र की तेल विपणन कंपनियों के माध्यम से संचालित योजना।'
    },
    imageSrc: '/images/milestones/milestone-17.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Prime Minister Narendra Modi presenting an LPG connection certificate during the 2016 Pradhan Mantri Ujjwala Yojana launch in Ballia, Uttar Pradesh',
      mr: '२०१६ मध्ये बलिया, उत्तर प्रदेश येथे प्रधानमंत्री उज्ज्वला योजनेच्या शुभारंभप्रसंगी एलपीजी जोडणी वितरण',
      hi: '2016 में बलिया, उत्तर प्रदेश में प्रधानमंत्री उज्ज्वला योजना के शुभारंभ पर एलपीजी कनेक्शन वितरण'
    },
    archivalPhotoYear: '2016',
    imageCredit: {
      en: 'Press Information Bureau / Wikimedia Commons (GODL-India)',
      mr: 'पत्र सूचना कार्यालय (PIB) / विकिमीडिया कॉमन्स (GODL-India)',
      hi: 'पत्र सूचना कार्यालय (PIB) / विकिमीडिया कॉमन्स (GODL-India)'
    },
    photoProvenanceNote: {
      en: 'Archival 2016 PIB photograph from the national Ujjwala Yojana launch in Ballia, Uttar Pradesh.',
      mr: 'बलिया, उत्तर प्रदेश येथील २०१६ मधील शुभारंभाचे पीआयबीचे अधिकृत छायाचित्र.',
      hi: 'बलिया, उत्तर प्रदेश में 2016 के शुभारंभ का आधिकारिक पीआईबी छायाचित्र।'
    }
  },
  {
    number: '18',
    id: 'pm-kisan-samman-nidhi',
    year: '2019',
    category: 'public-services',
    title: {
      en: 'PM-KISAN Samman Nidhi',
      mr: 'पीएम-किसान सन्मान निधी',
      hi: 'पीएम-किसान सम्मान निधि'
    },
    preview: {
      en: 'Provides eligible landholding farmer families with ₹6,000 a year in three instalments via direct bank transfer.',
      mr: 'पात्र जमीनधारक शेतकरी कुटुंबांना थेट बँक खात्यात तीन हप्त्यांत वार्षिक ₹६,००० आर्थिक मदत.',
      hi: 'पात्र भूमिधारक किसान परिवारों को प्रत्यक्ष बैंक हस्तांतरण द्वारा तीन किस्तों में प्रति वर्ष ₹6,000 की सहायता।'
    },
    summary: {
      en: 'Eligible landholding farmer families receive ₹6,000 a year in three instalments through direct bank transfers.',
      mr: 'पात्र जमीनधारक शेतकरी कुटुंबांना थेट लाभ हस्तांतरणाद्वारे (DBT) दरवर्षी तीन समान हप्त्यांमध्ये ₹६,००० थेट बँक खात्यात दिले जातात.',
      hi: 'पात्र भूमिधारक किसान परिवारों को प्रत्यक्ष लाभ हस्तांतरण के माध्यम से तीन किस्तों में प्रति वर्ष ₹6,000 सीधे बैंक खातों में प्राप्त होते हैं।'
    },
    institutionalNote: {
      en: 'Central sector income-support scheme implemented by the Department of Agriculture and Farmers Welfare in coordination with state revenue records.',
      mr: 'केंद्रीय कृषी व शेतकरी कल्याण विभागामार्फत राज्य महसूल नोंदींच्या समन्वयाने राबवली जाणारी थेट लाभ योजना.',
      hi: 'कृषि एवं किसान कल्याण विभाग द्वारा राज्य राजस्व अभिलेखों के समन्वय से संचालित केंद्रीय क्षेत्र की योजना।'
    },
    imageSrc: '/images/milestones/milestone-18.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Illustrative landscape view of green irrigated farmland and farmers walking along a field path at sunrise in India',
      mr: 'सूर्योदयाच्या वेळी हिरव्यागार शेतीतील पाटाच्या कडेने जाणारे शेतकरी — प्रातिनिधिक दृश्य',
      hi: 'सूर्योदय के समय भारत के हरे-भरे सिंचित खेतों और मेड़ पर चलते किसानों का प्रतीकात्मक दृश्य'
    },
    imageCredit: {
      en: 'Local portal agricultural archive (illustrative)',
      mr: 'स्थानिक पोर्टल कृषी छायाचित्र संग्रह (प्रातिनिधिक)',
      hi: 'स्थानीय पोर्टल कृषि छायाचित्र संग्रह (प्रतीकात्मक)'
    },
    photoProvenanceNote: {
      en: 'Clean illustrative agricultural photograph replacing a cropped portal screenshot; does not depict individual beneficiaries.',
      mr: 'वेबसाइट स्क्रीनशॉटऐवजी वापरलेले स्वच्छ प्रातिनिधिक कृषी छायाचित्र.',
      hi: 'वेबसाइट स्क्रीनशॉट के स्थान पर प्रयुक्त स्वच्छ प्रतीकात्मक कृषि छायाचित्र।'
    }
  },
  {
    number: '19',
    id: 'startup-india',
    year: '2016',
    category: 'economy',
    title: {
      en: 'Startup India',
      mr: 'स्टार्टअप इंडिया',
      hi: 'स्टार्टअप इंडिया'
    },
    preview: {
      en: 'Offers official startup recognition, simplified compliance and access to support programmes for eligible ventures.',
      mr: 'पात्र नवउद्योगांसाठी अधिकृत मान्यता, सुलभ अनुपालन आणि विविध शासकीय साहाय्य योजनांची उपलब्धता.',
      hi: 'पात्र स्टार्टअप्स को आधिकारिक मान्यता, सरल अनुपालन और सहायता कार्यक्रमों तक पहुँच प्रदान करने वाली पहल।'
    },
    summary: {
      en: 'The initiative offers recognition, easier compliance and access to support programmes for eligible startups.',
      mr: 'हा उपक्रम पात्र स्टार्टअप्सना अधिकृत मान्यता, सुलभ कायदेशीर अनुपालन आणि नवउद्योग प्रोत्साहन योजनांचा लाभ उपलब्ध करून देतो.',
      hi: 'यह पहल पात्र स्टार्टअप्स को मान्यता, आसान अनुपालन और सहायता कार्यक्रमों तक पहुँच प्रदान करती है।'
    },
    institutionalNote: {
      en: 'Union Government entrepreneurship framework administered by DPIIT (Ministry of Commerce and Industry).',
      mr: 'केंद्रीय वाणिज्य व उद्योग मंत्रालयाच्या DPIIT विभागामार्फत राबवला जाणारा उद्योजकता उपक्रम.',
      hi: 'वाणिज्य और उद्योग मंत्रालय के DPIIT विभाग द्वारा संचालित उद्यमिता पहल।'
    },
    imageSrc: '/images/milestones/milestone-19.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Prime Minister Narendra Modi addressing delegates at the 2016 Startup India and Standup India launch event',
      mr: '२०१६ मधील स्टार्टअप इंडिया आणि स्टँडअप इंडिया शुभारंभ सोहळ्यात पंतप्रधान नरेंद्र मोदी संबोधित करताना',
      hi: '2016 में स्टार्टअप इंडिया और स्टैंडअप इंडिया के शुभारंभ कार्यक्रम को संबोधित करते प्रधानमंत्री नरेंद्र मोदी'
    },
    archivalPhotoYear: '2016',
    imageCredit: {
      en: 'Photo reference via Entrepreneur India archive (2016 · commercial clearance pending)',
      mr: 'छायाचित्र संदर्भ: आंत्रप्रेन्योर इंडिया संग्रह (२०१६)',
      hi: 'छायाचित्र संदर्भ: एंटरप्रेन्योर इंडिया अभिलेख (2016)'
    },
    photoProvenanceNote: {
      en: 'Archival 2016 Startup India launch photograph supplied as photo provenance.',
      mr: '२०१६ मधील स्टार्टअप इंडिया शुभारंभ कार्यक्रमाचे संग्रहीत छायाचित्र.',
      hi: '2016 के स्टार्टअप इंडिया शुभारंभ कार्यक्रम का अभिलेखीय छायाचित्र।'
    }
  },
  {
    number: '20',
    id: 'pradhan-mantri-jan-dhan-yojana',
    year: '2014',
    category: 'public-services',
    title: {
      en: 'Pradhan Mantri Jan Dhan Yojana',
      mr: 'प्रधानमंत्री जन धन योजना',
      hi: 'प्रधानमंत्री जन धन योजना'
    },
    preview: {
      en: 'Expands access to basic bank accounts, RuPay payments and direct benefit transfers for unbanked households.',
      mr: 'बँकिंग सेवेपासून वंचित नागरिकांसाठी मूलभूत बँक खाती, डिजिटल व्यवहार आणि थेट लाभ हस्तांतरणाची सुविधा.',
      hi: 'बैंकिंग सुविधा से वंचित लोगों के लिए बुनियादी बैंक खातों, भुगतान और प्रत्यक्ष लाभ हस्तांतरण की पहुँच का विस्तार।'
    },
    summary: {
      en: 'The programme expands access to basic bank accounts, payments and direct benefit transfers for people without banking access.',
      mr: 'हा कार्यक्रम बँकिंग सेवेपासून वंचित असलेल्या नागरिकांसाठी मूलभूत बँक खाती, देयके आणि थेट लाभ हस्तांतरणाचा विस्तार करतो.',
      hi: 'यह कार्यक्रम बैंकिंग पहुँच से वंचित लोगों के लिए बुनियादी बैंक खातों, भुगतान और प्रत्यक्ष लाभ हस्तांतरण की सुविधा का विस्तार करता है।'
    },
    institutionalNote: {
      en: 'National financial inclusion mission implemented by the Department of Financial Services with public, regional rural and private sector banks.',
      mr: 'केंद्रीय वित्तीय सेवा विभागामार्फत सार्वजनिक, ग्रामीण व खासगी बँकांच्या सहकार्याने राबवलेले राष्ट्रीय वित्तीय समावेशन अभियान.',
      hi: 'वित्तीय सेवा विभाग द्वारा सार्वजनिक, क्षेत्रीय ग्रामीण और निजी बैंकों के माध्यम से संचालित राष्ट्रीय वित्तीय समावेशन मिशन।'
    },
    imageSrc: '/images/milestones/milestone-20.webp',
    imageWidth: 960,
    imageHeight: 540,
    imageAlt: {
      en: 'Illustrative group photograph of women holding bank passbook folders at a community financial-inclusion camp',
      mr: 'सामुदायिक वित्तीय समावेशन शिबिरात बँक पासबुक धारण केलेल्या महिलांचे प्रातिनिधिक छायाचित्र',
      hi: 'सामुदायिक वित्तीय समावेशन शिविर में बैंक पासबुक फ़ोल्डर लिए महिलाओं का प्रतीकात्मक छायाचित्र'
    },
    imageCredit: {
      en: 'Photo reference via Women Entrepreneurs Review (illustrative · clearance pending)',
      mr: 'छायाचित्र संदर्भ: वुमन आंत्रप्रेन्योर्स रिव्ह्यू (प्रातिनिधिक)',
      hi: 'छायाचित्र संदर्भ: वुमन एंटरप्रेन्योर्स रिव्यू (प्रतीकात्मक)'
    },
    photoProvenanceNote: {
      en: 'Illustrative financial-inclusion photograph only; no personal passbook details are legible and no political endorsement is implied.',
      mr: 'केवळ प्रातिनिधिक छायाचित्र; कोणतीही वैयक्तिक बँक माहिती वाचता येत नाही.',
      hi: 'केवल प्रतीकात्मक छायाचित्र; कोई भी व्यक्तिगत खाता विवरण पठनीय नहीं है।'
    }
  }
] as const;

export function getNationalMilestoneCounts(
  items: readonly NationalMilestoneRecord[] = NATIONAL_MILESTONES
): Record<NationalMilestoneFilter, number> {
  const counts: Record<NationalMilestoneFilter, number> = {
    all: items.length,
    reforms: 0,
    landmarks: 0,
    economy: 0,
    'public-services': 0
  };
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

export function getVisibleMilestonesView(
  items: readonly NationalMilestoneRecord[],
  activeCategory: NationalMilestoneFilter
): {
  featuredItem: NationalMilestoneRecord | null;
  gridItems: NationalMilestoneRecord[];
} {
  if (activeCategory === 'all') {
    const [first, ...rest] = items;
    return {
      featuredItem: first ?? null,
      gridItems: rest
    };
  }
  return {
    featuredItem: null,
    gridItems: items.filter((item) => item.category === activeCategory)
  };
}
