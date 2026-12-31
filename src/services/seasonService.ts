import type {
  ArchivedSeasonCard,
  CarRouteCacheEntry,
  DistanceMode,
  HomeCity,
  LeagueId,
  VisitRecord,
} from '../types';
import { getSeasonDefinition } from '../data/seasons';
import { STADIUM_BY_ID, STADIUMS } from '../data/stadiums';
import { sumVisitDistances } from './distanceService';

export interface SeasonStats {
  seasonId: string;
  label: string;
  totalStadiums: number;
  visitedCount: number;
  percent: number;
  leagueVisited: Record<LeagueId, number>;
  leagueTotals: Record<LeagueId, number>;
  visitCount: number;
  awayKm: number;
  totalKm: number;
  hasEstimatedKm: boolean;
}

export function computeSeasonStats(
  seasonId: string,
  allVisits: VisitRecord[],
  homeCity: HomeCity | null,
  distanceMode: DistanceMode,
  carRouteCache: Record<string, CarRouteCacheEntry>
): SeasonStats {
  const def = getSeasonDefinition(seasonId);
  const seasonVisits = allVisits.filter((v) => v.seasonId === seasonId);
  const uniqueIds = new Set(seasonVisits.map((v) => v.stadiumId));

  const leagueVisited: Record<LeagueId, number> = { 1: 0, 2: 0, 3: 0 };
  for (const s of STADIUMS) {
    if (uniqueIds.has(s.id)) {
      leagueVisited[s.league] += 1;
    }
  }

  const visitedCount = leagueVisited[1] + leagueVisited[2] + leagueVisited[3];
  const awayVisits = seasonVisits.filter((v) => v.type === 'away');
  const awayDist = sumVisitDistances(awayVisits, homeCity, distanceMode, carRouteCache);
  const totalDist = sumVisitDistances(seasonVisits, homeCity, distanceMode, carRouteCache);

  return {
    seasonId: def.id,
    label: def.label,
    totalStadiums: def.totalStadiums,
    visitedCount,
    percent: def.totalStadiums > 0 ? Math.round((visitedCount / def.totalStadiums) * 100) : 0,
    leagueVisited,
    leagueTotals: { ...def.leagueCounts },
    visitCount: seasonVisits.length,
    awayKm: awayDist.km,
    totalKm: totalDist.km,
    hasEstimatedKm: awayDist.hasEstimated || totalDist.hasEstimated,
  };
}

export function createArchivedSeasonSnapshot(
  seasonId: string,
  allVisits: VisitRecord[],
  homeCity: HomeCity | null,
  carRouteCache: Record<string, CarRouteCacheEntry>
): ArchivedSeasonCard {
  const def = getSeasonDefinition(seasonId);
  const seasonVisits = allVisits.filter((v) => v.seasonId === seasonId);
  const visitedIds = Array.from(new Set(seasonVisits.map((v) => v.stadiumId)));

  const leagueVisited: Record<LeagueId, number> = { 1: 0, 2: 0, 3: 0 };
  for (const id of visitedIds) {
    const st = STADIUM_BY_ID[id];
    if (st) leagueVisited[st.league] += 1;
  }

  const awayVisits = seasonVisits.filter((v) => v.type === 'away');
  const awayAir = sumVisitDistances(awayVisits, homeCity, 'air', carRouteCache).km;
  const totalAir = sumVisitDistances(seasonVisits, homeCity, 'air', carRouteCache).km;
  const awayCar = homeCity
    ? sumVisitDistances(awayVisits, homeCity, 'car', carRouteCache).km
    : null;
  const totalCar = homeCity
    ? sumVisitDistances(seasonVisits, homeCity, 'car', carRouteCache).km
    : null;

  return {
    seasonId,
    closedAt: new Date().toISOString(),
    visitedStadiumIds: visitedIds,
    leagueVisited,
    leagueTotals: { ...def.leagueCounts },
    awayKmAir: awayAir,
    totalKmAir: totalAir,
    awayKmCar: awayCar,
    totalKmCar: totalCar,
    visitCount: seasonVisits.length,
  };
}
