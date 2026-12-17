import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowUp } from 'lucide-react';
import { useReducedMotion } from 'motion/react';

gsap.registerPlugin(ScrollTrigger);

import { ScrollProgress } from './components/ScrollProgress';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { AppErrorBoundary } from './components/common/AppErrorBoundary';
import { EditorialBackground } from './components/common/EditorialBackground';
import {
  JoinJourneyBottomSection,
  JoinJourneyWelcomeModal
} from './components/membership/JoinJourneyBanner';
import { HomeView } from './views/HomeView';
import { MembershipView } from './views/MembershipView';
import { Lang, RouteId } from './data/dossier/types';
import { lazyWithRetry } from './utils/lazyWithRetry';

const AboutHistoryView = lazyWithRetry(() =>
  import('./views/AboutHistoryView').then((m) => ({ default: m.AboutHistoryView }))
);
const LeadershipOrgView = lazyWithRetry(() =>
  import('./views/LeadershipOrgView').then((m) => ({ default: m.LeadershipOrgView }))
);
const WorkView = lazyWithRetry(() =>
  import('./views/WorkView').then((m) => ({ default: m.WorkView }))
);
const NationalMilestonesView = lazyWithRetry(() =>
  import('./views/NationalMilestonesView').then((m) => ({ default: m.NationalMilestonesView }))
);
const DevelopmentView = lazyWithRetry(() =>
  import('./views/DevelopmentView').then((m) => ({ default: m.DevelopmentView }))
);
const VisionView = lazyWithRetry(() =>
  import('./views/VisionView').then((m) => ({ default: m.VisionView }))
);
const ElectionsView = lazyWithRetry(() =>
  import('./views/ElectionsView').then((m) => ({ default: m.ElectionsView }))
);
const NewsMediaPubsView = lazyWithRetry(() =>
  import('./views/NewsMediaPubsView').then((m) => ({ default: m.NewsMediaPubsView }))
);
const ExploreRegionView = lazyWithRetry(() =>
  import('./views/ExploreRegionView').then((m) => ({ default: m.ExploreRegionView }))
);
const ContactView = lazyWithRetry(() =>
  import('./views/ContactView').then((m) => ({ default: m.ContactView }))
);
const JansamparkKaryalayView = lazyWithRetry(() =>
  import('./views/JansamparkKaryalayView').then((m) => ({ default: m.JansamparkKaryalayView }))
);
const OperationsCentreView = lazyWithRetry(() =>
  import('./views/OperationsCentreView').then((m) => ({ default: m.OperationsCentreView }))
);
const EventPortalView = lazyWithRetry(() => import('./views/EventPortalView'));

import {
  HOME_SECTION_LABELS,
  NavigationHistoryEntry,
  buildHashFromRoute,
  createHistoryReturnEntry,
  isHomeSectionId,
  parseRouteFromLocation
} from './utils/dossierRules';
import {
  HOME_SECTION_ANCHORS,
  detectActiveHomeSection,
  getHomeSectionIdForRoute
} from './utils/scrollSpyRules';
import { buildRouteTransitionKey } from './utils/motionRules';
import { useCinematicRouteAndScroll } from './hooks/useCinematicRouteAndScroll';

