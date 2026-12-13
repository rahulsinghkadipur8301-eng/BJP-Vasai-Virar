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
  onNavigate: (route: RouteId, subTab?: string) => void;
}

/**
 * Native App-Style Mobile Bottom Tab Bar:
 * Every tab directly opens its dedicated full page view at scroll top
 * (no homepage scrolling) for a crisp, app-like mobile UX.
 */
export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentLang,
  activeRoute,
  onNavigate
}) => {
  const items: Array<{
    id: string;
    route: RouteId;
    icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
    label: string;
    active: boolean;
  }> = [
    {
      id: 'home',
      route: 'home',
      icon: Home,
      label: currentLang === 'mr' ? 'मुख्य' : currentLang === 'hi' ? 'होम' : 'Home',
      active: activeRoute === 'home'
    },
    {
      id: 'leadership',
      route: 'leadership',
      icon: Users,
      label: currentLang === 'mr' ? 'नेतृत्व' : currentLang === 'hi' ? 'नेतृत्व' : 'Leaders',
      active: activeRoute === 'leadership' || activeRoute === 'organisation'
    },
    {
      id: 'offices',
      route: 'jansampark-karyalay',
      icon: MapPin,
      label: currentLang === 'mr' ? 'कार्यालये' : currentLang === 'hi' ? 'कार्यालय' : 'Offices',
      active: activeRoute === 'jansampark-karyalay'
    },
    {
      id: 'elections',
      route: 'elections',
      icon: Building2,
      label: currentLang === 'mr' ? 'निवडणुका' : currentLang === 'hi' ? 'चुनाव' : 'Elections',
      active: activeRoute === 'elections'
    },
    {
      id: 'development',
      route: 'development',
      icon: Hammer,
      label: currentLang === 'mr' ? 'विकास' : currentLang === 'hi' ? 'विकास' : 'Work',
      active:
        activeRoute === 'development' ||
        activeRoute === 'work' ||
        activeRoute === 'national-milestones'
    },
    {
      id: 'membership',
      route: 'membership',
      icon: IdCard,
      label: currentLang === 'mr' ? 'कार्ड' : currentLang === 'hi' ? 'कार्ड' : 'Card',
      active: activeRoute === 'membership'
    }
  ];

  return (
    <nav
      aria-label="Mobile App Navigation"
      data-testid="mobile-bottom-nav"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFFDF8]/96 border-t border-[#E4DAC9] shadow-[0_-10px_28px_rgba(21,25,29,0.10)] pb-safe"
    >
      <div className="grid grid-cols-6 items-stretch px-1.5 pt-1 pb-1.5 gap-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`mobile-bottom-tab-${item.id}`}
              data-route-target={item.route}
              onClick={() => onNavigate(item.route)}
              aria-current={item.active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[50px] px-0.5 rounded-2xl transition-all duration-150 cursor-pointer active:scale-[0.95] ${
                item.active
                  ? 'text-[#126B45] bg-[#EAF5EF]'
                  : 'text-[#55606A] hover:text-[#15191D] active:bg-[#F2ECE1]'
              }`}
            >
              {item.active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-full bg-gradient-to-r from-[#FF9933] to-[#E87722]"
                />
              )}
              <Icon
                className={`w-[18px] h-[18px] shrink-0 transition-transform ${
                  item.active ? 'text-[#E87722] scale-105' : 'text-[#55606A]'
                }`}
                aria-hidden={true}
              />
              <span
                className={`text-[9.5px] leading-tight font-marathi truncate max-w-full ${
                  item.active ? 'font-extrabold text-[#126B45]' : 'font-semibold'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
