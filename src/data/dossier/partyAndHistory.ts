import { type LocalizedText, type TimelineMilestone } from './types';

export interface HistoricalFounderProfile {
  id: string;
  name: LocalizedText;
  lifespan: string;
  role: LocalizedText;
  summary: LocalizedText;
  sourceIds: string[];
}

export const PARTY_IDENTITY = {
  fullName: {
    mr: 'भारतीय जनता पक्ष – वसई विरार पालघर',
    en: 'BJP Vasai Virar Palghar | Bharatiya Janata Party',
    hi: 'भारतीय जनता पार्टी – वसई विरार पालघर'
  },
  partyName: {
    mr: 'भारतीय जनता पक्ष (भाजप)',
    en: 'Bharatiya Janata Party (BJP)',
    hi: 'भारतीय जनता पार्टी (भाजपा)'
  },
  proposedIdentityLine: {
    mr: 'नेतृत्व • संघटना • जनमाहिती',
    en: 'Leadership • Organisation • Public Information',
    hi: 'नेतृत्व • संगठन • जनसूचना'
  },
  proposedIdentityDisclaimer: {
    mr: 'प्रस्तावित पोर्टल ओळख वाक्य — अधिकृत पक्षीय घोषवाक्य म्हणून मांडलेले नाही.',
    en: 'Proposed regional portal identity line — not presented as an officially adopted party slogan.',
    hi: 'प्रस्तावित पोर्टल परिचय वाक्य — आधिकारिक दलीय नारा नहीं।'
  },
  registeredSpellingNote: {
    mr: 'भारतीय जनता पक्ष (भाजप / BJP) हा ६ एप्रिल १९८० रोजी स्थापन झालेला राष्ट्रीय राजकीय पक्ष आहे. वसई–विरार आणि पालघर हे दोन स्वतंत्र संघटनात्मक जिल्हे असून दोन्ही विभागांची स्वतंत्र कार्यकारिणी व माहिती या एका प्रादेशिक जनमाहिती पोर्टलवर सादर केली आहे.',
    en: 'Bharatiya Janata Party (BJP) is a national political party founded on 6 April 1980. BJP Vasai-Virar and BJP Palghar operate as two separate organisational districts, maintained independently within this unified regional information portal.',
    hi: 'भारतीय जनता पार्टी (भाजपा / BJP) 6 अप्रैल 1980 को स्थापित राष्ट्रीय राजनीतिक दल है। भाजपा वसई-विरार और भाजपा पालघर दो अलग संगठनात्मक जिले हैं, जिन्हें इस एकीकृत क्षेत्रीय सूचना पोर्टल पर स्वतंत्र रूप से प्रस्तुत किया गया है।'
  },
  shortName: 'BJP',
  symbol: {
    mr: 'कमळ (Lotus)',
    en: 'Lotus (कमळ)',
    hi: 'कमल (Lotus)'
  },
  registrationDate: {
    mr: '६ एप्रिल १९८० (पक्षाची स्थापना)',
    en: '6 April 1980 (Party Foundation)',
    hi: '6 अप्रैल 1980 (पार्टी स्थापना)'
  },
  registrationStatus: {
    mr: 'मान्यताप्राप्त राष्ट्रीय राजकीय पक्ष (भारत निवडणूक आयोग)',
    en: 'Recognised National Political Party (Election Commission of India)',
    hi: 'मान्यता प्राप्त राष्ट्रीय राजनीतिक दल (भारत निर्वाचन आयोग)'
  },
  philosophy: {
    mr: 'एकात्म मानववाद, अंत्योदय आणि सांस्कृतिक राष्ट्रवाद (पक्षाने घोषित केल्यानुसार)',
    en: 'Integral Humanism, Antyodaya and cultural nationalism, as stated by the party',
    hi: 'एकात्म मानववाद, अंत्योदय एवं सांस्कृतिक राष्ट्रवाद (दल द्वारा घोषित सिद्धांत)'
  },
  regionAssociation: {
    mr: 'वसई, विरार, नालासोपारा, नायगाव आणि पालघर जिल्हा (कोकण विभाग, महाराष्ट्र)',
    en: 'Vasai, Virar, Nalasopara, Naigaon & Palghar District (Konkan Region, Maharashtra)',
    hi: 'वसई, विरार, नालासोपारा, नायगांव एवं पालघर जिला (कोंकण क्षेत्र, महाराष्ट्र)'
  },
  filingAddressHistorical: {
    mr: 'अधिकृत जिल्हा कार्यालयांचे पत्ते प्रमाणित व संपादनीय स्वरूपात प्रलंबित आहेत; वसई आमदार जनसंपर्क कार्यालय (माणिकपूर, वसई पश्चिम) स्वतंत्रपणे सूचीबद्ध आहे.',
    en: 'Official Vasai-Virar & Palghar district office addresses remain editable/pending confirmation; the Vasai MLA Jansampark Karyalay (Manickpur, Vasai West) is listed separately.',
    hi: 'आधिकारिक जिला कार्यालय पते सत्यापन हेतु प्रतीक्षित हैं; वसई विधायक जनसंपर्क कार्यालय (माणिकपुर, वसई पश्चिम) अलग से सूचीबद्ध है।'
  },
  officialWebsite: 'https://www.bjp.org/',
  introParagraph: {
    mr: 'भारतीय जनता पक्ष – वसई विरार पालघर हे वसई, विरार, नालासोपारा आणि पालघर जिल्ह्यातील भाजपचे प्रादेशिक नेतृत्व, निवडून आलेले खासदार-आमदार व नगरसेवक, स्वतंत्र जिल्हा संघटना रचना, निवडणूक निकाल, शासकीय कल्याणकारी योजना आणि क्षेत्रीय पायाभूत सुविधा प्रकल्प यांची तथ्यात्मक माहिती देणारे बहुभाषिक डिजिटल जनमाहिती पोर्टल आहे.',
    en: 'BJP Vasai Virar Palghar is a factual, multilingual regional public-information platform covering Bharatiya Janata Party national, state, and regional leadership, elected representatives across Palghar district and VVCMC, independent Vasai-Virar and Palghar organisational districts, official election records, regional infrastructure authorities, and public government schemes.',
    hi: 'भारतीय जनता पार्टी – वसई विरार पालघर एक तथ्यात्मक, बहुभाषिक क्षेत्रीय जनसूचना पोर्टल है, जिसमें वसई, विरार, नालासोपारा और पालघर जिले का भाजपा नेतृत्व, निर्वाचित जनप्रतिनिधि, पृथक जिला संगठन संरचना, चुनाव परिणाम, क्षेत्रीय अवसंरचना परियोजनाएं और सरकारी योजनाएं प्रस्तुत हैं।'
  },
  conceptDisclosure: {
    mr: 'गैर-अधिकृत जनमाहिती पोर्टल स्पष्टीकरण: औपचारिक पक्षीय मान्यता मिळेपर्यंत हे संकेतस्थळ अधिकृत भाजप संकेतस्थळ असल्याचा दावा करत नाही. सर्व आकडेवारी संशोधन बीज नोंदी असून अधिकृत स्रोतांशी पडताळणीयोग्य आहेत.',
    en: 'Non-Official Public Information Notice: Until formally authorised by BJP leadership, this portal is an independent regional information platform and does not claim official BJP authorisation. Research seed records are subject to verification against the official source registry.',
    hi: 'गैर-आधिकारिक जनसूचना प्रकटीकरण: औपचारिक दलीय स्वीकृति मिलने तक यह पोर्टल आधिकारिक भाजपा वेबसाइट होने का दावा नहीं करता। सभी अभिलेख आधिकारिक स्रोत रजिस्ट्री के सापेक्ष सत्यापन योग्य हैं।'
  },
  historicalDistinctions: [
    {
      title: {
        mr: 'वसई–विरार आणि पालघर — दोन स्वतंत्र संघटनात्मक जिल्हे',
        en: 'Two Separate Organisational Districts: BJP Vasai-Virar & BJP Palghar',
        hi: 'दो पृथक संगठनात्मक जिले: भाजपा वसई-विरार एवं भाजपा पालघर'
      },
      body: {
        mr: 'प्रशासकीय पालघर जिल्ह्यात भाजपचे दोन स्वतंत्र संघटनात्मक जिल्हे कार्यरत आहेत — भाजप वसई–विरार जिल्हा (अध्यक्ष: प्रज्ञा कमलाकर पाटील) आणि भाजप पालघर जिल्हा (अध्यक्ष: भरतसिंग राजपूत). या दोन्ही जिल्ह्यांच्या कार्यकारिणी व नोंदी स्वतंत्र ठेवल्या आहेत.',
        en: 'Within Palghar administrative district, BJP maintains two distinct organisational districts: BJP Vasai-Virar District (President: Pragya Kamlakar Patil) and BJP Palghar District (President: Bharatsing Rajput). Their committees and records are strictly separated and never duplicated.',
        hi: 'प्रशासनिक पालघर जिले में भाजपा के दो स्वतंत्र संगठनात्मक जिले हैं — भाजपा वसई-विरार (अध्यक्ष: प्रज्ञा कमलाकर पाटिल) और भाजपा पालघर (अध्यक्ष: भरतसिंह राजपूत)। दोनों की कार्यकारिणी और अभिलेख पृथक रखे गए हैं।'
      }
    },
    {
      title: {
        mr: 'निवडून आलेले लोकप्रतिनिधी, पक्ष संघटना आणि शासकीय प्राधिकरणे यांतील स्पष्ट भेद',
        en: 'Clear Separation of Elected Offices, Party Organisation & Government Authorities',
        hi: 'निर्वाचित पद, दल संगठन और सरकारी प्राधिकरणों का स्पष्ट पृथक्करण'
      },
      body: {
        mr: 'या पोर्टलवर खासदार, आमदार व नगरसेवक ही घटनात्मक पदे पक्षीय संघटनात्मक पदांपेक्षा स्वतंत्र दाखवली आहेत. तसेच MMRDA, MRVC, NHSRCL, VVCMC व भारत/महाराष्ट्र शासनाचे प्रकल्प व कल्याणकारी योजना त्यांच्या प्रत्यक्ष अंमलबजावणी यंत्रणांना श्रेय देऊन मांडल्या आहेत.',
        en: 'Constitutional elected offices (MP, MLAs, VVCMC Corporators) are presented separately from party organisational posts. Infrastructure works and welfare schemes are attributed strictly to their implementing public authorities (MMRDA, MRVC, NHSRCL, VVCMC, Government of India/Maharashtra).',
        hi: 'इस पोर्टल पर संवैधानिक निर्वाचित पद (सांसद, विधायक, पार्षद) दलीय संगठनात्मक पदों से अलग दर्शाए गए हैं, तथा अवसंरचना व सरकारी योजनाओं का श्रेय उनके वास्तविक कार्यान्वयन प्राधिकरणों को दिया गया है।'
      }
    }
  ]
};

