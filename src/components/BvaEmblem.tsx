import React from 'react';

export interface BjpEmblemProps {
  className?: string;
  size?: number;
  variant?: 'navbar' | 'badge' | 'full' | 'hero';
  alt?: string;
  priority?: boolean;
}

/**
 * BJP Lotus Symbol Emblem Component
 * Renders crisp SVG saffron & lotus-green emblem assets (/bjp_lotus_mark.svg and /bjp_logo.svg)
 */
export const BjpEmblem: React.FC<BjpEmblemProps> = ({
  className = '',
  size = 52,
  variant = 'badge',
  alt = 'BJP Lotus Symbol — Bharatiya Janata Party',
  priority = false
}) => {
  if (variant === 'navbar') {
    return (
      <div
        className={`relative inline-flex items-center justify-center shrink-0 rounded-full overflow-hidden border-2 border-[#FF6B00] shadow-xs bg-white transition-all duration-200 hover:shadow-md hover:border-[#075A39] ${className}`}
        style={{
          height: `${size}px`,
          width: `${size}px`
        }}
      >
        <img
          src="/bjp_logo.svg"
          alt={alt}
          className="w-full h-full object-contain p-1"
          loading={priority ? 'eager' : 'lazy'}
        />
      </div>
    );
  }

  if (variant === 'hero') {
    return (
      <div
        className={`relative inline-flex items-center justify-center shrink-0 rounded-2xl overflow-hidden border border-[#FF6B00]/45 shadow-sm bg-white p-1.5 ${className}`}
        style={{
          height: `${size}px`,
          width: `${size}px`
        }}
      >
        <img
          src="/bjp_logo.svg"
          alt={alt}
          className="w-full h-full object-contain"
          loading="eager"
        />
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <div
        className={`inline-flex items-center justify-center shrink-0 rounded-xl bg-white p-1.5 border border-[#FF6B00]/30 ${className}`}
        style={{
          height: `${size}px`,
          width: `${size}px`
        }}
      >
        <img
          src="/bjp_logo.svg"
          alt={alt}
          className="w-full h-full object-contain"
          loading={priority ? 'eager' : 'lazy'}
        />
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 rounded-full overflow-hidden border border-[#FF6B00]/50 shadow-2xs bg-white ${className}`}
      style={{
        height: `${size}px`,
        width: `${size}px`
      }}
    >
      <img
        src="/bjp_logo.svg"
        alt={alt}
        className="w-full h-full object-contain p-1"
        loading={priority ? 'eager' : 'lazy'}
      />
    </div>
  );
};

/** Backward-compatible export alias so existing imports remain intact */
export const BvaEmblem = BjpEmblem;