const ROUTE_TITLES: Record<RouteId, { mr: string; en: string; hi: string }> = {
  home: { mr: 'मुख्यपृष्ठ', en: 'Home', hi: 'मुखपृष्ठ' },
  about: { mr: 'भाजप परिचय व इतिहास', en: 'About BJP & History', hi: 'भाजपा परिचय एवं इतिहास' },
  leadership: { mr: 'आमचे नेतृत्व व नगरसेवक', en: 'Our Leaders & Corporators', hi: 'हमारे नेता एवं पार्षद' },
  organisation: { mr: 'जिल्हा संघटना रचना', en: 'District Organisation', hi: 'जिला संगठन संरचना' },
  'jansampark-karyalay': { mr: 'जनसंपर्क कार्यालये', en: 'Jansampark Offices', hi: 'जनसंपर्क कार्यालय' },
  work: { mr: 'शासकीय योजना व उपक्रम', en: 'Government Schemes', hi: 'सरकारी योजनाएँ' },
  'national-milestones': {
    mr: '२०१४ पासूनचे राष्ट्रीय टप्पे',
    en: 'National Milestones Since 2014',
    hi: '2014 से राष्ट्रीय मील के पत्थर'
  },
  development: { mr: 'आमचे कार्य व विकास प्रकल्प', en: 'Our Work & Projects', hi: 'हमारा कार्य एवं प्रकल्प' },
  vision: { mr: 'प्रादेशिक प्राधान्ये', en: 'Regional Priorities', hi: 'क्षेत्रीय प्राथमिकताएँ' },
  elections: { mr: 'निवडणुका व ४३ नगरसेवक', en: 'Elections & 43 Corporators', hi: 'चुनाव एवं 43 पार्षद' },
  news: { mr: 'बातम्या व अद्यतने', en: 'Updates & News', hi: 'अपडेट एवं समाचार' },
  media: { mr: 'माध्यम व चित्रफिती', en: 'Media & Videos', hi: 'मीडिया एवं वीडियो' },
  publications: { mr: 'अधिकृत संदर्भ स्रोत', en: 'Official Sources', hi: 'आधिकारिक स्रोत' },
  explore: { mr: 'वसई–विरार–पालघर नकाशा', en: 'Explore Region', hi: 'क्षेत्रीय मानचित्र' },
  contact: { mr: 'संपर्क व हेल्पलाइन', en: 'Contact & Helplines', hi: 'संपर्क एवं हेल्पलाइन' },
  membership: { mr: 'स्थानिक सदस्यत्व व ओळखपत्र', en: 'Local Membership Card', hi: 'स्थानीय सदस्यता कार्ड' },
  ops: { mr: 'संचालन केंद्र', en: 'Operations Centre', hi: 'संचालन केंद्र' },
  event: { mr: 'कार्यक्रम पोर्टल', en: 'Event Portal', hi: 'कार्यक्रम पोर्टल' }
};

const LANG_STORAGE_KEY = 'bjp_vvp_language_preference_v2';

