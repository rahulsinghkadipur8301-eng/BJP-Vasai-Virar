import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown, Globe, Lock, Menu, ScanLine, X } from 'lucide-react';
import { BjpEmblem } from './BvaEmblem';
import { PWAInstallButton } from './pwa/PWAInstallButton';
import { Lang, LocalizedText, RouteId, t } from '../data/dossier/types';
import { PRIMARY_NAV_MENU } from '../data/dossier/newsMediaLocalities';

interface NavbarProps {
  currentLang: Lang;
  onSelectLang: (lang: Lang) => void;
  activeRoute: RouteId;
  activeHomeSection?: RouteId;
  onNavigate: (route: RouteId, subTab?: string, originSectionId?: string) => void;
  onJumpHomeSection?: (route: RouteId) => void;
}

interface MobileOverlayLink {
  id: string;
  label: LocalizedText;
  route: RouteId;
  subTab?: string;
  isHomeJump?: boolean;
  homeAnchor?: string;
}

const MOBILE_OVERLAY_PRIMARY: MobileOverlayLink[] = [
  { id: 'home', label: { mr: 'मुख्यपृष्ठ', en: 'Home', hi: 'मुख्य पृष्ठ' }, route: 'home', isHomeJump: true },
  { id: 'about', label: { mr: 'भाजप परिचय व इतिहास', en: 'About BJP & History', hi: 'भाजपा परिचय एवं इतिहास' }, route: 'about', isHomeJump: true },
  {
    id: 'history',
    label: { mr: 'ऐतिहासिक प्रवास (१९५१–२०२६)', en: 'Historical Timeline (1951–2026)', hi: 'ऐतिहासिक यात्रा (1951–2026)' },
    route: 'about',
    subTab: 'timeline',
    homeAnchor: 'home-history'
  },
  { id: 'leadership', label: { mr: 'नेतृत्व व ४३ नगरसेवक', en: 'Leadership & 43 Corporators', hi: 'नेतृत्व एवं 43 पार्षद' }, route: 'leadership', isHomeJump: true },
  { id: 'organisation', label: { mr: 'वसई-विरार व पालघर संघटना', en: 'District Organisations', hi: 'जिला संगठन संरचना' }, route: 'organisation' },
  { id: 'elections', label: { mr: 'निवडणूक अभिलेख (२०२४–२०२६)', en: 'Elections & Results', hi: 'चुनाव अभिलेख (2024–2026)' }, route: 'elections', isHomeJump: true },
  { id: 'development', label: { mr: 'विकास व पायाभूत प्रकल्प', en: 'Regional Infrastructure', hi: 'क्षेत्रीय अवसंरचना' }, route: 'development', isHomeJump: true },
  { id: 'work', label: { mr: 'शासकीय योजना व उपक्रम', en: 'Government Schemes & Initiatives', hi: 'सरकारी योजनाएँ एवं उपक्रम' }, route: 'work', isHomeJump: true },
  { id: 'vision', label: { mr: 'प्रादेशिक प्राधान्ये', en: 'Regional Priorities', hi: 'क्षेत्रीय प्राथमिकताएँ' }, route: 'vision' },
  {
    id: 'bva-membership',
    label: { mr: 'सदस्यत्व माहिती व डेमो कार्ड', en: 'Membership Info & Sample Card', hi: 'सदस्यता जानकारी एवं डेमो कार्ड' },
    route: 'home',
    homeAnchor: 'bva-membership'
  },
  { id: 'explore', label: { mr: 'वसई–विरार–पालघर नकाशा', en: 'Explore Vasai–Virar Map', hi: 'वसई–विरार मानचित्र' }, route: 'explore', isHomeJump: true }
];

