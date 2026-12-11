import React from 'react';

export interface BjpEmblemProps {
  className?: string;
  size?: number;
  variant?: 'navbar' | 'badge' | 'full' | 'hero' | 'monochrome-light' | 'color';
  alt?: string;
  priority?: boolean;
}

/**
 * BJP Lotus Symbol Emblem Component
 * Default treatment: original full-color BJP lotus emblem across navbar, headers, and brand marks.
 * Use variant="monochrome-light" strictly on dark navy surfaces.
 */
export const BjpEmblem: React.FC<BjpEmblemProps> = ({
  className = '',
  size = 34,
  variant = 'navbar',
  alt = 'BJP Lotus Symbol — Bharatiya Janata Party',
  priority = false
}) => {
  const filterClass =
    variant === 'monochrome-light'
      ? 'grayscale contrast-125 brightness-0 invert'
      : '';

  if (variant === 'navbar') {
    return (
      <span
        data-testid="bjp-emblem-color"
        className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-200 ${className}`}
        style={{
          height: `${size}px`,
          width: `${size}px`
        }}
      >
        <img
          src="/bjp_logo.svg"
          alt={alt}
          className={`w-full h-full object-contain ${filterClass}`}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
        />
      </span>
    );
  }

  if (variant === 'monochrome-light') {
    return (
      <span
        data-testid="bjp-emblem-monochrome-light"
        className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
        style={{
          height: `${size}px`,
          width: `${size}px`
        }}
      >
        <img
          src="/bjp_logo.svg"
          alt={alt}
          className={`w-full h-full object-contain ${filterClass}`}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
        />
      </span>
    );
  }

  if (variant === 'hero' || variant === 'full') {
    return (
      <span
        className={`relative inline-flex items-center justify-center shrink-0 rounded-xl bg-[#FFFDF8] border border-[#E6DFD3] p-1.5 ${className}`}
        style={{
          height: `${size}px`,
          width: `${size}px`
        }}
      >
        <img
          src="/bjp_logo.svg"
          alt={alt}
          className={`w-full h-full object-contain ${filterClass}`}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 rounded-lg bg-[#FFFDF8] border border-[#E6DFD3] p-1 ${className}`}
      style={{
        height: `${size}px`,
        width: `${size}px`
      }}
    >
      <img
        src="/bjp_logo.svg"
        alt={alt}
        className={`w-full h-full object-contain ${filterClass}`}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
      />
    </span>
  );
};

/** Backward-compatible export alias so existing imports remain intact */
export const BvaEmblem = BjpEmblem;
