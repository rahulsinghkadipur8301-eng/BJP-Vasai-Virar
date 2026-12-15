import {
  type FutureProposalItem,
  type JansamparkOfficeRecord,
  type Lang,
  type LocalizedText,
  type MediaItemRecord,
  type NewsArticleRecord,
  type OfficeVerificationStatus,
  type OfficeZone,
  type ProjectStatus,
  type RouteId
} from '../data/dossier/types';

export const VALID_ROUTES: RouteId[] = [
  'home',
  'about',
  'leadership',
  'organisation',
  'jansampark-karyalay',
  'work',
  'national-milestones',
  'development',
  'vision',
  'elections',
  'news',
  'media',
  'publications',
  'explore',
  'contact',
  'membership',
  'ops',
  'event'
];

export const HOME_SECTION_IDS = [
  'home-hero',
  'home-national-leadership',
  'home-leadership',
  'home-offices',
  'home-elections',
  'home-national-milestones',
  'home-development',
  'home-schemes',
  'home-national-schemes',
  'home-maharashtra-schemes',
  'home-news',
  'home-membership',
  'home-contacts',
  'home-about',
  'home-videos',
  'home-organisation',
  'home-history',
  'home-work',
  'home-vision',
  'nagarsevak-roster',
  'bva-membership',
  'home-explore'
] as const;

export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

export interface ParsedRoute {
  route: RouteId;
  subTab?: string;
  sectionId?: HomeSectionId;
}

export interface NavigationHistoryEntry {
  route: RouteId;
  subTab?: string;
  returnSectionId?: string;
  scrollY?: number;
}

export const HOME_SECTION_LABELS: Record<HomeSectionId, LocalizedText> = {
  'home-hero': { mr: 'मुख्यपृष्ठ', en: 'Home', hi: 'मुख्य पृष्ठ' },
  'home-national-leadership': {
    mr: 'राष्ट्रीय व राज्य नेतृत्व',
    en: 'National & State Leadership',
    hi: 'राष्ट्रीय एवं राज्य नेतृत्व'
  },
  'home-leadership': { mr: 'आमचे नेतृत्व', en: 'Leadership', hi: 'नेतृत्व' },
  'home-offices': { mr: 'जनसंपर्क कार्यालय', en: 'Jansampark Karyalay', hi: 'जनसंपर्क कार्यालय' },
  'home-elections': { mr: 'निवडणुका व नगरसेवक', en: 'Election Results', hi: 'चुनाव परिणाम' },
  'home-national-milestones': {
    mr: '२०१४ पासूनचे राष्ट्रीय टप्पे',
    en: 'National Milestones Since 2014',
    hi: '2014 से राष्ट्रीय मील के पत्थर'
  },
  'home-development': { mr: 'वसई–विरार विकास कामे', en: 'Development Work', hi: 'विकास कार्य' },
  'home-schemes': { mr: 'शासकीय योजना', en: 'Government Schemes', hi: 'सरकारी योजनाएँ' },
  'home-national-schemes': {
    mr: 'राष्ट्रीय शासकीय योजना',
    en: 'National Government Schemes',
    hi: 'राष्ट्रीय सरकारी योजनाएँ'
  },
  'home-maharashtra-schemes': {
    mr: 'महाराष्ट्र शासकीय योजना',
    en: 'Maharashtra Government Schemes',
    hi: 'महाराष्ट्र सरकारी योजनाएँ'
  },
  'home-news': { mr: 'बातम्या, कार्यक्रम व माध्यम', en: 'News, Events & Media', hi: 'समाचार, कार्यक्रम एवं मीडिया' },
  'home-membership': { mr: 'डिजिटल सदस्यत्व', en: 'Digital Membership', hi: 'डिजिटल सदस्यता' },
  'home-contacts': { mr: 'नागरी हेल्पलाइन व संपर्क', en: 'Civic Helplines & Contacts', hi: 'नागरिक हेल्पलाइन एवं संपर्क' },
  'home-about': { mr: 'भाजप परिचय व कमळ', en: 'About BJP & Lotus', hi: 'भाजपा परिचय एवं कमल' },
  'home-videos': { mr: 'जनमाहिती चित्रफिती', en: 'Public Media Gallery', hi: 'जनसूचना वीडियो गैलरी' },
  'home-organisation': { mr: 'जिल्हा संघटना', en: 'District Organisation', hi: 'जिला संगठन' },
  'home-history': { mr: 'ऐतिहासिक प्रवास', en: 'Historical Milestones', hi: 'ऐतिहासिक यात्रा' },
  'home-work': { mr: 'केंद्र व राज्य योजना', en: 'Government Schemes', hi: 'केंद्र एवं राज्य योजनाएँ' },
  'home-vision': { mr: 'विकास दृष्टीकोन व संकल्प', en: 'Civic Vision & Priorities', hi: 'विकास दृष्टिकोण एवं प्राथमिकताएँ' },
  'nagarsevak-roster': { mr: '४३ भाजप नगरसेवक', en: '43 BJP Corporators', hi: '43 भाजपा नगरसेवक' },
  'bva-membership': { mr: 'स्थानिक सदस्यत्व ओळखपत्र', en: 'Local Membership Card', hi: 'स्थानीय सदस्यता कार्ड' },
  'home-explore': { mr: 'वसई–विरार व पालघर नकाशा', en: 'Explore Vasai–Virar & Palghar', hi: 'वसई–विरार व पालघर मानचित्र' }
};