const MOBILE_OVERLAY_SECONDARY: MobileOverlayLink[] = [
  { id: 'offices', label: { mr: 'जनसंपर्क कार्यालये', en: 'Jansampark Offices', hi: 'जनसंपर्क कार्यालय' }, route: 'jansampark-karyalay' },
  { id: 'news', label: { mr: 'बातम्या व अद्यतने', en: 'News & Updates', hi: 'समाचार एवं अद्यतन' }, route: 'news' },
  { id: 'media', label: { mr: 'व्हिडिओ व दिनविशेष', en: 'Videos & Calendar', hi: 'वीडियो एवं कैलेंडर' }, route: 'media' },
  { id: 'publications', label: { mr: 'अधिकृत संदर्भ स्रोत', en: 'Official Sources', hi: 'आधिकारिक स्रोत' }, route: 'publications' },
  { id: 'contact', label: { mr: 'संपर्क, हेल्पलाइन व FAQ', en: 'Contact, Helplines & FAQ', hi: 'संपर्क, हेल्पलाइन व FAQ' }, route: 'contact' }
];

const LANG_OPTIONS: ReadonlyArray<{ code: Lang; short: string; full: string }> = [
  { code: 'mr', short: 'मराठी', full: 'मराठी' },
  { code: 'en', short: 'ENG', full: 'English' },
  { code: 'hi', short: 'हिंदी', full: 'हिंदी' }
];

