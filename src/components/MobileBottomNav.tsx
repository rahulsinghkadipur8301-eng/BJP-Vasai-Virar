import React from 'react';
import {
  Building2,
  Hammer,
  Home,
  IdCard,
  MapPin,
  Users
} from 'lucide-react';
import { Lang, RouteId } from '../data/dossier/types';

interface MobileBottomNavProps {
  currentLang: Lang;
  activeRoute: RouteId;
  activeHomeSection: RouteId;
  onJumpHomeSection: (route: RouteId) => void;
  onJumpMembership: () => void;
  onJumpWards?: () => void;
  onNavigate: (route: RouteId, subTab?: string) => void;
}

/**
 * Compact mobile section-jump navigation bar (Phase 3):
 * Home · Leadership · Offices · Elections · Development · Membership
 * Fixed cleanly at bottom with safe-area padding; never overlaps main content.
 */
export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentLang,
  activeRoute,
  activeHomeSection,
  onJumpHomeSection,
  onJumpMembership
}) => {
  const currentSection = activeRoute === 'home' ? activeHomeSection : activeRoute;

  const items = [
    {
      id: 'home',
      icon: Home,
      label: currentLang === 'mr' ? 'मुख्य' : currentLang === 'hi' ? 'होम' : 'Home',
      active: activeRoute === 'home' && currentSection === 'home',
      onClick: () => onJumpHomeSection('home')
    },
    {
      id: 'leadership',
      icon: Users,
      label: currentLang === 'mr' ? 'नेतृत्व' : currentLang === 'hi' ? 'नेतृत्व' : 'Leaders',
      active: currentSection === 'leadership',
      onClick: () => onJumpHomeSection('leadership')
    },
    {
      id: 'offices',
      icon: MapPin,
      label: currentLang === 'mr' ? 'कार्यालये' : currentLang === 'hi' ? 'कार्यालय' : 'Offices',
      active: currentSection === 'jansampark-karyalay',
      onClick: () => onJumpHomeSection('jansampark-karyalay')
    },
    {
      id: 'elections',
      icon: Building2,
      label: currentLang === 'mr' ? 'निवडणुका' : currentLang === 'hi' ? 'चुनाव' : 'Elections',
      active: currentSection === 'elections',
      onClick: () => onJumpHomeSection('elections')
    },
    {
      id: 'development',
      icon: Hammer,
      label: currentLang === 'mr' ? 'विकास' : currentLang === 'hi' ? 'विकास' : 'Work',
      active: currentSection === 'development',
      onClick: () => onJumpHomeSection('development')
    },
    {
      id: 'membership',
      icon: IdCard,
      label: currentLang === 'mr' ? 'सदस्यत्व' : currentLang === 'hi' ? 'सदस्यता' : 'Card',
      active: activeRoute === 'membership' || currentSection === 'membership',
      onClick: () => onJumpMembership()
    }
  ];

  return (
    <nav
      aria-label="Mobile Section Navigation"
      data-testid="mobile-bottom-nav"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bjp-glass-header border-t border-[#E6DFD3] shadow-[0_-8px_28px_rgba(21,25,29,0.09)] pb-safe"
    >
      <div className="grid grid-cols-6 items-stretch px-1 py-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`mobile-bottom-tab-${item.id}`}
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] px-0.5 rounded-xl transition-colors cursor-pointer ${
                item.active
                  ? 'text-[#126B45] bg-[#ECF6F1]'
                  : 'text-[#58626B] active:bg-[#EBE4D8]/60'
              }`}
            >
              <Icon
                className={`w-[17px] h-[17px] shrink-0 ${
                  item.active ? 'text-[#E87722]' : 'text-[#58626B]'
                }`}
                aria-hidden="true"
              />
              <span className="text-[9.5px] font-bold leading-tight font-marathi truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
