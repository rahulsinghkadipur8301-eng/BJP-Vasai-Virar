import { SURYA_ALLOCATION_DATA } from '../data/dossier/developmentDossier.ts';
import {
  ADMIN_WARD_DISTRIBUTION,
  type AdminWardCode
} from '../data/dossier/nagarsevaks2026.ts';
import type { Lang, LocalizedText } from '../data/dossier/types.ts';
import {
  PRABHAG_SAMITI_DIRECTORY,
  VVCMC_MACRO_SUMMARY,
  WARD_GEO_PROFILES
} from '../data/dossier/wardProfiles.ts';

export interface RegionalImpactStat {
  id: 'surya-water' | 'phase1-beneficiaries' | 'vvcmc-ward-reach' | 'rail-corridor';
  value: LocalizedText;
  label: LocalizedText;
  detail: LocalizedText;
}

export interface SamitiWardBeneficiaryRow {
  code: AdminWardCode;
  shortArea: LocalizedText;
  prabhags: readonly number[];
  prabhagRangeLabel: string;
  totalWardSeats: number;
  bjpCorporators: number;
  waterSupplyNote: LocalizedText;
}

const SAMITI_SHORT_AREAS: Record<AdminWardCode, LocalizedText> = {
  A: {
    mr: 'बोळींज · विरार प. उत्तर',
    en: 'Bolinj · Virar W North',
    hi: 'बोलिंज · विरार प. उत्तर'
  },
  B: {
    mr: 'विरार पूर्व · नागरी पट्टा',
    en: 'Virar E · Suburban Belt',
    hi: 'विरार पूर्व · उपनगरीय क्षेत्र'
  },
  C: {
    mr: 'चंदनसार · विरार पूर्व',
    en: 'Chandansar · Virar East',
    hi: 'चंदनसार · विरार पूर्व'
  },
  D: {
    mr: 'आचोळे · नालासोपारा पूर्व',
    en: 'Achole · Nalasopara East',
    hi: 'आचोले · नालासोपारा पूर्व'
  },
  E: {
    mr: 'नालासोपारा प. · किनारपट्टी',
    en: 'Nalasopara W · Coastal',
    hi: 'नालासोपारा प. · तटीय'
  },
  F: {
    mr: 'संतोष भुवन · पेल्हार',
    en: 'Santosh Bhuvan · Pelhar',
    hi: 'संतोष भुवन · पेल्हार'
  },
  G: {
    mr: 'नायगाव पूर्व · वालीव',
    en: 'Naigaon East · Waliv',
    hi: 'नायगांव पूर्व · वालीव'
  },
  H: {
    mr: 'नायगाव प. · वसई जोडपट्टा',
    en: 'Naigaon W · Vasai Transit',
    hi: 'नायगांव प. · वसई ट्रांज़िट'
  },
  I: {
    mr: 'वसई प. · गावठाण व किल्ला',
    en: 'Vasai West · Fort & Gaothan',
    hi: 'वसई प. · किला व गांव'
  }
};

export const REGIONAL_GROWTH_ACCORDION_LABELS = {
  toggleExpand: {
    mr: 'प्रभाग व लाभार्थी तपशील पहा',
    en: 'Impact & Ward Reach',
    hi: 'प्रभाव एवं वार्ड विवरण'
  } satisfies LocalizedText,
  toggleCollapse: {
    mr: 'तपशील लपवा',
    en: 'Hide Metrics',
    hi: 'विवरण छिपाएँ'
  } satisfies LocalizedText,
  sectionMetricsHeading: {
    mr: 'प्रादेशिक प्रभाव निर्देशांक',
    en: 'Verified Regional Impact',
    hi: 'सत्यापित क्षेत्रीय प्रभाव'
  } satisfies LocalizedText,
  sectionWardsHeading: {
    mr: 'प्रभाग समितीनिहाय व्याप्ती (२९ प्रभाग · ११५ जागा)',
    en: 'Samiti & Ward Distribution (29 Prabhags · 115 Seats)',
    hi: 'प्रभाग समिति-वार कवरेज (29 प्रभाग · 115 सीटें)'
  } satisfies LocalizedText,
  waterShareBadge: {
    mr: `${SURYA_ALLOCATION_DATA.vvcmcMld} MLD VVCMC पाणी वाटप · फेज १ (~१४ लाख लाभार्थी)`,
    en: `${SURYA_ALLOCATION_DATA.vvcmcMld} MLD VVCMC Water Grid · ~14L Phase I Residents`,
    hi: `${SURYA_ALLOCATION_DATA.vvcmcMld} MLD VVCMC जल ग्रिड · ~14 लाख चरण I लाभार्थी`
  } satisfies LocalizedText,
  bjpSeatsUnit: {
    mr: 'भाजप नगरसेवक',
    en: 'BJP',
    hi: 'भाजपा'
  } satisfies LocalizedText,
  seatsUnit: {
    mr: 'जागा',
    en: 'seats',
    hi: 'सीटें'
  } satisfies LocalizedText
} as const;