export const HISTORICAL_FOUNDERS: HistoricalFounderProfile[] = [
  {
    id: 'syama-prasad-mookerjee',
    name: {
      mr: 'डॉ. श्यामाप्रसाद मुखर्जी',
      en: 'Dr. Syama Prasad Mookerjee',
      hi: 'डॉ. श्यामा प्रसाद मुखर्जी'
    },
    lifespan: '1901–1953',
    role: {
      mr: 'भारतीय जनसंघाचे संस्थापक (१९५१) व माजी केंद्रीय मंत्री',
      en: 'Founder of Bharatiya Jana Sangh (1951) & Former Union Minister',
      hi: 'भारतीय जनसंघ के संस्थापक (1951) एवं पूर्व केंद्रीय मंत्री'
    },
    summary: {
      mr: 'शिक्षणतज्ज्ञ, संसदपटू आणि भारतीय जनसंघाचे संस्थापक; ज्या वैचारिक परंपरेतून पुढे भारतीय जनता पक्षाचा राजकीय प्रवास विकसित झाला.',
      en: 'Educationist, parliamentarian and founder of the Bharatiya Jana Sangh in 1951, whose political and constitutional tradition formed the historical precursor to the BJP.',
      hi: 'शिक्षाविद्, सांसद और 1951 में भारतीय जनसंघ के संस्थापक, जिनकी राजनीतिक परंपरा आगे चलकर भारतीय जनता पार्टी की पूर्ववर्ती रही।'
    },
    sourceIds: ['bjp-official', 'bjp-library']
  },
  {
    id: 'deendayal-upadhyaya',
    name: {
      mr: 'पंडित दीनदयाळ उपाध्याय',
      en: 'Pandit Deendayal Upadhyaya',
      hi: 'पंडित दीनदयाल उपाध्याय'
    },
    lifespan: '1916–1968',
    role: {
      mr: 'एकात्म मानववादाचे प्रणेते व भारतीय जनसंघाचे अध्यक्ष',
      en: 'Proponent of Integral Humanism & Former President of Bharatiya Jana Sangh',
      hi: 'एकात्म मानववाद के प्रणेता एवं भारतीय जनसंघ के पूर्व अध्यक्ष'
    },
    summary: {
      mr: '‘एकात्म मानववाद’ आणि समाजातील शेवटच्या घटकाच्या कल्याणाचा ‘अंत्योदय’ विचार मांडणारे ज्येष्ठ विचारवंत व संघटक.',
      en: 'Thinker and organiser who articulated Integral Humanism and Antyodaya (upliftment of the last person in society), adopted as core stated philosophical principles by the BJP.',
      hi: 'एकात्म मानववाद और अंत्योदय (समाज के अंतिम व्यक्ति का उत्थान) के विचारक, जिन्हें भाजपा अपने प्रमुख सैद्धांतिक आधार के रूप में अपनाती है।'
    },
    sourceIds: ['bjp-official', 'bjp-library']
  },
  {
    id: 'atal-bihari-vajpayee',
    name: {
      mr: 'भारत रत्न अटलबिहारी वाजपेयी',
      en: 'Bharat Ratna Atal Bihari Vajpayee',
      hi: 'भारत रत्न अटल बिहारी वाजपेयी'
    },
    lifespan: '1924–2018',
    role: {
      mr: 'भाजपचे संस्थापक अध्यक्ष (१९८०) व भारताचे माजी पंतप्रधान',
      en: 'Founding President of BJP (1980) & Former Prime Minister of India',
      hi: 'भाजपा के संस्थापक अध्यक्ष (1980) एवं भारत के पूर्व प्रधानमंत्री'
    },
    summary: {
      mr: '६ एप्रिल १९८० रोजी स्थापन झालेल्या भारतीय जनता पक्षाचे पहिले राष्ट्रीय अध्यक्ष आणि तीन वेळा भारताचे पंतप्रधान (१९९६, १९९८–२००४). २५ डिसेंबर हा त्यांचा जन्मदिन सुशासन दिन म्हणून साजरा केला जातो.',
      en: 'First National President of the Bharatiya Janata Party upon its founding on 6 April 1980 and three-time Prime Minister of India (1996, 1998–2004). His birth anniversary on 25 December is observed as Good Governance Day.',
      hi: '6 अप्रैल 1980 को भाजपा के प्रथम राष्ट्रीय अध्यक्ष एवं तीन बार भारत के प्रधानमंत्री। 25 दिसंबर को उनकी जयंती सुशासन दिवस के रूप में मनाई जाती है।'
    },
    sourceIds: ['bjp-official', 'bjp-library']
  },
  {
    id: 'lal-krishna-advani',
    name: {
      mr: 'भारत रत्न लालकृष्ण अडवाणी',
      en: 'Bharat Ratna Lal Krishna Advani',
      hi: 'भारत रत्न लालकृष्ण आडवाणी'
    },
    lifespan: 'b. 1927',
    role: {
      mr: 'भाजपचे सह-संस्थापक, माजी राष्ट्रीय अध्यक्ष व भारताचे माजी उपपंतप्रधान',
      en: 'Co-Founder of BJP, Former National President & Former Deputy Prime Minister of India',
      hi: 'भाजपा के सह-संस्थापक, पूर्व राष्ट्रीय अध्यक्ष एवं भारत के पूर्व उप-प्रधानमंत्री'
    },
    summary: {
      mr: 'भारतीय जनता पक्षाच्या देशव्यापी संघटनात्मक विस्तारात महत्त्वाची भूमिका बजावणारे ज्येष्ठ नेते व माजी केंद्रीय गृहमंत्री आणि उपपंतप्रधान.',
      en: 'Senior co-founder of the BJP who served multiple terms as National President, Union Home Minister, and Deputy Prime Minister of India (2002–2004).',
      hi: 'भाजपा के सह-संस्थापक, जिन्होंने अनेक कार्यकाल तक राष्ट्रीय अध्यक्ष, केंद्रीय गृह मंत्री और भारत के उप-प्रधानमंत्री के रूप में कार्य किया।'
    },
    sourceIds: ['bjp-official', 'bjp-library']
  }
];

