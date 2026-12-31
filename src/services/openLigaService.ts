import type { CompetitionId, LeagueId, LeagueTableRow, OpenLigaMatch, Stadium } from '../types';
import { STADIUMS } from '../data/stadiums';

const API_BASE = 'https://api.openligadb.de';
const CACHE_PREFIX = 'pitch65_oldb_';
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes fresh cache (auto-overwritten, stays tiny)

export const OPENLIGA_CURRENT_YEAR = 2026; // Season 2026/27

interface CacheEnvelope<T> {
  ts: number;
  data: T;
}

function readCache<T>(key: string): { data: T; fresh: boolean } | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    if (!parsed || typeof parsed.ts !== 'number') return null;
    return { data: parsed.data, fresh: Date.now() - parsed.ts < CACHE_TTL_MS };
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, data: T): void {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // Quota full? Clear old OpenLigaDB cache entries only
    try {
      const keys = Object.keys(localStorage).filter((k) => k.startsWith(CACHE_PREFIX));
      keys.forEach((k) => localStorage.removeItem(k));
    } catch {
      // Ignore
    }
  }
}

function normalizeTeamName(name: string): string {
  return name
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\b(fc|1|sv|vfb|vfl|tsg|sc|sg|fsv|spvgg|dsc|tsv|bsc|ssv|msv|rwe|ii|1899|1846|1904|04|05|07|96|98|ev|e v)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const MANUAL_ALIASES: Record<string, string> = {
  bayern: 'fcb',
  dortmund: 'bvb',
  leipzig: 'rbl',
  leverkusen: 'b04',
  stuttgart: 'vfb',
  'stuttgart ii': 'vfb2',
  frankfurt: 'sge',
  hoffenheim: 'tsg',
  'hoffenheim ii': 'tsg2',
  freiburg: 'scf',
  union: 'fcu',
  'union berlin': 'fcu',
  mainz: 'm05',
  gladbach: 'bmg',
  moenchengladbach: 'bmg',
  bremen: 'svw',
  werder: 'svw',
  augsburg: 'fca',
  koeln: 'koe',
  'fortuna koeln': 'fck-koeln',
  'viktoria koeln': 'vik',
  hamburg: 'hsv',
  hsv: 'hsv',
  schalke: 's04',
  elversberg: 'sve',
  paderborn: 'scp',
  hertha: 'bsc',
  wolfsburg: 'wob',
  heidenheim: 'fch',
  'st pauli': 'fcsp',
  pauli: 'fcsp',
  hannover: 'h96',
  darmstadt: 'svd',
  kaiserslautern: 'fck',
  nuernberg: 'fcn',
  bochum: 'boc',
  karlsruhe: 'ksc',
  karlsruher: 'ksc',
  dynamo: 'sgd',
  dresden: 'sgd',
  kiel: 'ksv',
  holstein: 'ksv',
  bielefeld: 'dsc',
  arminia: 'dsc',
  magdeburg: 'fcm',
  braunschweig: 'ebs',
  fuerth: 'sgf',
  greuther: 'sgf',
  osnabrueck: 'osn',
  cottbus: 'fce',
  energie: 'fce',
  duesseldorf: 'f95',
  'fortuna duesseldorf': 'f95',
  muenster: 'scp06',
  preussen: 'scp06',
  duisburg: 'msv',
  rostock: 'fch-hansa',
  hansa: 'fch-hansa',
  essen: 'rwe',
  'rot weiss essen': 'rwe',
  verl: 'scv',
  aachen: 'aac',
  alemannia: 'aac',
  wiesbaden: 'svww',
  wehen: 'svww',
  mannheim: 'svw07',
  waldhof: 'svw07',
  ingolstadt: 'fci',
  regensburg: 'ssv',
  jahn: 'ssv',
  saarbruecken: 'fcs',
  grossaspach: 'sg',
  sonnenhof: 'sg',
  meppen: 'svm',
  wuerzburg: 'fwk',
  wuerzburger: 'fwk',
  havelse: 'hav',
};

/**
 * Matches an OpenLigaDB team name to one of our 56 stadiums in Pitch65.
 */
export function mapTeamNameToStadiumId(rawName: string): string | null {
  if (!rawName) return null;
  const lower = rawName.toLowerCase();

  // Check reserve teams first so "VfB Stuttgart II" never matches "VfB Stuttgart"
  if (/\b(ii|u21|u23)\b/.test(lower)) {
    if (lower.includes('stuttgart')) return 'vfb2';
    if (lower.includes('hoffenheim')) return 'tsg2';
    return null;
  }

  // Specific Cologne disambiguation
  if (lower.includes('viktoria') && (lower.includes('köln') || lower.includes('koeln'))) return 'vik';
  if (lower.includes('fortuna') && (lower.includes('köln') || lower.includes('koeln'))) return 'fck-koeln';
  if (lower.includes('fortuna') && (lower.includes('düsseldorf') || lower.includes('duesseldorf'))) return 'f95';

  const norm = normalizeTeamName(rawName);
  if (MANUAL_ALIASES[norm]) return MANUAL_ALIASES[norm];

  // Partial matching against manual aliases (longest keys first)
  const keys = Object.keys(MANUAL_ALIASES).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    if (norm.includes(k) || lower.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').includes(k)) {
      return MANUAL_ALIASES[k];
    }
  }

  // Exact fallback match against stadium club names
  for (const st of STADIUMS) {
    if (st.club.toLowerCase() === lower || st.city.toLowerCase() === lower) {
      return st.id;
    }
  }
  return null;
}