export default function App() {
  const prefersReduced = Boolean(useReducedMotion());

  const [currentLang, setCurrentLang] = useState<Lang>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang');
      if (urlLang === 'mr' || urlLang === 'en' || urlLang === 'hi') return urlLang;
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'mr' || saved === 'hi') return saved;
    }
    return 'en';
  });

  const initialParsed =
    typeof window !== 'undefined'
      ? parseRouteFromLocation(window.location.pathname, window.location.hash)
      : { route: 'home' as RouteId };

  const [navState, setNavState] = useState<{ route: RouteId; subTab?: string }>({
    route: initialParsed.route,
    subTab: initialParsed.subTab
  });

  const [activeHomeSection, setActiveHomeSection] = useState<RouteId>('home');
  const pendingScrollSectionRef = useRef<string | null>(initialParsed.sectionId || null);
  const pendingScrollYRef = useRef<number | null>(null);

  const [routeHistory, setRouteHistory] = useState<NavigationHistoryEntry[]>([]);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.has('card') || params.get('noPopup') === '1') return false;
    if (
      initialParsed.route === 'ops' ||
      initialParsed.route === 'event' ||
      initialParsed.route === 'membership' ||
      initialParsed.route === 'national-milestones'
    ) {
      return false;
    }
    return true;
  });

  const mainRef = useRef<HTMLElement | null>(null);
  const routeTransitionKey = buildRouteTransitionKey(navState.route, navState.subTab);

  useCinematicRouteAndScroll(mainRef, routeTransitionKey);

  useEffect(() => {
    const onScrollTopCheck = () => setShowBackToTop(window.scrollY > 520);
    window.addEventListener('scroll', onScrollTopCheck, { passive: true });
    onScrollTopCheck();
    return () => window.removeEventListener('scroll', onScrollTopCheck);
  }, []);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    document.documentElement.lang = currentLang;
    if (navState.route !== 'ops' && navState.route !== 'event') {
      document.title =
        currentLang === 'mr'
          ? 'भाजप वसई–विरार, पालघर | भारतीय जनता पक्ष'
          : currentLang === 'hi'
          ? 'भाजपा वसई–विरार, पालघर | भारतीय जनता पार्टी'
          : 'BJP Vasai Virar Palghar | Bharatiya Janata Party';
    }
  }, [currentLang, navState.route]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.location.hash && (window.location.pathname === '/' || window.location.pathname === '')) {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, []);

  const scrollTopImmediate = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const scrollToElementById = useCallback((sectionId: string, immediate = false) => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = immediate || reduced ? 'auto' : 'smooth';

    if (sectionId === 'home-hero') {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const target = document.getElementById(sectionId);
    if (!target) return;
    const headerOffset = window.innerWidth < 640 ? 68 : 78;
    const align = (mode: ScrollBehavior) => {
      const el = document.getElementById(sectionId);
      if (!el) return;
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
      window.scrollTo({ top, behavior: mode });
    };
    align(behavior);
    if (behavior === 'smooth') {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el && Math.abs(el.getBoundingClientRect().top - headerOffset) > 24) {
          align('auto');
        }
      }, 520);
    }
  }, []);

  useEffect(() => {
    const syncRoute = (event?: PopStateEvent) => {
      const parsed = parseRouteFromLocation(window.location.pathname, window.location.hash);
      const stateData = (event?.state || window.history.state) as
        | { returnSectionId?: string; scrollY?: number }
        | null;

      if (parsed.route === 'home') {
        if (parsed.sectionId) {
          pendingScrollSectionRef.current = parsed.sectionId;
          pendingScrollYRef.current = null;
        } else if (stateData?.returnSectionId) {
          pendingScrollSectionRef.current = stateData.returnSectionId;
          pendingScrollYRef.current = stateData.scrollY ?? null;
        } else if (typeof stateData?.scrollY === 'number') {
          pendingScrollSectionRef.current = null;
          pendingScrollYRef.current = stateData.scrollY;
        } else {
          pendingScrollSectionRef.current = null;
          pendingScrollYRef.current = 0;
        }
      } else {
        pendingScrollSectionRef.current = null;
        pendingScrollYRef.current = 0;
      }

      setNavState({ route: parsed.route, subTab: parsed.subTab });
    };

    const onPopState = (e: PopStateEvent) => syncRoute(e);
    const onHashChange = () => syncRoute();

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  useEffect(() => {
    if (navState.route !== 'home') return;

    let rafId: number | null = null;
    const measureActiveSection = () => {
      rafId = null;
      const samples = HOME_SECTION_ANCHORS.map((anchor) => {
        const el = document.getElementById(anchor.sectionId);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return { route: anchor.route, top: rect.top, bottom: rect.bottom };
      }).filter((item): item is { route: RouteId; top: number; bottom: number } => Boolean(item));

      const nextSection = detectActiveHomeSection(samples, 220, window.scrollY);
      setActiveHomeSection((prev) => (prev === nextSection ? prev : nextSection));
    };

    const scheduleMeasure = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(measureActiveSection);
    };

    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    scheduleMeasure();

    const refreshTimer = window.setTimeout(scheduleMeasure, 180);

    return () => {
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
      window.clearTimeout(refreshTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [navState.route]);

  useEffect(() => {
    if (navState.route === 'home') {
      const targetSection = pendingScrollSectionRef.current;
      const targetScrollY = pendingScrollYRef.current;
      if (targetSection || targetScrollY !== null) {
        pendingScrollSectionRef.current = null;
        pendingScrollYRef.current = null;
        const timer = window.setTimeout(() => {
          if (targetSection && document.getElementById(targetSection)) {
            scrollToElementById(targetSection, false);
          } else if (typeof targetScrollY === 'number') {
            window.scrollTo({ top: targetScrollY, behavior: 'instant' as ScrollBehavior });
          }
        }, 90);
        return () => window.clearTimeout(timer);
      }
    }
  }, [navState.route, scrollToElementById]);

  const handleSelectLang = (lang: Lang) => {
    setCurrentLang(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  };

  const handleNavigate = useCallback(
    (route: RouteId, subTab?: string, originSectionId?: string) => {
      const currentScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
      const inferredSectionId =
        navState.route === 'home'
          ? originSectionId || getHomeSectionIdForRoute(activeHomeSection) || 'home-hero'
          : undefined;

      if (typeof window !== 'undefined' && navState.route === 'home') {
        const currentUrl = buildHashFromRoute('home', undefined, inferredSectionId);
        window.history.replaceState(
          { returnSectionId: inferredSectionId, scrollY: currentScrollY },
          '',
          currentUrl
        );
      }

      const historyEntry = createHistoryReturnEntry({
        currentRoute: navState.route,
        currentSubTab: navState.subTab,
        originSectionId: inferredSectionId,
        scrollY: currentScrollY
      });

      if (navState.route !== route || navState.subTab !== subTab) {
        setRouteHistory((hist) => [...hist.slice(-15), historyEntry]);
      }

      setNavState({ route, subTab });

      const nextUrl = buildHashFromRoute(route, subTab);
      const currentUrl = `${window.location.pathname}${window.location.hash}`;
      if (currentUrl !== nextUrl) {
        window.history.pushState({ route, subTab }, '', nextUrl);
      }
      scrollTopImmediate();
    },
    [navState.route, navState.subTab, activeHomeSection, scrollTopImmediate]
  );

  const handleJumpHomeSection = useCallback(
    (route: RouteId) => {
      const sectionId = getHomeSectionIdForRoute(route);
      if (!sectionId) {
        handleNavigate(route);
        return;
      }

      setActiveHomeSection(route);
      const sectionUrl = buildHashFromRoute('home', undefined, sectionId);

      if (navState.route === 'home') {
        window.history.replaceState({ returnSectionId: sectionId }, '', sectionUrl);
        scrollToElementById(sectionId, false);
      } else {
        const historyEntry = createHistoryReturnEntry({
          currentRoute: navState.route,
          currentSubTab: navState.subTab
        });
        setRouteHistory((hist) => [...hist.slice(-15), historyEntry]);
        pendingScrollSectionRef.current = sectionId;
        pendingScrollYRef.current = null;
        setNavState({ route: 'home' });
        window.history.pushState({ returnSectionId: sectionId }, '', sectionUrl);
      }
    },
    [navState.route, navState.subTab, handleNavigate, scrollToElementById]
  );

  const handleJumpToNagarsevakRoster = useCallback(() => {
    if (navState.route === 'home' && document.getElementById('home-elections')) {
      scrollToElementById('home-elections', false);
    } else {
      handleNavigate('elections', 'nagarsevaks');
    }
  }, [navState.route, scrollToElementById, handleNavigate]);

  const handleGoBack = useCallback(() => {
    const fallbackSection = getHomeSectionIdForRoute(navState.route) || 'home-hero';
    const previous: NavigationHistoryEntry =
      routeHistory.length > 0
        ? routeHistory[routeHistory.length - 1]
        : { route: 'home', returnSectionId: fallbackSection };

    setRouteHistory((hist) => hist.slice(0, -1));

    if (previous.route === 'home') {
      const targetSection = previous.returnSectionId || fallbackSection;
      pendingScrollSectionRef.current = targetSection;
      pendingScrollYRef.current = previous.scrollY ?? null;
      setNavState({ route: 'home' });
      const prevUrl = buildHashFromRoute('home', undefined, targetSection);
      window.history.replaceState(
        { returnSectionId: targetSection, scrollY: previous.scrollY },
        '',
        prevUrl
      );
    } else {
      pendingScrollSectionRef.current = null;
      pendingScrollYRef.current = previous.scrollY ?? 0;
      setNavState({ route: previous.route, subTab: previous.subTab });
      const prevUrl = buildHashFromRoute(previous.route, previous.subTab);
      window.history.replaceState({ route: previous.route, subTab: previous.subTab }, '', prevUrl);
      scrollTopImmediate();
    }
  }, [navState.route, routeHistory, scrollTopImmediate]);

  const fallbackSectionId = getHomeSectionIdForRoute(navState.route);
  const previousRouteEntry: NavigationHistoryEntry =
    routeHistory.length > 0
      ? routeHistory[routeHistory.length - 1]
      : { route: 'home', returnSectionId: fallbackSectionId || undefined };

  const previousRouteLabel =
    routeHistory.length === 0
      ? ROUTE_TITLES.home[currentLang]
      : previousRouteEntry.route === 'home' && isHomeSectionId(previousRouteEntry.returnSectionId)
      ? HOME_SECTION_LABELS[previousRouteEntry.returnSectionId][currentLang]
      : ROUTE_TITLES[previousRouteEntry.route][currentLang];

  const renderActiveView = () => {
    switch (navState.route) {
      case 'home':
        return (
          <HomeView
            currentLang={currentLang}
            onNavigate={handleNavigate}
            onJumpToNagarsevakRoster={handleJumpToNagarsevakRoster}
          />
        );
      case 'membership':
        return (
          <MembershipView
            currentLang={currentLang}
            initialSubTab={navState.subTab}
          />
        );
      case 'about':
        return (
          <AboutHistoryView
            currentLang={currentLang}
            onNavigate={handleNavigate}
          />
        );
      case 'leadership':
        return (
          <LeadershipOrgView
            currentLang={currentLang}
            mode="leadership"
            initialLeaderId={navState.subTab}
            onNavigate={handleNavigate}
          />
        );
      case 'organisation':
        return (
          <LeadershipOrgView
            currentLang={currentLang}
            mode="organisation"
            onNavigate={handleNavigate}
          />
        );
      case 'jansampark-karyalay':
        return <JansamparkKaryalayView currentLang={currentLang} />;
      case 'work':
        return <WorkView currentLang={currentLang} initialSubTab={navState.subTab} />;
      case 'national-milestones':
        return (
          <NationalMilestonesView
            currentLang={currentLang}
            initialCategory={navState.subTab}
            onNavigate={handleNavigate}
          />
        );
      case 'development':
        return (
          <DevelopmentView
            currentLang={currentLang}
            initialProjectId={navState.subTab}
            onNavigate={handleNavigate}
          />
        );
      case 'vision':
        return <VisionView currentLang={currentLang} />;
      case 'elections':
        return (
          <ElectionsView
            currentLang={currentLang}
            initialSubTab={navState.subTab}
            onNavigate={handleNavigate}
          />
        );
      case 'news':
        return (
          <NewsMediaPubsView
            currentLang={currentLang}
            mode="news"
            onNavigate={(r) => handleNavigate(r)}
          />
        );
      case 'media':
        return (
          <NewsMediaPubsView
            currentLang={currentLang}
            mode="media"
            onNavigate={(r) => handleNavigate(r)}
          />
        );
      case 'publications':
        return (
          <NewsMediaPubsView
            currentLang={currentLang}
            mode="publications"
            onNavigate={(r) => handleNavigate(r)}
          />
        );
      case 'explore':
        return <ExploreRegionView currentLang={currentLang} />;
      case 'contact':
        return <ContactView currentLang={currentLang} />;
      default:
        return (
          <HomeView
            currentLang={currentLang}
            onNavigate={handleNavigate}
            onJumpToNagarsevakRoster={handleJumpToNagarsevakRoster}
          />
        );
    }
  };

  if (navState.route === 'ops') {
    return (
      <AppErrorBoundary>
        <Suspense
          fallback={
            <div className="min-h-[100dvh] bg-[#FAF8F3] text-[#171D1A] flex flex-col items-center justify-center p-6 text-center">
              <div className="w-10 h-10 rounded-full border-3 border-[#F28B32] border-t-transparent animate-spin mb-3" />
              <p className="text-sm font-bold tracking-wide">
                Loading BJP Vasai–Virar Operations Centre…
              </p>
            </div>
          }
        >
          <OperationsCentreView
            initialLang={currentLang === 'mr' ? 'mr' : 'en'}
            subPath={navState.subTab}
            onExitToPublic={() => handleNavigate('home')}
          />
        </Suspense>
        <OfflineIndicator currentLang={currentLang} />
      </AppErrorBoundary>
    );
  }

  if (navState.route === 'event') {
    return (
      <AppErrorBoundary>
        <Suspense
          fallback={
            <div className="min-h-[100dvh] bg-[#10382E] text-[#FAF8F3] flex flex-col items-center justify-center p-6 text-center">
              <div className="w-10 h-10 rounded-full border-3 border-[#F28B32] border-t-transparent animate-spin mb-3" />
              <p className="text-sm font-bold tracking-wide text-[#F28B32]">
                Loading BJP Event Portal…
              </p>
            </div>
          }
        >
          <EventPortalView
            subPath={navState.subTab}
            onNavigateSubPath={(nextSubPath) => handleNavigate('event', nextSubPath)}
            onExitToPublic={() => handleNavigate('home')}
          />
        </Suspense>
        <OfflineIndicator currentLang={currentLang} />
      </AppErrorBoundary>
    );
  }

  return (
    <AppErrorBoundary>
      <div
        className={`relative bg-[#FAF8F3] text-[#171D1A] flex flex-col font-sans selection:bg-[#F28B32]/25 selection:text-[#171D1A] ${
          navState.route === 'home'
            ? 'h-[100dvh] overflow-hidden md:h-auto md:min-h-[100dvh] md:overflow-visible'
            : 'min-h-[100dvh]'
        }`}
      >
        {/* Cohesive Full-Page Warm Ivory + Palghar Contour + Software-WebGL-Safe Three.js Backdrop */}
        <EditorialBackground
          prefersReducedMotion={prefersReduced}
          isHomeRoute={navState.route === 'home'}
        />

        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <ScrollProgress />
        <Navbar
          currentLang={currentLang}
          onSelectLang={handleSelectLang}
          activeRoute={navState.route}
          activeHomeSection={activeHomeSection}
          onNavigate={handleNavigate}
          onJumpHomeSection={handleJumpHomeSection}
        />

        {navState.route !== 'home' && (
          <div
            data-testid="subpage-back-bar"
            className="relative z-10 w-full bg-[#FFFDF8]/95 backdrop-blur-md border-b border-[#E6DFD3]"
          >
            <div className="bva-container py-2 sm:py-2.5 flex items-center justify-between gap-3">
              <button
                type="button"
                data-testid="subpage-back-button"
                onClick={handleGoBack}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 min-h-[38px] sm:min-h-[40px] rounded-xl bg-white hover:bg-[#FDF3E7] text-[#171D1A] border border-[#DCD6CB] hover:border-[#D46A18] text-xs font-bold tracking-wide transition-colors cursor-pointer group shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#D46A18] group-hover:-translate-x-0.5 transition-transform" />
                <span className="sm:hidden">
                  {currentLang === 'mr' ? 'मागे' : currentLang === 'hi' ? 'वापस' : 'Back'}
                </span>
                <span className="hidden sm:inline">
                  {currentLang === 'mr'
                    ? `मागे जा · ${previousRouteLabel}`
                    : currentLang === 'hi'
                    ? `वापस जाएँ · ${previousRouteLabel}`
                    : `Back to ${previousRouteLabel}`}
                </span>
              </button>

              <span className="text-xs sm:text-sm font-bold text-[#126B45] truncate">
                {ROUTE_TITLES[navState.route][currentLang]}
              </span>
            </div>
          </div>
        )}

        <main
          ref={mainRef}
          data-route={navState.route}
          className={`relative z-10 flex-1 w-full ${
            navState.route === 'home'
              ? 'min-h-0 flex flex-col pb-[calc(62px+env(safe-area-inset-bottom,0px))] md:block md:pb-0'
              : 'pb-[calc(76px+env(safe-area-inset-bottom,0px))] md:pb-0'
          }`}
        >
          <Suspense
            fallback={
              <div className="bva-container py-20 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-9 h-9 rounded-full border-3 border-[#F28B32] border-t-transparent animate-spin" />
                <p className="text-sm font-bold text-[#171D1A] font-marathi">
                  {currentLang === 'mr'
                    ? 'पृष्ठ लोड होत आहे…'
                    : currentLang === 'hi'
                    ? 'पृष्ठ लोड हो रहा है…'
                    : 'Loading section…'}
                </p>
              </div>
            }
          >
            {renderActiveView()}
          </Suspense>
        </main>

        {navState.route !== 'membership' && (
          <JoinJourneyBottomSection
            currentLang={currentLang}
            onJoinMembership={() => handleNavigate('membership')}
            hideOnMobile={navState.route === 'home'}
          />
        )}

        <Footer
          currentLang={currentLang}
          onSelectLang={handleSelectLang}
          onNavigate={handleNavigate}
          hideOnMobile={navState.route === 'home'}
        />

        <JoinJourneyWelcomeModal
          open={showWelcomeBanner}
          currentLang={currentLang}
          onClose={() => setShowWelcomeBanner(false)}
          onJoinMembership={() => {
            setShowWelcomeBanner(false);
            handleNavigate('membership');
          }}
        />

        <MobileBottomNav
          currentLang={currentLang}
          activeRoute={navState.route}
          onNavigate={handleNavigate}
        />

        {showBackToTop && (
          <button
            type="button"
            data-testid="floating-back-to-top"
            onClick={() => {
              const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
            }}
            aria-label={
              currentLang === 'mr'
                ? 'पृष्ठाच्या शीर्षस्थानी जा'
                : currentLang === 'hi'
                ? 'पृष्ठ के शीर्ष पर जाएँ'
                : 'Back to top'
            }
            className="fixed right-3.5 bottom-[76px] md:right-6 md:bottom-6 z-30 w-11 h-11 rounded-full bg-[#174F3B] hover:bg-[#10382E] text-[#FAF8F3] shadow-lg border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowUp className="w-5 h-5" aria-hidden="true" />
          </button>
        )}

        <OfflineIndicator
          currentLang={currentLang}
          onOpenSavedCard={() => {
            handleNavigate('membership', 'lookup');
            window.setTimeout(() => {
              window.dispatchEvent(new CustomEvent('bva:open-saved-card'));
            }, 140);
          }}
        />
      </div>
    </AppErrorBoundary>
  );
}