export const PARTY_CONSTITUTION_OVERVIEW = {
  title: {
    mr: 'पक्ष घटना, संघटनात्मक रचना व घोषित तत्त्वे',
    en: 'Party Constitution, Organisational Framework & Stated Principles',
    hi: 'दल संविधान, संगठनात्मक ढांचा एवं घोषित सिद्धांत'
  },
  summary: {
    mr: 'भारतीय जनता पक्षाची घटना राष्ट्रीय परिषद, राष्ट्रीय कार्यकारिणी, प्रदेश समिती, जिल्हा समिती, मंडल समिती आणि बूथ समिती अशा लोकशाही व स्तरनिहाय संघटनात्मक रचनेची तरतूद करते. संपूर्ण अधिकृत पक्ष घटना BJP अधिकृत संकेतस्थळ व ग्रंथालयावर उपलब्ध आहे.',
    en: 'The BJP Constitution establishes a multi-tier organisational hierarchy spanning National Council & Executive, State Committees, District Committees, Mandal Committees, and Booth Committees, guided by five stated commitments (Panch Nishtha) and Integral Humanism. Refer directly to bjp.org and library.bjp.org for the authoritative text.',
    hi: 'भाजपा का संविधान राष्ट्रीय परिषद, राष्ट्रीय कार्यकारिणी, प्रदेश समिति, जिला समिति, मंडल समिति और बूथ समिति की बहु-स्तरीय संरचना निर्धारित करता है। आधिकारिक पाठ के लिए bjp.org एवं library.bjp.org देखें।'
  },
  statedPillars: [
    {
      mr: 'एकात्म मानववाद व अंत्योदय (संतुलित मानव विकास व शेवटच्या घटकाचा उत्कर्ष)',
      en: 'Integral Humanism & Antyodaya (holistic development and upliftment of the last person)',
      hi: 'एकात्म मानववाद एवं अंत्योदय (संतुलित विकास एवं अंतिम व्यक्ति का उत्थान)'
    },
    {
      mr: 'लोकशाही संघटनात्मक स्तर: राष्ट्रीय → प्रदेश → जिल्हा → मंडल → बूथ समिती',
      en: 'Tiered Organisational Structure: National → State → District → Mandal → Booth',
      hi: 'स्तरीय संगठनात्मक ढांचा: राष्ट्रीय → प्रदेश → जिला → मंडल → बूथ'
    },
    {
      mr: 'संवैधानिक राष्ट्रवाद, सकारात्मक धर्मनिरपेक्षता व मूल्यधिष्ठित सार्वजनिक जीवन (घटनेनुसार घोषित)',
      en: 'Constitutional nationalism, positive secularism & value-based public life (as stated in the party constitution)',
      hi: 'संवैधानिक राष्ट्रवाद, सकारात्मक पंथनिरपेक्षता एवं मूल्य-आधारित सार्वजनिक जीवन (दल संविधान के अनुसार)'
    }
  ],
  officialUrl: 'https://library.bjp.org/'
};

