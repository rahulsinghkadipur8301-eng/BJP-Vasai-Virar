import React, { useMemo } from 'react';
import {
  ArrowRight,
  Building2,
  Users
} from 'lucide-react';
import { Lang, RouteId, t } from '../data/dossier/types';
import { VASAI_VIRAR_DISTRICT_COMMITTEE } from '../data/dossier/leadersDossier';
import {
  LeaderCard,
  PRIMARY_REGIONAL_LEADERS
} from '../components/leadership/LeaderCard';
import { NationalStateLeadership } from '../components/leadership/NationalStateLeadership';
import { NationalMilestonesTeaser } from '../components/milestones/NationalMilestonesTeaser';

interface LeadershipOrgViewProps {
  currentLang: Lang;
  mode: 'leadership' | 'organisation';
  initialLeaderId?: string;
  onNavigate?: (route: RouteId, subTab?: string) => void;
}

export const LeadershipOrgView: React.FC<LeadershipOrgViewProps> = ({
  currentLang,
  mode,
  onNavigate
}) => {
  // Clean municipal & district office-bearers with real uploaded portraits
  const localOrgBearers = useMemo(
    () => [
      {
        id: 'pragya-patil',
        name: {
          mr: 'प्रज्ञा कमलाकर पाटील',
          en: 'Pragya Kamlakar Patil',
          hi: 'प्रज्ञा कमलाकर पाटिल'
        },
        role: {
          mr: 'जिल्हाध्यक्ष, भाजप वसई–विरार · नगरसेविका (जागा १५A)',
          en: 'District President, BJP Vasai–Virar · Corporator (Seat 15A)',
          hi: 'जिला अध्यक्ष, भाजपा वसई–विरार · पार्षद (सीट 15A)'
        },
        portraitSrc: '/images/leaders/pragnya_patil.png'
      },
      {
        id: 'ashok-shelke',
        name: {
          mr: 'अशोक गजानन शेळके',
          en: 'Ashok Gajanan Shelke',
          hi: 'अशोक गजानन शेलके'
        },
        role: {
          mr: 'VVCMC भाजप गटनेते (जानेवारी २०२६ घोषणा) · जागा २२A',
          en: 'BJP VVCMC Group Leader (Jan 2026 announcement) · Seat 22A',
          hi: 'भाजपा VVCMC समूह नेता (जनवरी 2026 घोषणा) · सीट 22A'
        },
        portraitSrc: '/images/leaders/ashok_shelke.png'
      },
      {
        id: 'manoj-patil',
        name: {
          mr: 'मनोज गोपाळ पाटील',
          en: 'Manoj Gopal Patil',
          hi: 'मनोज गोपाल पाटिल'
        },
        role: {
          mr: 'VVCMC भाजप नगरसेवक · जागा ११D (प्रशासकीय प्रभाग E)',
          en: 'VVCMC BJP Corporator · Seat 11D (Admin Ward E)',
          hi: 'VVCMC भाजपा पार्षद · सीट 11D (प्रशासनिक वार्ड E)'
        },
        portraitSrc: '/images/leaders/manoj_patil.png'
      },
      {
        id: 'bharatsing-rajput',
        name: {
          mr: 'भरतसिंग राजपूत',
          en: 'Bharatsing Rajput',
          hi: 'भरतसिंह राजपूत'
        },
        role: {
          mr: 'जिल्हाध्यक्ष, भाजप पालघर',
          en: 'District President, BJP Palghar',
          hi: 'जिला अध्यक्ष, भाजपा पालघर'
        },
        portraitSrc: '/images/leaders/bharat_rajput.png'
      }
    ],
    []
  );

  return (
    <div className="bva-section">
      <div className="bva-container space-y-12">
        {/* VERY FIRST SECTION: National & Maharashtra Guidance / National & State Leadership */}
        <NationalStateLeadership currentLang={currentLang} embeddedInPage={true} />

        {/* Regional Leadership Page Header */}
        <header className="space-y-3 max-w-3xl">
          <p className="bva-section-eyebrow">
            {mode === 'leadership'
              ? t(
                  {
                    mr: 'वसई · विरार · नालासोपारा · पालघर',
                    en: 'Vasai · Virar · Nalasopara · Palghar',
                    hi: 'वसई · विरार · नालासोपारा · पालघर'
                  },
                  currentLang
                )
              : t(
                  {
                    mr: 'जिल्हा व महापालिका कार्यकारिणी',
                    en: 'Regional Executive & Municipal Team',
                    hi: 'क्षेत्रीय कार्यकारिणी एवं नगर निगम टीम'
                  },
                  currentLang
                )}
          </p>
          <h1 className="bva-section-title">
            {mode === 'leadership'
              ? t(
                  {
                    mr: 'आमचे नेतृत्व',
                    en: 'Our Leadership',
                    hi: 'हमारा नेतृत्व'
                  },
                  currentLang
                )
              : t(
                  {
                    mr: 'वसई–विरार जिल्हा कार्यकारिणी व नगरसेवक',
                    en: 'Vasai–Virar Executive & Municipal Representatives',
                    hi: 'वसई–विरार जिला कार्यकारिणी एवं पार्षद'
                  },
                  currentLang
                )}
          </h1>
          <p className="bva-section-summary">
            {t(
              {
                mr: 'पालघर लोकसभा तसेच नालासोपारा व वसई विधानसभेचे निर्वाचित लोकप्रतिनिधी आणि वसई–विरार महानगरपालिकेतील स्थानिक नेतृत्व.',
                en: 'Elected Parliamentary and Assembly representatives serving Vasai, Virar, Nalasopara, and Palghar alongside local municipal and executive leadership.',
                hi: 'पालघर लोकसभा तथा नालासोपारा एवं वसई विधानसभा के निर्वाचित जनप्रतिनिधि और स्थानीय नगर निगम व जिला नेतृत्व।'
              },
              currentLang
            )}
          </p>
        </header>

        {/* Primary 3-Leader Showcase Grid (Exact Phase 5 Order) */}
        <section aria-labelledby="primary-regional-leadership" className="space-y-6">
          <h2 id="primary-regional-leadership" className="sr-only">
            Elected Parliamentary and Assembly Leadership
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
            {PRIMARY_REGIONAL_LEADERS.map((leader, idx) => (
              <LeaderCard
                key={leader.id}
                leader={leader}
                currentLang={currentLang}
                index={idx}
              />
            ))}
          </div>
        </section>

        {/* National Milestones Since 2014 (Compact Teaser -> Dedicated Full Page) */}
        <section
          id="leadership-national-milestones"
          aria-labelledby="leadership-national-milestones-heading"
          className="pt-8 border-t border-[#E6DFD3]"
        >
          <NationalMilestonesTeaser
            currentLang={currentLang}
            variant="leadership"
            onOpenMilestonesPage={(category) => onNavigate?.('national-milestones', category)}
          />
        </section>

        {/* Local Municipal & District Leadership */}
        <section aria-labelledby="local-executive-heading" className="space-y-6 pt-4 border-t border-[#E6DFD3]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="bva-section-eyebrow">
                {t(
                  {
                    mr: 'स्थानिक महापालिका व जिल्हा नेतृत्व',
                    en: 'Municipal & District Office-Bearers',
                    hi: 'नगर निगम एवं जिला पदाधिकारी'
                  },
                  currentLang
                )}
              </p>
              <h2
                id="local-executive-heading"
                className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#15191D]"
              >
                {t(
                  {
                    mr: 'वसई–विरार व पालघर स्थानिक नेतृत्व',
                    en: 'Vasai–Virar & Palghar Office-Bearers',
                    hi: 'वसई–विरार एवं पालघर स्थानीय नेतृत्व'
                  },
                  currentLang
                )}
              </h2>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('elections', 'nagarsevaks')}
                className="bjp-btn-secondary self-start sm:self-auto text-xs sm:text-sm"
              >
                <Building2 className="w-4 h-4 text-[#126B45]" aria-hidden="true" />
                <span>
                  {t(
                    {
                      mr: '४३ भाजप नगरसेवक यादी पहा',
                      en: 'View All 43 BJP Corporators',
                      hi: 'सभी 43 भाजपा पार्षद देखें'
                    },
                    currentLang
                  )}
                </span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {localOrgBearers.map((member) => (
              <article
                key={member.id}
                className="bjp-glass-card rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/4.4] bg-gradient-to-b from-[#FAF5EC] to-[#EAE0CE] border-b border-[#E6DFD3] overflow-hidden">
                  <img
                    src={member.portraitSrc}
                    alt={t(member.name, currentLang)}
                    loading="lazy"
                    className="w-full h-full object-contain object-bottom pt-3 px-2"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-base font-extrabold text-[#15191D] leading-snug">
                    {t(member.name, currentLang)}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#455059] leading-snug">
                    {t(member.role, currentLang)}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* 22-Member Vasai-Virar District Executive Roster */}
          <div className="bjp-glass-card rounded-3xl p-5 sm:p-7 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E6DFD3]">
              <Users className="w-5 h-5 text-[#E87722]" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#15191D]">
                  {t(
                    {
                      mr: 'भाजप वसई–विरार जिल्हा कार्यकारिणी (२२ पदाधिकारी)',
                      en: 'BJP Vasai–Virar District Executive Committee (22 Members)',
                      hi: 'भाजपा वसई–विरार जिला कार्यकारिणी (22 पदाधिकारी)'
                    },
                    currentLang
                  )}
                </h3>
                <p className="text-xs text-[#58626B]">
                  {t(
                    {
                      mr: 'घोषित कार्यकारिणी · ऑगस्ट २०२५',
                      en: 'Announced Executive Roster · August 2025',
                      hi: 'घोषित कार्यकारिणी · अगस्त 2025'
                    },
                    currentLang
                  )}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {VASAI_VIRAR_DISTRICT_COMMITTEE.map((item) => (
                <div
                  key={item.srNo}
                  className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E6DFD3] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#15191D] truncate">
                      {t(item.name, currentLang)}
                    </p>
                    <p className="text-[11px] font-semibold text-[#126B45] truncate">
                      {t(item.roleLabel, currentLang)}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#58626B] shrink-0">
                    #{String(item.srNo).padStart(2, '0')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