export const Navbar: React.FC<NavbarProps> = ({
  currentLang,
  onSelectLang,
  activeRoute,
  activeHomeSection = 'home',
  onNavigate,
  onJumpHomeSection
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<RouteId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleLinkClick = (route: RouteId, subTab?: string) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    onNavigate(route, subTab);
  };

  const handleTopSectionClick = (route: RouteId) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    if (onJumpHomeSection) {
      onJumpHomeSection(route);
    } else {
      onNavigate(route);
    }
  };

  const handleMobileItemSelect = (item: MobileOverlayLink) => {
    setMobileMenuOpen(false);
    if (item.homeAnchor && activeRoute === 'home') {
      const target = document.getElementById(item.homeAnchor);
      if (target) {
        const offset = window.innerWidth < 640 ? 68 : 80;
        window.scrollTo({
          top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset),
          behavior: 'smooth'
        });
        return;
      }
    }
    if (item.isHomeJump && onJumpHomeSection) {
      onJumpHomeSection(item.route);
    } else {
      onNavigate(item.route, item.subTab);
    }
  };

  const cycleLanguage = () => {
    const idx = LANG_OPTIONS.findIndex((o) => o.code === currentLang);
    const next = LANG_OPTIONS[(idx + 1) % LANG_OPTIONS.length];
    onSelectLang(next.code);
  };

  const effectiveActiveRoute: RouteId = activeRoute === 'home' ? activeHomeSection : activeRoute;

  const isParentActive = (item: (typeof PRIMARY_NAV_MENU)[number]) => {
    if (activeRoute === 'home') return activeHomeSection === item.id;
    if (activeRoute === 'jansampark-karyalay') return item.id === 'leadership';
    if (activeRoute === item.id) return true;
    if (item.children?.some((c) => c.route === activeRoute)) return true;
    return false;
  };

  const currentLangShort = LANG_OPTIONS.find((o) => o.code === currentLang)?.short || 'मराठी';

  const brandPrimary =
    currentLang === 'hi'
      ? 'भारतीय जनता पार्टी'
      : 'भारतीय जनता पक्ष';

  return (
    <>
      <header
        ref={navRef}
        data-testid="bva-navbar"
        data-active-section={effectiveActiveRoute}
        className={`sticky top-0 z-40 w-full bg-white pt-safe transition-shadow duration-200 ${
          isScrolled
            ? 'shadow-[0_6px_24px_rgba(17,24,39,0.08)] border-b border-[#E5E7EB]'
            : 'border-b border-[#E5E7EB]'
        }`}
      >
        {/* Subtle Saffron & Lotus Green Institutional Hairline */}
        <div className="h-[3px] w-full bg-gradient-to-r from-[#FF6B00] via-[#F47216] to-[#138808]" aria-hidden="true" />

        <div
          className={`bva-container-wide max-sm:px-3 flex items-center justify-between gap-2 sm:gap-4 transition-all duration-200 ${
            isScrolled ? 'py-1.5 sm:py-2.5' : 'py-2 sm:py-3'
          }`}
        >
          {/* LEFT: BJP Lotus Emblem + Regional Identity */}
          <button
            type="button"
            onClick={() => handleTopSectionClick('home')}
            className="flex items-center gap-2 sm:gap-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] rounded-lg cursor-pointer min-w-0 min-h-[44px]"
            aria-label="BJP Vasai Virar Palghar Home"
          >
            <div className="shrink-0 hidden sm:block transition-transform group-hover:scale-105">
              <BjpEmblem variant="navbar" size={isScrolled ? 44 : 48} priority={true} />
            </div>
            <div className="shrink-0 sm:hidden">
              <BjpEmblem variant="navbar" size={34} priority={true} />
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <span className="font-black text-[#111827] text-[12.5px] min-[360px]:text-[14.5px] min-[390px]:text-[15.5px] sm:text-lg lg:text-[20px] tracking-tight leading-tight font-marathi group-hover:text-[#B44300] transition-colors whitespace-nowrap">
                {brandPrimary}
              </span>
              <span className="text-[8.5px] min-[360px]:text-[9.5px] sm:text-[11.5px] font-extrabold text-[#B44300] tracking-[0.04em] sm:tracking-wider font-display uppercase leading-tight whitespace-nowrap mt-0.5">
                BJP VASAI VIRAR PALGHAR
              </span>
              <span className="hidden min-[480px]:block text-[8.5px] sm:text-[9.5px] text-[#0E6B45] font-bold tracking-[0.04em] uppercase leading-tight whitespace-nowrap mt-0.5">
                {currentLang === 'mr'
                  ? 'वसई · विरार · नालासोपारा · पालघर'
                  : currentLang === 'hi'
                  ? 'वसई · विरार · नालासोपारा · पालघर'
                  : 'VASAI · VIRAR · NALASOPARA · PALGHAR'}
              </span>
            </div>
          </button>

          {/* CENTER: Desktop Navigation (>= xl) */}
          <nav
            className="hidden xl:flex items-center justify-center gap-1 2xl:gap-2"
            aria-label="Main Navigation"
          >
            {PRIMARY_NAV_MENU.map((item, idx) => {
              const active = isParentActive(item);
              const hasChildren = Boolean(item.children && item.children.length > 0);
              const isOpen = openDropdown === item.id;
              const alignRight = idx >= PRIMARY_NAV_MENU.length - 2;

              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => hasChildren && setOpenDropdown(item.id)}
                  onMouseLeave={() => hasChildren && setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    data-nav-id={item.id}
                    data-active={active ? 'true' : 'false'}
                    onClick={() => handleTopSectionClick(item.id)}
                    aria-expanded={hasChildren ? isOpen : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={`px-2 2xl:px-2.5 py-2 text-[12px] 2xl:text-[13px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 relative ${
                      active ? 'text-[#B44300]' : 'text-[#334155] hover:text-[#B44300]'
                    }`}
                  >
                    <span>{t(item.label, currentLang)}</span>
                    {hasChildren && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    )}
                    {active && (
                      <motion.span
                        layoutId="navbar-active-saffron-bar"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute bottom-0 left-2 right-2 h-[3px] bg-[#FF6B00] rounded-full"
                      />
                    )}
                  </button>

                  {hasChildren && isOpen && (
                    <div className={`absolute ${alignRight ? 'right-0' : 'left-0'} top-full pt-1.5 z-50`}>
                      <div className="w-64 rounded-xl bg-white border border-[#E5E7EB] shadow-2xl p-2 space-y-0.5">
                        {item.children!.map((sub, subIdx) => (
                          <button
                            key={`${sub.route}-${sub.subTab || subIdx}`}
                            type="button"
                            onClick={() => handleLinkClick(sub.route, sub.subTab)}
                            className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold text-[#111827] hover:bg-[#FFF4EB] hover:text-[#B44300] transition-colors cursor-pointer"
                          >
                            {t(sub.label, currentLang)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* RIGHT: Language Switcher + PWA Install + Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={cycleLanguage}
              aria-label="Switch language"
              data-testid="mobile-header-lang-toggle"
              className="sm:hidden inline-flex items-center justify-center gap-1 px-2 min-[360px]:px-2.5 min-h-[44px] min-w-[44px] rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] active:bg-[#FFF4EB] text-[10.5px] min-[360px]:text-[11px] font-extrabold text-[#111827] cursor-pointer shrink-0"
            >
              <Globe className="hidden min-[360px]:block w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
              <span>{currentLangShort}</span>
            </button>

            <div
              className="hidden sm:flex items-center p-0.5 rounded-lg border border-[#E5E7EB] bg-[#FAF9F5]"
              role="group"
              aria-label="Language Switcher"
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onSelectLang(opt.code)}
                  aria-pressed={currentLang === opt.code}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px] ${
                    currentLang === opt.code
                      ? 'bg-[#FF6B00] text-white shadow-2xs'
                      : 'text-[#334155] hover:text-[#B44300]'
                  }`}
                >
                  {opt.short}
                </button>
              ))}
            </div>

            <PWAInstallButton currentLang={currentLang} variant="header" />

            <button
              type="button"
              data-testid="mobile-menu-trigger"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="p-2 rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] active:bg-[#FFF4EB] text-[#111827] hover:border-[#FF6B00] cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="bjp-mobile-nav-overlay"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#B44300]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileMenuOpen(false)}
              className="hidden xl:block fixed inset-0 z-40 bg-[#111827]/35 backdrop-blur-[2px]"
            />
            <motion.div
              id="bjp-mobile-nav-overlay"
              data-testid="mobile-nav-overlay"
              role="dialog"
              aria-modal="true"
              aria-label="BJP Vasai Virar Palghar Navigation Menu"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-0 xl:inset-y-0 xl:right-0 xl:left-auto xl:w-[400px] xl:border-l xl:border-[#E5E7EB] xl:shadow-2xl z-50 bg-white flex flex-col pt-safe pb-safe"
            >
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#E5E7EB] bg-[#FAF9F5] shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BjpEmblem variant="navbar" size={36} priority={true} />
                  <div className="min-w-0">
                    <p className="font-black text-[#111827] text-sm font-marathi leading-tight truncate">
                      {brandPrimary}
                    </p>
                    <p className="text-[10px] font-black text-[#B44300] uppercase tracking-wider font-display truncate">
                      BJP VASAI VIRAR PALGHAR
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="mobile-menu-close"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E5E7EB] text-[#111827] active:bg-[#FFF4EB] flex items-center justify-center cursor-pointer shrink-0 shadow-2xs"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
                <div className="space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#64748B] font-display">
                    {currentLang === 'mr'
                      ? 'भाषा निवडा · LANGUAGE'
                      : currentLang === 'hi'
                      ? 'भाषा चुनें · LANGUAGE'
                      : 'LANGUAGE · भाषा'}
                  </p>
                  <div
                    className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-[#FAF9F5] border border-[#E5E7EB]"
                    role="group"
                    aria-label="Mobile Menu Language Switcher"
                  >
                    {LANG_OPTIONS.map((opt) => {
                      const selected = currentLang === opt.code;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          data-testid={`mobile-overlay-lang-${opt.code}`}
                          onClick={() => onSelectLang(opt.code)}
                          aria-pressed={selected}
                          className={`min-h-[46px] rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#FF6B00] text-white shadow-2xs'
                              : 'bg-white text-[#334155] border border-[#E5E7EB] active:bg-[#FAF9F5]'
                          }`}
                        >
                          {opt.full}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <PWAInstallButton
                  currentLang={currentLang}
                  variant="drawer"
                  onActionTaken={() => setMobileMenuOpen(false)}
                />

                <nav aria-label="Primary Mobile Sections" className="space-y-1.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#64748B] font-display pb-0.5">
                    {currentLang === 'mr'
                      ? 'मुख्य विभाग'
                      : currentLang === 'hi'
                      ? 'मुख्य अनुभाग'
                      : 'MAIN SECTIONS'}
                  </p>
                  {MOBILE_OVERLAY_PRIMARY.map((item) => {
                    const isActive =
                      item.id !== 'history' && effectiveActiveRoute === item.route;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`mobile-nav-link-${item.id}`}
                        onClick={() => handleMobileItemSelect(item)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full min-h-[48px] px-4 py-2.5 rounded-2xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#FFF4EB] text-[#B44300] ring-1 ring-[#FF6B00]/45 font-black'
                            : 'bg-[#FAF9F5] hover:bg-[#F5EFE6] text-[#111827] border border-[#E5E7EB]/80 font-extrabold'
                        }`}
                      >
                        <span className="text-sm font-marathi leading-snug">
                          {t(item.label, currentLang)}
                        </span>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#B44300]' : 'text-[#FF6B00]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </nav>

                <div className="space-y-2 pt-2 border-t border-[#E5E7EB]">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#64748B] font-display">
                    {currentLang === 'mr'
                      ? 'कार्यालये, संदर्भ व संपर्क'
                      : currentLang === 'hi'
                      ? 'कार्यालय, संदर्भ एवं संपर्क'
                      : 'OFFICES, MEDIA & RECORDS'}
                  </p>
                  <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 pb-4">
                    {MOBILE_OVERLAY_SECONDARY.map((item) => {
                      const isActive = activeRoute === item.route;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-testid={`mobile-nav-link-${item.id}`}
                          onClick={() => handleMobileItemSelect(item)}
                          className={`min-h-[46px] px-3.5 py-2.5 rounded-xl text-left text-xs font-extrabold font-marathi transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                            isActive
                              ? 'bg-[#111827] text-white'
                              : 'bg-white border border-[#E5E7EB] text-[#111827] active:bg-[#FAF9F5]'
                          }`}
                        >
                          <span className="leading-snug">{t(item.label, currentLang)}</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-75" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Restricted Demo Modules (Clearly Labeled Prototype) */}
                <div className="pt-3 pb-4 border-t border-[#E5E7EB] space-y-2.5">
                  <button
                    type="button"
                    data-testid="nav-event-qr-scanner-link"
                    onClick={() => handleLinkClick('event', 'login')}
                    className="w-full min-h-[50px] px-4 py-3 rounded-xl text-left bg-[#111827] hover:bg-[#1E293B] text-white border border-[#FF6B00]/60 shadow-sm transition-colors cursor-pointer flex items-center justify-between gap-3"
                  >
                    <span className="inline-flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-lg bg-[#FF6B00] text-white flex items-center justify-center shrink-0">
                        <ScanLine className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <span className="flex flex-col min-w-0">
                        <span className="text-sm font-extrabold tracking-tight leading-tight text-white">
                          {currentLang === 'mr'
                            ? 'कार्यक्रम पोर्टल (डेमो)'
                            : currentLang === 'hi'
                            ? 'कार्यक्रम पोर्टल (डेमो)'
                            : 'Event Portal (Demo)'}
                        </span>
                        <span className="text-[11px] font-medium text-[#FDBA74] leading-tight truncate">
                          {currentLang === 'mr'
                            ? 'कार्यक्रम माहिती व उपस्थिती प्रात्यक्षिक'
                            : currentLang === 'hi'
                            ? 'कार्यक्रम सूचना एवं उपस्थिति डेमो'
                            : 'BJP VVP Event Info Prototype'}
                        </span>
                      </span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#FF6B00] shrink-0" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    data-testid="nav-restricted-access-link"
                    onClick={() => handleLinkClick('ops')}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg text-left text-xs font-semibold text-[#475569] hover:text-[#B44300] hover:bg-[#FFF4EB] border border-[#E5E7EB] transition-colors cursor-pointer flex items-center justify-between gap-2"
                  >
                    <span className="inline-flex items-center gap-2 font-marathi">
                      <Lock className="w-3.5 h-3.5 text-[#64748B] shrink-0" aria-hidden="true" />
                      <span>
                        {currentLang === 'mr'
                          ? 'अधिकृत संचालन केंद्र (डेमो)'
                          : currentLang === 'hi'
                          ? 'संचालन केंद्र (डेमो)'
                          : 'Operations Centre (Demo)'}
                      </span>
                    </span>
                    <span className="text-[10px] font-mono text-[#64748B]">Restricted</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
