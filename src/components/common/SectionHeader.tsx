import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Lang, LocalizedText, t } from '../../data/dossier/types';

type HeaderCopy = string | LocalizedText;

interface SectionHeaderProps {
  eyebrow?: HeaderCopy;
  title: HeaderCopy;
  subtitle?: HeaderCopy;
  summary?: HeaderCopy;
  currentLang?: Lang;
  align?: 'center' | 'left';
  theme?: 'light' | 'dark';
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  titleId?: string;
  children?: React.ReactNode;
}

const resolveHeaderCopy = (copy: HeaderCopy, lang: Lang): string =>
  typeof copy === 'string' ? copy : t(copy, lang);

/**
 * Standardised clean centred section heading system:
 * - Renders directly against the main page canvas (no box wrappers, no borders, no decorative bars).
 * - Balanced spacing, clear typographic hierarchy, and smooth bidirectional scroll reveal.
 */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  summary,
  currentLang = 'mr',
  align = 'center',
  theme = 'light',
  as = 'h2',
  className = '',
  titleId,
  children
}) => {
  const prefersReduced = useReducedMotion();
  const isCenter = align === 'center';
  const isDark = theme === 'dark';
  const descriptionCopy = subtitle ?? summary;
  const HeadingTag = as;

  const content = (
    <div
      className={`mb-8 sm:mb-10 ${
        isCenter ? 'text-center mx-auto max-w-3xl' : 'text-left max-w-3xl'
      } ${className}`}
    >
      {eyebrow && (
        <p
          className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.16em] font-display mb-2 ${
            isDark ? 'text-[#F4D391]' : 'text-[#B44300]'
          }`}
        >
          {resolveHeaderCopy(eyebrow, currentLang)}
        </p>
      )}

      <HeadingTag
        id={titleId}
        className={`text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold tracking-tight leading-[1.2] font-marathi ${
          isDark ? 'text-white' : 'text-[#1E293B]'
        }`}
      >
        {resolveHeaderCopy(title, currentLang)}
      </HeadingTag>

      {descriptionCopy && (
        <p
          className={`mt-2.5 text-sm sm:text-[15.5px] leading-relaxed font-marathi ${
            isCenter ? 'mx-auto max-w-2xl' : 'max-w-2xl'
          } ${isDark ? 'text-white/80' : 'text-[#64748B]'}`}
        >
          {resolveHeaderCopy(descriptionCopy, currentLang)}
        </p>
      )}

      {children && (
        <div className={`mt-4 flex flex-wrap gap-2 ${isCenter ? 'justify-center' : 'justify-start'}`}>
          {children}
        </div>
      )}
    </div>
  );

  if (prefersReduced) {
    return content;
  }

  return (
    <motion.div
      initial={{ opacity: 0.2, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.25 }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
    >
      {content}
    </motion.div>
  );
};
