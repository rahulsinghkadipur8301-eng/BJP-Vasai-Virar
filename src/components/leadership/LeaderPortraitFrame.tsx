import React from 'react';
import { BjpEmblem } from '../BvaEmblem';

interface LeaderPortraitFrameProps {
  leaderId: string;
  src?: string;
  alt: string;
  kicker?: string;
  title?: string;
  heightClass?: string;
  className?: string;
  hoverZoom?: boolean;
  pendingLabel?: string;
  focalSide?: 'left' | 'right' | 'center';
}

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(Adv\.|Dr\.|Shri|Smt\.|अॅड\.|डॉ\.|श्री\.?|सौ\.?)\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BJP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Dignified Editorial Portrait Frame for BJP Vasai Virar Palghar:
 * - Renders authentic user-supplied portraits cleanly without face distortion or cropping.
 * - Renders a clean Saffron / Ivory / Lotus-Green typographic monogram plate when an
 *   official photograph is not yet verified (zero synthetic/AI portraits).
 */
export const LeaderPortraitFrame: React.FC<LeaderPortraitFrameProps> = ({
  leaderId,
  src,
  alt,
  kicker,
  title,
  heightClass = 'h-72 sm:h-[310px]',
  className = '',
  hoverZoom = true,
  pendingLabel = 'Official Portrait Pending',
  focalSide = 'center'
}) => {
  const hasOverlay = Boolean(kicker || title);
  const initials = getInitials(title || alt);

  if (!src) {
    return (
      <div
        data-leader-id={leaderId}
        className={`relative w-full ${heightClass} overflow-hidden flex flex-col items-center justify-center select-none bg-gradient-to-br from-[#FFF7ED] via-[#FAF9F5] to-[#ECFDF5] border-b border-[#E5E7EB] ${className}`}
      >
        {/* Subtle Saffron-Green Architectural Hairline */}
        <div
          aria-hidden="true"
          className="absolute inset-x-6 top-5 h-px opacity-45"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, #FF6B00 45%, #138808 55%, transparent 100%)'
          }}
        />

        {/* Monogram Crest */}
        <div className="relative z-10 flex flex-col items-center gap-3 px-6 text-center pb-8">
          <div className="w-24 h-24 rounded-full bg-white border-2 border-[#FF6B00]/35 shadow-[0_10px_28px_rgba(255,107,0,0.12)] flex flex-col items-center justify-center">
            <BjpEmblem size={24} className="mb-1" />
            <span className="text-xl font-black tracking-wider text-[#111827] font-display">
              {initials}
            </span>
          </div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[#64748B]">
            {pendingLabel}
          </span>
        </div>

        {hasOverlay && (
          <div className="absolute inset-x-0 bottom-0 z-20 px-5 py-3.5 bg-gradient-to-t from-[#111827] via-[#111827]/92 to-transparent text-white">
            {kicker && (
              <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#FF6B00]">
                {kicker}
              </p>
            )}
            {title && (
              <h3 className="text-lg font-black font-marathi leading-tight mt-0.5">
                {title}
              </h3>
            )}
          </div>
        )}
      </div>
    );
  }

  const focalTransformClass =
    focalSide === 'left'
      ? 'scale-[1.32] translate-x-[17%] translate-y-[4%]'
      : focalSide === 'right'
      ? 'scale-[1.32] -translate-x-[17%] translate-y-[4%]'
      : '';

  return (
    <div
      data-leader-id={leaderId}
      className={`relative w-full ${heightClass} overflow-hidden flex items-end justify-center select-none bg-gradient-to-b from-[#FFF7ED] via-[#FAF9F5] to-[#EFE8DC] ${className}`}
    >
      {/* Subtle Saffron Studio Rim Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 36%, rgba(255, 107, 0, 0.14) 0%, rgba(212, 160, 0, 0.06) 52%, rgba(250, 249, 245, 0) 84%)'
        }}
      />

      <div
        className="absolute inset-x-6 top-4 h-px pointer-events-none opacity-45"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, #FF6B00 50%, transparent 100%)'
        }}
      />

      {/* Authentic Portrait Image */}
      <div
        className={`relative z-10 w-full h-full flex items-end justify-center pt-5 px-4 transition-transform duration-500 ease-out ${
          hoverZoom ? 'group-hover:scale-[1.03]' : ''
        }`}
      >
        <img
          src={src}
          alt={alt}
          className={`h-[92%] w-auto max-w-[92%] object-contain object-bottom drop-shadow-[0_14px_24px_rgba(17,24,39,0.22)] ${focalTransformClass}`}
          loading="lazy"
        />
      </div>

      {/* Soft Charcoal Bottom Scrim for Overlay Legibility */}
      <div
        className={`absolute inset-x-0 bottom-0 pointer-events-none z-20 ${
          hasOverlay ? 'h-28' : 'h-12'
        }`}
        style={{
          background: hasOverlay
            ? 'linear-gradient(to top, rgba(17, 24, 39, 0.96) 0%, rgba(17, 24, 39, 0.72) 55%, rgba(17, 24, 39, 0) 100%)'
            : 'linear-gradient(to top, rgba(17, 24, 39, 0.16) 0%, rgba(17, 24, 39, 0) 100%)'
        }}
      />

      {hasOverlay && (
        <div className="absolute inset-x-5 bottom-3.5 z-30 text-white">
          {kicker && (
            <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#FDBA74]">
              {kicker}
            </p>
          )}
          {title && (
            <h3 className="text-lg sm:text-xl font-black font-marathi leading-tight mt-0.5 drop-shadow-sm">
              {title}
            </h3>
          )}
        </div>
      )}
    </div>
  );
};