export function leagueIdToCompetition(league: LeagueId): Exclude<CompetitionId, 'other'> {
  return league === 1 ? 'bl1' : league === 2 ? 'bl2' : 'bl3';
}

interface RawMatch {
  matchID: number;
  matchDateTime: string;
  matchDateTimeUTC?: string;
  matchIsFinished: boolean;
  group?: { groupName?: string };
  team1?: { teamName?: string; shortName?: string };
  team2?: { teamName?: string; shortName?: string };
  matchResults?: Array<{ resultTypeID: number; pointsTeam1: number; pointsTeam2: number }>;
}

interface RawTableRow {
  teamName: string;
  shortName?: string;
  matches: number;
  won: number;
  draw: number;
  lost: number;
  goals: number;
  opponentGoals: number;
  goalDiff: number;
  points: number;
}

function parseDateTimeParts(dtStr: string): { date: string; time: string } {
  if (!dtStr) return { date: '', time: '' };
  const date = dtStr.slice(0, 10);
  const time = dtStr.length >= 16 ? dtStr.slice(11, 16) : '';
  return { date, time };
}

function parseMatch(raw: RawMatch, competition: Exclude<CompetitionId, 'other'>, seasonYear: number): OpenLigaMatch {
  const { date, time } = parseDateTimeParts(raw.matchDateTime);
  const results = raw.matchResults ?? [];
  // resultTypeID 2 = Endstand (90 Min), otherwise take highest resultTypeID available
  const finalRes =
    results.find((r) => r.resultTypeID === 2) ??
    (results.length ? [...results].sort((a, b) => b.resultTypeID - a.resultTypeID)[0] : undefined);

  const homeName = raw.team1?.teamName ?? 'Unbekannt';
  const awayName = raw.team2?.teamName ?? 'Unbekannt';

  return {
    matchId: raw.matchID,
    competition,
    seasonYear,
    dateTime: raw.matchDateTime,
    date,
    time,
    isFinished: Boolean(raw.matchIsFinished),
    groupName: raw.group?.groupName ?? '',
    homeTeamName: homeName,
    homeTeamShort: raw.team1?.shortName || homeName.slice(0, 10),
    awayTeamName: awayName,
    awayTeamShort: raw.team2?.shortName || awayName.slice(0, 10),
    homeScore: finalRes ? finalRes.pointsTeam1 : null,
    awayScore: finalRes ? finalRes.pointsTeam2 : null,
    mappedHomeStadiumId: mapTeamNameToStadiumId(homeName),
    mappedAwayStadiumId: mapTeamNameToStadiumId(awayName),
  };
}

