import {
  type LocalityRecord,
  type LocalizedText,
  type MediaItemRecord,
  type NewsArticleRecord,
  type PublicationRecord,
  type RouteId
} from './types';

export interface CommemorativeDateRecord {
  id: string;
  monthDay: string;
  dateLabel: LocalizedText;
  occasion: LocalizedText;
  category: 'party-commemoration' | 'national-observance';
}

export interface FaqItemRecord {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export const IMPORTANT_DATES_CALENDAR: readonly CommemorativeDateRecord[] = [
  {
    id: 'date-feb-11',
    monthDay: '02-11',
    dateLabel: { mr: '११ फेब्रुवारी', en: '11 February', hi: '11 फरवरी' },
    occasion: { mr: 'पंडित दीनदयाळ उपाध्याय पुण्यतिथी', en: 'Deendayal Upadhyaya Death Anniversary', hi: 'पंडित दीनदयाल उपाध्याय पुण्यतिथि' },
    category: 'party-commemoration'
  },
  {
    id: 'date-apr-06',
    monthDay: '04-06',
    dateLabel: { mr: '६ एप्रिल', en: '6 April', hi: '6 अप्रैल' },
    occasion: { mr: 'भारतीय जनता पक्ष स्थापना दिन', en: 'BJP Foundation Day', hi: 'भाजपा स्थापना दिवस' },
    category: 'party-commemoration'
  },
  {
    id: 'date-jun-23',
    monthDay: '06-23',
    dateLabel: { mr: '२३ जून', en: '23 June', hi: '23 जून' },
    occasion: { mr: 'डॉ. श्यामाप्रसाद मुखर्जी बलिदान दिवस (पुण्यतिथी)', en: 'Syama Prasad Mookerjee Death Anniversary', hi: 'डॉ. श्यामा प्रसाद मुखर्जी पुण्यतिथि' },
    category: 'party-commemoration'
  },
  {
    id: 'date-jul-06',
    monthDay: '07-06',
    dateLabel: { mr: '६ जुलै', en: '6 July', hi: '6 जुलाई' },
    occasion: { mr: 'डॉ. श्यामाप्रसाद मुखर्जी जयंती', en: 'Syama Prasad Mookerjee Birth Anniversary', hi: 'डॉ. श्यामा प्रसाद मुखर्जी जयंती' },
    category: 'party-commemoration'
  },
  {
    id: 'date-aug-15',
    monthDay: '08-15',
    dateLabel: { mr: '१५ ऑगस्ट', en: '15 August', hi: '15 अगस्त' },
    occasion: { mr: 'स्वातंत्र्य दिन', en: 'Independence Day', hi: 'स्वतंत्रता दिवस' },
    category: 'national-observance'
  },
  {
    id: 'date-sep-17',
    monthDay: '09-17',
    dateLabel: { mr: '१७ सप्टेंबर', en: '17 September', hi: '17 सितंबर' },
    occasion: { mr: 'पंतप्रधान नरेंद्र मोदी वाढदिवस', en: 'Narendra Modi’s Birthday', hi: 'प्रधानमंत्री नरेंद्र मोदी का जन्मदिन' },
    category: 'party-commemoration'
  },
  {
    id: 'date-sep-25',
    monthDay: '09-25',
    dateLabel: { mr: '२५ सप्टेंबर', en: '25 September', hi: '25 सितंबर' },
    occasion: { mr: 'पंडित दीनदयाळ उपाध्याय जयंती', en: 'Deendayal Upadhyaya Birth Anniversary', hi: 'पंडित दीनदयाल उपाध्याय जयंती' },
    category: 'party-commemoration'
  },
  {
    id: 'date-oct-02',
    monthDay: '10-02',
    dateLabel: { mr: '२ ऑक्टोबर', en: '2 October', hi: '2 अक्टूबर' },
    occasion: { mr: 'महात्मा गांधी जयंती', en: 'Gandhi Jayanti', hi: 'गांधी जयंती' },
    category: 'national-observance'
  },
  {
    id: 'date-oct-31',
    monthDay: '10-31',
    dateLabel: { mr: '३१ ऑक्टोबर', en: '31 October', hi: '31 अक्टूबर' },
    occasion: { mr: 'राष्ट्रीय एकता दिन', en: 'National Unity Day', hi: 'राष्ट्रीय एकता दिवस' },
    category: 'national-observance'
  },
  {
    id: 'date-nov-26',
    monthDay: '11-26',
    dateLabel: { mr: '२६ नोव्हेंबर', en: '26 November', hi: '26 नवंबर' },
    occasion: { mr: 'संविधान दिन', en: 'Constitution Day', hi: 'संविधान दिवस' },
    category: 'national-observance'
  },
  {
    id: 'date-dec-25',
    monthDay: '12-25',
    dateLabel: { mr: '२५ डिसेंबर', en: '25 December', hi: '25 दिसंबर' },
    occasion: { mr: 'सुशासन दिन व अटलबिहारी वाजपेयी जयंती', en: 'Good Governance Day & Atal Bihari Vajpayee Birth Anniversary', hi: 'सुशासन दिवस एवं अटल बिहारी वाजपेयी जयंती' },
    category: 'party-commemoration'
  }
];

export const LEGAL_FAQ_CONTENT = {
  privacyPolicy: {
    title: { mr: 'गोपनीयता धोरण (Privacy Policy)', en: 'Privacy Policy', hi: 'गोपनीयता नीति' },
    body: {
      mr: 'हे जनमाहिती पोर्टल सार्वजनिक राजकीय, निवडणूक व शासकीय योजनांची माहिती देते. येथे कोणतीही थेट सदस्यत्व नोंदणी, मतदार प्रोफाइलिंग किंवा वैयक्तिक राजकीय डेटा संकलन केले जात नाही. भाषा निवड व पर्यटन पसंती केवळ तुमच्या ब्राउझरमधील स्थानिक साठवणुकीत (bjp_vvp_*) जतन होते.',
      en: 'This public information portal displays factual regional political, electoral, and government scheme resources. It does not operate live political membership collection, voter profiling, or supporter tracking. Only local UI preferences (language and tourism favourites under bjp_vvp_* keys) are stored in your browser.',
      hi: 'यह जनसूचना पोर्टल सार्वजनिक राजनीतिक, चुनावी एवं सरकारी योजनाओं की जानकारी प्रदान करता है। यहाँ लाइव सदस्यता पंजीकरण या मतदाता प्रोफ़ाइलिंग नहीं की जाती। केवल भाषा एवं पर्यटन पसंद ब्राउज़र में (bjp_vvp_*) सुरक्षित रहती है।'
    }
  },
  termsAndConditions: {
    title: { mr: 'अटी व शर्ती (Terms & Conditions)', en: 'Terms & Conditions', hi: 'नियम एवं शर्तें' },
    body: {
      mr: 'या संकेतस्थळावरील माहिती केवळ शैक्षणिक व सार्वजनिक संदर्भ हेतूसाठी संकलित केली आहे. शासकीय योजना, निवडणूक निकाल व पायाभूत प्रकल्पांच्या अंतिम कायदेशीर पुष्टीसाठी संबंधित अधिकृत शासकीय किंवा निवडणूक आयोग संकेतस्थळांशी (bjp.org, eci.gov.in, mahasec.maharashtra.gov.in, vvcmc.in, palghar.gov.in) पडताळणी करणे आवश्यक आहे.',
      en: 'Content on this platform is compiled for factual public reference. For legally binding election totals, scheme eligibility, or infrastructure schedules, users should consult the linked official websites (bjp.org, eci.gov.in, mahasec.maharashtra.gov.in, vvcmc.in, palghar.gov.in).',
      hi: 'इस पोर्टल की सामग्री जनसंदर्भ हेतु संकलित है। अंतिम वैधानिक पुष्टि के लिए संबंधित आधिकारिक सरकारी एवं निर्वाचन आयोग वेबसाइटों का संदर्भ लें।'
    }
  },
  disclaimer: {
    title: { mr: 'अस्वीकरण व गैर-अधिकृत स्पष्टीकरण (Disclaimer)', en: 'Non-Official Portal Disclaimer', hi: 'अस्वीकरण (Disclaimer)' },
    body: {
      mr: 'औपचारिक अधिकृत मान्यता मिळेपर्यंत हे संकेतस्थळ अधिकृत भारतीय जनता पक्ष (BJP) संकेतस्थळ असल्याचा दावा करत नाही. नमुना सदस्यत्व कार्डवर स्पष्टपणे "SAMPLE — NOT AN OFFICIAL MEMBERSHIP CARD" असे नमूद केले असून प्रत्यक्ष सदस्यत्वासाठी https://www.bjp.org/ ला भेट द्यावी. अपुष्ट जिल्हा, मंडल किंवा कार्यालयीन तपशील संपादनीय व अप्रकाशित ठेवले आहेत.',
      en: 'Until formal written authorisation is granted, this platform is an independent regional public-information portal and does not claim official BJP authorisation. Prototype membership card previews carry the explicit watermark "SAMPLE — NOT AN OFFICIAL MEMBERSHIP CARD"; visit https://www.bjp.org/ for official membership. Unverified local office or mandal details remain editable and unpublished.',
      hi: 'औपचारिक स्वीकृति प्राप्त होने तक यह पोर्टल आधिकारिक भाजपा वेबसाइट होने का दावा नहीं करता। नमूना कार्ड पर स्पष्ट रूप से "SAMPLE — NOT AN OFFICIAL MEMBERSHIP CARD" अंकित है; आधिकारिक सदस्यता हेतु https://www.bjp.org/ देखें।'
    }
  },
  faqs: [
    {
      id: 'faq-official-status',
      question: { mr: 'हे भारतीय जनता पक्षाचे अधिकृत संकेतस्थळ आहे का?', en: 'Is this an officially authorised BJP website?', hi: 'क्या यह भारतीय जनता पार्टी की आधिकारिक वेबसाइट है?' },
      answer: { mr: 'नाही. औपचारिक पक्षीय मान्यता मिळेपर्यंत हे वसई–विरार–पालघरसाठी तयार केलेले तथ्यात्मक प्रादेशिक जनमाहिती पोर्टल आहे. अधिकृत राष्ट्रीय माहितीसाठी https://www.bjp.org/ ला भेट द्या.', en: 'No. Until formal authorisation is granted, this is a factual regional public-information portal for Vasai-Virar and Palghar. For official BJP national resources and membership, visit https://www.bjp.org/.', hi: 'नहीं। औपचारिक स्वीकृति मिलने तक यह वसई–विरार–पालघर हेतु तथ्यात्मक क्षेत्रीय जनसूचना पोर्टल है। आधिकारिक जानकारी के लिए https://www.bjp.org/ देखें।' }
    },
    {
      id: 'faq-two-districts',
      question: { mr: 'भाजप वसई–विरार आणि भाजप पालघर या दोन वेगळ्या संघटना आहेत का?', en: 'Why are BJP Vasai-Virar and BJP Palghar listed separately?', hi: 'भाजपा वसई–विरार और भाजपा पालघर को अलग क्यों दर्शाया गया है?' },
      answer: { mr: 'होय. प्रशासकीय पालघर जिल्ह्यात भाजप वसई–विरार आणि भाजप पालघर हे दोन स्वतंत्र संघटनात्मक जिल्हे कार्यरत आहेत. त्यामुळे त्यांच्या जिल्हा कार्यकारिणी व नोंदी स्वतंत्र ठेवल्या आहेत.', en: 'Yes. Within Palghar administrative district, BJP Vasai-Virar and BJP Palghar operate as two independent organisational districts with separate district presidents and executive committees.', hi: 'हाँ। प्रशासनिक पालघर जिले में भाजपा वसई–विरार और भाजपा पालघर दो स्वतंत्र संगठनात्मक जिले हैं, इसलिए उनकी कार्यकारिणी अलग रखी गई है।' }
    },
    {
      id: 'faq-schemes',
      question: { mr: 'शासकीय योजनांसाठी भाजप सदस्यत्व आवश्यक आहे का?', en: 'Is BJP membership required to apply for Government Schemes?', hi: 'क्या सरकारी योजनाओं का लाभ लेने के लिए भाजपा सदस्यता आवश्यक है?' },
      answer: { mr: 'नाही. सर्व केंद्र व महाराष्ट्र शासकीय योजनांची पात्रता पूर्णपणे शासकीय निकषांवर आधारित आहे आणि तिचा कोणत्याही राजकीय पक्षाच्या सदस्यत्वाशी संबंध नाही.', en: 'Never. Eligibility for all Government of India and Government of Maharashtra schemes is governed strictly by official government criteria and is completely independent of any political affiliation.', hi: 'बिल्कुल नहीं। सभी केंद्र एवं राज्य सरकारी योजनाओं की पात्रता केवल सरकारी नियमों पर आधारित है और किसी भी राजनीतिक संबद्धता से स्वतंत्र है।' }
    },
    {
      id: 'faq-wards',
      question: { mr: '२९ निवडणूक प्रभाग आणि प्रशासकीय प्रभाग A–I यांत काय फरक आहे?', en: 'What is the difference between VVCMC’s 29 electoral wards and Administrative Wards A–I?', hi: 'VVCMC के 29 चुनावी वार्डों और प्रशासनिक वार्ड A–I में क्या अंतर है?' },
      answer: { mr: 'VVCMC मध्ये निवडणुका २९ बहु-सदस्यीय निवडणूक प्रभागांत (एकूण ११५ जागा) होतात, तर दैनंदिन नागरी प्रशासन ९ प्रशासकीय प्रभाग समित्यांद्वारे (A ते I) चालवले जाते.', en: 'VVCMC elections are contested across 29 multi-member electoral wards (115 seats total), whereas day-to-day municipal administration is organised into 9 Administrative Wards labelled A through I.', hi: 'VVCMC के चुनाव 29 चुनावी वार्डों (कुल 115 सीटें) में होते हैं, जबकि दैनिक नगर निगम प्रशासन 9 प्रशासनिक वार्डों (A से I) में विभाजित है।' }
    }
  ] as readonly FaqItemRecord[]
};

export const NEWS_ARTICLES: NewsArticleRecord[] = [
  {
    id: 'news-2026-01-vvcmc-bjp-43',
    title: {
      mr: 'जानेवारी २०२६ VVCMC महापालिका निवडणूक: भाजपने ११५ पैकी ४३ जागा (३७.३९%) जिंकल्या',
      en: 'January 2026 VVCMC Election: BJP Wins 43 of 115 Municipal Seats (37.39% Seat Share)',
      hi: 'जनवरी 2026 VVCMC चुनाव: भाजपा ने 115 में से 43 सीटें (37.39%) जीतीं'
    },
    publisher: 'Maharashtra State Election Commission / VVCMC Seed Archive',
    url: 'https://mahasec.maharashtra.gov.in/',
    publicationDate: '2026-01-17',
    year: 2026,
    category: 'elections',
    sourceType: 'official-record',
    summary: {
      mr: 'वसई–विरार शहर महानगरपालिकेच्या २९ निवडणूक प्रभागांतील ११५ जागांपैकी भाजपने ४३ जागांवर विजय संपादन केला. संशोधन तक्ता: बविआ ७०, भाजप ४३, शिवसेना १, काँग्रेस १ (अंतिम SEC राजपत्राशी पडताळणीयोग्य).',
      en: 'Across VVCMC’s 29 electoral wards (115 seats, majority 58), BJP won 43 seats (37.39% seat share), with Ashok Gajanan Shelke announced as municipal group leader (subject to confirmation).',
      hi: 'VVCMC के 29 चुनावी वार्डों की 115 सीटों में से भाजपा ने 43 सीटें जीतीं (बविआ 70, भाजपा 43, शिवसेना 1, कांग्रेस 1)।'
    },
    relatedLeaderId: 'ashok-shelke',
    imageAttribution: { mr: 'महाराष्ट्र राज्य निवडणूक आयोग संदर्भ', en: 'Maharashtra SEC Verification Reference', hi: 'महाराष्ट्र राज्य निर्वाचन आयोग संदर्भ' }
  },
  {
    id: 'news-2025-08-vv-district-committee',
    title: {
      mr: '१३ ऑगस्ट २०२५: भाजप वसई–विरार जिल्हा कार्यकारिणीची २२ पदाधिकाऱ्यांसह घोषणा',
      en: '13 August 2025: 22-Member BJP Vasai-Virar District Executive Committee Announced',
      hi: '13 अगस्त 2025: 22 सदस्यीय भाजपा वसई–विरार जिला कार्यकारिणी की घोषणा'
    },
    publisher: 'Prahaar Regional Report',
    url: 'https://www.prahaar.in/2025/08/13/vasai-virar-district-executive-announced/',
    publicationDate: '2025-08-13',
    year: 2025,
    category: 'party-history',
    sourceType: 'press-report',
    summary: {
      mr: 'जिल्हाध्यक्ष प्रज्ञा कमलाकर पाटील यांच्या नेतृत्वाखाली ८ उपाध्यक्ष, ४ सरचिटणीस, ८ सचिव व १ कोषाध्यक्ष अशी २२ सदस्यांची वसई–विरार जिल्हा कार्यकारिणी जाहीर झाल्याची नोंद.',
      en: 'Announced under Vasai-Virar District President Pragya Kamlakar Patil with 8 Vice Presidents, 4 General Secretaries, 8 Secretaries, and 1 Treasurer (22 total office-bearers).',
      hi: 'जिला अध्यक्ष प्रज्ञा कमलाकर पाटिल के नेतृत्व में 8 उपाध्यक्ष, 4 महामंत्री, 8 सचिव और 1 कोषाध्यक्ष सहित 22 सदस्यीय कार्यकारिणी घोषित।'
    },
    relatedLeaderId: 'pragya-patil',
    imageAttribution: { mr: 'प्रहार वृत्त संदर्भ (१३ ऑगस्ट २०२५)', en: 'Prahaar Regional News Report (13 Aug 2025)', hi: 'प्रहार समाचार संदर्भ (13 अगस्त 2025)' }
  },
  {
    id: 'news-2025-06-vasai-jansampark',
    title: {
      mr: '१६ जून २०२५: माणिकपूर (वसई पश्चिम) येथे आमदार अ‍ॅड. स्नेहा दुबे पंडित जनसंपर्क कार्यालयाचे उद्घाटन',
      en: '16 June 2025: Vasai MLA Jansampark Karyalay Inaugurated in Manickpur, Vasai West',
      hi: '16 जून 2025: माणिकपुर (वसई पश्चिम) में विधायक जनसंपर्क कार्यालय का उद्घाटन'
    },
    publisher: 'Public Representative Record (snehadubepandit.in)',
    url: 'https://snehadubepandit.in/',
    publicationDate: '2025-06-16',
    year: 2025,
    category: 'party-history',
    sourceType: 'party-account',
    summary: {
      mr: 'नवयुग नगर, माणिकपूर (६० फूट रोड, क्रॉस लेन क्र. ३) येथे मुख्यमंत्री देवेंद्र फडणवीस यांच्या हस्ते आमदार जनसंपर्क कार्यालयाचे उद्घाटन झाल्याची नोंद.',
      en: 'Reported inauguration by Chief Minister Devendra Fadnavis at 60 Feet Road, Cross Lane No. 3, Navyug Nagar, Manickpur, Vasai West 401202 (Plus Code: 9RGG+XG4).',
      hi: 'नवयुग नगर, माणिकपुर (वसई पश्चिम) में मुख्यमंत्री देवेंद्र फडणवीस द्वारा विधायक जनसंपर्क कार्यालय का उद्घाटन।'
    },
    relatedLeaderId: 'sneha-dube-pandit',
    imageAttribution: { mr: 'अ‍ॅड. स्नेहा दुबे पंडित सार्वजनिक संदर्भ', en: 'Public Representative Record', hi: 'सार्वजनिक प्रतिनिधि संदर्भ' }
  },
  {
    id: 'news-2024-11-assembly-palghar',
    title: {
      mr: 'नोव्हेंबर २०२४ महाराष्ट्र विधानसभा: पालघर जिल्ह्यातील ६ पैकी ३ मतदारसंघांत भाजप विजयी',
      en: 'November 2024 Maharashtra Assembly: BJP Wins 3 of 6 Palghar District Constituencies',
      hi: 'नवंबर 2024 महाराष्ट्र विधानसभा: पालघर जिले की 6 में से 3 सीटों पर भाजपा विजयी'
    },
    publisher: 'Election Commission of India (ECI)',
    url: 'https://results.eci.gov.in/',
    publicationDate: '2024-11-24',
    year: 2024,
    category: 'elections',
    sourceType: 'official-record',
    summary: {
      mr: '१३३-वसई (अ‍ॅड. स्नेहा दुबे पंडित), १३२-नालासोपारा (राजन बाळकृष्ण नाईक) आणि १२९-विक्रमगड अ.ज. (हरिश्चंद्र सखाराम भोये) या तिन्ही मतदारसंघांत भाजप विजयी.',
      en: 'BJP won 133-Vasai (Adv. Sneha Dube Pandit), 132-Nalasopara (Rajan Balkrishna Naik), and 129-Vikramgad ST (Harishchandra Sakharam Bhoye); Dahanu went to CPI(M) and Palghar & Boisar to Shiv Sena.',
      hi: '133-वसई (स्नेहा दुबे पंडित), 132-नालासोपारा (राजन नाईक) एवं 129-विक्रमगढ़ (हरिश्चंद्र भोये) में भाजपा विजयी रही।'
    },
    relatedLeaderId: 'rajan-naik',
    imageAttribution: { mr: 'भारत निवडणूक आयोग निकाल पोर्टल', en: 'ECI Official Results Portal', hi: 'भारत निर्वाचन आयोग परिणाम पोर्टल' }
  },
  {
    id: 'news-2024-06-palghar-ls',
    title: {
      mr: 'जून २०२४ लोकसभा निवडणूक: २२-पालघर (अ.ज.) मधून डॉ. हेमंत विष्णू सावरा विजयी',
      en: 'June 2024 Lok Sabha: Dr. Hemant Vishnu Savara Elected MP from 22-Palghar (ST)',
      hi: 'जून 2024 लोकसभा: डॉ. हेमंत विष्णु सावरा 22-पालघर (अ.ज.) से सांसद निर्वाचित'
    },
    publisher: 'Election Commission of India / Sansad',
    url: 'https://results.eci.gov.in/',
    publicationDate: '2024-06-04',
    year: 2024,
    category: 'elections',
    sourceType: 'official-record',
    summary: {
      mr: '६,०१,२४४ मते (४३.६९% मतहिस्सा) व १,८३,३०६ मताधिक्यासह डॉ. हेमंत सावरा १८ व्या लोकसभेत पालघर जिल्ह्याचे प्रतिनिधी म्हणून निवडून आले.',
      en: 'Polled 6,01,244 research seed votes (43.69% vote share; margin 1,83,306) to represent Palghar’s six Assembly segments in the 18th Lok Sabha.',
      hi: '6,01,244 मतों (43.69% मत हिस्सा; अंतर 1,83,306) के साथ 18वीं लोकसभा में पालघर का प्रतिनिधित्व।'
    },
    relatedLeaderId: 'hemant-savara',
    imageAttribution: { mr: 'भारत निवडणूक आयोग व संसद पोर्टल', en: 'ECI & Parliament of India', hi: 'ECI एवं भारत की संसद' }
  },
  {
    id: 'news-2023-11-surya-mmrda',
    title: {
      mr: 'MMRDA सूर्य प्रादेशिक पाणीपुरवठा योजना (४०३ MLD): १५ नोव्हेंबर २०२३ पासून टप्पा १ पुरवठा',
      en: 'MMRDA Surya Regional Water Supply Project (403 MLD): Phase I Supply Since 15 Nov 2023',
      hi: 'MMRDA सूर्य क्षेत्रीय जल आपूर्ति परियोजना (403 MLD): 15 नवंबर 2023 से चरण 1 प्रारंभ'
    },
    publisher: 'MMRDA Official Portal',
    url: 'https://mmrda.maharashtra.gov.in/',
    publicationDate: '2023-11-15',
    year: 2023,
    category: 'development',
    sourceType: 'official-record',
    summary: {
      mr: 'MMRDA च्या ४०३ MLD सूर्य प्रादेशिक पाणीपुरवठा प्रकल्पातून वसई–विरारसाठी १८५ MLD वाटप व टप्पा १ द्वारे सुमारे १४ लाख नागरिकांसाठी नियोजित पेयजल सुविधा.',
      en: 'MMRDA’s regional drinking-water project (403 MLD total designed capacity; 185 MLD Vasai-Virar allocation per research seed) serves an estimated 14 lakh Phase I population.',
      hi: 'MMRDA की 403 MLD सूर्य क्षेत्रीय जल परियोजना (वसई–विरार हेतु 185 MLD आवंटन) से लगभग 14 लाख आबादी लाभान्वित।'
    },
    relatedProjectId: 'surya-water-supply',
    imageAttribution: { mr: 'MMRDA अधिकृत प्रकल्प पोर्टल', en: 'MMRDA Official Portal', hi: 'MMRDA आधिकारिक पोर्टल' }
  }
];

export const MEDIA_ITEMS: MediaItemRecord[] = [
  {
    id: 'media-bjp-national-library',
    type: 'video-reference',
    title: { mr: 'भाजप डिजिटल ग्रंथालय व पक्ष घटना संदर्भ (library.bjp.org)', en: 'BJP Digital Library & Party Constitution Archive (library.bjp.org)', hi: 'भाजपा डिजिटल पुस्तकालय एवं दल संविधान अभिलेख' },
    caption: { mr: 'भारतीय जनता पक्षाचा अधिकृत ऐतिहासिक दस्तावेज, घटना आणि वैचारिक साहित्य संग्रह.', en: 'Authoritative digital repository of BJP party history, constitution, and official reference publications.', hi: 'भाजपा इतिहास, संविधान एवं आधिकारिक संदर्भ प्रकाशनों का अधिकृत संग्रह।' },
    year: 'Ongoing',
    person: 'Bharatiya Janata Party',
    event: { mr: 'अधिकृत पक्ष ग्रंथालय', en: 'Official Party Library', hi: 'आधिकारिक दल पुस्तकालय' },
    location: { mr: 'राष्ट्रीय संग्रह', en: 'National Archive', hi: 'राष्ट्रीय अभिलेखागार' },
    category: 'archive',
    externalVideoUrl: 'https://library.bjp.org/',
    credit: { mr: 'भारतीय जनता पक्ष (library.bjp.org)', en: 'Bharatiya Janata Party (library.bjp.org)', hi: 'भारतीय जनता पार्टी (library.bjp.org)' }
  },
  {
    id: 'media-palghar-representatives',
    type: 'video-reference',
    title: { mr: 'पालघर जिल्हा लोकप्रतिनिधी अधिकृत निर्देशिका (palghar.gov.in)', en: 'Palghar District Elected Representatives Directory (palghar.gov.in)', hi: 'पालघर जिला जनप्रतिनिधि आधिकारिक निर्देशिका' },
    caption: { mr: 'पालघर जिल्ह्यातील खासदार व आमदारांची शासकीय अधिकृत माहिती व संपर्क संदर्भ.', en: 'Official district administration listing of Palghar’s Member of Parliament and Members of Legislative Assembly.', hi: 'पालघर जिले के सांसद और विधायकों की आधिकारिक सरकारी सूची।' },
    year: '2024–2026',
    person: 'Palghar District Administration',
    event: { mr: 'जिल्हा प्रशासन निर्देशिका', en: 'District Official Directory', hi: 'जिला प्रशासन निर्देशिका' },
    location: { mr: 'पालघर जिल्हा', en: 'Palghar District', hi: 'पालघर जिला' },
    category: 'leadership',
    externalVideoUrl: 'https://palghar.gov.in/en/peoples-representative/',
    credit: { mr: 'पालघर जिल्हा प्रशासन', en: 'Palghar District Administration', hi: 'पालघर जिला प्रशासन' }
  },
  {
    id: 'media-nhsrcl-overview',
    type: 'video-reference',
    title: { mr: 'NHSRCL मुंबई–अहमदाबाद हाय-स्पीड रेल्वे प्रकल्प आढावा', en: 'NHSRCL Mumbai–Ahmedabad High-Speed Rail Official Overview', hi: 'NHSRCL मुंबई–अहमदाबाद हाई-स्पीड रेल आधिकारिक विवरण' },
    caption: { mr: 'विरार आणि बोईसर स्थानकांसह ५०८ किमी हाय-स्पीड रेल्वे कॉरिडॉरचा अधिकृत प्रकल्प संदर्भ.', en: 'Official NHSRCL technical overview covering the ~508 km corridor and regional stations at Virar and Boisar.', hi: 'विरार और बोईसर स्टेशनों सहित 508 किमी हाई-स्पीड रेल परियोजना का आधिकारिक विवरण।' },
    year: '2025–2026',
    person: 'NHSRCL',
    event: { mr: 'राष्ट्रीय रेल्वे प्रकल्प', en: 'National Rail Infrastructure', hi: 'राष्ट्रीय रेल अवसंरचना' },
    location: { mr: 'विरार व बोईसर, पालघर', en: 'Virar & Boisar, Palghar', hi: 'विरार एवं बोईसर, पालघर' },
    category: 'infrastructure',
    externalVideoUrl: 'https://nhsrcl.in/en/project/project-overview',
    credit: { mr: 'NHSRCL अधिकृत पोर्टल', en: 'NHSRCL Official Portal', hi: 'NHSRCL आधिकारिक पोर्टल' }
  },
  {
    id: 'media-mrvc-mutp',
    type: 'video-reference',
    title: { mr: 'MRVC MUTP टप्पा ३ — विरार–डहाणू चौपदरीकरण व बोरिवली–विरार विस्तार', en: 'MRVC MUTP Phase III — Virar–Dahanu Quadrupling & Borivali–Virar Expansion', hi: 'MRVC MUTP चरण III — विरार–डहाणू एवं बोरिवली–विरार विस्तार' },
    caption: { mr: 'पश्चिम रेल्वेवरील उपनगरीय क्षमता वाढवणाऱ्या MRVC प्रकल्पांची अधिकृत माहिती.', en: 'Official Mumbai Railway Vikas Corporation technical documentation for Palghar–Vasai suburban rail upgrades.', hi: 'पश्चिम रेलवे की उपनगरीय क्षमता विस्तार परियोजनाओं का आधिकारिक MRVC अभिलेख।' },
    year: 'Ongoing',
    person: 'MRVC',
    event: { mr: 'उपनगरीय रेल्वे विकास', en: 'Suburban Rail Upgrades', hi: 'उपनगरीय रेल विकास' },
    location: { mr: 'बोरिवली–विरार–डहाणू', en: 'Borivali–Virar–Dahanu', hi: 'बोरिवली–विरार–डहाणू' },
    category: 'infrastructure',
    externalVideoUrl: 'https://mrvc.indianrailways.gov.in/',
    credit: { mr: 'MRVC अधिकृत पोर्टल', en: 'MRVC Official Portal', hi: 'MRVC आधिकारिक पोर्टल' }
  }
];

export const PUBLICATIONS: PublicationRecord[] = [
  {
    id: 'pub-bjp-library',
    title: { mr: 'भारतीय जनता पक्ष घटना व अधिकृत डिजिटल ग्रंथालय', en: 'BJP Party Constitution & Official Digital Library', hi: 'भारतीय जनता पार्टी संविधान एवं डिजिटल पुस्तकालय' },
    description: { mr: 'पक्षाची अधिकृत घटना, इतिहास, एकात्म मानववाद व राष्ट्रीय प्रकाशने यांचा अधिकृत स्रोत.', en: 'Official BJP constitution, party history, and foundational documents hosted on library.bjp.org.', hi: 'पार्टी संविधान, इतिहास और आधिकारिक प्रकाशनों का अधिकृत स्रोत।' },
    date: 'Official Archive',
    issuingOrg: 'Bharatiya Janata Party',
    language: 'English / Hindi',
    fileType: 'Official Portal',
    url: 'https://library.bjp.org/',
    sourceId: 'bjp-library'
  },
  {
    id: 'pub-eci-results-2024',
    title: { mr: 'भारत निवडणूक आयोग २०२४ लोकसभा व महाराष्ट्र विधानसभा निकाल पोर्टल', en: 'ECI 2024 Lok Sabha & Maharashtra Assembly Official Results', hi: 'ECI 2024 लोकसभा एवं महाराष्ट्र विधानसभा आधिकारिक परिणाम' },
    description: { mr: '२२-पालघर लोकसभा आणि पालघर जिल्ह्यातील ६ विधानसभा मतदारसंघांच्या प्रमाणित आकडेवारीसाठी अधिकृत पोर्टल.', en: 'Authoritative statutory portal for verifying 22-Palghar Lok Sabha and all 6 Palghar Assembly constituency results.', hi: '22-पालघर लोकसभा तथा पालघर जिले की सभी 6 विधानसभा सीटों के सत्यापन हेतु आधिकारिक पोर्टल।' },
    date: '2024',
    issuingOrg: 'Election Commission of India',
    language: 'English / Hindi',
    fileType: 'Official Portal',
    url: 'https://results.eci.gov.in/',
    sourceId: 'eci-results'
  },
  {
    id: 'pub-maha-sec-vvcmc',
    title: { mr: 'महाराष्ट्र राज्य निवडणूक आयोग (SEC) व VVCMC महापालिका पोर्टल', en: 'Maharashtra State Election Commission (SEC) & VVCMC Municipal Portal', hi: 'महाराष्ट्र राज्य निर्वाचन आयोग एवं VVCMC पोर्टल' },
    description: { mr: 'जानेवारी २०२६ च्या VVCMC सार्वत्रिक निवडणुकीतील २९ निवडणूक प्रभाग, ११५ जागा व ४३ भाजप नगरसेवक नोंदी पडताळणीसाठी.', en: 'Official portals for verifying January 2026 VVCMC 29-ward / 115-seat election returns and municipal records.', hi: 'जनवरी 2026 के VVCMC चुनाव और नगर निगम अभिलेखों के सत्यापन हेतु आधिकारिक पोर्टल।' },
    date: '2026',
    issuingOrg: 'Maharashtra SEC & VVCMC',
    language: 'Marathi / English',
    fileType: 'Official Portal',
    url: 'https://mahasec.maharashtra.gov.in/',
    sourceId: 'maha-sec'
  },
  {
    id: 'pub-mmrda-surya',
    title: { mr: 'MMRDA सूर्य प्रादेशिक पाणीपुरवठा योजना — अधिकृत पोर्टल', en: 'MMRDA Surya Regional Water Supply Project — Official Portal', hi: 'MMRDA सूर्य क्षेत्रीय जल आपूर्ति परियोजना — आधिकारिक पोर्टल' },
    description: { mr: '४०३ MLD एकूण क्षमता व वसई–विरार प्रादेशिक पेयजल वितरणाचा अधिकृत MMRDA प्रकल्प संदर्भ.', en: 'Official MMRDA regional project documentation for the 403 MLD Surya bulk drinking-water scheme.', hi: '403 MLD सूर्य क्षेत्रीय पेयजल परियोजना का आधिकारिक MMRDA संदर्भ।' },
    date: '2023–2026',
    issuingOrg: 'MMRDA, Government of Maharashtra',
    language: 'English / Marathi',
    fileType: 'Official Portal',
    url: 'https://mmrda.maharashtra.gov.in/',
    sourceId: 'mmrda-portal'
  },
  {
    id: 'pub-mrvc-nhsrcl',
    title: { mr: 'MRVC (विरार–डहाणू / बोरिवली–विरार) व NHSRCL हाय-स्पीड रेल्वे प्रकल्प', en: 'MRVC Suburban Rail Expansion & NHSRCL High-Speed Rail Overview', hi: 'MRVC उपनगरीय रेल विस्तार एवं NHSRCL हाई-स्पीड रेल विवरण' },
    description: { mr: 'पालघर जिल्ह्यातील प्रमुख रेल्वे प्रकल्पांच्या अधिकृत तांत्रिक स्थिती व मार्ग तपशीलांसाठी.', en: 'Official railway infrastructure portals tracking Virar–Dahanu quadrupling, Borivali–Virar 5th/6th lines, and Virar–Boisar HSR stations.', hi: 'विरार–डहाणू चौहरीकरण, बोरिवली–विरार विस्तार व बुलेट ट्रेन स्टेशनों के आधिकारिक पोर्टल।' },
    date: 'Ongoing',
    issuingOrg: 'MRVC & NHSRCL',
    language: 'English',
    fileType: 'Official Portal',
    url: 'https://mrvc.indianrailways.gov.in/',
    sourceId: 'mrvc-portal'
  },
  {
    id: 'pub-prahaar-committee',
    title: { mr: 'वसई–विरार भाजप जिल्हा कार्यकारिणी घोषणा (१३ ऑगस्ट २०२५ वृत्त संदर्भ)', en: 'Vasai-Virar BJP District Executive Announcement (13 Aug 2025 Research Source)', hi: 'वसई–विरार भाजपा जिला कार्यकारिणी घोषणा (13 अगस्त 2025 संदर्भ)' },
    description: { mr: '२२ सदस्यांच्या वसई–विरार भाजप जिल्हा कार्यकारिणी घोषणेचा प्रारंभिक संशोधन संदर्भ दुवा.', en: 'Regional press source documenting the 22-member BJP Vasai-Virar executive announced on 13 August 2025.', hi: '13 अगस्त 2025 को घोषित 22 सदस्यीय वसई–विरार जिला कार्यकारिणी का शोध संदर्भ।' },
    date: '13 Aug 2025',
    issuingOrg: 'Prahaar Regional News',
    language: 'Marathi',
    fileType: 'Press Archive',
    url: 'https://www.prahaar.in/2025/08/13/vasai-virar-district-executive-announced/',
    sourceId: 'prahaar-vv-committee-2025'
  }
];

export const PALGHAR_EIGHT_TALUKAS: readonly LocalizedText[] = [
  { mr: '१. वसई', en: '1. Vasai', hi: '1. वसई' },
  { mr: '२. पालघर', en: '2. Palghar', hi: '2. पालघर' },
  { mr: '३. डहाणू', en: '3. Dahanu', hi: '3. डहाणू' },
  { mr: '४. तलासरी', en: '4. Talasari', hi: '4. तलासरी' },
  { mr: '५. वाडा', en: '5. Wada', hi: '5. वाडा' },
  { mr: '६. विक्रमगड', en: '6. Vikramgad', hi: '6. विक्रमगढ़' },
  { mr: '७. जव्हार', en: '7. Jawhar', hi: '7. जव्हार' },
  { mr: '८. मोखाडा', en: '8. Mokhada', hi: '8. मोखाडा' }
];

export const VASAI_VIRAR_LOCALITIES: LocalityRecord[] = [
  {
    id: 'vasai-west',
    name: { mr: 'वसई पश्चिम', en: 'Vasai West', hi: 'वसई पश्चिम' },
    zone: 'Vasai',
    constituency: '133-Vasai',
    lat: 19.3667,
    lng: 72.8000,
    summary: { mr: 'माणिकपूर, पापडी, स्टेला, सांडोर व ऐतिहासिक हरितपट्ट्याचे केंद्र; शिक्षण, बाजारपेठ व सांस्कृतिक वारसा यांचे प्रमुख ठिकाण.', en: 'Civic, residential and cultural centre covering Manickpur, Papdy, Stella and Sandor, anchored by historic churches, greenery and coastal heritage.', hi: 'माणिकपुर, पापडी, स्टेला और सांडोर का प्रमुख आवासीय एवं सांस्कृतिक केंद्र।' },
    landmarks: [
      { mr: 'वसई रोड रेल्वे स्थानक (पश्चिम)', en: 'Vasai Road Railway Station (W)', hi: 'वसई रोड रेलवे स्टेशन (प.)' },
      { mr: 'किल्ले वसई व माणिकपूर', en: 'Vasai Fort & Manickpur', hi: 'वसई किला एवं माणिकपुर' }
    ],
    heritageNote: { mr: 'किल्ले वसई, पारंपरिक बागायती वसाहती आणि ऐतिहासिक चर्च व मंदिरे.', en: 'Vasai Fort, coastal plantations, historic parishes and temples.', hi: 'वसई किला, पारंपरिक हरित पट्टी और ऐतिहासिक स्थल।' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=19.3667,72.8000'
  },
  {
    id: 'vasai-east',
    name: { mr: 'वसई पूर्व (वालीव–गोखिवरे)', en: 'Vasai East (Waliv–Gokhivare)', hi: 'वसई पूर्व (वालीव–गोखिवरे)' },
    zone: 'Vasai',
    constituency: '133-Vasai',
    lat: 19.3919,
    lng: 72.8397,
    summary: { mr: 'लघु व मध्यम उद्योग (MSME), राष्ट्रीय महामार्ग ४८ जोडणी व तुंगारेश्वर अभयारण्याच्या पायथ्याशी वसलेले उपनगर.', en: 'Major MSME industrial and residential hub linking Vasai Road to NH-48 and Tungareshwar foothills.', hi: 'लघु उद्योग (MSME), NH-48 संपर्क और तुंगारेश्वर तलहटी का क्षेत्र।' },
    landmarks: [
      { mr: 'तुंगारेश्वर वन्यजीव अभयारण्य', en: 'Tungareshwar Wildlife Sanctuary', hi: 'तुंगारेश्वर वन्यजीव अभयारण्य' },
      { mr: 'वालीव–सतीवली औद्योगिक पट्टा', en: 'Waliv–Sativali Industrial Belt', hi: 'वालीव–सतीवली औद्योगिक क्षेत्र' }
    ],
    heritageNote: { mr: 'तुंगारेश्वर महादेव मंदिर व जैवविविधता वनक्षेत्र.', en: 'Tungareshwar Shiva Temple and forested biodiversity reserve.', hi: 'तुंगारेश्वर महादेव मंदिर एवं जैवविविधता क्षेत्र।' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=19.3919,72.8397'
  },
  {
    id: 'nalasopara-west',
    name: { mr: 'नालासोपारा पश्चिम (प्राचीन शूर्पारक)', en: 'Nalasopara West (Ancient Shurparaka)', hi: 'नालासोपारा पश्चिम (प्राचीन शूर्पारक)' },
    zone: 'Nalasopara',
    constituency: '132-Nalasopara',
    lat: 19.4184,
    lng: 72.8045,
    summary: { mr: 'प्राचीन बौद्ध स्तूप (शूर्पारक बंदर) आणि निळेमोरे–सोपारा परिसरातील ऐतिहासिक व आधुनिक नागरी जीवन यांचा संगम.', en: 'Home to the ancient Sopara Buddhist Stupa (Shurparaka) alongside suburban residential neighbourhoods.', hi: 'प्राचीन सोपारा बौद्ध स्तूप और आधुनिक उपनगरीय जीवन का संगम।' },
    landmarks: [
      { mr: 'सोपारा प्राचीन बौद्ध स्तूप', en: 'Ancient Sopara Buddhist Stupa', hi: 'प्राचीन सोपारा बौद्ध स्तूप' },
      { mr: 'नालासोपारा रेल्वे स्थानक (पश्चिम)', en: 'Nalasopara Station (W)', hi: 'नालासोपारा स्टेशन (प.)' }
    ],
    heritageNote: { mr: 'सम्राट अशोकाच्या शिलालेखांशी संबंधित प्राचीन कोकण बंदर शूर्पारक.', en: 'Ancient Konkan maritime port of Shurparaka linked to Ashokan edicts.', hi: 'सम्राट अशोक के शिलालेखों से जुड़ा प्राचीन कोंकण बंदरगाह।' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=19.4184,72.8045'
  },
  {
    id: 'nalasopara-east',
    name: { mr: 'नालासोपारा पूर्व (आचोळे–तुळिंज)', en: 'Nalasopara East (Achole–Tulinj)', hi: 'नालासोपारा पूर्व (आचोले–तुलिंज)' },
    zone: 'Nalasopara',
    constituency: '132-Nalasopara',
    lat: 19.4154,
    lng: 72.8318,
    summary: { mr: 'वसई–विरारमधील सर्वाधिक दाट लोकवस्तीचे नागरी व प्रवासी उपनगर.', en: 'High-density suburban residential corridor covering Achole, Tulinj and Moregaon.', hi: 'आचोले, तुलिंज और मोरेगांव का घनी आबादी वाला उपनगरीय क्षेत्र।' },
    landmarks: [
      { mr: 'आचोळे तलाव व नागरी परिसर', en: 'Achole Lake & Civic Precinct', hi: 'आचोले तालाब एवं नागरिक क्षेत्र' },
      { mr: 'तुळिंज व सेंट्रल पार्क', en: 'Tulinj & Central Park', hi: 'तुलिंज एवं सेंट्रल पार्क' }
    ],
    heritageNote: { mr: 'पश्चिम रेल्वे मार्गावरील प्रमुख प्रवासी उपनगर.', en: 'Major commuter residential hub along Western Railway.', hi: 'पश्चिम रेलवे कॉरिडोर का प्रमुख यात्री उपनगर।' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=19.4154,72.8318'
  },
  {
    id: 'virar-west',
    name: { mr: 'विरार पश्चिम (बोळींज–विराट नगर)', en: 'Virar West (Bolinj–Virat Nagar)', hi: 'विरार पश्चिम (बोलिंज–विराट नगर)' },
    zone: 'Virar',
    constituency: '133-Vasai',
    lat: 19.4559,
    lng: 72.8013,
    summary: { mr: 'VVCMC महापालिका मुख्यालय, नियोजित नागरी टाऊनशिप्स आणि अर्नाळा–राजोडी किनारपट्टीकडे जाणारा मार्ग.', en: 'Home to VVCMC civic headquarters (Virat Nagar), planned townships, and the gateway to Arnala and Rajodi beaches.', hi: 'VVCMC मुख्यालय (विराट नगर), नियोजित टाउनशिप और अर्नाला–राजोडी तट का प्रवेश द्वार।' },
    landmarks: [
      { mr: 'VVCMC मुख्य कार्यालय (विराट नगर)', en: 'VVCMC Head Office (Virat Nagar)', hi: 'VVCMC मुख्य कार्यालय (विराट नगर)' },
      { mr: 'अर्नाळा व राजोडी समुद्रकिनारे', en: 'Arnala & Rajodi Beaches', hi: 'अर्नाला एवं राजोडी समुद्र तट' }
    ],
    heritageNote: { mr: 'अर्नाळा जलदुर्ग आणि आगाशी किनारी पट्ट्याचे प्रवेशद्वार.', en: 'Gateway to Arnala Sea Fort and Agashi coastal villages.', hi: 'अर्नाला जलदुर्ग और आगाशी तटीय क्षेत्र का प्रवेश द्वार।' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=19.4559,72.8013'
  },
  {
    id: 'virar-east',
    name: { mr: 'विरार पूर्व (जीवदानी व चंदनसार)', en: 'Virar East (Jivdani & Chandansar)', hi: 'विरार पूर्व (जीवदानी एवं चंदनसार)' },
    zone: 'Virar',
    constituency: '132-Nalasopara',
    lat: 19.4675,
    lng: 72.8250,
    summary: { mr: 'सुप्रसिद्ध श्री जीवदानी माता डोंगर मंदिर आणि नियोजित विरार हाय-स्पीड रेल्वे स्थानक पट्टा.', en: 'Anchored by the renowned Jivdani Mata hill temple and regional rail growth towards the proposed Virar HSR corridor.', hi: 'प्रसिद्ध श्री जीवदानी माता मंदिर और प्रस्तावित विरार हाई-स्पीड रेल गलियारा क्षेत्र।' },
    landmarks: [
      { mr: 'श्री जीवदानी देवी मंदिर डोंगर', en: 'Jivdani Mata Hill Temple', hi: 'श्री जीवदानी माता मंदिर' },
      { mr: 'विरार रेल्वे स्थानक (पूर्व)', en: 'Virar Railway Station (E)', hi: 'विरार रेलवे स्टेशन (पूर्व)' }
    ],
    heritageNote: { mr: 'पालघर जिल्ह्यातील प्रमुख श्रद्धास्थान व सांस्कृतिक केंद्र.', en: 'Prominent regional pilgrimage landmark across northern MMR.', hi: 'पालघर जिले का प्रमुख आस्था केंद्र।' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=19.4675,72.8250'
  },
  {
    id: 'naigaon',
    name: { mr: 'नायगाव (पूर्व व पश्चिम)', en: 'Naigaon (East & West)', hi: 'नायगांव (पूर्व एवं पश्चिम)' },
    zone: 'Vasai',
    constituency: '133-Vasai',
    lat: 19.3515,
    lng: 72.8468,
    summary: { mr: 'वसई खाडीच्या उत्तरेकडील प्रवेशद्वार; जुचंद्र, उमेळमान आणि वेगाने विस्तारणारे उपनगर.', en: 'Southern gateway into Palghar across Vasai Creek, linking Juchandra, Umelman and growing residential enclaves.', hi: 'वसई खाड़ी के उत्तर में पालघर का दक्षिणी प्रवेश द्वार।' },
    landmarks: [
      { mr: 'नायगाव रेल्वे स्थानक', en: 'Naigaon Railway Station', hi: 'नायगांव रेलवे स्टेशन' },
      { mr: 'जुचंद्र चंडिका देवी मंदिर', en: 'Juchandra Chandika Devi Temple', hi: 'जुचंद्र चंडिका देवी मंदिर' }
    ],
    heritageNote: { mr: 'वसई खाडी किनारी परिसर व जुचंद्र टेकडी वारसा.', en: 'Vasai Creek coastal ecology and Juchandra hill heritage.', hi: 'वसई खाड़ी तट एवं जुचंद्र विरासत।' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=19.3515,72.8468'
  },
  {
    id: 'palghar-boisar-dahanu',
    name: { mr: 'पालघर, बोईसर–तारापूर व डहाणू पट्टा', en: 'Palghar, Boisar–Tarapur & Dahanu Belt', hi: 'पालघर, बोईसर–तारापुर एवं डहाणू क्षेत्र' },
    zone: 'Palghar',
    constituency: 'Palghar Corridor',
    lat: 19.6967,
    lng: 72.7699,
    summary: { mr: 'पालघर जिल्हा मुख्यालय, बोईसर–तारापूर औद्योगिक वसाहत (MIDC), केळवे–बोर्डी समुद्रकिनारे, शिरगाव किल्ला आणि विरार–डहाणू रेल्वे चौपदरीकरण व बोईसर बुलेट ट्रेन स्थानक पट्टा.', en: 'Palghar district headquarters, Boisar–Tarapur MIDC industrial hub, Kelva & Bordi beaches, Shirgaon Fort, Virar–Dahanu quadrupling, and Boisar HSR station belt.', hi: 'पालघर जिला मुख्यालय, बोईसर–तारापुर MIDC, केलवा–बोर्डी तट, शिरगांव किला तथा बोईसर बुलेट ट्रेन स्टेशन क्षेत्र।' },
    landmarks: [
      { mr: 'केळवे किल्ला व केळवे–बोर्डी किनारे', en: 'Kelva Fort & Kelva–Bordi Beaches', hi: 'केलवा किला एवं केलवा–बोर्डी तट' },
      { mr: 'बोईसर–तारापूर MIDC व जिल्हा मुख्यालय', en: 'Boisar–Tarapur MIDC & District HQ', hi: 'बोईसर–तारापुर MIDC एवं जिला मुख्यालय' }
    ],
    heritageNote: { mr: '१ ऑगस्ट २०१४ रोजी स्थापित पालघर जिल्ह्याचे प्रशासकीय, सागरी व औद्योगिक केंद्र.', en: 'Administrative, coastal, and industrial heart of Palghar district (formed 1 Aug 2014).', hi: '1 अगस्त 2014 को गठित पालघर जिले का प्रशासनिक व औद्योगिक केंद्र।' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=19.6967,72.7699'
  },
  {
    id: 'jawhar-vikramgad-wada',
    name: { mr: 'जव्हार, विक्रमगड, वाडा, मोखाडा व तलासरी', en: 'Jawhar, Vikramgad, Wada, Mokhada & Talasari', hi: 'जव्हार, विक्रमगढ़, वाडा, मोखाडा एवं तलासरी' },
    zone: 'Palghar',
    constituency: 'Palghar Corridor',
    lat: 19.9056,
    lng: 73.2314,
    summary: { mr: 'वारली चित्रकला, दाभोसा धबधबा, जव्हार थंड हवेचे ठिकाण, जय विलास पॅलेस आणि समृद्ध आदिवासी सांस्कृतिक वारसा असलेला सह्याद्री पट्टा.', en: 'Sahyadri highlands renowned for Warli art heritage, Dabhosa Waterfall, Jawhar hill station, tribal culture, and rural talukas of Palghar.', hi: 'वारली कला, दाभोसा जलप्रपात, जव्हार हिल स्टेशन और समृद्ध जनजातीय संस्कृति का सह्याद्रि क्षेत्र।' },
    landmarks: [
      { mr: 'दाभोसा धबधबा व जव्हार', en: 'Dabhosa Waterfall & Jawhar', hi: 'दाभोसा जलप्रपात एवं जव्हार' },
      { mr: 'विक्रमगड, वाडा, मोखाडा व तलासरी तालुके', en: 'Vikramgad, Wada, Mokhada & Talasari Talukas', hi: 'विक्रमगढ़, वाडा, मोखाडा एवं तलासरी तालुके' }
    ],
    heritageNote: { mr: 'पालघर जिल्ह्यातील निसर्गसंपन्न व आदिवासी सांस्कृतिक वारसा.', en: 'Rich Sahyadri biodiversity and indigenous Warli cultural heritage.', hi: 'सह्याद्रि प्राकृतिक सौंदर्य एवं वारली सांस्कृतिक विरासत।' },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=19.9056,73.2314'
  }
];

export interface NavMenuItem {
  id: RouteId;
  label: LocalizedText;
  children?: {
    label: LocalizedText;
    route: RouteId;
    subTab?: string;
    description?: LocalizedText;
  }[];
}

export const PRIMARY_NAV_MENU: NavMenuItem[] = [
  {
    id: 'home',
    label: { mr: 'मुख्यपृष्ठ', en: 'HOME', hi: 'मुख्य पृष्ठ' }
  },
  {
    id: 'about',
    label: { mr: 'भाजप विषयी', en: 'ABOUT BJP', hi: 'भाजपा परिचय' },
    children: [
      { label: { mr: 'पक्ष परिचय व तत्त्वज्ञान', en: 'About BJP & Principles', hi: 'दल परिचय एवं सिद्धांत' }, route: 'about', subTab: 'identity' },
      { label: { mr: 'ऐतिहासिक प्रवास (१९५१–२०२६)', en: 'Party History Timeline', hi: 'ऐतिहासिक यात्रा (1951–2026)' }, route: 'about', subTab: 'timeline' },
      { label: { mr: 'संस्थापक व पक्ष घटना', en: 'Founders & Constitution', hi: 'संस्थापक एवं दल संविधान' }, route: 'about', subTab: 'founders' },
      { label: { mr: 'संघटना रचना व जिल्हे', en: 'District Organisations & Morchas', hi: 'जिला संगठन एवं मोर्चे' }, route: 'organisation' }
    ]
  },
  {
    id: 'leadership',
    label: { mr: 'नेतृत्व', en: 'LEADERSHIP', hi: 'नेतृत्व' },
    children: [
      { label: { mr: 'राष्ट्रीय व राज्य नेतृत्व', en: 'National & State Leadership', hi: 'राष्ट्रीय एवं प्रदेश नेतृत्व' }, route: 'leadership', subTab: 'national-state' },
      { label: { mr: 'डॉ. हेमंत सावरा (खासदार, पालघर)', en: 'Dr. Hemant Savara (MP, Palghar)', hi: 'डॉ. हेमंत सावरा (सांसद, पालघर)' }, route: 'leadership', subTab: 'hemant-savara' },
      { label: { mr: 'स्नेहा दुबे पंडित (आमदार, वसई)', en: 'Sneha Dube Pandit (MLA, Vasai)', hi: 'स्नेहा दुबे पंडित (विधायक, वसई)' }, route: 'leadership', subTab: 'sneha-dube-pandit' },
      { label: { mr: 'राजन बाळकृष्ण नाईक (आमदार, नालासोपारा)', en: 'Rajan Balkrishna Naik (MLA, Nalasopara)', hi: 'राजन बालकृष्ण नाईक (विधायक, नालासोपारा)' }, route: 'leadership', subTab: 'rajan-naik' },
      { label: { mr: '४३ भाजप नगरसेवक निर्देशिका (२०२६)', en: '43 BJP Corporators Directory (2026)', hi: '43 भाजपा पार्षद निर्देशिका (2026)' }, route: 'leadership', subTab: 'corporators' },
      { label: { mr: 'वसई–विरार व पालघर जिल्हा समित्या', en: 'Vasai-Virar & Palghar District Committees', hi: 'वसई–विरार व पालघर जिला समितियाँ' }, route: 'organisation' }
    ]
  },
  {
    id: 'work',
    label: { mr: 'योजना व उपक्रम', en: 'SCHEMES & WORK', hi: 'योजनाएं व पहल' },
    children: [
      { label: { mr: '१४ शासकीय कल्याणकारी योजना', en: '14 Government Schemes Directory', hi: '14 सरकारी कल्याणकारी योजनाएं' }, route: 'work', subTab: 'schemes' },
      { label: { mr: 'सार्वजनिक उपक्रम श्रेणी', en: 'Public Initiatives Directory', hi: 'जन पहल श्रेणियाँ' }, route: 'work', subTab: 'initiatives' },
      { label: { mr: 'प्रादेशिक विकास नियोजन (१८ विषय)', en: 'Regional Vision Planning (18 Topics)', hi: 'क्षेत्रीय विजन नियोजन (18 विषय)' }, route: 'vision' }
    ]
  },
  {
    id: 'development',
    label: { mr: 'विकास प्रकल्प', en: 'DEVELOPMENT', hi: 'विकास परियोजनाएं' },
    children: [
      { label: { mr: 'सूर्य पाणीपुरवठा योजना (MMRDA)', en: 'Surya Water Supply (MMRDA)', hi: 'सूर्य जल योजना (MMRDA)' }, route: 'development', subTab: 'surya-water-supply' },
      { label: { mr: 'विरार–डहाणू चौपदरीकरण (MRVC)', en: 'Virar–Dahanu Quadrupling (MRVC)', hi: 'विरार–डहाणू चौहरीकरण (MRVC)' }, route: 'development', subTab: 'virar-dahanu-quadrupling' },
      { label: { mr: 'मुंबई–अहमदाबाद बुलेट ट्रेन (NHSRCL)', en: 'Mumbai–Ahmedabad HSR (NHSRCL)', hi: 'बुलेट ट्रेन परियोजना (NHSRCL)' }, route: 'development', subTab: 'mumbai-ahmedabad-hsr' },
      { label: { mr: 'बोरिवली–विरार ५ वी–६ वी मार्गिका', en: 'Borivali–Virar 5th & 6th Lines', hi: 'बोरिवली–विरार 5वीं–6ठी लाइन' }, route: 'development', subTab: 'borivali-virar-5th-6th-line' }
    ]
  },
  {
    id: 'elections',
    label: { mr: 'निवडणुका', en: 'ELECTIONS', hi: 'चुनाव' }
  },
  {
    id: 'explore',
    label: { mr: 'वसई–विरार–पालघर', en: 'EXPLORE', hi: 'क्षेत्र भ्रमण' },
    children: [
      { label: { mr: 'वसई–विरार–पालघर नकाशा (६३ स्थळे)', en: 'Explore Region Map (63 Places)', hi: 'क्षेत्रीय मानचित्र (63 स्थल)' }, route: 'explore' },
      { label: { mr: 'जनसंपर्क कार्यालय व हेल्पलाइन', en: 'Jansampark Office & Civic Helplines', hi: 'जनसंपर्क कार्यालय व हेल्पलाइन' }, route: 'jansampark-karyalay' },
      { label: { mr: 'बातम्या, दिनदर्शिका व व्हिडिओ', en: 'News, Important Dates & Videos', hi: 'समाचार, कैलेंडर एवं वीडियो' }, route: 'news' },
      { label: { mr: 'माध्यम व अधिकृत प्रकाशने', en: 'Media & Official Publications', hi: 'मीडिया एवं आधिकारिक प्रकाशन' }, route: 'publications' },
      { label: { mr: 'संपर्क, कायदेशीर माहिती व प्रश्नोत्तरे', en: 'Contact, Sources, Legal & FAQ', hi: 'संपर्क, स्रोत, अस्वीकरण व FAQ' }, route: 'contact' }
    ]
  }
];