export function getRegionalImpactStats(): readonly RegionalImpactStat[] {
  return [
    {
      id: 'surya-water',
      value: {
        mr: `${SURYA_ALLOCATION_DATA.vvcmcMld} / ${SURYA_ALLOCATION_DATA.totalMld} MLD`,
        en: `${SURYA_ALLOCATION_DATA.vvcmcMld} / ${SURYA_ALLOCATION_DATA.totalMld} MLD`,
        hi: `${SURYA_ALLOCATION_DATA.vvcmcMld} / ${SURYA_ALLOCATION_DATA.totalMld} MLD`
      },
      label: {
        mr: 'सूर्य पाणीपुरवठा (VVCMC)',
        en: 'Surya Water (VVCMC)',
        hi: 'सूर्या जल (VVCMC)'
      },
      detail: {
        mr: '१५ नोव्हें २०२३ पासून टप्पा १ सुरू',
        en: 'Phase I bulk supply since Nov 2023',
        hi: 'नवंबर 2023 से चरण I आपूर्ति'
      }
    },
    {
      id: 'phase1-beneficiaries',
      value: {
        mr: '~१४ लाख',
        en: '~14 Lakh',
        hi: '~14 लाख'
      },
      label: {
        mr: 'टप्पा १ नियोजित लाभार्थी',
        en: 'Phase I Beneficiaries',
        hi: 'चरण I लाभार्थी'
      },
      detail: {
        mr: 'वसई–विरार–मीरा मार्ग MMRDA ग्रिड',
        en: 'Designed resident coverage (MMRDA)',
        hi: 'नियोजित नागरिक कवरेज (MMRDA)'
      }
    },
    {
      id: 'vvcmc-ward-reach',
      value: {
        mr: `${VVCMC_MACRO_SUMMARY.bjpCorporatorsCount} / ${VVCMC_MACRO_SUMMARY.totalSeats}`,
        en: `${VVCMC_MACRO_SUMMARY.bjpCorporatorsCount} / ${VVCMC_MACRO_SUMMARY.totalSeats}`,
        hi: `${VVCMC_MACRO_SUMMARY.bjpCorporatorsCount} / ${VVCMC_MACRO_SUMMARY.totalSeats}`
      },
      label: {
        mr: 'भाजप नगरसेवक (२९ प्रभाग)',
        en: 'BJP Corporators (29 Wards)',
        hi: 'भाजपा पार्षद (29 वार्ड)'
      },
      detail: {
        mr: `${VVCMC_MACRO_SUMMARY.samitiCount} प्रभाग समित्या (A–I)`,
        en: `${VVCMC_MACRO_SUMMARY.samitiCount} Prabhag Samitis (A–I)`,
        hi: `${VVCMC_MACRO_SUMMARY.samitiCount} प्रभाग समितियाँ (A–I)`
      }
    },
    {
      id: 'rail-corridor',
      value: {
        mr: '~६४ किमी · २ HSR',
        en: '~64 km · 2 HSR',
        hi: '~64 किमी · 2 HSR'
      },
      label: {
        mr: 'विरार–डहाणू व बुलेट स्थानके',
        en: 'Rail Quad & Bullet Hubs',
        hi: 'रेल चौहरीकरण व HSR'
      },
      detail: {
        mr: 'MUTP-III + विरार व बोईसर HSR',
        en: 'MUTP-III + Virar & Boisar HSR',
        hi: 'MUTP-III + विरार व बोईसर HSR'
      }
    }
  ];
}

export function getSamitiWardBeneficiaryBreakdown(): readonly SamitiWardBeneficiaryRow[] {
  const seatCountByWard = new Map<number, number>(
    WARD_GEO_PROFILES.map((w) => [w.wardNumber, w.seatCount])
  );
  const bjpCountBySamiti = new Map<AdminWardCode, number>(
    ADMIN_WARD_DISTRIBUTION.map((entry) => [entry.ward, entry.count])
  );

  return PRABHAG_SAMITI_DIRECTORY.map((samiti) => {
    const totalWardSeats = samiti.prabhags.reduce(
      (sum, prabhagNum) => sum + (seatCountByWard.get(prabhagNum) ?? 4),
      0
    );
    const bjpCorporators = bjpCountBySamiti.get(samiti.code) ?? 0;

    return {
      code: samiti.code,
      shortArea: SAMITI_SHORT_AREAS[samiti.code],
      prabhags: samiti.prabhags,
      prabhagRangeLabel: samiti.prabhags.map((n) => `W${n}`).join(', '),
      totalWardSeats,
      bjpCorporators,
      waterSupplyNote: {
        mr: `${SURYA_ALLOCATION_DATA.vvcmcMld} MLD सूर्य जलवितरण क्षेत्र`,
        en: `${SURYA_ALLOCATION_DATA.vvcmcMld} MLD Surya distribution grid`,
        hi: `${SURYA_ALLOCATION_DATA.vvcmcMld} MLD सूर्या वितरण क्षेत्र`
      }
    };
  });
}

export function pickLocalizedText(text: LocalizedText, lang: Lang): string {
  return text[lang] || text.en;
}
