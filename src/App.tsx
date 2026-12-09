import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { ArrowLeft } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);
import { ScrollProgress } from './components/ScrollProgress';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { AppErrorBoundary } from './components/common/AppErrorBoundary';
import { HomeView } from './views/HomeView';
import { Lang, RouteId } from './data/dossier/types';

const BVA3DBackground = lazy(() =>
  import('./components/bva3d/BVA3DBackground').then((m) => ({ default: m.BVA3DBackground }))
);
const AboutHistoryView = lazy(() =>
  import('./views/AboutHistoryView').then((m) => ({ default: m.AboutHistoryView }))
);
const LeadershipOrgView = lazy(() =>
  import('./views/LeadershipOrgView').then((m) => ({ default: m.LeadershipOrgView }))
);
const WorkView = lazy(() =>
  import('./views/WorkView').then((m) => ({ default: m.WorkView }))
);
const DevelopmentView = lazy(() =>
  import('./views/DevelopmentView').then((m) => ({ default: m.DevelopmentView }))
);
const VisionView = lazy(() =>
  import('./views/VisionView').then((m) => ({ default: m.VisionView }))
);
const ElectionsView = lazy(() =>
  import('./views/ElectionsView').then((m) => ({ default: m.ElectionsView }))
);
const NewsMediaPubsView = lazy(() =>
  import('./views/NewsMediaPubsView').then((m) => ({ default: m.NewsMediaPubsView }))
);
const ExploreRegionView = lazy(() =>
  import('./views/ExploreRegionView').then((m) => ({ default: m.ExploreRegionView }))
);
const ContactView = lazy(() =>
  import('./views/ContactView').then((m) => ({ default: m.ContactView }))
);
const JansamparkKaryalayView = lazy(() =>
  import('./views/JansamparkKaryalayView').then((m) => ({ default: m.JansamparkKaryalayView }))
);
const OperationsCentreView = lazy(() =>
  import('./views/OperationsCentreView').then((m) => ({ default: m.OperationsCentreView }))
);
const EventPortalView = lazy(() => import('./views/EventPortalView'));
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
  leadership: { mr: 'नेतृत्व व नगरसेवक', en: 'Leadership & Corporators', hi: 'नेतृत्व एवं पार्षद' },
  organisation: { mr: 'संघटना रचना', en: 'Organisation', hi: 'संगठन संरचना' },
  'jansampark-karyalay': { mr: 'जनसंपर्क कार्यालये', en: 'Jansampark Offices', hi: 'जनसंपर्क कार्यालय' },
  work: { mr: 'उपक्रम व शासकीय योजना', en: 'Initiatives & Schemes', hi: 'उपक्रम एवं सरकारी योजनाएँ' },
  development: { mr: 'विकास व पायाभूत सुविधा', en: 'Development & Infrastructure', hi: 'विकास एवं अवसंरचना' },
  vision: { mr: 'प्रादेशिक प्राधान्ये व दृष्टिकोन', en: 'Regional Priorities & Vision', hi: 'क्षेत्रीय प्राथमिकताएँ एवं दृष्टिकोण' },
  elections: { mr: 'निवडणूक अभिलेख', en: 'Elections & Records', hi: 'चुनाव अभिलेख' },
  news: { mr: 'बातम्या व अद्यतने', en: 'News & Updates', hi: 'समाचार एवं अद्यतन' },
  media: { mr: 'व्हिडिओ व माध्यम संग्रह', en: 'Media & Videos', hi: 'मीडिया एवं वीडियो' },
  publications: { mr: 'अधिकृत संदर्भ व दस्तऐवज', en: 'Official References & Documents', hi: 'आधिकारिक संदर्भ एवं दस्तावेज़' },
  explore: { mr: 'वसई–विरार–पालघर नकाशा', en: 'Explore Vasai–Virar–Palghar', hi: 'वसई–विरार–पालघर मानचित्र' },
  contact: { mr: 'संपर्क व हेल्पलाइन', en: 'Contact & Helplines', hi: 'संपर्क एवं हेल्पलाइन' },
  ops: { mr: 'भाजप वसई-विरार-पालघर संचालन केंद्र (डेमो)', en: 'BJP VVP Operations Centre (Demo)', hi: 'भाजपा संचालन केंद्र (डेमो)' },
  event: { mr: 'भाजप कार्यक्रम माहिती पोर्टल (डेमो)', en: 'BJP Event Information Portal (Demo)', hi: 'भाजपा कार्यक्रम सूचना पोर्टल (डेमो)' }
};

