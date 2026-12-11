import React from 'react';
import { useReducedMotion } from 'motion/react';
import { Lang } from '../data/dossier/types';
import { BvaMembershipSection } from '../components/membership/BvaMembershipSection';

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

  return (
    <div data-testid="membership-page-view" className="w-full pb-12">
      <BvaMembershipSection
        currentLang={currentLang}
        prefersReducedMotion={prefersReduced}
        initialTab={defaultTab}
      />
    </div>
  );
};