export const HISTORICAL_TIMELINE: TimelineMilestone[] = [
  {
    id: 'bjs-1951',
    year: '1951',
    exactDate: '21 October 1951',
    era: 'pre-registration',
    title: {
      mr: 'भारतीय जनसंघाची स्थापना',
      en: 'Establishment of Bharatiya Jana Sangh',
      hi: 'भारतीय जनसंघ की स्थापना'
    },
    summary: {
      mr: 'डॉ. श्यामाप्रसाद मुखर्जी यांच्या नेतृत्वाखाली १९५१ मध्ये भारतीय जनसंघाची स्थापना झाली, जी पुढे भारतीय जनता पक्षाची ऐतिहासिक पूर्वसुरी ठरली.',
      en: 'Bharatiya Jana Sangh was founded in 1951 under Dr. Syama Prasad Mookerjee, establishing the political and ideological precursor to the Bharatiya Janata Party.',
      hi: 'डॉ. श्यामा प्रसाद मुखर्जी के नेतृत्व में 1951 में भारतीय जनसंघ की स्थापना हुई, जो आगे चलकर भाजपा की पूर्ववर्ती राजनीतिक परंपरा बनी।'
    },
    detail: {
      mr: 'भारतीय जनसंघाने राष्ट्रीय एकात्मता, सांस्कृतिक वारसा आणि एकात्म मानववादाचा पाया रचला. १९७७ मध्ये जनता पक्षात विलीन झाल्यानंतर १९८० मध्ये भारतीय जनता पक्षाची स्वतंत्र स्थापना झाली.',
      en: 'The Bharatiya Jana Sangh articulated national integration and Integral Humanism before merging into the Janata Party in 1977 and subsequently reorganising as the BJP in 1980.',
      hi: 'भारतीय जनसंघ ने राष्ट्रीय एकता और एकात्म मानववाद की नींव रखी। 1977 में जनता पार्टी में विलय के बाद 1980 में भाजपा की स्वतंत्र स्थापना हुई।'
    },
    contentStatus: 'verified',
    imageSrc: '/images/conceptual/timeline_1990s_roots.jpg',
    isConceptual: true,
    imageCaption: {
      mr: 'ऐतिहासिक संदर्भ चित्रण · १९५१ भारतीय जनसंघ स्थापना टप्पा',
      en: 'Archival Conceptual Illustration · 1951 Bharatiya Jana Sangh Milestone',
      hi: 'ऐतिहासिक संदर्भ चित्रण · 1951 भारतीय जनसंघ स्थापना पड़ाव'
    },
    sourceIds: ['bjp-official', 'bjp-library'],
    relatedRoute: 'about'
  },
  {
    id: 'bjp-1980',
    year: '1980',
    exactDate: '6 April 1980',
    era: 'formation',
    title: {
      mr: 'भारतीय जनता पक्षाची स्थापना (६ एप्रिल १९८०)',
      en: 'Establishment of Bharatiya Janata Party (6 April 1980)',
      hi: 'भारतीय जनता पार्टी की स्थापना (6 अप्रैल 1980)'
    },
    summary: {
      mr: 'अटलबिहारी वाजपेयी यांच्या पहिल्या अध्यक्षतेखाली ६ एप्रिल १९८० रोजी ‘कमळ’ निवडणूक चिन्हासह भारतीय जनता पक्षाची स्थापना झाली.',
      en: 'Bharatiya Janata Party was formally established on 6 April 1980 with Atal Bihari Vajpayee as founding president and the Lotus (कमळ) as its election symbol.',
      hi: 'अटल बिहारी वाजपेयी के प्रथम अध्यक्षत्व में 6 अप्रैल 1980 को कमल चुनाव चिह्न के साथ भारतीय जनता पार्टी की स्थापना हुई।'
    },
    detail: {
      mr: 'भारत निवडणूक आयोगाकडे मान्यताप्राप्त राष्ट्रीय पक्ष म्हणून नोंदणीकृत भारतीय जनता पक्षाने देशभरात प्रदेश, जिल्हा, मंडल आणि बूथ पातळीवर संघटनात्मक बांधणी केली. वसई–विरार व पालघर स्थानिक शाखेची मूळ स्थापना तारीख स्वतंत्र अधिकृत नोंदीअभावी अंदाजाने नमूद केलेली नाही.',
      en: 'Registered as a recognised national party with the Election Commission of India, the BJP expanded across state, district, mandal, and booth tiers. In accordance with strict factual discipline, no unverified local founding date is invented for the Vasai-Virar or Palghar unit.',
      hi: 'भारत निर्वाचन आयोग से मान्यता प्राप्त राष्ट्रीय दल के रूप में भाजपा ने देशव्यापी संगठनात्मक विस्तार किया। तथ्यात्मक अनुशासन के तहत स्थानीय इकाई की कोई अपुष्ट स्थापना तिथि अनुमानित नहीं की गई है।'
    },
    contentStatus: 'verified',
    imageSrc: '/images/conceptual/timeline_2007_registration.jpg',
    isConceptual: true,
    imageCaption: {
      mr: 'ऐतिहासिक संदर्भ · ६ एप्रिल १९८० भारतीय जनता पक्ष स्थापना दिन',
      en: 'Archival Conceptual Illustration · 6 April 1980 BJP Foundation Day',
      hi: 'ऐतिहासिक संदर्भ · 6 अप्रैल 1980 भाजपा स्थापना दिवस'
    },
    sourceIds: ['bjp-official', 'eci-india'],
    relatedRoute: 'about'
  },
  {
    id: 'palghar-district-2014',
    year: '2014',
    exactDate: '1 August 2014',
    era: 'formation',
    title: {
      mr: 'पालघर प्रशासकीय जिल्ह्याची निर्मिती',
      en: 'Formation of Palghar Administrative District',
      hi: 'पालघर प्रशासनिक जिले का गठन'
    },
    summary: {
      mr: '१ ऑगस्ट २०१४ रोजी ठाणे जिल्ह्याचे विभाजन होऊन ८ तालुक्यांसह पालघर हा महाराष्ट्राचा ३६ वा प्रशासकीय जिल्हा अस्तित्वात आला.',
      en: 'Palghar was carved out of Thane on 1 August 2014 as Maharashtra’s 36th administrative district, encompassing 8 talukas including Vasai, Palghar, Dahanu, Talasari, Wada, Vikramgad, Jawhar, and Mokhada.',
      hi: '1 अगस्त 2014 को ठाणे से अलग होकर 8 तालुकों सहित पालघर महाराष्ट्र का 36वां प्रशासनिक जिला बना।'
    },
    detail: {
      mr: 'पालघर जिल्ह्याच्या निर्मितीमुळे वसई–विरार शहरी पट्टा आणि डहाणू, विक्रमगड, जव्हार, मोखाडा, वाडा, तलासरी व पालघर या ग्रामीण-आदिवासी तालुक्यांसाठी स्वतंत्र जिल्हा प्रशासन व नियोजन यंत्रणा उभी राहिली.',
      en: 'District formation established dedicated administrative governance across both the rapid-growth Vasai–Virar urban belt and Palghar’s coastal, industrial, and tribal talukas.',
      hi: 'पालघर जिले के गठन से वसई–विरार शहरी क्षेत्र और ग्रामीण-जनजातीय तालुकों के लिए स्वतंत्र जिला प्रशासन स्थापित हुआ।'
    },
    contentStatus: 'verified',
    imageSrc: '/images/verified/vasai_creek_bridge.jpg',
    imageCaption: {
      mr: 'वसई खाडी व पालघर जिल्हा संपर्क कॉरिडॉर (सत्यापित प्रादेशिक छायाचित्र)',
      en: 'Vasai Creek & Palghar District Connectivity Corridor (Verified Regional Photograph)',
      hi: 'वसई खाड़ी एवं पालघर जिला संपर्क गलियारा (सत्यापित क्षेत्रीय चित्र)'
    },
    sourceIds: ['palghar-district', 'maharashtra-gov'],
    relatedRoute: 'explore'
  },
  {
    id: 'bharatsing-rajput-2023',
    year: '2023',
    exactDate: 'July 2023',
    era: 'formation',
    title: {
      mr: 'पालघर भाजप जिल्हाध्यक्षपदी भरतसिंग राजपूत यांच्या नियुक्तीची नोंद',
      en: 'Reported Appointment of Bharatsing Rajput as Palghar BJP District President',
      hi: 'भरतसिंह राजपूत की पालघर भाजपा जिला अध्यक्ष के रूप में नियुक्ति'
    },
    summary: {
      mr: 'जुलै २०२३ मध्ये भरतसिंग राजपूत यांची पालघर भाजप जिल्हाध्यक्षपदी नियुक्ती जाहीर झाल्याची नोंद (मे २०२५ मध्ये पुढील नियुक्ती घोषणा).',
      en: 'Reported appointment of Bharatsing Rajput as BJP Palghar District President in July 2023, followed by a subsequent appointment announcement in May 2025.',
      hi: 'जुलाई 2023 में भरतसिंह राजपूत को पालघर भाजपा जिला अध्यक्ष नियुक्त किए जाने की रिपोर्ट (मई 2025 में अगली नियुक्ति घोषणा)।'
    },
    detail: {
      mr: 'पालघर भाजप संघटनात्मक जिल्हा हा वसई–विरार भाजप संघटनात्मक जिल्ह्यापेक्षा स्वतंत्र आहे. अचूक पूर्ण नाव व ताज्या नियुक्ती स्थितीची अधिकृत महाराष्ट्र प्रदेश भाजप नोंदीनुसार पडताळणी सुचवली आहे.',
      en: 'BJP Palghar operates as a separate organisational district from BJP Vasai-Virar. Verify full official spelling and latest tenure status against BJP Maharashtra records prior to final publication.',
      hi: 'भाजपा पालघर, भाजपा वसई-विरार से पृथक संगठनात्मक जिला है। अंतिम प्रकाशन से पूर्व प्रदेश भाजपा अभिलेख से सत्यापन आवश्यक है।'
    },
    contentStatus: 'attributed',
    imageSrc: '/images/conceptual/timeline_2013_employment.jpg',
    isConceptual: true,
    imageCaption: {
      mr: 'संदर्भ चित्रण · पालघर जिल्हा संघटनात्मक वाटचाल',
      en: 'Conceptual Reference · Palghar District Organisational Milestone',
      hi: 'संदर्भ चित्रण · पालघर जिला संगठनात्मक पड़ाव'
    },
    sourceIds: ['bjp-maharashtra'],
    relatedRoute: 'organisation'
  },
  {
    id: 'palghar-ls-2024',
    year: '2024',
    exactDate: 'June 2024',
    era: 'assembly',
    title: {
      mr: 'लोकसभा निवडणूक २०२४ — २२-पालघर (अ.ज.) मधून डॉ. हेमंत विष्णू सावरा विजयी',
      en: 'June 2024 Lok Sabha Election — Dr. Hemant Vishnu Savara Elected Palghar MP',
      hi: 'जून 2024 लोकसभा चुनाव — डॉ. हेमंत विष्णु सावरा पालघर सांसद निर्वाचित'
    },
    summary: {
      mr: '१८ व्या लोकसभेच्या निवडणुकीत भाजपचे डॉ. हेमंत विष्णू सावरा ६,०१,२४४ मतांसह (४३.६९% मतहिस्सा; १,८३,३०६ मताधिक्य) २२-पालघर (अ.ज.) मधून खासदार म्हणून निवडून आले.',
      en: 'BJP candidate Dr. Hemant Vishnu Savara won the 22-Palghar (ST) parliamentary seat in the 18th Lok Sabha with 6,01,244 research seed votes (43.69% share; victory margin 1,83,306).',
      hi: '18वीं लोकसभा में भाजपा प्रत्याशी डॉ. हेमंत विष्णु सावरा ने 22-पालघर (अ.ज.) सीट पर 6,01,244 मतों (43.69% हिस्सा; 1,83,306 मतांतर) से जीत दर्ज की।'
    },
    detail: {
      mr: '२२-पालघर (अनुसूचित जमाती) लोकसभा मतदारसंघात पालघर जिल्ह्यातील सर्व ६ विधानसभा क्षेत्रांचा (डहाणू, विक्रमगड, पालघर, बोईसर, नालासोपारा, वसई) समावेश होतो. अंतिम आकडेवारी भारत निवडणूक आयोगाच्या निकाल पोर्टलवरून पडताळणीयोग्य आहे.',
      en: 'The 22-Palghar (ST) parliamentary constituency encompasses all six Assembly segments of Palghar district (Dahanu, Vikramgad, Palghar, Boisar, Nalasopara, and Vasai). Cross-check final certified totals on results.eci.gov.in.',
      hi: '22-पालघर (अ.ज.) लोकसभा क्षेत्र में पालघर जिले के सभी 6 विधानसभा क्षेत्र आते हैं। अंतिम प्रमाणित आंकड़े results.eci.gov.in पर सत्यापन योग्य हैं।'
    },
    contentStatus: 'verified',
    imageSrc: '/images/verified/vasai_road_station.jpg',
    imageCaption: {
      mr: 'वसई–पालघर लोकसभा क्षेत्रातील सार्वजनिक दळणवळण केंद्र (सत्यापित छायाचित्र)',
      en: 'Vasai–Palghar Parliamentary Region Transit Hub (Verified Regional Photograph)',
      hi: 'वसई–पालघर संसदीय क्षेत्र का प्रमुख परिवहन केंद्र (सत्यापित चित्र)'
    },
    sourceIds: ['eci-results', 'loksabha-sansad', 'palghar-district'],
    relatedRoute: 'elections'
  },
  {
    id: 'assembly-2024-palghar',
    year: '2024',
    exactDate: 'November 2024',
    era: 'assembly',
    title: {
      mr: 'महाराष्ट्र विधानसभा निवडणूक २०२४ — वसई, नालासोपारा व विक्रमगड येथे भाजपचा विजय',
      en: 'November 2024 Assembly Election — BJP Wins Vasai, Nalasopara & Vikramgad',
      hi: 'नवंबर 2024 विधानसभा चुनाव — वसई, नालासोपारा और विक्रमगढ़ में भाजपा की जीत'
    },
    summary: {
      mr: 'पालघर जिल्ह्यातील ६ पैकी ३ विधानसभा मतदारसंघांत भाजप विजयी: १३३-वसई (अ‍ॅड. स्नेहा दुबे पंडित), १३२-नालासोपारा (राजन बाळकृष्ण नाईक) आणि १२९-विक्रमगड (हरिश्चंद्र सखाराम भोये).',
      en: 'BJP won 3 of 6 Assembly seats in Palghar district: 133-Vasai (Adv. Sneha Dube Pandit, 77,553 votes), 132-Nalasopara (Rajan Balkrishna Naik, 1,65,113 votes), and 129-Vikramgad ST (Harishchandra Sakharam Bhoye, 1,14,514 votes).',
      hi: 'पालघर जिले की 6 में से 3 विधानसभा सीटों पर भाजपा विजयी रही: 133-वसई (स्नेहा दुबे पंडित), 132-नालासोपारा (राजन बालकृष्ण नाईक) एवं 129-विक्रमगढ़ (हरिश्चंद्र सखाराम भोये)।'
    },
    detail: {
      mr: 'जिल्ह्यातील उर्वरित तीन मतदारसंघांत १२८-डहाणू (विनोद निकोले, CPI(M)), १३०-पालघर (राजेंद्र गावित, शिवसेना) आणि १३१-बोईसर (विलास तरे, शिवसेना) हे विजयी झाले. सर्व आकडेवारी ECI व CEO महाराष्ट्र नोंदींशी पडताळणीयोग्य आहेत.',
      en: 'Across the remaining three district constituencies, 128-Dahanu (ST) was won by Vinod Nikole (CPI(M)), 130-Palghar (ST) by Rajendra Gavit (Shiv Sena), and 131-Boisar (ST) by Vilas Tare (Shiv Sena).',
      hi: 'जिले की शेष तीन सीटों पर 128-डहाणू (विनोद निकोले, CPI(M)), 130-पालघर (राजेंद्र गावित, शिवसेना) और 131-बोईसर (विलास तरे, शिवसेना) विजयी रहे।'
    },
    contentStatus: 'verified',
    imageSrc: '/images/verified/nalasopara_station.jpg',
    imageCaption: {
      mr: 'वसई–नालासोपारा विधानसभा क्षेत्रातील नागरी परिसर (सत्यापित छायाचित्र)',
      en: 'Vasai–Nalasopara Assembly Corridor (Verified Regional Photograph)',
      hi: 'वसई–नालासोपारा विधानसभा क्षेत्र का दृश्य (सत्यापित चित्र)'
    },
    sourceIds: ['eci-results', 'ceo-maharashtra', 'palghar-district'],
    relatedRoute: 'elections'
  },
  {
    id: 'district-presidents-may-2025',
    year: '2025',
    exactDate: 'May 2025',
    era: 'recent',
    title: {
      mr: 'वसई–विरार व पालघर भाजप जिल्हाध्यक्ष नियुक्त्या जाहीर',
      en: 'District Presidential Appointments Announced (May 2025)',
      hi: 'वसई–विरार एवं पालघर भाजपा जिला अध्यक्ष नियुक्तियाँ घोषित (मई 2025)'
    },
    summary: {
      mr: '३१ मे २०२५ रोजी प्रज्ञा कमलाकर पाटील यांची वसई–विरार भाजप जिल्हाध्यक्षपदी (पहिल्या महिला जिल्हाध्यक्ष म्हणून प्रसिद्ध वृत्त) आणि पालघर जिल्हाध्यक्षपदी भरतसिंग राजपूत यांची घोषणा.',
      en: 'Announcement of Pragya Kamlakar Patil as BJP Vasai-Virar District President (31 May 2025 — reported as first woman appointed to this post) and subsequent appointment announcement for Bharatsing Rajput in BJP Palghar.',
      hi: '31 मई 2025 को प्रज्ञा कमलाकर पाटिल को वसई–विरार भाजपा जिला अध्यक्ष तथा पालघर जिले हेतु भरतसिंह राजपूत की घोषणा।'
    },
    detail: {
      mr: 'दोन्ही स्वतंत्र संघटनात्मक जिल्ह्यांत संघटनात्मक मजबुती व स्थानिक समन्वयासाठी नवीन जिल्हा नेतृत्व घोषित करण्यात आले.',
      en: 'Strengthened independent organisational leadership across both the Vasai-Virar urban district unit and the Palghar district unit.',
      hi: 'दोनों पृथक संगठनात्मक जिलों में स्थानीय समन्वय और संगठनात्मक सुदृढ़ीकरण के लिए जिला नेतृत्व की घोषणा हुई।'
    },
    contentStatus: 'attributed',
    imageSrc: '/images/conceptual/dev_civic_parks_concept.jpg',
    isConceptual: true,
    imageCaption: {
      mr: 'संदर्भ चित्रण · मे २०२५ जिल्हा संघटनात्मक नेतृत्व टप्पा',
      en: 'Conceptual Reference · May 2025 District Organisational Leadership Milestone',
      hi: 'संदर्भ चित्रण · मई 2025 जिला संगठनात्मक नेतृत्व पड़ाव'
    },
    sourceIds: ['bjp-maharashtra', 'prahaar-vv-committee-2025'],
    relatedRoute: 'organisation'
  },
  {
    id: 'vasai-jansampark-june-2025',
    year: '2025',
    exactDate: '16 June 2025',
    era: 'recent',
    title: {
      mr: 'वसई आमदार जनसंपर्क कार्यालयाचे उद्घाटन (१६ जून २०२५)',
      en: 'Vasai MLA Jansampark Karyalay Inauguration (16 June 2025)',
      hi: 'वसई विधायक जनसंपर्क कार्यालय का उद्घाटन (16 जून 2025)'
    },
    summary: {
      mr: 'नवयुग नगर, माणिकपूर, वसई पश्चिम येथे आमदार अ‍ॅड. स्नेहा दुबे पंडित यांच्या जनसंपर्क कार्यालयाचे मुख्यमंत्री देवेंद्र फडणवीस यांच्या हस्ते उद्घाटन झाल्याची नोंद.',
      en: 'Reported inauguration of MLA Adv. Sneha Dube Pandit’s public-contact office at Navyug Nagar, Manickpur, Vasai West by Maharashtra Chief Minister Devendra Fadnavis.',
      hi: 'नवयुग नगर, माणिकपुर, वसई पश्चिम में विधायक एड. स्नेहा दुबे पंडित के जनसंपर्क कार्यालय का मुख्यमंत्री देवेंद्र फडणवीस द्वारा उद्घाटन होने की रिपोर्ट।'
    },
    detail: {
      mr: 'पत्ता संदर्भ: ६० फूट रोड, क्रॉस लेन क्र. ३, नवयुग नगर, माणिकपूर, वसई पश्चिम — ४०१२०२ (Plus Code: 9RGG+XG4). भेटीपूर्वी अचूक कार्यालयीन वेळेची खात्री करावी.',
      en: 'Reported address: 60 Feet Road, Cross Lane No. 3, Navyug Nagar, Manickpur, Vasai West, Maharashtra 401202 (Plus Code: 9RGG+XG4). Confirm operating hours prior to visiting.',
      hi: 'पता संदर्भ: 60 फीट रोड, क्रॉस लेन क्र. 3, नवयुग नगर, माणिकपुर, वसई पश्चिम, महाराष्ट्र 401202 (प्लस कोड: 9RGG+XG4)।'
    },
    contentStatus: 'attributed',
    imageSrc: '/images/verified/vasai_skywalk.jpg',
    imageCaption: {
      mr: 'वसई पश्चिम नागरी परिसर (सत्यापित प्रादेशिक छायाचित्र)',
      en: 'Vasai West Civic Neighbourhood (Verified Regional Photograph)',
      hi: 'वसई पश्चिम नागरिक क्षेत्र (सत्यापित क्षेत्रीय चित्र)'
    },
    sourceIds: ['sneha-dube-official'],
    relatedRoute: 'jansampark-karyalay'
  },
  {
    id: 'vv-committee-aug-2025',
    year: '2025',
    exactDate: '13 August 2025',
    era: 'recent',
    title: {
      mr: 'वसई–विरार भाजप जिल्हा कार्यकारिणीची घोषणा (२२ पदाधिकारी)',
      en: 'Vasai-Virar BJP District Executive Committee Announced (22 Office-Bearers)',
      hi: 'वसई–विरार भाजपा जिला कार्यकारिणी की घोषणा (22 पदाधिकारी)'
    },
    summary: {
      mr: '१३ ऑगस्ट २०२५ रोजी जिल्हाध्यक्ष प्रज्ञा कमलाकर पाटील यांच्या नेतृत्वाखाली १ अध्यक्ष, ८ उपाध्यक्ष, ४ सरचिटणीस, ८ सचिव व १ कोषाध्यक्ष अशी २२ सदस्यांची कार्यकारिणी जाहीर.',
      en: 'Publicly announced on 13 August 2025 (per Prahaar report): 1 District President, 8 Vice Presidents, 4 General Secretaries, 8 Secretaries, and 1 Treasurer — 22 office-bearers in total.',
      hi: '13 अगस्त 2025 को जिला अध्यक्ष प्रज्ञा कमलाकर पाटिल के नेतृत्व में 1 अध्यक्ष, 8 उपाध्यक्ष, 4 महामंत्री, 8 सचिव व 1 कोषाध्यक्ष सहित 22 सदस्यीय कार्यकारिणी घोषित।'
    },
    detail: {
      mr: 'संपूर्ण २२ पदाधिकाऱ्यांची यादी नेतृत्व व संघटना पृष्ठावर उपलब्ध आहे. मूळ मराठी व इंग्रजी स्पेलिंग आणि नंतरच्या बदलांची पडताळणी अंतिम प्रकाशनापूर्वी अपेक्षित आहे.',
      en: 'The complete 22-member committee directory is published on the Organisation page, subject to verification of spellings and subsequent appointments against official party circulars.',
      hi: 'संपूर्ण 22 पदाधिकारियों की सूची संगठन पृष्ठ पर उपलब्ध है; अंतिम प्रकाशन से पूर्व आधिकारिक परिपत्र से सत्यापन अपेक्षित है।'
    },
    contentStatus: 'attributed',
    imageSrc: '/images/conceptual/dev_flyover_roads_concept.jpg',
    isConceptual: true,
    imageCaption: {
      mr: 'संदर्भ चित्रण · १३ ऑगस्ट २०२५ वसई–विरार जिल्हा कार्यकारिणी',
      en: 'Conceptual Reference · 13 August 2025 Vasai-Virar Executive Announcement',
      hi: 'संदर्भ चित्रण · 13 अगस्त 2025 वसई–विरार जिला कार्यकारिणी'
    },
    sourceIds: ['prahaar-vv-committee-2025'],
    relatedRoute: 'organisation'
  },
  {
    id: 'vvcmc-2026-bjp-43',
    year: '2026',
    exactDate: 'January 2026',
    era: 'recent',
    title: {
      mr: 'जानेवारी २०२६ VVCMC महापालिका निवडणूक — भाजपला ४३ जागा (३७.३९%)',
      en: 'January 2026 VVCMC Municipal Election — BJP Wins 43 of 115 Seats (37.39%)',
      hi: 'जनवरी 2026 VVCMC नगर निगम चुनाव — भाजपा को 43 सीटें (37.39%)'
    },
    summary: {
      mr: 'वसई–विरार शहर महानगरपालिकेच्या २९ निवडणूक प्रभागांतील ११५ जागांपैकी भाजपने ४३ जागांवर विजय मिळवला (प्रमुख विरोधी पक्ष; गटनेते म्हणून अशोक गजानन शेळके यांची घोषणा).',
      en: 'Across 29 electoral wards (115 seats; majority threshold 58), BJP won 43 municipal seats (37.39% seat share) in the January 2026 VVCMC election, with Ashok Gajanan Shelke announced as BJP municipal group leader (subject to confirmation).',
      hi: '29 चुनावी वार्डों की 115 सीटों में से भाजपा ने 43 सीटें (37.39% सीट हिस्सा) जीतीं तथा अशोक गजानन शेलके को भाजपा नगर निगम समूह नेता घोषित किया गया।'
    },
    detail: {
      mr: 'संशोधन बीज आकडेवारी (अंतिम महाराष्ट्र राज्य निवडणूक आयोग तक्त्याशी पडताळणीयोग्य): बहुजन विकास आघाडी ७०, भारतीय जनता पक्ष ४३, शिवसेना १, भारतीय राष्ट्रीय काँग्रेस १ (एकूण ११५). सर्व ४३ भाजप नगरसेवकांची प्रभागनिहाय व प्रशासकीय प्रभाग (A–I) निर्देशिका या पोर्टलवर उपलब्ध आहे.',
      en: 'Research seed tally (verify against final Maharashtra SEC gazette): Bahujan Vikas Aaghadi 70, Bharatiya Janata Party 43, Shiv Sena 1, Indian National Congress 1 (Total 115). All 43 BJP corporator records are searchable by name, seat, and administrative ward A–I.',
      hi: 'शोध अभिलेख (राज्य निर्वाचन आयोग के अंतिम राजपत्र से सत्यापन योग्य): बहुजन विकास आघाडी 70, भारतीय जनता पार्टी 43, शिवसेना 1, भारतीय राष्ट्रीय कांग्रेस 1 (कुल 115)।'
    },
    reconciliationNote: {
      mr: 'अंतिम प्रमाणित प्रभागनिहाय निकालांसाठी महाराष्ट्र राज्य निवडणूक आयोग (mahasec.maharashtra.gov.in) व VVCMC पोर्टलचा संदर्भ घ्यावा.',
      en: 'Verify final certified ward-level returns against Maharashtra State Election Commission (mahasec.maharashtra.gov.in) and VVCMC.',
      hi: 'अंतिम प्रमाणित वार्ड-वार परिणामों हेतु राज्य निर्वाचन आयोग (mahasec.maharashtra.gov.in) एवं VVCMC पोर्टल देखें।'
    },
    contentStatus: 'verified',
    imageSrc: '/images/conceptual/timeline_2026_civic_mandate.jpg',
    isConceptual: true,
    imageCaption: {
      mr: 'संकल्पनात्मक चित्र · जानेवारी २०२६ VVCMC महापालिका निवडणूक (भाजप ४३/११५ जागा)',
      en: 'Conceptual Illustration · January 2026 VVCMC Municipal Election (BJP 43 of 115 Seats)',
      hi: 'संकल्पनात्मक चित्र · जनवरी 2026 VVCMC नगर निगम चुनाव (भाजपा 43/115 सीटें)'
    },
    sourceIds: ['maha-sec', 'vvcmc-portal'],
    relatedRoute: 'elections'
  }
];