const LANG_STORAGE_KEY = 'bjp_vvp_language_preference';

export default function App() {
  const [currentLang, setCurrentLang] = useState<Lang>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang');
      if (urlLang === 'mr' || urlLang === 'en' || urlLang === 'hi') return urlLang;
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'mr' || saved === 'hi') return saved;
    }
    return 'mr';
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

  const lenisRef = useRef<Lenis | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const routeTransitionKey = buildRouteTransitionKey(navState.route, navState.subTab);

  useCinematicRouteAndScroll(mainRef, routeTransitionKey);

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
          ? 'भारतीय जनता पक्ष – वसई विरार पालघर | BJP Vasai Virar Palghar'
          : currentLang === 'hi'
          ? 'भारतीय जनता पार्टी – वसई विरार पालघर | BJP Vasai Virar Palghar'
          : 'BJP Vasai Virar Palghar | Bharatiya Janata Party';
    }
  }, [currentLang, navState.route]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.location.hash && (window.location.pathname === '/' || window.location.pathname === '')) {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    if (navState.route === 'event' || navState.route === 'ops') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isCoarsePointer) return;

    const lenis = new Lenis({
      duration: 1.0,
      easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [navState.route]);

  const scrollTopImmediate = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const scrollToElementById = useCallback((sectionId: string, immediate = false) => {
    if (sectionId === 'home-hero') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate, duration: immediate ? 0 : 0.85 });
      } else {
        window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
      }
      return;
    }
    const target = document.getElementById(sectionId);
    if (!target) return;
    const headerOffset = window.innerWidth < 640 ? 72 : 82;
    if (lenisRef.current) {
      const lenis = lenisRef.current;
      lenis.scrollTo(target, {
        offset: -headerOffset,
        immediate,
        duration: immediate ? 0 : 0.75,
        onComplete: () => {
          const el = document.getElementById(sectionId);
          if (!el) return;
          const drift = Math.abs(el.getBoundingClientRect().top - headerOffset);
          if (drift > 24) {
            lenis.scrollTo(el, { offset: -headerOffset, immediate: true });
          }
        }
      });
    } else {
      const align = (behavior: ScrollBehavior) => {
        const el = document.getElementById(sectionId);
        if (!el) return;
        const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
        window.scrollTo({ top, behavior });
      };
      align(immediate ? 'auto' : 'smooth');
      if (!immediate) {
        window.setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el && Math.abs(el.getBoundingClientRect().top - headerOffset) > 24) {
            align('auto');
          }
        }, 520);
      }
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

    const refreshTimer = window.setTimeout(() => {
      scheduleMeasure();
    }, 180);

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
            if (lenisRef.current) {
              lenisRef.current.scrollTo(targetScrollY, { immediate: true });
            } else {
              window.scrollTo({ top: targetScrollY, behavior: 'auto' });
            }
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
    const targetId = 'nagarsevak-roster';
    if (navState.route === 'home') {
      const rosterUrl = buildHashFromRoute('home', undefined, targetId);
      window.history.replaceState({ returnSectionId: targetId }, '', rosterUrl);
      scrollToElementById(targetId, false);
    } else if (document.getElementById(targetId)) {
      scrollToElementById(targetId, false);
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
    previousRouteEntry.route === 'home' && isHomeSectionId(previousRouteEntry.returnSectionId)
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
      case 'development':
        return (
          <DevelopmentView currentLang={currentLang} initialProjectId={navState.subTab} />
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
            <div className="min-h-[100dvh] bg-[#FAF9F5] text-[#111827] flex flex-col items-center justify-center p-6 text-center">
              <div className="w-10 h-10 rounded-full border-3 border-[#FF6B00] border-t-transparent animate-spin mb-3" />
              <p className="text-sm font-bold tracking-wide">
                Loading BJP Vasai Virar Palghar Operations Centre…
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
            <div className="min-h-[100dvh] bg-[#111827] text-white flex flex-col items-center justify-center p-6 text-center">
              <div className="w-10 h-10 rounded-full border-3 border-[#FF6B00] border-t-transparent animate-spin mb-3" />
              <p className="text-sm font-bold tracking-wide text-[#F47216]">
                Loading BJP Event Information Portal…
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
      <div className="relative min-h-[100dvh] bg-[#FAF9F5] text-[#1E293B] flex flex-col font-sans selection:bg-[#FF6B00]/20 selection:text-[#111827]">
        {/* Persistent Full-Viewport 3D BJP Lotus & Regional Background */}
        <Suspense fallback={null}>
          <BVA3DBackground routeKey={buildRouteTransitionKey(navState.route, navState.subTab)} />
        </Suspense>

        {/* Non-intrusive Google Maps Platform Demo Key Quota Banner */}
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
            className="relative z-10 w-full bg-[#FAF9F5]/88 border-b border-[#E5E7EB]"
          >
            <div className="bva-container py-2.5 flex items-center justify-between gap-4">
              <button
                type="button"
                data-testid="subpage-back-button"
                onClick={handleGoBack}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-white hover:bg-[#FFF4EB] text-[#111827] border border-[#E5E7EB] hover:border-[#FF6B00] text-xs font-extrabold tracking-wide transition-colors cursor-pointer group shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#FF6B00] group-hover:-translate-x-0.5 transition-transform" />
                <span>
                  {currentLang === 'mr'
                    ? `मागे जा · ${previousRouteLabel}`
                    : currentLang === 'hi'
                    ? `वापस जाएं · ${previousRouteLabel}`
                    : `Back to ${previousRouteLabel}`}
                </span>
              </button>

              <span className="text-[11px] font-mono font-semibold text-[#64748B] hidden sm:inline">
                {ROUTE_TITLES[navState.route][currentLang]}
              </span>
            </div>
          </div>
        )}

        <main ref={mainRef} data-route={navState.route} className="relative z-10 flex-1 w-full">
          <Suspense
            fallback={
              <div className="bva-container py-16 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-9 h-9 rounded-full border-3 border-[#FF6B00] border-t-transparent animate-spin" />
                <p className="text-sm font-bold text-[#111827] font-marathi">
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

        <Footer currentLang={currentLang} onNavigate={handleNavigate} />

        <MobileBottomNav
          currentLang={currentLang}
          activeRoute={navState.route}
          activeHomeSection={activeHomeSection}
          onJumpHomeSection={handleJumpHomeSection}
          onJumpMembership={() => {
            if (navState.route !== 'home') {
              pendingScrollSectionRef.current = 'bva-membership';
              pendingScrollYRef.current = null;
              setNavState({ route: 'home' });
              window.history.pushState(null, '', '/#bva-membership');
            } else {
              window.history.replaceState(null, '', '/#bva-membership');
              scrollToElementById('bva-membership');
            }
          }}
          onNavigate={handleNavigate}
        />

        <OfflineIndicator
          currentLang={currentLang}
          onOpenSavedCard={() => {
            if (navState.route !== 'home') {
              pendingScrollSectionRef.current = 'bva-membership';
              pendingScrollYRef.current = null;
              setNavState({ route: 'home' });
              window.history.pushState(null, '', '/#bva-membership');
            } else {
              window.history.replaceState(null, '', '/#bva-membership');
              scrollToElementById('bva-membership');
            }
            window.setTimeout(() => {
              window.dispatchEvent(new CustomEvent('bva:open-saved-card'));
            }, 120);
          }}
        />
      </div>
    </AppErrorBoundary>
  );
}