export async function fetchLeagueMatches(
  competition: Exclude<CompetitionId, 'other'>,
  seasonYear: number = OPENLIGA_CURRENT_YEAR,
  forceRefresh = false
): Promise<OpenLigaMatch[]> {
  const key = `matches_${competition}_${seasonYear}`;
  const cached = readCache<OpenLigaMatch[]>(key);
  if (cached && cached.fresh && !forceRefresh) return cached.data;

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9000);
    const res = await fetch(`${API_BASE}/getmatchdata/${competition}/${seasonYear}`, {
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!res.ok) throw new Error('OpenLigaDB Fehler');
    const raw = (await res.json()) as RawMatch[];
    if (!Array.isArray(raw)) return cached?.data ?? [];

    const parsed = raw
      .filter((m) => m.team1?.teamName && m.team2?.teamName)
      .map((m) => parseMatch(m, competition, seasonYear));

    // Only cache compactly if reasonable size
    writeCache(key, parsed);
    return parsed;
  } catch {
    return cached?.data ?? [];
  }
}

export async function fetchLeagueTable(
  competition: 'bl1' | 'bl2' | 'bl3',
  seasonYear: number = OPENLIGA_CURRENT_YEAR,
  forceRefresh = false
): Promise<LeagueTableRow[]> {
  const key = `table_${competition}_${seasonYear}`;
  const cached = readCache<LeagueTableRow[]>(key);
  if (cached && cached.fresh && !forceRefresh) return cached.data;

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9000);
    const res = await fetch(`${API_BASE}/getbltable/${competition}/${seasonYear}`, {
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!res.ok) throw new Error('OpenLigaDB Tabelle Fehler');
    const raw = (await res.json()) as RawTableRow[];
    if (!Array.isArray(raw)) return cached?.data ?? [];

    const rows: LeagueTableRow[] = raw.map((r) => ({
      teamName: r.teamName,
      shortName: r.shortName || r.teamName,
      mappedStadiumId: mapTeamNameToStadiumId(r.teamName),
      matches: r.matches,
      won: r.won,
      draw: r.draw,
      lost: r.lost,
      goals: r.goals,
      opponentGoals: r.opponentGoals,
      goalDiff: r.goalDiff,
      points: r.points,
    }));

    writeCache(key, rows);
    return rows;
  } catch {
    return cached?.data ?? [];
  }
}

export function filterMatchesForClub(matches: OpenLigaMatch[], clubId: string): OpenLigaMatch[] {
  return matches.filter(
    (m) => m.mappedHomeStadiumId === clubId || m.mappedAwayStadiumId === clubId
  );
}

export function getLastAndNextMatches(matches: OpenLigaMatch[]): {
  last: OpenLigaMatch[];
  next: OpenLigaMatch[];
} {
  const now = new Date();
  const past = matches
    .filter((m) => m.isFinished || new Date(m.dateTime).getTime() < now.getTime() - 2 * 3600 * 1000)
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime));
  const upcoming = matches
    .filter((m) => !m.isFinished && new Date(m.dateTime).getTime() >= now.getTime() - 2 * 3600 * 1000)
    .sort((a, b) => a.dateTime.localeCompare(b.dateTime));
  return { last: past, next: upcoming };
}

export async function fetchNextHomeMatchForStadium(stadium: Stadium): Promise<OpenLigaMatch | null> {
  const comp = leagueIdToCompetition(stadium.league);
  const matches = await fetchLeagueMatches(comp, OPENLIGA_CURRENT_YEAR);
  const now = Date.now();
  const nextHome = matches
    .filter(
      (m) =>
        m.mappedHomeStadiumId === stadium.id &&
        !m.isFinished &&
        new Date(m.dateTime).getTime() >= now - 2 * 3600 * 1000
    )
    .sort((a, b) => a.dateTime.localeCompare(b.dateTime));
  return nextHome[0] ?? null;
}

export function resolveVisitTypeFromMatch(
  match: OpenLigaMatch,
  favoriteClubId: string | null
): 'home' | 'away' | 'general' {
  if (!favoriteClubId) return 'general';
  if (match.mappedHomeStadiumId === favoriteClubId) return 'home';
  if (match.mappedAwayStadiumId === favoriteClubId) return 'away';
  return 'general';
}