export function isHomeSectionId(val: string | undefined): val is HomeSectionId {
  return Boolean(val && (HOME_SECTION_IDS as readonly string[]).includes(val));
}

/**
 * Parses URL hash like "#development/surya-water-supply", "#home-work", or path "/membership"
 * into a strongly typed RouteId + optional subTab + optional Homepage sectionId.
 */
export function parseRouteFromHash(hash: string): ParsedRoute {
  const withoutQuery = hash.split('?')[0] || '';
  const cleaned = withoutQuery.replace(/^#\/?/, '').trim();
  if (!cleaned) return { route: 'home' };
  const segments = cleaned.split('/');
  const rawRoute = segments[0] || '';
  const rawSub = segments[1];
  const opsRestPath = segments.length > 1 ? segments.slice(1).join('/') : undefined;
  const normalized = rawRoute.toLowerCase();

  // Direct homepage section deep-links (e.g. #home-leadership, #home-schemes, #bva-membership)
  if (isHomeSectionId(normalized)) {
    if (normalized === 'bva-membership') {
      return { route: 'membership', subTab: rawSub || undefined };
    }
    return { route: 'home', sectionId: normalized };
  }

  // Friendly leader & topic direct aliases
  const leaderAliases: Record<string, string> = {
    'narendra-modi': 'narendra-modi',
    'amit-shah': 'amit-shah',
    'devendra-fadnavis': 'devendra-fadnavis',
    'hemant-savara': 'hemant-savara',
    'sneha-dube-pandit': 'sneha-dube-pandit',
    'rajan-naik': 'rajan-naik',
    'pradnya-patil': 'pradnya-patil',
    'bharat-rajput': 'bharat-rajput',
    'harishchandra-bhoye': 'harishchandra-bhoye'
  };
  if (leaderAliases[normalized]) {
    return { route: 'leadership', subTab: rawSub || leaderAliases[normalized] };
  }

  const workAliases: Record<string, string> = {
    sports: 'sports',
    'kala-krida': 'sports',
    education: 'education',
    schemes: 'schemes'
  };
  if (workAliases[normalized]) {
    return { route: 'work', subTab: rawSub || workAliases[normalized] };
  }

  // Map friendly & legacy paths gracefully
  const aliasMap: Record<string, RouteId> = {
    history: 'about',
    journey: 'about',
    constituencies: 'elections',
    corporators: 'elections',
    heritage: 'explore',
    'local-info': 'explore',
    'explore-vasai-virar': 'explore',
    tourism: 'explore',
    events: 'news',
    updates: 'news',
    legal: 'contact',
    offices: 'jansampark-karyalay',
    karyalay: 'jansampark-karyalay',
    jansampark: 'jansampark-karyalay',
    surya: 'development',
    'our-work': 'development',
    'our-leaders': 'leadership',
    'membership-card': 'membership',
    'member-card': 'membership',
    milestones: 'national-milestones',
    'national-work': 'national-milestones',
    operations: 'ops',
    'ops-centre': 'ops',
    'ops-center': 'ops',
    'operations-centre': 'ops',
    'operations-center': 'ops',
    admin: 'ops',
    'admin-panel': 'ops',
    adminpanel: 'ops',
    'admin-login': 'ops',
    staff: 'ops',
    'staff-portal': 'ops',
    dashboard: 'ops'
  };

  if (VALID_ROUTES.includes(normalized as RouteId)) {
    return {
      route: normalized as RouteId,
      subTab: normalized === 'ops' || normalized === 'event' ? opsRestPath : rawSub || undefined
    };
  }
  if (aliasMap[normalized]) {
    const mapped = aliasMap[normalized];
    return {
      route: mapped,
      subTab:
        mapped === 'ops' || mapped === 'event'
          ? opsRestPath
          : normalized === 'surya'
            ? rawSub || 'surya-water-supply'
            : normalized === 'corporators'
              ? rawSub || 'nagarsevaks'
              : rawSub || undefined
    };
  }
  return { route: 'home' };
}

/**
 * Resolves either direct pathnames (e.g. "/membership", "/jansampark-karyalay", "/explore-vasai-virar") or hash routes ("#elections").
 */
export function parseRouteFromLocation(pathname: string, hash: string): ParsedRoute {
  const cleanPath = pathname.replace(/^\/+|\/+$/g, '').trim();
  if (cleanPath && cleanPath !== 'index.html') {
    const fromPath = parseRouteFromHash(cleanPath);
    if (fromPath.route !== 'home' || !hash) {
      return fromPath;
    }
  }
  return parseRouteFromHash(hash);
}

export function buildHashFromRoute(
  route: RouteId,
  subTab?: string,
  sectionId?: string
): string {
  if (route === 'home' && sectionId && isHomeSectionId(sectionId) && sectionId !== 'home-hero') {
    return `/#${sectionId}`;
  }
  if (route === 'membership') {
    const cleanSub = (subTab || '').replace(/^\/+|\/+$/g, '');
    return cleanSub ? `/membership/${cleanSub}` : '/membership';
  }
  if (route === 'ops') {
    const cleanSub = (subTab || '').replace(/^\/+|\/+$/g, '');
    return cleanSub ? `/ops/${cleanSub}` : '/ops';
  }
  if (route === 'event') {
    const cleanSub = (subTab || '').replace(/^\/+|\/+$/g, '');
    return cleanSub ? `/event/${cleanSub}` : '/event';
  }
  if (route === 'national-milestones') {
    const cleanSub = (subTab || '').replace(/^\/+|\/+$/g, '');
    return cleanSub ? `/national-milestones/${cleanSub}` : '/national-milestones';
  }
  if (route === 'jansampark-karyalay') return '/jansampark-karyalay';
  if (route === 'explore' && !subTab) return '/explore-vasai-virar';
  if (route === 'home' && !subTab) return '/#home';
  return subTab ? `/#${route}/${subTab}` : `/#${route}`;
}

/**
 * Pure helper computing the exact history stack entry when navigating from a current view/section.
 */
export function createHistoryReturnEntry(params: {
  currentRoute: RouteId;
  currentSubTab?: string;
  originSectionId?: string;
  scrollY?: number;
}): NavigationHistoryEntry {
  return {
    route: params.currentRoute,
    subTab: params.currentSubTab,
    returnSectionId:
      params.currentRoute === 'home' && params.originSectionId
        ? params.originSectionId
        : undefined,
    scrollY: typeof params.scrollY === 'number' ? Math.max(0, Math.round(params.scrollY)) : undefined
  };
}

export type OfficeSortMode = 'zone' | 'az' | 'za';

/**
 * Pure, unit-tested filtering and sorting for BJP Vasai Virar Palghar regional contact & office records.
 */
export function filterAndSortOffices(
  offices: JansamparkOfficeRecord[],
  params: {
    query?: string;
    zone?: OfficeZone | 'all';
    verificationStatus?: OfficeVerificationStatus | 'all';
    sortBy?: OfficeSortMode;
    lang?: Lang;
  }
): JansamparkOfficeRecord[] {
  const lang = params.lang || 'mr';
  const filtered = offices.filter((office) => {
    if (params.zone && params.zone !== 'all' && office.zone !== params.zone) {
      return false;
    }
    if (
      params.verificationStatus &&
      params.verificationStatus !== 'all' &&
      office.verificationStatus !== params.verificationStatus
    ) {
      return false;
    }
    if (params.query && params.query.trim()) {
      const q = params.query.toLowerCase().trim();
      const hay = [
        office.name.mr,
        office.name.en,
        office.name.hi,
        office.locality.mr,
        office.locality.en,
        office.locality.hi,
        office.address.mr,
        office.address.en,
        office.address.hi,
        office.zone,
        office.zoneLabel.mr,
        office.zoneLabel.hi,
        office.pinCode,
        office.constituency
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (params.sortBy === 'az') {
    return [...filtered].sort((a, b) =>
      (a.name[lang] || a.name.en).localeCompare(b.name[lang] || a.name.en, lang === 'en' ? 'en' : 'mr')
    );
  }
  if (params.sortBy === 'za') {
    return [...filtered].sort((a, b) =>
      (b.name[lang] || b.name.en).localeCompare(a.name[lang] || a.name.en, lang === 'en' ? 'en' : 'mr')
    );
  }
  return filtered;
}

/**
 * Validates Surya Regional Water Supply Scheme MLD breakdown equals 403 MLD.
 */
export function validateSuryaAllocations(data: {
  totalMld: number;
  vvcmcMld: number;
  mbmcMld: number;
  enRouteVillagesMld: number;
}): { isBalanced: boolean; sumMld: number; differenceMld: number } {
  const sumMld = data.vvcmcMld + data.mbmcMld + data.enRouteVillagesMld;
  const differenceMld = data.totalMld - sumMld;
  return {
    isBalanced: differenceMld === 0,
    sumMld,
    differenceMld
  };
}

/**
 * Filters Newsroom articles by category, year, sourceType, and search query.
 */
export function filterDossierNews(
  items: NewsArticleRecord[],
  params: {
    category?: string;
    year?: number | 'all';
    sourceType?: string;
    query?: string;
  }
): NewsArticleRecord[] {
  return items.filter((item) => {
    if (params.category && params.category !== 'all' && item.category !== params.category) {
      return false;
    }
    if (params.year && params.year !== 'all' && item.year !== params.year) {
      return false;
    }
    if (params.sourceType && params.sourceType !== 'all' && item.sourceType !== params.sourceType) {
      return false;
    }
    if (params.query && params.query.trim()) {
      const q = params.query.toLowerCase().trim();
      const hay = [
        item.title.mr,
        item.title.en,
        item.title.hi,
        item.summary.mr,
        item.summary.en,
        item.summary.hi,
        item.publisher
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Filters Media gallery items by category, type, year, and person/query.
 */
export function filterDossierMedia(
  items: MediaItemRecord[],
  params: {
    category?: string;
    year?: string;
    query?: string;
  }
): MediaItemRecord[] {
  return items.filter((item) => {
    if (params.category && params.category !== 'all' && item.category !== params.category) {
      return false;
    }
    if (params.year && params.year !== 'all' && item.year !== params.year) {
      return false;
    }
    if (params.query && params.query.trim()) {
      const q = params.query.toLowerCase().trim();
      const hay = [
        item.title.mr,
        item.title.en,
        item.title.hi,
        item.person,
        item.location.en,
        item.event.en
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Filters Vision / Future Proposals by pillar and strict ProjectStatus.
 */
export function filterFutureProposals(
  items: FutureProposalItem[],
  params: {
    pillar?: string;
    status?: ProjectStatus | 'all';
  }
): FutureProposalItem[] {
  return items.filter((item) => {
    if (params.pillar && params.pillar !== 'all' && item.pillar !== params.pillar) {
      return false;
    }
    if (params.status && params.status !== 'all' && item.status !== params.status) {
      return false;
    }
    return true;
  });
}

/**
 * Computes seat-share percentage safely for election displays.
 */
export function computeSeatPercentage(seatsWon: number, totalSeats: number): number {
  if (totalSeats <= 0 || seatsWon < 0) return 0;
  return Number(((seatsWon / totalSeats) * 100).toFixed(1));
}

/**
 * Trilingual text lookup with deterministic fallback order.
 */
export function resolveLocalizedText(text: LocalizedText, lang: Lang): string {
  return text[lang] || text.en || text.mr || text.hi;
}