export const ORGANISATION_STRUCTURE: {
  id: string;
  tierOrder: number;
  title: LocalizedText;
  scope: LocalizedText;
  statusNote: LocalizedText;
}[] = [
  {
    id: 'national-org',
    tierOrder: 1,
    title: {
      mr: '१. भाजप राष्ट्रीय संघटना (National Organisation)',
      en: '1. BJP National Organisation',
      hi: '1. भाजपा राष्ट्रीय संगठन'
    },
    scope: {
      mr: 'राष्ट्रीय अध्यक्ष व राष्ट्रीय कार्यकारिणी यांच्या नेतृत्वाखालील देशव्यापी संघटनात्मक रचना व राष्ट्रीय धोरण मार्गदर्शन.',
      en: 'National Executive, National Council and parliamentary leadership guiding party organisation across India (reference: bjp.org).',
      hi: 'राष्ट्रीय अध्यक्ष एवं राष्ट्रीय कार्यकारिणी के नेतृत्व में देशव्यापी संगठनात्मक संरचना (संदर्भ: bjp.org)।'
    },
    statusNote: {
      mr: 'अधिकृत संदर्भ: bjp.org',
      en: 'Authoritative reference: bjp.org',
      hi: 'आधिकारिक संदर्भ: bjp.org'
    }
  },
  {
    id: 'maharashtra-state-org',
    tierOrder: 2,
    title: {
      mr: '२. महाराष्ट्र प्रदेश भाजप संघटना (State Organisation)',
      en: '2. Maharashtra Pradesh BJP Organisation',
      hi: '2. महाराष्ट्र प्रदेश भाजपा संगठन'
    },
    scope: {
      mr: 'महाराष्ट्र प्रदेश अध्यक्ष रवींद्र चव्हाण यांच्या नेतृत्वाखाली राज्यातील सर्व संघटनात्मक जिल्ह्यांचा समन्वय (निर्वाचित राज्य सरकारची पदे स्वतंत्र दर्शवली आहेत).',
      en: 'State-level party organisation under Maharashtra BJP President Ravindra Chavan coordinating all organisational districts (kept distinct from elected Government of Maharashtra offices).',
      hi: 'महाराष्ट्र प्रदेश अध्यक्ष रवींद्र चव्हाण के नेतृत्व में राज्य स्तरीय संगठन समन्वय (निर्वाचित सरकारी पदों से पृथक)।'
    },
    statusNote: {
      mr: 'अधिकृत संदर्भ: mahabjp.org',
      en: 'Reference: mahabjp.org · Verify current state roster',
      hi: 'संदर्भ: mahabjp.org · अद्यतन सूची सत्यापन योग्य'
    }
  },
  {
    id: 'district-organisations',
    tierOrder: 3,
    title: {
      mr: '३. दोन स्वतंत्र संघटनात्मक जिल्हे: भाजप वसई–विरार आणि भाजप पालघर',
      en: '3. Two Independent District Organisations: BJP Vasai-Virar & BJP Palghar',
      hi: '3. दो स्वतंत्र संगठनात्मक जिले: भाजपा वसई-विरार एवं भाजपा पालघर'
    },
    scope: {
      mr: 'भाजप वसई–विरार जिल्हा (अध्यक्ष: प्रज्ञा कमलाकर पाटील · १३ ऑगस्ट २०२५ रोजी जाहीर २२ सदस्यांची कार्यकारिणी) आणि भाजप पालघर जिल्हा (अध्यक्ष: भरतसिंग राजपूत · स्वतंत्र कार्यकारिणी संपादनीय टप्प्यात).',
      en: 'BJP Vasai-Virar District (President: Pragya Kamlakar Patil · 22-member executive announced 13 Aug 2025) and BJP Palghar District (President: Bharatsing Rajput · separate district executive held in editable placeholders).',
      hi: 'भाजपा वसई-विरार जिला (अध्यक्ष: प्रज्ञा कमलाकर पाटिल · 22 सदस्यीय कार्यकारिणी) एवं भाजपा पालघर जिला (अध्यक्ष: भरतसिंह राजपूत · पृथक कार्यकारिणी सत्यापन प्रतीक्षित)।'
    },
    statusNote: {
      mr: 'वसई–विरार २२ सदस्य नोंद · पालघर कार्यकारिणी स्वतंत्र व प्रलंबित',
      en: 'Vasai-Virar 22-member seed roster · Palghar executive independent & pending',
      hi: 'वसई-विरार 22 सदस्य सूची · पालघर कार्यकारिणी पृथक एवं प्रतीक्षित'
    }
  },
  {
    id: 'mandal-and-booth',
    tierOrder: 4,
    title: {
      mr: '४. मंडल समित्या व बूथ समित्या (संपादनीय / अप्रकाशित रचना)',
      en: '4. Mandal Committees & Booth Committees (Editable / Pending Confirmation)',
      hi: '4. मंडल समितियाँ एवं बूथ समितियाँ (सत्यापन प्रतीक्षित)'
    },
    scope: {
      mr: 'वसई, विरार, नालासोपारा, नायगाव, बोईसर, डहाणू, पालघर, वाडा, विक्रमगड, जव्हार, मोखाडा आणि तलासरी येथील मंडल अध्यक्ष व बूथ समित्यांचे तपशील अधिकृत जिल्हा नियुक्ती पत्रांनंतरच प्रकाशित केले जातील.',
      en: 'Mandal presidents and booth committee structures across Vasai-Virar and Palghar talukas are intentionally kept in editable unpublished placeholders until confirmed from official district appointment letters.',
      hi: 'मंडल अध्यक्षों और बूथ समितियों का विवरण आधिकारिक जिला नियुक्ति पत्रों के सत्यापन के पश्चात ही प्रकाशित किया जाएगा।'
    },
    statusNote: {
      mr: 'अधिकृत नियुक्ती यादी प्रलंबित (काल्पनिक नावे नाहीत)',
      en: 'Awaiting verified appointment letters (no fabricated entries)',
      hi: 'आधिकारिक नियुक्ति सूची प्रतीक्षित (कोई काल्पनिक प्रविष्टि नहीं)'
    }
  },
  {
    id: 'elected-wing-separate',
    tierOrder: 5,
    title: {
      mr: 'स्वतंत्र संविधानिक विभाग: निर्वाचित लोकप्रतिनिधी (खासदार, आमदार व ४३ नगरसेवक)',
      en: 'Separate Constitutional Tier: Elected Representatives (1 MP, 3 MLAs & 43 Corporators)',
      hi: 'पृथक संवैधानिक स्तर: निर्वाचित जनप्रतिनिधि (1 सांसद, 3 विधायक व 43 पार्षद)'
    },
    scope: {
      mr: 'लोकसभा (डॉ. हेमंत सावरा), महाराष्ट्र विधानसभा (अ‍ॅड. स्नेहा दुबे पंडित, राजन नाईक, हरिश्चंद्र भोये) आणि VVCMC महापालिका (४३ भाजप नगरसेवक, गटनेते अशोक शेळके) यांना संघटनात्मक पदांपासून स्वतंत्र दर्शवले आहे.',
      en: 'Constitutional public representatives — 1 Palghar MP (2024), 3 Palghar district MLAs (2024), and 43 VVCMC municipal corporators (2026) — displayed distinctly from internal party posts.',
      hi: 'संवैधानिक जनप्रतिनिधि — 1 पालघर सांसद (2024), 3 पालघर विधायक (2024) तथा 43 VVCMC पार्षद (2026) — दलीय पदों से पृथक रूप से प्रस्तुत।'
    },
    statusNote: {
      mr: 'ECI / राज्य निवडणूक आयोग नोंदींशी पडताळणीयोग्य',
      en: 'Cross-referenced against ECI & Maharashtra SEC seed datasets',
      hi: 'ECI एवं महाराष्ट्र राज्य निर्वाचन आयोग अभिलेखों से संदर्भित'
    }
  }
];

