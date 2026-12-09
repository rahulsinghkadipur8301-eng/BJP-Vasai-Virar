import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  Compass,
  Grid,
  Home,
  IdCard,
  Users,
  X
} from 'lucide-react';
import { Lang, LocalizedText, RouteId, t } from '../data/dossier/types';

interface MobileBottomNavProps {
  currentLang: Lang;
  activeRoute: RouteId;
  activeHomeSection: RouteId;
  onJumpHomeSection: (route: RouteId) => void;
  onJumpMembership: () => void;
  onJumpWards?: () => void;
  onNavigate: (route: RouteId, subTab?: string) => void;
}

const MORE_DRAWER_LINKS: Array<{
  id: string;
  label: LocalizedText;
  route: RouteId;
  subTab?: string;
}> = [
  {
    id: 'development',
    label: { mr: 'विकास व पायाभूत प्रकल्प', en: 'Development Projects', hi: 'विकास परियोजनाएँ' },
    route: 'development'
  },
  {
    id: 'work',
    label: { mr: 'शासकीय योजना', en: 'Government Schemes', hi: 'सरकारी योजनाएँ' },
    route: 'work'
  },
  {
    id: 'organisation',
    label: { mr: 'जिल्हा संघटना रचना', en: 'District Organisation', hi: 'जिला संगठन' },
    route: 'organisation'
  },
  {
    id: 'elections',
    label: { mr: 'निवडणूक अभिलेख', en: 'Elections & Results', hi: 'चुनाव अभिलेख' },
    route: 'elections'
  },
  {
    id: 'history',
    label: { mr: 'ऐतिहासिक प्रवास', en: 'History & Timeline', hi: 'ऐतिहासिक यात्रा' },
    route: 'about',
    subTab: 'timeline'
  },
  {
    id: 'explore',
    label: { mr: 'वसई-विरार नकाशा', en: 'Explore Region Map', hi: 'क्षेत्रीय मानचित्र' },
    route: 'explore'
  },
  {
    id: 'offices',
    label: { mr: 'जनसंपर्क कार्यालये', en: 'Jansampark Offices', hi: 'जनसंपर्क कार्यालय' },
    route: 'jansampark-karyalay'
  },
  {
    id: 'contact',
    label: { mr: 'संपर्क, अटी व हेल्पलाइन', en: 'Contact & Helplines', hi: 'संपर्क एवं हेल्पलाइन' },
    route: 'contact'
  }
];

/**
 * Compact 5-item mobile bottom navigation bar:
 * Home · Leadership · Membership · Wards · More
 * Keeps aggregate sticky chrome compact (<= 60px + safe-area) with 44px+ touch targets.
 */
export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentLang,
  activeRoute,
  activeHomeSection,
  onJumpHomeSection,
  onJumpMembership,
  onJumpWards,
  onNavigate
}) => {
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentSection = activeRoute === 'home' ? activeHomeSection : activeRoute;

  const isMoreActive =
    moreOpen ||
    ['development', 'work', 'organisation', 'elections', 'about', 'explore', 'jansampark-karyalay', 'news', 'media', 'contact', 'publications'].includes(
      activeRoute
    );

  const items = [
    {
      id: 'home',
      icon: Home,
      label: currentLang === 'mr' ? 'मुख्यपृष्ठ' : currentLang === 'hi' ? 'होम' : 'Home',
      active: activeRoute === 'home' && currentSection === 'home' && !moreOpen,
      onClick: () => {
        setMoreOpen(false);
        onJumpHomeSection('home');
      }
    },
    {
      id: 'leadership',
      icon: Users,
      label: currentLang === 'mr' ? 'नेतृत्व' : currentLang === 'hi' ? 'नेतृत्व' : 'Leadership',
      active: currentSection === 'leadership' && !moreOpen,
      onClick: () => {
        setMoreOpen(false);
        onJumpHomeSection('leadership');
      }
    },
    {
      id: 'membership',
      icon: IdCard,
      label: currentLang === 'mr' ? 'सदस्यत्व' : currentLang === 'hi' ? 'सदस्यता' : 'Membership',
      active: false,
      onClick: () => {
        setMoreOpen(false);
        onJumpMembership();
      }
    },
    {
      id: 'wards',
      icon: Building2,
      label: currentLang === 'mr' ? 'प्रभाग' : currentLang === 'hi' ? 'वार्ड' : 'Wards',
      active: activeRoute === 'elections' && !moreOpen,
      onClick: () => {
        setMoreOpen(false);
        if (onJumpWards) {
          onJumpWards();
        } else {
          onNavigate('elections', 'nagarsevaks');
        }
      }
    },
    {
      id: 'more',
      icon: Grid,
      label: currentLang === 'mr' ? 'अधिक' : currentLang === 'hi' ? 'अधिक' : 'More',
      active: isMoreActive,
      onClick: () => setMoreOpen((v) => !v)
    }
  ];

  return (
    <>
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="More Sections"
              data-testid="mobile-more-sheet"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden fixed inset-x-3 bottom-[68px] z-50 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E7EB]">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#B44300]">
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {currentLang === 'mr'
                      ? 'इतर विभाग व सेवा'
                      : currentLang === 'hi'
                      ? 'अन्य अनुभाग एवं सेवाएँ'
                      : 'More Sections & Services'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close more menu"
                  className="w-9 h-9 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#1E293B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {MORE_DRAWER_LINKS.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    data-testid={`mobile-more-link-${link.id}`}
                    onClick={() => {
                      setMoreOpen(false);
                      onNavigate(link.route, link.subTab);
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] active:bg-[#FFF7ED] text-left text-xs font-bold text-[#1E293B] flex items-center justify-between gap-1.5 cursor-pointer font-marathi"
                  >
                    <span className="leading-snug">{t(link.label, currentLang)}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <nav
        aria-label="Mobile Bottom Navigation"
        data-testid="mobile-bottom-nav"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/96 backdrop-blur-md border-t border-[#E5E7EB] shadow-[0_-6px_24px_rgba(17,24,39,0.08)] pb-safe"
      >
        <div className="grid grid-cols-5 items-stretch px-1 py-1">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`mobile-bottom-tab-${item.id}`}
                onClick={item.onClick}
                aria-current={item.active ? 'page' : undefined}
                aria-expanded={item.id === 'more' ? moreOpen : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[50px] px-1 rounded-xl transition-colors cursor-pointer ${
                  item.active
                    ? 'text-[#B44300] bg-[#FFF4EB]'
                    : 'text-[#475569] active:bg-[#FAF9F5]'
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    item.active ? 'text-[#FF6B00]' : 'text-[#64748B]'
                  }`}
                  aria-hidden="true"
                />
                <span className="text-[10px] font-extrabold leading-tight font-marathi truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
