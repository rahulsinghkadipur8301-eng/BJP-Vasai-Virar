import React, { useEffect, useState } from 'react';
import { Building2, HeartHandshake, Landmark, Scale } from 'lucide-react';
import {
  NATIONAL_MILESTONE_CATEGORY_META,
  NATIONAL_MILESTONES_COPY,
  NationalMilestoneCategory
} from '../../data/dossier/nationalMilestones';
import { Lang, t } from '../../data/dossier/types';

interface MilestoneImageFrameProps {
  src: string;
  alt: string;
  title: string;
  category: NationalMilestoneCategory;
  width?: number;
  height?: number;
  priority?: boolean;
  archivalPhotoYear?: string;
  currentLang: Lang;
  className?: string;
  imageClassName?: string;
  compactCaption?: boolean;
}

export const MilestoneCategoryIcon: React.FC<{
  category: NationalMilestoneCategory;
  className?: string;
}> = ({ category, className = 'w-6 h-6' }) => {
  switch (category) {
    case 'reforms':
      return <Scale className={className} aria-hidden="true" />;
    case 'landmarks':
      return <Landmark className={className} aria-hidden="true" />;
    case 'economy':
      return <Building2 className={className} aria-hidden="true" />;
    case 'public-services':
      return <HeartHandshake className={className} aria-hidden="true" />;
  }
};

export const MilestoneImageFrame: React.FC<MilestoneImageFrameProps> = ({
  src,
  alt,
  title,
  category,
  width = 960,
  height = 540,
  priority = false,
  archivalPhotoYear,
  currentLang,
  className = '',
  imageClassName = '',
  compactCaption = false
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div className={className}>
      <div
        className={`${
          compactCaption ? 'aspect-[2/1]' : 'aspect-video'
        } w-full overflow-hidden bg-[#F2ECE1] border-b border-[#E6DFD3]`}
      >
        {failed || !src ? (
          <div
            data-testid="milestone-image-fallback"
            className={`w-full h-full flex flex-col items-center justify-center text-center bg-gradient-to-br from-[#FAF6EE] via-[#F4EBDC] to-[#EFE4D1] ${
              compactCaption ? 'gap-1 px-2.5' : 'gap-2.5 px-5'
            }`}
          >
            <span
              className={`rounded-xl bg-white/90 border border-[#DFD6C7] text-[#B8520A] flex items-center justify-center shadow-xs ${
                compactCaption ? 'w-7 h-7' : 'w-12 h-12 rounded-2xl'
              }`}
            >
              <MilestoneCategoryIcon
                category={category}
                className={compactCaption ? 'w-3.5 h-3.5' : 'w-6 h-6'}
              />
            </span>
            <p className={`font-bold text-[#126B45] ${compactCaption ? 'text-[9.5px]' : 'text-xs'}`}>
              {t(NATIONAL_MILESTONE_CATEGORY_META[category], currentLang)}
            </p>
            <p
              className={`font-display font-extrabold text-[#15191D] leading-snug line-clamp-2 ${
                compactCaption ? 'text-[10.5px] max-w-[18ch]' : 'text-sm max-w-[26ch]'
              }`}
            >
              {title}
            </p>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover object-top transition-transform duration-200 motion-reduce:transition-none ${imageClassName}`}
          />
        )}
      </div>
      {archivalPhotoYear && (
        <p
          className={
            compactCaption
              ? 'px-2 pt-0.5 text-[9px] leading-tight font-medium text-[#58626B] tabular-nums truncate'
              : 'px-4 pt-2 text-[11px] font-medium text-[#58626B] tabular-nums'
          }
        >
          {t(NATIONAL_MILESTONES_COPY.archivalLabel, currentLang)} · {archivalPhotoYear}
        </p>
      )}
    </div>
  );
};
