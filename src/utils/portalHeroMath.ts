import type { Lang, LocalizedText, RouteId } from '../data/dossier/types';

export interface PortalHeroLeaderSlide {
  id: string;
  indexLabel: string;
  firstName: LocalizedText;
  lastName: LocalizedText;
  fullName: LocalizedText;
  roleBadge: LocalizedText;
  jurisdiction: LocalizedText;
  aboutLines: LocalizedText[];
  portraitSrc: string;
  focalPoint: string;
  routeTarget: RouteId;
  routeSubTab?: string;
}

export interface PartyLeadershipRosterItem {
  id: string;
  group: 'national' | 'elected';
  orderNumber: string;
  name: LocalizedText;
  position: LocalizedText;
  jurisdiction: LocalizedText;
  countOrTerm: LocalizedText;
  portraitSrc: string;
  focalPoint: string;
  verificationNote?: LocalizedText;
  routeTarget: RouteId;
  routeSubTab?: string;
}

export interface PortalHeroFrameState {
  progress: number;
  openProgress: number;
  panelLeftXPercent: number;
  panelRightXPercent: number;
  titleScale: number;
  titleLetterSpacingEm: number;
  titleLeftXPercent: number;
  titleRightXPercent: number;
  titleOpacity: number;
  backdropScale: number;
  duotoneOpacity: number;
  dotAmberXPercent: number;
  dotAmberYPercent: number;
  dotGreenXPercent: number;
  dotGreenYPercent: number;
  stageOpacity: number;
  stageScale: number;
  isPortalOpen: boolean;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/**
 * Computes scroll progress (0..1) from the portal hero wrapper's bounding rect.
 * Pure & reversible: scrolling up decreases progress back to 0 cleanly.
 */
export function computePortalScrollProgress(
  heroTopPx: number,
  heroHeightPx: number,
  viewportHeightPx: number
): number {
  const scrollableDistance = Math.max(1, heroHeightPx - viewportHeightPx);
  const traveled = -heroTopPx;
  return clamp01(traveled / scrollableDistance);
}

/**
 * Computes every scroll-bound transform for the Portal Hero stage.
 * - Panels start CLOSED at progress 0 (meeting at center seam) and part outward past 100% width.
 * - Wordmark scales UP modestly (1 -> 1.18) while SIMULTANEOUSLY tightening tracking (+0.075em -> -0.028em)
 *   and splitting left/right by ~50% of each span's width.
 * - Backdrop settles from 1.12 -> 1.0, duotone overlay rises 0 -> 0.14, and two accent dots
 *   travel from the center toward opposite corners.
 */
export function computePortalHeroState(
  rawProgress: number,
  prefersReducedMotion = false
): PortalHeroFrameState {
  if (prefersReducedMotion) {
    return {
      progress: 1,
      openProgress: 1,
      panelLeftXPercent: -108,
      panelRightXPercent: 108,
      titleScale: 1.14,
      titleLetterSpacingEm: -0.028,
      titleLeftXPercent: -52,
      titleRightXPercent: 52,
      titleOpacity: 0,
      backdropScale: 1,
      duotoneOpacity: 0.12,
      dotAmberXPercent: -44,
      dotAmberYPercent: -40,
      dotGreenXPercent: 44,
      dotGreenYPercent: 40,
      stageOpacity: 1,
      stageScale: 1,
      isPortalOpen: true
    };
  }

  const progress = clamp01(rawProgress);
  // Portal completes opening by 65% of tall hero scroll so visitor has dwell room on revealed leader stage
  const openProgress = clamp01(progress / 0.65);

  const panelShift = lerp(0, 108, openProgress);
  const titleFadeProgress = clamp01((openProgress - 0.56) / 0.36);

  return {
    progress,
    openProgress,
    panelLeftXPercent: panelShift === 0 ? 0 : -panelShift,
    panelRightXPercent: panelShift,
    titleScale: lerp(1, 1.18, openProgress),
    titleLetterSpacingEm: lerp(0.075, -0.028, openProgress),
    titleLeftXPercent: lerp(0, -52, openProgress),
    titleRightXPercent: lerp(0, 52, openProgress),
    titleOpacity: lerp(1, 0, titleFadeProgress),
    backdropScale: lerp(1.12, 1.0, openProgress),
    duotoneOpacity: lerp(0, 0.14, openProgress),
    dotAmberXPercent: lerp(0, -44, openProgress),
    dotAmberYPercent: lerp(0, -40, openProgress),
    dotGreenXPercent: lerp(0, 44, openProgress),
    dotGreenYPercent: lerp(0, 40, openProgress),
    stageOpacity: lerp(0.18, 1, clamp01(openProgress / 0.72)),
    stageScale: lerp(0.96, 1, openProgress),
    isPortalOpen: openProgress >= 0.45
  };
}

/**
 * Exact 6-leader sequence for the Hero Portal Stage:
 * 1. Narendra Modi -> 2. Amit Shah -> 3. Yogi Adityanath ->
 * 4. Dr. Hemant Vishnu Savara -> 5. Shri Rajan Balkrishna Naik -> 6. Adv. Sneha Dube Pandit
 */
export const PORTAL_HERO_LEADERS: PortalHeroLeaderSlide[] = [
  {
    id: 'narendra-modi',
    indexLabel: '01',
    firstName: { mr: 'नरेंद्र', en: 'NARENDRA', hi: 'नरेंद्र' },
    lastName: { mr: 'मोदी', en: 'MODI', hi: 'मोदी' },
    fullName: { mr: 'नरेंद्र मोदी', en: 'Narendra Modi', hi: 'नरेंद्र मोदी' },
    roleBadge: {
      mr: 'भारताचे पंतप्रधान',
      en: 'Prime Minister of India',
      hi: 'भारत के प्रधानमंत्री'
    },
    jurisdiction: {
      mr: '१८ वी लोकसभा · राष्ट्रीय नेतृत्व',
      en: '18th Lok Sabha · National Leadership',
      hi: '18वीं लोकसभा · राष्ट्रीय नेतृत्व'
    },
    aboutLines: [
      {
        mr: 'भारताचे पंतप्रधान आणि वाराणसीचे खासदार (जून २०२४ पासून सलग तिसरा कार्यकाळ).',
        en: 'Prime Minister of India and MP from Varanasi, serving a third consecutive term since June 2024.',
        hi: 'भारत के प्रधानमंत्री और वाराणसी से सांसद, जून 2024 से लगातार तीसरे कार्यकाल का नेतृत्व।'
      },
      {
        mr: 'राष्ट्रीय पायाभूत सुविधा, कल्याणकारी योजना आणि अंत्योदय धोरणांद्वारे पालघर व महाराष्ट्रातील विकास प्रकल्पांना दिशा.',
        en: 'Guiding national rail, highway, housing, and healthcare programmes that directly support Palghar and Vasai–Virar.',
        hi: 'राष्ट्रीय रेल, राजमार्ग, आवास और स्वास्थ्य योजनाओं के माध्यम से पालघर एवं वसई–विरार के विकास को गति।'
      }
    ],
    portraitSrc: '/images/leaders/modi_ji.png',
    focalPoint: '50% 14%',
    routeTarget: 'leadership',
    routeSubTab: 'narendra-modi'
  },
  {
    id: 'amit-shah',
    indexLabel: '02',
    firstName: { mr: 'अमित', en: 'AMIT', hi: 'अमित' },
    lastName: { mr: 'शाह', en: 'SHAH', hi: 'शाह' },
    fullName: { mr: 'अमित शाह', en: 'Amit Shah', hi: 'अमित शाह' },
    roleBadge: {
      mr: 'केंद्रीय गृह व सहकार मंत्री',
      en: 'Union Home & Cooperation Minister',
      hi: 'केंद्रीय गृह एवं सहकारिता मंत्री'
    },
    jurisdiction: {
      mr: 'भारत सरकार · गांधीनगर खासदार',
      en: 'Government of India · MP Gandhinagar',
      hi: 'भारत सरकार · सांसद गांधीनगर'
    },
    aboutLines: [
      {
        mr: 'भारताचे केंद्रीय गृहमंत्री व सहकार मंत्री आणि भारतीय जनता पक्षाचे माजी राष्ट्रीय अध्यक्ष.',
        en: 'Union Minister of Home Affairs and Cooperation, MP from Gandhinagar, and former BJP National President.',
        hi: 'भारत के केंद्रीय गृह एवं सहकारिता मंत्री, गांधीनगर से सांसद तथा भाजपा के पूर्व राष्ट्रीय अध्यक्ष।'
      },
      {
        mr: 'बूथ-स्तरीय संघटनात्मक विस्तार आणि अंतर्गत सुरक्षा व सहकार क्षेत्रातील सुधारणांचे शिल्पकार.',
        en: 'Architect of grassroots booth-level organisation across India alongside national internal security and cooperative reforms.',
        hi: 'देशभर में बूथ-स्तरीय संगठन विस्तार एवं आंतरिक सुरक्षा व सहकारिता सुधारों के प्रमुख नेतृत्वकर्ता।'
      }
    ],
    portraitSrc: '/images/leaders/amit_shah.png',
    focalPoint: '50% 14%',
    routeTarget: 'leadership',
    routeSubTab: 'amit-shah'
  },
  {
    id: 'yogi-adityanath',
    indexLabel: '03',
    firstName: { mr: 'योगी', en: 'YOGI', hi: 'योगी' },
    lastName: { mr: 'आदित्यनाथ', en: 'ADITYANATH', hi: 'आदित्यनाथ' },
    fullName: { mr: 'योगी आदित्यनाथ', en: 'Yogi Adityanath', hi: 'योगी आदित्यनाथ' },
    roleBadge: {
      mr: 'उत्तर प्रदेशचे मुख्यमंत्री',
      en: 'Chief Minister of Uttar Pradesh',
      hi: 'उत्तर प्रदेश के मुख्यमंत्री'
    },
    jurisdiction: {
      mr: 'भाजप वरिष्ठ राष्ट्रीय नेतृत्व',
      en: 'Senior BJP National Leadership',
      hi: 'भाजपा वरिष्ठ राष्ट्रीय नेतृत्व'
    },
    aboutLines: [
      {
        mr: 'उत्तर प्रदेश राज्याचे मुख्यमंत्री आणि भारतीय जनता पक्षाचे प्रमुख राष्ट्रीय नेते.',
        en: 'Chief Minister of Uttar Pradesh and senior Bharatiya Janata Party leader recognised for decisive governance.',
        hi: 'उत्तर प्रदेश के मुख्यमंत्री और भारतीय जनता पार्टी के वरिष्ठ राष्ट्रीय नेता।'
      },
      {
        mr: 'कायदा-सुव्यवस्था, पायाभूत विकास आणि सांस्कृतिक वारसा संवर्धनासाठी राष्ट्रीय स्तरावर ओळखले जाणारे नेतृत्व.',
        en: 'Advocating strong law-and-order administration, expressway infrastructure, and cultural heritage renewal across India.',
        hi: 'सुदृढ़ कानून-व्यवस्था, एक्सप्रेसवे अवसंरचना और सांस्कृतिक विरासत संरक्षण के लिए राष्ट्रीय स्तर पर प्रमुख भूमिका।'
      }
    ],
    portraitSrc: '/images/leaders/yogi_adityanath.png',
    focalPoint: '50% 12%',
    routeTarget: 'leadership'
  },
  {
    id: 'hemant-savara',
    indexLabel: '04',
    firstName: { mr: 'डॉ. हेमंत', en: 'DR. HEMANT', hi: 'डॉ. हेमंत' },
    lastName: { mr: 'सावरा', en: 'SAVARA', hi: 'सावरा' },
    fullName: {
      mr: 'डॉ. हेमंत विष्णू सावरा',
      en: 'Dr. Hemant Vishnu Savara',
      hi: 'डॉ. हेमंत विष्णु सावरा'
    },
    roleBadge: {
      mr: 'खासदार (१८ वी लोकसभा)',
      en: 'Member of Parliament (MP)',
      hi: 'सांसद (18वीं लोकसभा)'
    },
    jurisdiction: {
      mr: '२२-पालघर (अ.ज.) लोकसभा मतदारसंघ',
      en: '22-Palghar (ST) Lok Sabha Constituency',
      hi: '22-पालघर (अ.ज.) लोकसभा क्षेत्र'
    },
    aboutLines: [
      {
        mr: 'जून २०२४ मध्ये २२-पालघर (अ.ज.) लोकसभा मतदारसंघातून भाजप खासदार म्हणून निवडून आले.',
        en: 'Elected in June 2024 to represent 22-Palghar (ST) in the 18th Lok Sabha across all six Palghar Assembly segments.',
        hi: 'जून 2024 में 22-पालघर (अ.ज.) से 18वीं लोकसभा के सांसद निर्वाचित, जिले की सभी छह विधानसभा सीटों का प्रतिनिधित्व।'
      },
      {
        mr: 'उपनगरी रेल्वे विस्तार, राष्ट्रीय महामार्ग, किनारपट्टी विकास आणि आरोग्य सुविधांसाठी केंद्र शासनाकडे सातत्यपूर्ण पाठपुरावा.',
        en: 'Coordinating Western Railway expansion, highway connectivity, coastal infrastructure, and healthcare proposals with Union ministries.',
        hi: 'उपनगरीय रेल विस्तार, राजमार्ग संपर्क, तटीय विकास और स्वास्थ्य सुविधाओं के लिए केंद्र सरकार से निरंतर समन्वय।'
      }
    ],
    portraitSrc: '/images/leaders/hemant_savara.png',
    focalPoint: '50% 12%',
    routeTarget: 'leadership',
    routeSubTab: 'hemant-savara'
  },
  {
    id: 'rajan-naik',
    indexLabel: '05',
    firstName: { mr: 'राजन', en: 'RAJAN', hi: 'राजन' },
    lastName: { mr: 'नाईक', en: 'NAIK', hi: 'नाईक' },
    fullName: {
      mr: 'श्री राजन बाळकृष्ण नाईक',
      en: 'Shri Rajan Balkrishna Naik',
      hi: 'श्री राजन बालकृष्ण नाईक'
    },
    roleBadge: {
      mr: 'विधानसभा सदस्य (आमदार)',
      en: 'Member of Legislative Assembly (MLA)',
      hi: 'विधायक (विधानसभा सदस्य)'
    },
    jurisdiction: {
      mr: '१३२-नालासोपारा विधानसभा मतदारसंघ',
      en: '132-Nalasopara Assembly Constituency',
      hi: '132-नालासोपारा विधानसभा क्षेत्र'
    },
    aboutLines: [
      {
        mr: 'नोव्हेंबर २०२४ च्या महाराष्ट्र विधानसभा निवडणुकीत १३२-नालासोपारा मतदारसंघातून भाजप आमदार म्हणून विजयी.',
        en: 'Elected MLA for 132-Nalasopara in November 2024, representing Nalasopara East & West, Achole, Tulinj, and South Virar.',
        hi: 'नवंबर 2024 में 132-नालासोपारा से विधायक निर्वाचित — नालासोपारा पूर्व-पश्चिम, आचोले, तुलिंज एवं दक्षिण विरार का प्रतिनिधित्व।'
      },
      {
        mr: 'नागरी पाणीपुरवठा वितरण, पावसाळी निचरा, रस्ते दुरुस्ती आणि जनसंपर्क समस्या निवारणावर सक्रिय कामकाज.',
        en: 'Focused on municipal water distribution pressure, stormwater drainage, civic road restoration, and daily resident grievance desks.',
        hi: 'पेयजल वितरण सुधार, वर्षा जल निकासी, शहरी सड़क पुनर्निर्माण और नियमित जनसंपर्क समाधान पर सक्रिय कार्य।'
      }
    ],
    portraitSrc: '/images/leaders/rajan_naik.png',
    focalPoint: '50% 14%',
    routeTarget: 'leadership',
    routeSubTab: 'rajan-naik'
  },
  {
    id: 'sneha-dube-pandit',
    indexLabel: '06',
    firstName: { mr: 'अ‍ॅड. स्नेहा', en: 'ADV. SNEHA', hi: 'एड. स्नेहा' },
    lastName: { mr: 'दुबे पंडित', en: 'DUBE PANDIT', hi: 'दुबे पंडित' },
    fullName: {
      mr: 'अ‍ॅड. स्नेहा दुबे पंडित',
      en: 'Adv. Sneha Dube Pandit',
      hi: 'एड. स्नेहा दुबे पंडित'
    },
    roleBadge: {
      mr: 'विधानसभा सदस्य (आमदार)',
      en: 'Member of Legislative Assembly (MLA)',
      hi: 'विधायक (विधानसभा सदस्य)'
    },
    jurisdiction: {
      mr: '१३३-वसई विधानसभा मतदारसंघ',
      en: '133-Vasai Assembly Constituency',
      hi: '133-वसई विधानसभा क्षेत्र'
    },
    aboutLines: [
      {
        mr: 'नोव्हेंबर २०२४ मध्ये १३३-वसई विधानसभा मतदारसंघातून भाजप आमदार म्हणून निवडून आल्या.',
        en: 'Elected MLA for 133-Vasai in November 2024, representing Vasai East & West, Naigaon, Manikpur, Waliv, and Evershine City.',
        hi: 'नवंबर 2024 में 133-वसई से विधायक निर्वाचित — वसई पूर्व-पश्चिम, नायगांव, माणिकपुर, वालीव एवं एवरशाइन सिटी का प्रतिनिधित्व।'
      },
      {
        mr: 'वसई पश्चिम जनसंपर्क कार्यालयाद्वारे शासकीय योजना मार्गदर्शन, वाहतूक सुधारणा आणि नागरी विकासकामांचा नियमित पाठपुरावा.',
        en: 'Leading constituency citizen-assistance desks at Vasai West Jansampark Karyalay alongside civic road and scheme outreach.',
        hi: 'वसई पश्चिम जनसंपर्क कार्यालय के माध्यम से सरकारी योजना सहायता, यातायात सुधार और नागरिक विकास कार्यों का संचालन।'
      }
    ],
    portraitSrc: '/images/leaders/sneha_dube_pandit.png',
    focalPoint: '50% 10%',
    routeTarget: 'leadership',
    routeSubTab: 'sneha-dube-pandit'
  }
];

/**
 * Exact Section 2 Leadership Roster Hierarchy requested by user:
 * National Party Leadership: 1. Narendra Modi -> 2. Amit Shah -> 3. Nitin Nabin
 * MP & MLAs: 4. Dr. Hemant Vishnu Savara -> 5. Shri Rajan Balkrishna Naik -> 6. Adv. Sneha Dube Pandit
 */
export const SECTION_2_PARTY_LEADERS: PartyLeadershipRosterItem[] = [
  {
    id: 'narendra-modi',
    group: 'national',
    orderNumber: '01',
    name: { mr: 'नरेंद्र मोदी', en: 'Narendra Modi', hi: 'नरेंद्र मोदी' },
    position: {
      mr: 'भारताचे पंतप्रधान',
      en: 'Prime Minister of India',
      hi: 'भारत के प्रधानमंत्री'
    },
    jurisdiction: {
      mr: 'भारत सरकार · वाराणसी लोकसभा',
      en: 'Government of India · Varanasi Lok Sabha',
      hi: 'भारत सरकार · वाराणसी लोकसभा'
    },
    countOrTerm: { mr: 'तिसरा कार्यकाळ · २०२४', en: '3RD TERM · 2024', hi: 'तृतीय कार्यकाल · 2024' },
    portraitSrc: '/images/leaders/modi_ji.png',
    focalPoint: '50% 16%',
    routeTarget: 'leadership',
    routeSubTab: 'narendra-modi'
  },
  {
    id: 'amit-shah',
    group: 'national',
    orderNumber: '02',
    name: { mr: 'अमित शाह', en: 'Amit Shah', hi: 'अमित शाह' },
    position: {
      mr: 'केंद्रीय गृह व सहकार मंत्री',
      en: 'Union Home Minister & Minister of Cooperation',
      hi: 'केंद्रीय गृह एवं सहकारिता मंत्री'
    },
    jurisdiction: {
      mr: 'भारत सरकार · गांधीनगर लोकसभा',
      en: 'Government of India · Gandhinagar Lok Sabha',
      hi: 'भारत सरकार · गांधीनगर लोकसभा'
    },
    countOrTerm: { mr: 'केंद्रीय मंत्रिमंडळ', en: 'UNION CABINET', hi: 'केंद्रीय मंत्रिमंडल' },
    portraitSrc: '/images/leaders/amit_shah.png',
    focalPoint: '50% 16%',
    routeTarget: 'leadership',
    routeSubTab: 'amit-shah'
  },
  {
    id: 'nitin-nabin',
    group: 'national',
    orderNumber: '03',
    name: { mr: 'नितीन नवीन', en: 'Nitin Nabin', hi: 'नितिन नबीन' },
    position: {
      mr: 'भाजप राष्ट्रीय अध्यक्ष',
      en: 'BJP National President',
      hi: 'भाजपा राष्ट्रीय अध्यक्ष'
    },
    jurisdiction: {
      mr: 'भारतीय जनता पक्ष · राष्ट्रीय संघटना',
      en: 'Bharatiya Janata Party · National Organisation',
      hi: 'भारतीय जनता पार्टी · राष्ट्रीय संगठन'
    },
    countOrTerm: { mr: 'जानेवारी २०२६ नोंद', en: 'JAN 2026 RECORD', hi: 'जनवरी 2026 अभिलेख' },
    portraitSrc: '/images/leaders/nitin_nabin.png',
    focalPoint: '50% 16%',
    verificationNote: {
      mr: 'अधिकृत नोंदीनुसार · bjp.org वर अद्यतनित तपशील पहा',
      en: 'Seed record dated Jan 2026 · verify current office listing on bjp.org',
      hi: 'जनवरी 2026 अभिलेख · bjp.org पर अद्यतन स्थिति देखें'
    },
    routeTarget: 'leadership',
    routeSubTab: 'nitin-nabin'
  },
  {
    id: 'hemant-savara',
    group: 'elected',
    orderNumber: '04',
    name: {
      mr: 'डॉ. हेमंत विष्णू सावरा',
      en: 'Dr. Hemant Vishnu Savara',
      hi: 'डॉ. हेमंत विष्णु सावरा'
    },
    position: {
      mr: 'खासदार (MP) · १८ वी लोकसभा',
      en: 'Member of Parliament (MP) · 18th Lok Sabha',
      hi: 'सांसद (MP) · 18वीं लोकसभा'
    },
    jurisdiction: {
      mr: '२२-पालघर (अ.ज.) लोकसभा मतदारसंघ',
      en: '22-Palghar (ST) Parliamentary Constituency',
      hi: '22-पालघर (अ.ज.) संसदीय क्षेत्र'
    },
    countOrTerm: { mr: 'जून २०२४ · MP', en: 'ELECTED JUN 2024', hi: 'निर्वाचित जून 2024' },
    portraitSrc: '/images/leaders/hemant_savara.png',
    focalPoint: '50% 14%',
    routeTarget: 'leadership',
    routeSubTab: 'hemant-savara'
  },
  {
    id: 'rajan-naik',
    group: 'elected',
    orderNumber: '05',
    name: {
      mr: 'श्री राजन बाळकृष्ण नाईक',
      en: 'Shri Rajan Balkrishna Naik',
      hi: 'श्री राजन बालकृष्ण नाईक'
    },
    position: {
      mr: 'आमदार (MLA) · महाराष्ट्र विधानसभा',
      en: 'Member of Legislative Assembly (MLA)',
      hi: 'विधायक (MLA) · महाराष्ट्र विधानसभा'
    },
    jurisdiction: {
      mr: '१३२-नालासोपारा विधानसभा मतदारसंघ',
      en: '132-Nalasopara Assembly Constituency',
      hi: '132-नालासोपारा विधानसभा क्षेत्र'
    },
    countOrTerm: { mr: 'नोव्हें २०२४ · MLA', en: 'ELECTED NOV 2024', hi: 'निर्वाचित नव. 2024' },
    portraitSrc: '/images/leaders/rajan_naik.png',
    focalPoint: '50% 16%',
    routeTarget: 'leadership',
    routeSubTab: 'rajan-naik'
  },
  {
    id: 'sneha-dube-pandit',
    group: 'elected',
    orderNumber: '06',
    name: {
      mr: 'अ‍ॅड. स्नेहा दुबे पंडित',
      en: 'Adv. Sneha Dube Pandit',
      hi: 'एड. स्नेहा दुबे पंडित'
    },
    position: {
      mr: 'आमदार (MLA) · महाराष्ट्र विधानसभा',
      en: 'Member of Legislative Assembly (MLA)',
      hi: 'विधायक (MLA) · महाराष्ट्र विधानसभा'
    },
    jurisdiction: {
      mr: '१३३-वसई विधानसभा मतदारसंघ',
      en: '133-Vasai Assembly Constituency',
      hi: '133-वसई विधानसभा क्षेत्र'
    },
    countOrTerm: { mr: 'नोव्हें २०२४ · MLA', en: 'ELECTED NOV 2024', hi: 'निर्वाचित नव. 2024' },
    portraitSrc: '/images/leaders/sneha_dube_pandit.png',
    focalPoint: '50% 12%',
    routeTarget: 'leadership',
    routeSubTab: 'sneha-dube-pandit'
  }
];

export function localizePortalText(text: LocalizedText, lang: Lang): string {
  return text[lang] || text.en;
}
