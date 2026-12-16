import React, { Suspense } from 'react';
import { useReducedMotion } from 'motion/react';
import { Lang } from '../data/dossier/types';
import { lazyWithRetry } from '../utils/lazyWithRetry';

const BvaMembershipSection = lazyWithRetry(() =>
  import('../components/membership/BvaMembershipSection').then((m) => ({
    default: m.BvaMembershipSection
  }))
);

interface MembershipViewProps {
  currentLang: Lang;
  initialSubTab?: string;
}

export const MembershipView: React.FC<MembershipViewProps> = ({
  currentLang,
  initialSubTab
}) => {
  const prefersReduced = Boolean(useReducedMotion());

  const defaultTab =
    initialSubTab === 'lookup' || initialSubTab === 'find' || initialSubTab === 'verify'
      ? 'lookup'
      : 'register';

  const tr = (en: string, mr: string, hi: string) =>
    currentLang === 'mr' ? mr : currentLang === 'hi' ? hi : en;

  return (
    <div data-testid="membership-page-view" className="w-full pb-12">
      <Suspense
        fallback={
          <div className="bva-container py-16 flex flex-col items-center justify-center gap-3 text-center">
            <div className="w-8 h-8 rounded-full border-3 border-[#EA580C] border-t-transparent animate-spin" />
            <p className="text-sm font-bold text-[#15191D]">
              {tr('Loading Membership Portal…', 'सदस्यत्व पोर्टल लोड होत आहे…', 'सदस्यता पोर्टल लोड हो रहा है…')}
            </p>
          </div>
        }
      >
        <BvaMembershipSection
          currentLang={currentLang}
          prefersReducedMotion={prefersReduced}
          initialTab={defaultTab}
        />
      </Suspense>
    </div>
  );
};
