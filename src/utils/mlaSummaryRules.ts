import { type PalgharAssembly2024Row } from '../data/dossier/visionAndElections';

export interface BjpMlaWinningEntry {
  constituencyNumber: number;
  constituencyName: PalgharAssembly2024Row['constituencyName'];
  reservation: PalgharAssembly2024Row['reservation'];
  electedMla: PalgharAssembly2024Row['electedMla'];
  party: string;
  votesFormatted: string;
  marginFormatted: string;
  votesNumeric: number;
  marginNumeric: number;
  barWidthPct: number;
}

export interface BjpMlaWinningSummary {
  totalBjpMlas: number;
  totalDistrictSeats: number;
  combinedVotes: number;
  combinedVotesFormatted: string;
  combinedMargin: number;
  combinedMarginFormatted: string;
  winners: BjpMlaWinningEntry[];
}

export function parseIndianNumber(raw?: string): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^0-9]/g, '');
  if (!cleaned) return 0;
  const parsed = Number.parseInt(cleaned, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatIndianNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(Math.max(0, Math.round(value)));
}

/**
 * Extracts verified BJP MLA winners from Palghar District Assembly 2024 results,
 * prioritising Vasai–Virar seats (132 Nalasopara, 133 Vasai) followed by 129 Vikramgad,
 * and calculates proportional vote bars and combined totals.
 */
export function buildBjpMlaWinningSummary(
  rows: readonly PalgharAssembly2024Row[]
): BjpMlaWinningSummary {
  const priorityOrder = new Map<number, number>([
    [132, 0],
    [133, 1],
    [129, 2]
  ]);

  const bjpRows = rows
    .filter((row) => row.isBjp)
    .slice()
    .sort((a, b) => {
      const pa = priorityOrder.get(a.constituencyNumber) ?? 99;
      const pb = priorityOrder.get(b.constituencyNumber) ?? 99;
      return pa - pb || a.constituencyNumber - b.constituencyNumber;
    });

  const maxVotes = Math.max(
    1,
    ...bjpRows.map((row) => parseIndianNumber(row.seedVotes))
  );

  const winners: BjpMlaWinningEntry[] = bjpRows.map((row) => {
    const votesNumeric = parseIndianNumber(row.seedVotes);
    const marginNumeric = parseIndianNumber(row.seedMargin);
    return {
      constituencyNumber: row.constituencyNumber,
      constituencyName: row.constituencyName,
      reservation: row.reservation,
      electedMla: row.electedMla,
      party: row.party,
      votesFormatted: row.seedVotes || formatIndianNumber(votesNumeric),
      marginFormatted: row.seedMargin || formatIndianNumber(marginNumeric),
      votesNumeric,
      marginNumeric,
      barWidthPct: Math.max(18, Math.round((votesNumeric / maxVotes) * 100))
    };
  });

  const combinedVotes = winners.reduce((sum, w) => sum + w.votesNumeric, 0);
  const combinedMargin = winners.reduce((sum, w) => sum + w.marginNumeric, 0);

  return {
    totalBjpMlas: winners.length,
    totalDistrictSeats: rows.length,
    combinedVotes,
    combinedVotesFormatted: formatIndianNumber(combinedVotes),
    combinedMargin,
    combinedMarginFormatted: formatIndianNumber(combinedMargin),
    winners
  };
}
