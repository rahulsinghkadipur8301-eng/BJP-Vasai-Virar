import React from 'react';
import { Compass, Home, IdCard, Landmark, Users } from 'lucide-react';
import { Lang, RouteId } from '../data/dossier/types';

interface MobileBottomNavProps {
  currentLang: Lang;
  activeRoute: RouteId;
  activeHomeSection: RouteId;
  onJumpHomeSection: (route: RouteId) => void;
  onJumpMembership: () => void;
  onNavigate: (route: RouteId, subTab?: string, originSectionId?: string) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentLang,
  activeRoute,
  activeHomeSection,
  onJumpHomeSection,
  onJumpMembership
}) => {
  const effectiveActive = activeRoute === 'home' ? activeHomeSection : activeRoute;

  const items: {
    id: string;
    label: { mr: string; en: string; hi: string };
    icon: React.ComponentType<{ className?: string }>;
    action: () => void;
    isMembership?: boolean;
  }[] = [
    {
      id: 'home',
      label: { mr: 'मुख्य', en: 'Home', hi: 'होम' },
      icon: Home,
      action: () => onJumpHomeSection('home')
    },
    {
      id: 'leadership',
      label: { mr: 'नेतृत्व', en: 'Leaders', hi: 'नेतृत्व' },
      icon: Users,
      action: () => onJumpHomeSection('leadership')
    },
    {
      id: 'bjp-membership',
      label: { mr: 'सदस्यत्व', en: 'Member', hi: 'सदस्य' },
      icon: IdCard,
      action: onJumpMembership,
      isMembership: true
    },
    {
      id: 'development',
      label: { mr: 'विकास', en: 'Infra', hi: 'विकास' },
      icon: Landmark,
      action: () => onJumpHomeSection('development')
    },
    {
      id: 'explore',
      label: { mr: 'नकाशा', en: 'Explore', hi: 'नक्शा' },
      icon: Compass,
      action: () => onJumpHomeSection('explore')
    }
  ];

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      data-testid="mobile-bottom-nav"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/96 backdrop-blur-md border-t border-[#E5E7EB] shadow-[0_-6px_20px_rgba(17,24,39,0.08)] pb-safe"
    >
      <div className="grid grid-cols-5 items-center gap-1 px-1.5 py-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = !item.isMembership && effectiveActive === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={item.isMembership ? 'mobile-nav-membership-btn' : undefined}
              onClick={item.action}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 transition-all cursor-pointer ${
                item.isMembership
                  ? 'bg-[#FF6B00] text-white shadow-xs ring-1 ring-[#B44300]/30 active:scale-[0.97]'
                  : isActive
                  ? 'bg-[#FFF4EB] text-[#B44300] ring-1 ring-[#FF6B00]/40 shadow-2xs'
                  : 'text-[#475569] active:bg-[#FAF9F5]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  item.isMembership
                    ? 'text-white'
                    : isActive
                    ? 'text-[#FF6B00]'
                    : 'text-[#475569]'
                }`}
              />
              <span className="text-[9px] min-[360px]:text-[9.5px] min-[390px]:text-[10px] tracking-tight font-bold font-marathi leading-none max-w-full truncate">
                {item.label[currentLang]}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
