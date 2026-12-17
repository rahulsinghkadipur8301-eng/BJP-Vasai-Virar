import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown, IdCard, Lock, Menu, ScanLine, X } from 'lucide-react';
import { BjpEmblem } from './BvaEmblem';
import { PWAInstallButton } from './pwa/PWAInstallButton';
import { Lang, LocalizedText, RouteId, t } from '../data/dossier/types';

interface NavbarProps {
  currentLang: Lang;
  onSelectLang: (lang: Lang) => void;
  activeRoute: RouteId;
  activeHomeSection?: RouteId;
  onNavigate: (route: RouteId, subTab?: string, originSectionId?: string) => void;
  onJumpHomeSection?: (route: RouteId) => void;
}

interface NavItemSpec {
  id: string;
  label: LocalizedText;
  route: RouteId;
  subTab?: string;
  homeJump?: boolean;
}

const PRIMARY_DESKTOP_LINKS: NavItemSpec[] = [
  {
    id: 'leadership',
    label: { mr: 'नेतृत्व', en: 'Leadership', hi: 'नेतृत्व' },
    route: 'leadership',
    homeJump: true
  },
  {
    id: 'offices',
    label: { mr: 'कार्यालये', en: 'Offices', hi: 'कार्यालय' },
    route: 'jansampark-karyalay',
    homeJump: true
  },
  {
    id: 'elections',
    label: { mr: 'निवडणुका', en: 'Elections', hi: 'चुनाव' },
    route: 'elections',
    homeJump: true
  },
  {
    id: 'development',
    label: { mr: 'विकास कार्य', en: 'Development', hi: 'विकास कार्य' },
    route: 'development',
    homeJump: true
  },
  {
    id: 'schemes',
    label: { mr: 'योजना', en: 'Schemes', hi: 'योजनाएँ' },
    route: 'work',
    homeJump: true
  }
];

const MORE_DROPDOWN_LINKS: NavItemSpec[] = [
  {
    id: 'corporators',
    label: { mr: '४३ नगरसेवक (VVCMC)', en: '43 BJP Corporators', hi: '43 भाजपा पार्षद' },
    route: 'elections',
    subTab: 'nagarsevaks'
  },
  {
    id: 'about',
    label: { mr: 'परिचय व इतिहास', en: 'About BJP', hi: 'परिचय एवं इतिहास' },
    route: 'about'
  },
  {
    id: 'explore',
    label: { mr: 'वसई–विरार नकाशा', en: 'Explore Palghar', hi: 'क्षेत्रीय मानचित्र' },
    route: 'explore'
  },
  {
    id: 'news',
    label: { mr: 'बातम्या व अद्यतने', en: 'News & Updates', hi: 'समाचार एवं अपडेट' },
    route: 'news'
  },
  {
    id: 'media',
    label: { mr: 'माध्यम व चित्रफिती', en: 'Media & Videos', hi: 'मीडिया एवं वीडियो' },
    route: 'media'
  },
  {
    id: 'publications',
    label: { mr: 'अधिकृत स्रोत', en: 'Official Sources', hi: 'आधिकारिक स्रोत' },
    route: 'publications'
  },
  {
    id: 'contact',
    label: { mr: 'संपर्क व हेल्पलाइन', en: 'Civic Helplines', hi: 'संपर्क एवं हेल्पलाइन' },
    route: 'contact',
    homeJump: true
  }
];

/**
 * Four frameless cutout national & Maharashtra leadership portraits for the desktop top bar:
 * Narendra Modi, Amit Shah, Yogi Adityanath, and Devendra Fadnavis —
 * ZERO circular frames, ZERO borders, ZERO gap between portraits, strictly bottom-leveled
 * along a flat horizontal baseline, larger presence, no names beneath.
 */