export const CONTENT_COLLECTION_CHECKLIST: {
  group: LocalizedText;
  items: LocalizedText[];
}[] = [
  {
    group: {
      mr: 'अधिकृत मान्यता व ओळख (प्रलंबित)',
      en: 'Official Authorisation & Brand Identity (Pending)',
      hi: 'आधिकारिक स्वीकृति एवं पहचान (प्रतीक्षित)'
    },
    items: [
      {
        mr: 'अधिकृत संकेतस्थळ मान्यता, उत्पादन डोमेन व मंजूर पोर्टल नाव',
        en: 'Formal BJP website authorisation, official production domain & approved portal name',
        hi: 'औपचारिक भाजपा वेबसाइट स्वीकृति, उत्पादन डोमेन एवं स्वीकृत पोर्टल नाम'
      },
      {
        mr: 'अधिकृत भाजप लोगो फायली, मंजूर जिल्हा घोषवाक्य व अधिकृत सदस्यत्व कार्ड आराखडा',
        en: 'Official BJP logo artwork files, approved district tagline & authorised membership card integration',
        hi: 'आधिकारिक भाजपा लोगो फ़ाइलें, स्वीकृत जिला नारा एवं अधिकृत सदस्यता कार्ड एकीकरण'
      },
      {
        mr: 'उर्वरित नेत्यांची व ४३ नगरसेवकांची हक्क-प्रमाणित अधिकृत छायाचित्रे',
        en: 'Permission-cleared official portraits for remaining leaders and all 43 corporators',
        hi: 'शेष नेताओं और सभी 43 पार्षदों के अधिकृत छायाचित्र'
      }
    ]
  },
  {
    group: {
      mr: 'संघटना, कार्यालये व स्थानिक नोंदी (संपादनीय व अप्रकाशित)',
      en: 'Organisation, Offices & Local Records (Editable / Unpublished)',
      hi: 'संगठन, कार्यालय एवं स्थानीय अभिलेख (संपादनीय / अप्रकाशित)'
    },
    items: [
      {
        mr: 'संपूर्ण पालघर जिल्हा कार्यकारिणी, सर्व मंडल अध्यक्ष, मोर्चा अध्यक्ष व बूथ समित्या',
        en: 'Complete Palghar district executive committee, all Mandal presidents, Morcha presidents & booth rosters',
        hi: 'संपूर्ण पालघर जिला कार्यकारिणी, सभी मंडल अध्यक्ष, मोर्चा अध्यक्ष एवं बूथ समितियाँ'
      },
      {
        mr: 'प्रमाणित जिल्हा व तालुका पक्ष कार्यालयांचे पत्ते, कार्यालयीन वेळ, अधिकृत ईमेल, इंस्टाग्राम व यूट्यूब चॅनेल',
        en: 'Verified local public office directory, office contacts, district email, official regional Instagram & YouTube channel',
        hi: 'सत्यापित स्थानीय कार्यालय निर्देशिका, संपर्क विवरण, जिला ईमेल, क्षेत्रीय इंस्टाग्राम व यूट्यूब चैनल'
      },
      {
        mr: 'मंजूर स्थानिक संकल्प पत्र (Sankalp Patra) व प्रमाणित आगामी कार्यक्रम वेळापत्रक',
        en: 'Approved local district Sankalp Patra & verified local event schedules',
        hi: 'स्वीकृत स्थानीय संकल्प पत्र एवं सत्यापित स्थानीय कार्यक्रम सारणी'
      }
    ]
  }
];
