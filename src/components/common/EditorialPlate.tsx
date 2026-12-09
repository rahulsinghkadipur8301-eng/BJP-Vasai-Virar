import React from 'react';
import { Compass, FileText, Landmark, MapPin, ShieldCheck } from 'lucide-react';

interface EditorialPlateProps {
  eyebrow: string;
  title: string;
  meta?: string;
  note?: string;
  variant?: 'navy' | 'slate' | 'gold' | 'saffron' | 'green';
  icon?: 'landmark' | 'document' | 'compass' | 'map' | 'shield';
  className?: string;
}

/**
 * Editorial typographic & architectural reference plate used wherever a slot
 * does not have its own unique verified photograph—preventing image repetition
 * or misleading generic photography.
 */
export const EditorialPlate: React.FC<EditorialPlateProps> = ({
  eyebrow,
  title,
  meta,
  note,
  variant = 'saffron',
  icon = 'document',
  className = 'h-56'
}) => {
  const IconComp =
    icon === 'landmark'
      ? Landmark
      : icon === 'compass'
      ? Compass
      : icon === 'map'
      ? MapPin
      : icon === 'shield'
      ? ShieldCheck
      : FileText;

  const styles =
    variant === 'green'
      ? {
          bg: 'bg-gradient-to-br from-[#F0FDF4] via-[#FFFFFF] to-[#ECFDF5] text-[#111827]',
          eyebrow: 'text-[#0E6B45]',
          meta: 'text-slate-600',
          border: 'border-[#138808]/25',
          iconBg: 'bg-[#138808] text-white'
        }
      : variant === 'gold'
      ? {
          bg: 'bg-gradient-to-br from-[#FFFDF2] via-[#FAF9F5] to-[#FEF3C7] text-[#111827]',
          eyebrow: 'text-[#B44300]',
          meta: 'text-slate-700',
          border: 'border-[#D4A000]/35',
          iconBg: 'bg-[#FF6B00] text-white'
        }
      : variant === 'slate'
      ? {
          bg: 'bg-gradient-to-br from-[#FAF9F5] via-[#FFFFFF] to-[#F1F5F9] text-[#111827]',
          eyebrow: 'text-[#1E293B]',
          meta: 'text-slate-600',
          border: 'border-slate-200',
          iconBg: 'bg-[#1E293B] text-white'
        }
      : {
          bg: 'bg-gradient-to-br from-[#FFF7ED] via-[#FAF9F5] to-[#FFFFFF] text-[#111827]',
          eyebrow: 'text-[#B44300]',
          meta: 'text-slate-600',
          border: 'border-[#FF6B00]/22',
          iconBg: 'bg-[#FF6B00] text-white'
        };

  return (
    <div
      className={`relative w-full ${className} overflow-hidden flex flex-col justify-between p-5 sm:p-6 border ${styles.border} ${styles.bg}`}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="bjp-plate-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="currentColor" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bjp-plate-grid)" />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className={`text-[10px] font-mono font-bold uppercase tracking-[0.2em] ${styles.eyebrow}`}>
          {eyebrow}
        </span>
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${styles.iconBg}`}>
          <IconComp className="w-4 h-4" />
        </span>
      </div>

      <div className="relative z-10 space-y-1.5 my-auto py-2">
        <p className="text-lg sm:text-xl font-black font-marathi leading-snug line-clamp-2">
          {title}
        </p>
        {meta && <p className={`text-xs font-mono ${styles.meta}`}>{meta}</p>}
      </div>

      {note && (
        <p className={`relative z-10 text-[11px] leading-snug pt-2.5 border-t ${styles.border} ${styles.meta}`}>
          {note}
        </p>
      )}
    </div>
  );
};
