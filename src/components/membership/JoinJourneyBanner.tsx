import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { Lang, t } from '../../data/dossier/types';

export const JOIN_JOURNEY_BANNER_WEBP_SRC = '/images/artwork/join-journey-banner.webp';
export const JOIN_JOURNEY_BANNER_SRC = '/images/artwork/join-journey-banner.png';

interface JoinJourneyArtworkProps {
  currentLang: Lang;
  onJoin: () => void;
  testIdPrefix: string;
  priority?: boolean;
}

/**
 * Renders the "JOIN THE JOURNEY — Join BJP Vasai-Virar" campaign banner
 * from git-tracked /images/artwork/ (WebP with PNG fallback) with a precision
 * interactive button aligned directly over the artwork's "Join BJP" CTA,
 * plus a generous mobile tap CTA bar on narrow viewports.
 */
const JoinJourneyArtwork: React.FC<JoinJourneyArtworkProps> = ({
  currentLang,
  onJoin,
  testIdPrefix,
  priority = false
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const joinLabel = t(
    {
      mr: 'भाजपमध्ये सामील व्हा — सदस्यत्व पृष्ठ उघडा',
      en: 'Join BJP — Open Membership Page',
      hi: 'भाजपा से जुड़ें — सदस्यता पृष्ठ खोलें'
    },
    currentLang
  );

  const mobileCtaLabel = t(
    {
      mr: 'भाजपमध्ये सामील व्हा',
      en: 'Join BJP',
      hi: 'भाजपा से जुड़ें'
    },
    currentLang
  );

  const mobileSubLabel = t(
    {
      mr: 'तुमचे स्थानिक डिजिटल सदस्यत्व ओळखपत्र त्वरित मिळवा',
      en: 'Get your Vasai–Virar Digital Membership Card',
      hi: 'अपना वसई–विरार डिजिटल सदस्यता कार्ड प्राप्त करें'
    },
    currentLang
  );

  return (
    <div className="w-full bg-[#FAF0DC]">
      <div className="relative w-full aspect-[1864/844] overflow-hidden bg-gradient-to-r from-[#EBD5B3] via-[#F7E7C8] to-[#F5E2BC]">
        {!imgFailed ? (
          <>
            <picture className="block w-full h-full">
              <source srcSet={JOIN_JOURNEY_BANNER_WEBP_SRC} type="image/webp" />
              <img
                src={JOIN_JOURNEY_BANNER_SRC}
                width={1864}
                height={844}
                alt="Join the Journey — Join BJP Vasai-Virar Digital Membership Card"
                loading={priority ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={priority ? 'high' : 'auto'}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover block select-none"
              />
            </picture>

            {/* Precision interactive button aligned to the artwork's "Join BJP" orange CTA (54.83%, 63.51%, 10.46% × 7.70%) with saffron motion glow */}
            <button
              type="button"
              data-testid={`${testIdPrefix}-join-btn`}
              onClick={onJoin}
              aria-label={joinLabel}
              className="bjp-join-glow-btn group absolute left-[54.72%] top-[63.35%] w-[10.72%] h-[8.05%] rounded-[6px] sm:rounded-[8px] cursor-pointer bg-transparent hover:scale-[1.035] active:scale-[0.97] transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#EA580C]"
            >
              {/* Soft breathing saffron-gold aura halo */}
              <span
                aria-hidden="true"
                className="bjp-join-glow-aura pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
              />
              {/* Radiating luminous pulse ring */}
              <span
                aria-hidden="true"
                className="bjp-join-glow-ring pointer-events-none absolute inset-0 rounded-[inherit]"
              />
              {/* Crisp luminous border + sweeping light sheen clipped neatly to the button face */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] ring-1 ring-[#FFE3A3]/80 shadow-[0_0_16px_rgba(255,138,28,0.68),0_0_28px_rgba(234,88,12,0.42)] group-hover:bg-white/15 group-hover:ring-white group-hover:shadow-[0_0_24px_rgba(255,153,51,0.92),0_0_40px_rgba(234,88,12,0.65)] transition-[background-color,box-shadow] duration-150"
              >
                <span className="bjp-join-glow-sheen absolute -inset-y-1 left-0 w-[56%]" />
              </span>
              <span className="sr-only">{joinLabel}</span>
            </button>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 py-8 bg-gradient-to-br from-[#FFF6E5] via-[#FBE8C5] to-[#F4D9A8]">
            <p className="text-2xl sm:text-4xl font-black tracking-tight text-[#5C2800]">
              JOIN THE JOURNEY
            </p>
            <p className="mt-1.5 text-lg sm:text-2xl font-extrabold text-[#F06D0A]">
              Join BJP Vasai–Virar
            </p>
            <p className="mt-2 max-w-md text-xs sm:text-sm font-medium text-[#4A2A10]">
              Help build a cleaner, safer and stronger Vasai–Virar. Become a member of your local BJP team.
            </p>
            <button
              type="button"
              data-testid={`${testIdPrefix}-join-btn`}
              onClick={onJoin}
              className="bjp-join-glow-btn relative mt-4 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#F06D0A] hover:bg-[#D95C00] hover:scale-[1.03] active:scale-[0.98] text-white font-bold text-sm shadow-[0_0_20px_rgba(240,109,10,0.58)] transition-[transform,background-color,box-shadow] duration-150 cursor-pointer"
            >
              <span aria-hidden="true" className="bjp-join-glow-aura pointer-events-none absolute inset-0 -z-10 rounded-[inherit]" />
              <span aria-hidden="true" className="bjp-join-glow-ring pointer-events-none absolute inset-0 rounded-[inherit]" />
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
                <span className="bjp-join-glow-sheen absolute -inset-y-1 left-0 w-[52%]" />
              </span>
              <span className="relative z-10">{mobileCtaLabel}</span>
              <ArrowRight className="relative z-10 w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Mobile-only accessible 44px+ CTA bar below the panoramic artwork for effortless thumb tap */}
      <div className="sm:hidden px-4 py-3 bg-[#FFF8EB] border-t border-[#E8D5B5] flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-[#5C3414] leading-snug">
          {mobileSubLabel}
        </p>
        <button
          type="button"
          data-testid={`${testIdPrefix}-join-btn-mobile`}
          onClick={onJoin}
          className="bjp-join-glow-btn relative inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F06D0A] hover:bg-[#D95C00] active:scale-[0.98] text-white text-sm font-bold shadow-[0_0_18px_rgba(240,109,10,0.55)] transition-[transform,background-color,box-shadow] duration-150 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span aria-hidden="true" className="bjp-join-glow-aura pointer-events-none absolute inset-0 -z-10 rounded-[inherit]" />
          <span aria-hidden="true" className="bjp-join-glow-ring pointer-events-none absolute inset-0 rounded-[inherit]" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <span className="bjp-join-glow-sheen absolute -inset-y-1 left-0 w-[54%]" />
          </span>
          <span className="relative z-10">{mobileCtaLabel}</span>
          <ArrowRight className="relative z-10 w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

interface JoinJourneyWelcomeModalProps {
  open: boolean;
  currentLang: Lang;
  onClose: () => void;
  onJoinMembership: () => void;
}

/**
 * Entry welcome modal shown when the website link is opened.
 * Includes a crisp Cross (×) close button and a working "Join BJP" CTA that
 * closes the modal and navigates directly to the Membership page.
 */
export const JoinJourneyWelcomeModal: React.FC<JoinJourneyWelcomeModalProps> = ({
  open,
  currentLang,
  onClose,
  onJoinMembership
}) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const closeLabel = t(
    {
      mr: 'बंद करा',
      en: 'Close welcome banner',
      hi: 'बंद करें'
    },
    currentLang
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(
        {
          mr: 'भाजप वसई–विरार सदस्यत्व अभियान',
          en: 'Join BJP Vasai–Virar Membership',
          hi: 'भाजपा वसई–विरार सदस्यता अभियान'
        },
        currentLang
      )}
      data-testid="welcome-banner-modal"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-[#0F1713]/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[980px]">
        {/* Crisp high-contrast Cross (×) close button — floats cleanly above the card on mobile so it never overlaps "JOIN THE JOURNEY" */}
        <button
          ref={closeBtnRef}
          type="button"
          data-testid="welcome-banner-close"
          onClick={onClose}
          aria-label={closeLabel}
          className="absolute -top-12 right-0 sm:top-3.5 sm:right-3.5 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#171D1A]/90 hover:bg-[#171D1A] text-white border border-white/40 shadow-lg flex items-center justify-center transition-[transform,background-color] duration-150 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
        </button>

        <div className="w-full rounded-2xl overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.52)] border border-white/30 bg-[#FAF0DC]">
          <JoinJourneyArtwork
            currentLang={currentLang}
            onJoin={onJoinMembership}
            testIdPrefix="welcome-banner"
            priority={true}
          />
        </div>
      </div>
    </div>
  );
};

interface JoinJourneyBottomSectionProps {
  currentLang: Lang;
  onJoinMembership: () => void;
  hideOnMobile?: boolean;
}

/**
 * Persistent campaign banner displayed right above the website footer
 * with a working "Join BJP" button redirecting directly to the Membership page.
 */
export const JoinJourneyBottomSection: React.FC<JoinJourneyBottomSectionProps> = ({
  currentLang,
  onJoinMembership,
  hideOnMobile = false
}) => {
  return (
    <section
      aria-label={t(
        {
          mr: 'भाजप वसई–विरारमध्ये सामील व्हा',
          en: 'Join BJP Vasai–Virar Membership Banner',
          hi: 'भाजपा वसई–विरार से जुड़ें'
        },
        currentLang
      )}
      data-testid="bottom-join-banner-section"
      className={`${hideOnMobile ? 'hidden md:block' : 'block'} relative z-10 w-full py-6 sm:py-10 bg-[#F5F2EB]/70 border-t border-[#E6DFD3]`}
    >
      <div className="bva-container">
        <div className="rounded-2xl overflow-hidden shadow-[0_14px_38px_rgba(23,29,26,0.12)] border border-[#E6D4B8]">
          <JoinJourneyArtwork
            currentLang={currentLang}
            onJoin={onJoinMembership}
            testIdPrefix="bottom-banner"
          />
        </div>
      </div>
    </section>
  );
};
