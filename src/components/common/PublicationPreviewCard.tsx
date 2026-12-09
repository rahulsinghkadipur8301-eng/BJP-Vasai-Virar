import React from 'react';
import { ArrowUpRight, BookOpenCheck, Building2, Droplets, FileText, Landmark, Scale } from 'lucide-react';
import { Lang, PublicationRecord, t } from '../../data/dossier/types';

interface PublicationPreviewCardProps {
  publication: PublicationRecord;
  currentLang: Lang;
  compact?: boolean;
}

interface DocTheme {
  accent: string;
  surface: string;
  headerBg: string;
  code: string;
  icon: 'eci' | 'mmrda' | 'pwd' | 'bjp' | 'sec';
}

function getDocumentTheme(id: string): DocTheme {
  if (id.includes('surya') || id.includes('mmrda')) {
    return {
      accent: '#0E6B45',
      surface: '#F0FDF4',
      headerBg: '#0E6B45',
      code: 'MMRDA / REGIONAL-INFRA',
      icon: 'mmrda'
    };
  }
  if (id.includes('bjp')) {
    return {
      accent: '#FF6B00',
      surface: '#FFF7ED',
      headerBg: '#B44300',
      code: 'BJP / DIGITAL-LIBRARY',
      icon: 'bjp'
    };
  }
  if (id.includes('vvcmc') || id.includes('palghar')) {
    return {
      accent: '#138808',
      surface: '#F0FDF4',
      headerBg: '#1E293B',
      code: 'CIVIC / DISTRICT-PORTAL',
      icon: 'pwd'
    };
  }
  return {
    accent: '#B44300',
    surface: '#FAF9F5',
    headerBg: '#111827',
    code: 'OFFICIAL / PUBLIC-RECORD',
    icon: 'sec'
  };
}

const DocIcon: React.FC<{ kind: DocTheme['icon'] }> = ({ kind }) => {
  switch (kind) {
    case 'mmrda':
      return <Droplets className="w-4 h-4 text-[#FDBA74]" />;
    case 'pwd':
      return <Building2 className="w-4 h-4 text-[#FDBA74]" />;
    case 'bjp':
      return <BookOpenCheck className="w-4 h-4 text-[#FDBA74]" />;
    case 'sec':
      return <Scale className="w-4 h-4 text-[#FDBA74]" />;
    default:
      return <Landmark className="w-4 h-4 text-[#FDBA74]" />;
  }
};

export const PublicationPreviewCard: React.FC<PublicationPreviewCardProps> = ({
  publication,
  currentLang,
  compact = false
}) => {
  const theme = getDocumentTheme(publication.id);

  return (
    <a
      href={publication.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-[#FF6B00] hover:shadow-[0_14px_34px_rgba(255,107,0,0.1)] hover:-translate-y-1"
    >
      <div className="relative p-4 sm:p-5 border-b border-[#E5E7EB]" style={{ backgroundColor: theme.surface }}>
        <div className="relative z-10 rounded-xl bg-white border border-[#E5E7EB] shadow-2xs overflow-hidden">
          <div
            className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-white"
            style={{ backgroundColor: theme.headerBg }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <DocIcon kind={theme.icon} />
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider truncate">
                {theme.code}
              </span>
            </div>
            <span className="text-[9px] font-mono font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-white/15 text-white shrink-0">
              {publication.fileType}
            </span>
          </div>

          <div className="p-3.5 flex items-center justify-between text-[11px] font-mono text-[#64748B]">
            <span className="font-bold text-[#111827] truncate">{publication.issuingOrg}</span>
            <span className="shrink-0 tabular-nums">{publication.date}</span>
          </div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-[#64748B] uppercase tracking-wider">
            <span className="font-bold text-[#B44300]">{publication.language}</span>
            <span>{publication.date}</span>
          </div>
          <h4
            className={`${
              compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
            } font-black text-[#111827] group-hover:text-[#B44300] font-marathi leading-snug transition-colors`}
          >
            {t(publication.title, currentLang)}
          </h4>
          <p className={`text-xs text-[#475569] leading-relaxed font-marathi ${compact ? 'line-clamp-2' : 'line-clamp-3'}`}>
            {t(publication.description, currentLang)}
          </p>
        </div>

        <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#B44300]">
            <FileText className="w-3.5 h-3.5 text-[#138808]" />
            <span>
              {currentLang === 'mr' ? 'अधिकृत दस्तऐवज उघडा' : 'Open Official Reference'}
            </span>
          </span>
          <ArrowUpRight className="w-4 h-4 text-[#FF6B00] shrink-0" />
        </div>
      </div>
    </a>
  );
};
