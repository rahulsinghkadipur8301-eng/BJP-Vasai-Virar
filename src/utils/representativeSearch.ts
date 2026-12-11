import {
  BJP_NAGARSEVAKS_2026,
  type AdminWardCode,
  type NagarsevakRecord
} from '../data/dossier/nagarsevaks2026';
import {
  PRINCIPAL_LEADERS,
  VASAI_VIRAR_DISTRICT_COMMITTEE
} from '../data/dossier/leadersDossier';
import type { Lang, LocalizedText } from '../data/dossier/types';

export type RepresentativeKind = 'elected-mp-mla' | 'municipal-org' | 'corporator';

export interface SearchableRepresentative {
  id: string;
  kind: RepresentativeKind;
  name: LocalizedText;
  role: LocalizedText;
  area: LocalizedText;
  wardNumber?: number;
  seat?: string;
  adminWard?: AdminWardCode;
  routeTarget: 'leadership' | 'organisation' | 'elections';
  subTab?: string;
  portraitSrc?: string;
  searchTokens: string;
}

const ADMIN_WARD_LOCALITY_HINTS: Record<AdminWardCode, string> = {
  A: 'Virar West Bolinj Arnala Agashi',
  B: 'Virar East Manvelpada Phulpada Narangi',
  C: 'Virar East Chandansar Shirgaon',
  D: 'Nalasopara East Achole Pelhar Tulinj',
  E: 'Nalasopara West Nilemore Sopara',
  F: 'Nalasopara East Dhaniv Bilalpada',
  G: 'Vasai East Waliv Gokhivare Sativali',
  H: 'Vasai West Manickpur Navghar Vasai Road',
  I: 'Naigaon East West Juchandra Vasai South'
};

export function buildRepresentativeDirectory(): SearchableRepresentative[] {
  const items: SearchableRepresentative[] = [];

  for (const leader of PRINCIPAL_LEADERS) {
    const isMpMla =
      leader.id === 'sneha-dube-pandit' ||
      leader.id === 'rajan-naik' ||
      leader.id === 'hemant-savara';
    items.push({
      id: leader.id,
      kind: isMpMla ? 'elected-mp-mla' : 'municipal-org',
      name: leader.name,
      role: leader.designation,
      area: leader.constituency,
      routeTarget: 'leadership',
      subTab: leader.id,
      portraitSrc: leader.portraitSrc,
      searchTokens: [
        leader.name.en,
        leader.name.mr,
        leader.name.hi,
        leader.designation.en,
        leader.designation.mr,
        leader.constituency.en,
        leader.constituency.mr,
        leader.id
      ]
        .join(' ')
        .toLowerCase()
    });
  }

  // Highlight Manoj Gopal Patil (VVCMC Municipal Leader & Ward 11D Corporator)
  for (const corp of BJP_NAGARSEVAKS_2026) {
    const localityHint = ADMIN_WARD_LOCALITY_HINTS[corp.adminWard] || '';
    items.push({
      id: `corp-${corp.seat}`,
      kind: 'corporator',
      name: corp.localizedName,
      role: {
        mr: `भाजप नगरसेवक · जागा ${corp.seat} (प्रशासकीय प्रभाग ${corp.adminWard})`,
        en: `BJP Corporator · Seat ${corp.seat} (Admin Ward ${corp.adminWard})`,
        hi: `भाजपा पार्षद · सीट ${corp.seat} (प्रशासनिक वार्ड ${corp.adminWard})`
      },
      area: {
        mr: `VVCMC प्रभाग ${corp.wardNumber} · प्रशासकीय प्रभाग ${corp.adminWard}`,
        en: `VVCMC Ward ${corp.wardNumber} · Admin Ward ${corp.adminWard}`,
        hi: `VVCMC वार्ड ${corp.wardNumber} · प्रशासनिक वार्ड ${corp.adminWard}`
      },
      wardNumber: corp.wardNumber,
      seat: corp.seat,
      adminWard: corp.adminWard,
      routeTarget: 'elections',
      subTab: 'nagarsevaks',
      searchTokens: [
        corp.name,
        corp.localizedName.mr,
        corp.localizedName.hi,
        `ward ${corp.wardNumber}`,
        `seat ${corp.seat}`,
        `prabhag ${corp.wardNumber}`,
        `admin ward ${corp.adminWard}`,
        `ward ${corp.adminWard}`,
        localityHint
      ]
        .join(' ')
        .toLowerCase()
    });
  }

  // District committee members not already in PRINCIPAL_LEADERS
  for (const member of VASAI_VIRAR_DISTRICT_COMMITTEE.slice(1, 10)) {
    items.push({
      id: `org-vv-${member.srNo}`,
      kind: 'municipal-org',
      name: member.name,
      role: member.roleLabel,
      area: {
        mr: 'भाजप वसई–विरार संघटनात्मक जिल्हा',
        en: 'BJP Vasai–Virar Organisational District',
        hi: 'भाजपा वसई–विरार संगठनात्मक जिला'
      },
      routeTarget: 'organisation',
      searchTokens: [
        member.name.en,
        member.name.mr,
        member.name.hi,
        member.roleLabel.en,
        member.roleLabel.mr,
        'vasai virar district organisation committee'
      ]
        .join(' ')
        .toLowerCase()
    });
  }

  return items;
}

export function searchRepresentatives(
  directory: readonly SearchableRepresentative[],
  params: {
    query?: string;
    kind?: RepresentativeKind | 'all';
    adminWard?: AdminWardCode | 'all';
  }
): SearchableRepresentative[] {
  const q = (params.query || '').trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

  return directory.filter((item) => {
    if (params.kind && params.kind !== 'all' && item.kind !== params.kind) {
      return false;
    }
    if (params.adminWard && params.adminWard !== 'all') {
      if (item.adminWard !== params.adminWard) return false;
    }
    if (tokens.length > 0) {
      return tokens.every((tok) => item.searchTokens.includes(tok));
    }
    return true;
  });
}

export function filterCorporators(
  corporators: readonly NagarsevakRecord[],
  params: {
    query?: string;
    adminWard?: AdminWardCode | 'all';
    lang?: Lang;
  }
): NagarsevakRecord[] {
  const q = (params.query || '').trim().toLowerCase();
  return corporators.filter((corp) => {
    if (params.adminWard && params.adminWard !== 'all' && corp.adminWard !== params.adminWard) {
      return false;
    }
    if (!q) return true;
    const hint = (ADMIN_WARD_LOCALITY_HINTS[corp.adminWard] || '').toLowerCase();
    const hay = [
      corp.name,
      corp.localizedName.mr,
      corp.localizedName.hi,
      corp.seat,
      `ward ${corp.wardNumber}`,
      `admin ${corp.adminWard}`,
      hint
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}