const NAVBAR_NATIONAL_PORTRAITS = [
  {
    id: 'modi',
    src: '/images/leaders/nav/modi_ji.webp',
    alt: 'Narendra Modi',
    positionClass: 'object-bottom scale-[1.05] origin-bottom'
  },
  {
    id: 'shah',
    src: '/images/leaders/nav/amit_shah.webp',
    alt: 'Amit Shah',
    positionClass: 'object-bottom scale-[1.36] origin-bottom'
  },
  {
    id: 'yogi',
    src: '/images/leaders/nav/yogi_adityanath.webp',
    alt: 'Yogi Adityanath',
    positionClass: 'object-bottom scale-[1.24] origin-bottom'
  },
  {
    id: 'fadnavis',
    src: '/images/leaders/nav/devendra_fadnavis.webp',
    alt: 'Devendra Fadnavis',
    positionClass: 'object-bottom scale-[1.18] origin-bottom'
  }
] as const;

const LANG_OPTIONS: ReadonlyArray<{ code: Lang; compact: string; full: string }> = [
  { code: 'en', compact: 'EN', full: 'English' },
  { code: 'mr', compact: 'MR', full: 'मराठी' },
  { code: 'hi', compact: 'HI', full: 'हिंदी' }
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
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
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

  const handleLinkAction = (item: NavItemSpec) => {
    setMoreOpen(false);
    setMobileMenuOpen(false);
    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;
    if (isMobileViewport) {
      onNavigate(item.route, item.subTab);
      return;
    }
    if (item.homeJump && onJumpHomeSection) {
      onJumpHomeSection(item.route);
    } else {
      onNavigate(item.route, item.subTab);
    }
  };

  const handleBrandClick = () => {
    setMoreOpen(false);
    setMobileMenuOpen(false);
    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;
    if (isMobileViewport) {
      onNavigate('home');
      return;
    }
    if (onJumpHomeSection) {
      onJumpHomeSection('home');
    } else {
      onNavigate('home');
    }
  };

  const handleOpenMembership = () => {
    setMoreOpen(false);
    setMobileMenuOpen(false);
    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;
    if (isMobileViewport) {
      onNavigate('membership');
      return;
    }
    if (onJumpHomeSection) {
      onJumpHomeSection('membership');
    } else {
      onNavigate('membership');
    }
  };

  const cycleLanguage = () => {
    const idx = LANG_OPTIONS.findIndex((o) => o.code === currentLang);
    const next = LANG_OPTIONS[(idx + 1) % LANG_OPTIONS.length];
    onSelectLang(next.code);
  };

  const effectiveActiveRoute: RouteId = activeRoute === 'home' ? activeHomeSection : activeRoute;
  const currentLangCompact = LANG_OPTIONS.find((o) => o.code === currentLang)?.compact || 'EN';
  const isMoreRouteActive = MORE_DROPDOWN_LINKS.some((l) => l.route === activeRoute);

  const brandTitle =
    currentLang === 'mr'
      ? 'भाजप वसई–विरार'
      : currentLang === 'hi'
      ? 'भाजपा वसई–विरार'
      : 'BJP Vasai–Virar';

  const brandSubtitle =
    currentLang === 'mr'
      ? 'पालघर जिल्हा · महाराष्ट्र'
      : currentLang === 'hi'
      ? 'पालघर जिला · महाराष्ट्र'
      : 'Palghar · Maharashtra';

  const mobileBrandSubtitle =
    currentLang === 'mr'
      ? 'पालघर जिल्हा'
      : currentLang === 'hi'
      ? 'पालघर जिला'
      : 'Palghar District';

  const membershipLabel =
    currentLang === 'mr'
      ? 'सदस्यत्व'
      : currentLang === 'hi'
      ? 'सदस्यता'
      : 'Membership';

  const moreLabel = currentLang === 'mr' ? 'अधिक' : currentLang === 'hi' ? 'अधिक' : 'More';

  return (
    <>
      <header
        ref={navRef}
        data-testid="bva-navbar"
        data-active-section={effectiveActiveRoute}
        className={`sticky top-0 z-40 w-full bjp-glass-header pt-safe relative overflow-visible transition-all duration-300 ${
          isScrolled
            ? 'shadow-[0_14px_34px_-18px_rgba(21,25,29,0.22)] border-b-[#DED6C8]'
            : 'shadow-[0_6px_22px_-14px_rgba(21,25,29,0.12)]'
        }`}
      >
        {/* Continuous Flowing Saffron–Gold–Emerald Top Energy Bar */}
        <div
          className="h-[3.5px] w-full bjp-nav-flow-bar"
          aria-hidden="true"
        />

        {/* Subtle Continuous Flowing Line Wave Animation across Top Navbar Backdrop */}
        <div
          aria-hidden="true"
          data-testid="navbar-flow-animation"
          className="pointer-events-none absolute inset-0 overflow-hidden z-0"
        >
          <svg
            viewBox="0 0 1440 96"
            preserveAspectRatio="none"
            className="w-full h-full opacity-75"
          >
            <path
              d="M-60 26 C 220 2, 480 64, 780 30 S 1220 10, 1520 38"
              fill="none"
              stroke="#FF9933"
              strokeWidth="2.0"
              strokeLinecap="round"
              strokeOpacity="0.58"
              className="bjp-flow-line-saffron"
            />
            <path
              d="M-40 70 C 280 92, 560 28, 880 64 S 1260 90, 1500 52"
              fill="none"
              stroke="#126B45"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeOpacity="0.48"
              className="bjp-flow-line-emerald"
            />
            <path
              d="M-80 48 C 320 24, 660 78, 1020 44 S 1340 22, 1540 50"
              fill="none"
              stroke="#C8A66E"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeOpacity="0.58"
              className="bjp-flow-line-gold"
            />
          </svg>
        </div>

        <div
          className={`w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 relative z-10 flex items-center justify-between gap-2 lg:gap-3 transition-all duration-300 ${
            isScrolled ? 'min-h-[68px] lg:min-h-[86px] py-1.5' : 'min-h-[72px] lg:min-h-[96px] py-2'
          }`}
        >
          {/* LEFT: Full-Color BJP Lotus Emblem + High-Contrast Regional Title */}
          <button
            type="button"
            onClick={handleBrandClick}
            className="flex items-center gap-2 sm:gap-2.5 text-left group cursor-pointer min-w-0 flex-1 lg:flex-initial lg:shrink-0"
            aria-label="BJP Vasai–Virar Palghar Home"
          >
            <BjpEmblem
              variant="navbar"
              size={isScrolled ? 38 : 44}
              priority={true}
              className="group-hover:scale-[1.06]"
            />
            <div className="flex flex-col justify-center min-w-0">
              <span className="font-extrabold text-[#15191D] text-[14px] min-[390px]:text-[15px] sm:text-[17px] lg:text-[18px] tracking-tight leading-tight font-display group-hover:text-[#B8520A] transition-colors truncate lg:whitespace-nowrap lg:overflow-visible">
                {brandTitle}
              </span>
              <span className="sm:hidden text-[10.5px] font-semibold text-[#126B45] tracking-[0.01em] leading-tight whitespace-nowrap">
                {mobileBrandSubtitle}
              </span>
              <span className="hidden sm:inline text-[11.5px] font-semibold text-[#126B45] tracking-[0.02em] leading-tight truncate lg:whitespace-nowrap">
                {brandSubtitle}
              </span>
            </div>
          </button>

          {/* CENTER: Primary Desktop Navigation Links + More Menu */}
          <nav
            className="hidden lg:flex items-center justify-center gap-0.5"
            aria-label="Main Navigation"
          >
            {PRIMARY_DESKTOP_LINKS.map((item) => {
              const active = effectiveActiveRoute === item.route;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-nav-id={item.id}
                  data-active={active ? 'true' : 'false'}
                  onClick={() => handleLinkAction(item)}
                  aria-current={active ? 'page' : undefined}
                  className={`px-2 xl:px-2.5 py-2 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap relative ${
                    active
                      ? 'text-[#15191D] bg-[#FFF4E8]/90'
                      : 'text-[#3B444B] hover:text-[#15191D] hover:bg-[#EBE4D8]/45'
                  }`}
                >
                  <span>{t(item.label, currentLang)}</span>
                  {active && (
                    <motion.span
                      layoutId="navbar-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute bottom-1 left-2.5 right-2.5 h-[2.5px] bg-gradient-to-r from-[#FF9933] to-[#E87722] rounded-full"
                    />
                  )}
                </button>
              );
            })}

            {/* More Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setMoreOpen(true)}
              onMouseLeave={() => setMoreOpen(false)}
            >
              <button
                type="button"
                data-testid="navbar-more-trigger"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                className={`px-2.5 py-2 rounded-xl text-[13px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                  isMoreRouteActive || moreOpen
                    ? 'text-[#15191D] bg-[#FFF4E8]/90'
                    : 'text-[#3B444B] hover:text-[#15191D] hover:bg-[#EBE4D8]/45'
                }`}
              >
                <span>{moreLabel}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {moreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 top-full pt-2 z-50"
                  >
                    <div
                      role="menu"
                      data-testid="navbar-more-menu"
                      className="w-60 rounded-2xl bg-[#FFFDF8]/98 backdrop-blur-xl border border-[#E6DFD3] shadow-[0_24px_54px_-18px_rgba(21,25,29,0.22)] p-2 space-y-0.5"
                    >
                      {MORE_DROPDOWN_LINKS.map((sub) => {
                        const subActive = activeRoute === sub.route;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            role="menuitem"
                            data-testid={`navbar-more-${sub.id}`}
                            onClick={() => handleLinkAction(sub)}
                            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              subActive
                                ? 'bg-[#FFF4E8] text-[#B8520A]'
                                : 'text-[#1E242B] hover:bg-[#FAF9F6] hover:text-[#126B45]'
                            }`}
                          >
                            <span>{t(sub.label, currentLang)}</span>
                            <ArrowRight className="w-3.5 h-3.5 opacity-55 shrink-0" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* RIGHT: Frameless No-Gap Bottom-Leveled 3-Leader Cutout Strip (Desktop XL+) + Language + Membership CTA + Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 self-stretch">
            {/* Desktop-only 4 larger frameless national & state leader cutout portraits: ZERO circles, ZERO borders, ZERO gap, strictly bottom-leveled */}
            <div
              data-testid="navbar-leadership-portraits"
              className="hidden xl:flex items-end self-end gap-0 -mb-1.5 lg:-mb-2 shrink-0 select-none"
              aria-label="National and State BJP Leadership"
            >
              {NAVBAR_NATIONAL_PORTRAITS.map((leader) => (
                <div
                  key={leader.id}
                  data-testid={`navbar-portrait-${leader.id}`}
                  className="w-[58px] h-[80px] 2xl:w-[66px] 2xl:h-[88px] overflow-hidden shrink-0 relative flex items-end"
                >
                  <img
                    src={leader.src}
                    alt={leader.alt}
                    loading="eager"
                    decoding="async"
                    className={`w-full h-full object-contain ${leader.positionClass}`}
                  />
                </div>
              ))}
            </div>

            {/* Compact Mobile Language Toggle (Visibly Highlighted Active State) */}
            <button
              type="button"
              translate="no"
              onClick={cycleLanguage}
              title={LANG_OPTIONS.find((o) => o.code === currentLang)?.full || 'Language'}
              aria-label={`Switch language (current: ${LANG_OPTIONS.find((o) => o.code === currentLang)?.full || currentLangCompact})`}
              aria-pressed="true"
              data-active-lang={currentLang}
              data-testid="mobile-header-lang-toggle"
              className="notranslate sm:hidden inline-flex items-center justify-center px-2 min-h-[34px] min-w-[36px] rounded-lg border border-[#126B45] bg-[#126B45] text-[#FFFDF8] text-[11px] font-extrabold tracking-wide shadow-xs cursor-pointer shrink-0"
            >
              {currentLangCompact}
            </button>

            {/* Desktop Segmented Language Switcher */}
            <div
              translate="no"
              className="notranslate hidden sm:flex items-center p-0.5 rounded-xl border border-[#DDD5C7] bg-[#F5F2EB]/90"
              role="group"
              aria-label="Language Switcher"
            >
              {LANG_OPTIONS.map((opt) => {
                const selected = currentLang === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    translate="no"
                    title={opt.full}
                    aria-label={opt.full}
                    data-testid={`header-lang-${opt.code}`}
                    onClick={() => onSelectLang(opt.code)}
                    aria-pressed={selected}
                    className={`notranslate px-2 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[32px] ${
                      selected
                        ? 'bg-[#126B45] text-[#FFFDF8] shadow-xs'
                        : 'text-[#3B444B] hover:text-[#15191D]'
                    }`}
                  >
                    {opt.compact}
                  </button>
                );
              })}
            </div>

            {/* Primary Membership CTA (scrolls inline to homepage Digital Membership section) */}
            <button
              type="button"
              data-testid="navbar-membership-cta"
              onClick={handleOpenMembership}
              aria-current={effectiveActiveRoute === 'membership' ? 'page' : undefined}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 min-h-[36px] sm:min-h-[40px] rounded-xl bg-gradient-to-b from-[#FF9933] to-[#F08624] hover:from-[#F58D26] hover:to-[#E87722] border border-[#E87722] text-[#15191D] text-[11.5px] sm:text-[12.5px] font-bold tracking-tight shadow-[0_8px_20px_-12px_rgba(232,119,34,0.75)] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <IdCard className="hidden sm:inline-block w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{membershipLabel}</span>
            </button>

            <div className="hidden 2xl:block">
              <PWAInstallButton currentLang={currentLang} variant="header" />
            </div>

            {/* Side 3-Line Slide-Out Drawer Button (Visible on Desktop & Mobile) */}
            <button
              type="button"
              data-testid="mobile-menu-trigger"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="p-1.5 sm:p-2 rounded-xl border border-[#DDD5C7] bg-[#FFFDF8] hover:bg-[#FAF5EC] text-[#15191D] hover:border-[#126B45] cursor-pointer w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center shrink-0 transition-colors shadow-xs"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="bjp-mobile-nav-overlay"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 text-[#B8520A]" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Continuous Subtle Flowing Bottom Hairline Accent */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full bjp-nav-flow-bar opacity-65"
        />
      </header>

      {/* Full-Screen Frosted Glass Mobile Navigation Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-[#15191D]/45 backdrop-blur-sm"
            />
            <motion.div
              id="bjp-mobile-nav-overlay"
              data-testid="mobile-nav-overlay"
              role="dialog"
              aria-modal="true"
              aria-label="BJP Vasai–Virar Navigation Menu"
              initial={{ opacity: 0, x: 32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-0 sm:inset-y-0 sm:left-auto sm:w-[400px] z-[60] bg-[#FAF9F6]/96 backdrop-blur-2xl sm:border-l border-[#E6DFD3] shadow-2xl flex flex-col pt-safe pb-safe"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E6DFD3] bg-[#FFFDF8]/90 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BjpEmblem variant="navbar" size={32} priority={true} />
                  <div className="min-w-0">
                    <p className="font-extrabold text-[#15191D] text-base font-display leading-tight truncate">
                      {brandTitle}
                    </p>
                    <p className="text-[11px] font-semibold text-[#126B45] truncate">
                      {brandSubtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="mobile-menu-close"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FAF9F6] border border-[#DDD5C7] text-[#15191D] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
                {/* Language Switcher */}
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#58626B]">
                    {currentLang === 'mr'
                      ? 'भाषा निवडा · Language'
                      : currentLang === 'hi'
                      ? 'भाषा चुनें · Language'
                      : 'Language · भाषा'}
                  </p>
                  <div
                    translate="no"
                    className="notranslate grid grid-cols-3 gap-2 p-1 rounded-xl bg-[#EBE4D8]/65 border border-[#E6DFD3]"
                    role="group"
                    aria-label="Mobile Menu Language Switcher"
                  >
                    {LANG_OPTIONS.map((opt) => {
                      const selected = currentLang === opt.code;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          translate="no"
                          data-testid={`mobile-overlay-lang-${opt.code}`}
                          onClick={() => onSelectLang(opt.code)}
                          aria-pressed={selected}
                          className={`notranslate min-h-[44px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#126B45] text-[#FFFDF8]'
                              : 'bg-[#FFFDF8] text-[#15191D]'
                          }`}
                        >
                          {opt.full}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Membership CTA */}
                <button
                  type="button"
                  data-testid="mobile-nav-link-membership"
                  onClick={handleOpenMembership}
                  className="w-full min-h-[54px] px-4 py-3.5 rounded-2xl bg-gradient-to-r from-[#FF9933] to-[#F08624] border border-[#E87722] text-[#15191D] flex items-center justify-between gap-3 cursor-pointer shadow-sm"
                >
                  <span className="inline-flex items-center gap-2.5 text-sm font-extrabold">
                    <IdCard className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {currentLang === 'mr'
                        ? 'स्थानिक सदस्यत्व व डिजिटल कार्ड'
                        : currentLang === 'hi'
                        ? 'स्थानीय सदस्यता एवं डिजिटल कार्ड'
                        : 'Digital Membership & QR Card'}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                {/* Primary Sections */}
                <nav aria-label="Primary Mobile Sections" className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#58626B]">
                    {currentLang === 'mr'
                      ? 'मुख्य विभाग'
                      : currentLang === 'hi'
                      ? 'मुख्य अनुभाग'
                      : 'Primary Sections'}
                  </p>
                  {PRIMARY_DESKTOP_LINKS.map((item) => {
                    const active = effectiveActiveRoute === item.route;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`mobile-nav-link-${item.id}`}
                        onClick={() => handleLinkAction(item)}
                        className={`w-full min-h-[48px] px-4 py-3 rounded-xl flex items-center justify-between gap-3 text-left text-sm font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FFFDF8] text-[#B8520A] border border-[#FF9933]/60'
                            : 'bg-[#FFFDF8]/85 hover:bg-[#FFFDF8] text-[#15191D] border border-[#E6DFD3]'
                        }`}
                      >
                        <span>{t(item.label, currentLang)}</span>
                        <ArrowRight className="w-4 h-4 opacity-60 shrink-0" aria-hidden="true" />
                      </button>
                    );
                  })}
                </nav>

                {/* Regional Directory & Official Sources */}
                <div className="space-y-2 pt-2 border-t border-[#E6DFD3]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#58626B]">
                    {currentLang === 'mr'
                      ? 'अधिक विभाग व संदर्भ'
                      : currentLang === 'hi'
                      ? 'अधिक अनुभाग एवं स्रोत'
                      : 'Directory, Maps & Sources'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {MORE_DROPDOWN_LINKS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`mobile-nav-link-${item.id}`}
                        onClick={() => handleLinkAction(item)}
                        className="min-h-[46px] px-3 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#E6DFD3] hover:border-[#126B45] text-left text-xs font-bold text-[#1E242B] flex items-center justify-between gap-1.5 cursor-pointer"
                      >
                        <span className="leading-snug">{t(item.label, currentLang)}</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-55 shrink-0" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>

                <PWAInstallButton
                  currentLang={currentLang}
                  variant="drawer"
                  onActionTaken={() => setMobileMenuOpen(false)}
                />

                {/* Event & Operations Links */}
                <div className="pt-3 border-t border-[#E6DFD3] space-y-2">
                  <button
                    type="button"
                    data-testid="nav-event-qr-scanner-link"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('event', 'login');
                    }}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#15253C] text-[#FFFDF8] text-xs font-bold flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <ScanLine className="w-4 h-4 text-[#FF9933]" aria-hidden="true" />
                      <span>
                        {currentLang === 'mr'
                          ? 'कार्यक्रम तपासणी पोर्टल'
                          : currentLang === 'hi'
                          ? 'कार्यक्रम पोर्टल'
                          : 'Event Portal'}
                      </span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    data-testid="nav-restricted-access-link"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('ops');
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FFFDF8] border border-[#E6DFD3] text-[#58626B] hover:text-[#15191D] text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {currentLang === 'mr'
                          ? 'संचालन केंद्र'
                          : currentLang === 'hi'
                          ? 'संचालन केंद्र'
                          : 'Operations Console'}
                      </span>
                    </span>
                    <span className="text-[10px] font-mono">Restricted</span>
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
