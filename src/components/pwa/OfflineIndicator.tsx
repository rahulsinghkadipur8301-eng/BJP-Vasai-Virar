import React from 'react';
import { IdCard, WifiOff } from 'lucide-react';
import { Lang } from '../../data/dossier/types';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { getOfflineBadgeLabel, resolveOfflineSavedCard } from '../../utils/pwaRules';

interface OfflineIndicatorProps {
  currentLang: Lang;
  onOpenSavedCard?: () => void;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  currentLang,
  onOpenSavedCard
}) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  const copy = getOfflineBadgeLabel(currentLang);
  const savedCard =
    typeof window !== 'undefined' ? resolveOfflineSavedCard(window.localStorage) : null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="pwa-offline-indicator"
      className="fixed bottom-[72px] md:bottom-4 inset-x-3 md:inset-x-auto md:left-4 z-50 flex items-center justify-between gap-3 rounded-xl bg-[#111827] text-white border border-[#FF6B00]/60 px-3.5 py-2.5 shadow-xl max-w-md"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <WifiOff className="w-4 h-4 text-[#FF6B00] shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-xs font-extrabold leading-tight font-marathi">{copy.offlineTitle}</p>
          <p className="text-[11px] text-slate-200 leading-snug truncate font-marathi">
            {copy.offlineSubtitle}
          </p>
        </div>
      </div>

      {savedCard && onOpenSavedCard && (
        <button
          type="button"
          onClick={onOpenSavedCard}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-[#FF6B00] text-white text-[11px] font-black whitespace-nowrap shrink-0 cursor-pointer"
        >
          <IdCard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="font-marathi">{copy.viewCardCta}</span>
        </button>
      )}
    </div>
  );
};
