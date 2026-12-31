import type { SeasonDefinition } from '../types';

export const CURRENT_SEASON_ID = '2026/27';

export const SEASONS: SeasonDefinition[] = [
  {
    id: '2026/27',
    label: 'Saison 2026/27',
    startDate: '2026-07-01',
    endDate: '2027-06-30',
    leagueCounts: {
      1: 18,
      2: 18,
      3: 20,
    },
    totalStadiums: 56,
  },
];

export function getSeasonDefinition(seasonId: string): SeasonDefinition {
  return SEASONS.find((s) => s.id === seasonId) ?? SEASONS[SEASONS.length - 1];
}

/**
 * Determines which football season (YYYY/YY) a YYYY-MM-DD date belongs to.
 * Football seasons in Germany run from 1 July to 30 June.
 */
export function resolveSeasonForDate(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return CURRENT_SEASON_ID;
  const [year, month] = parts;
  if (month >= 7) {
    return `${year}/${String((year + 1) % 100).padStart(2, '0')}`;
  }
  return `${year - 1}/${String(year % 100).padStart(2, '0')}`;
}
