import type { CompetitionId, LeagueId, LeagueTableRow, OpenLigaMatch, Stadium } from '../types';
import { STADIUMS } from '../data/stadiums';

const API_BASE = 'https://api.openligadb.de';
const CACHE_PREFIX = 'pitch65_oldb_v3_';
const CURRENT_TTL_MS = 1000 * 60 * 30; // 30 min for active season

export const OPENLIGA_CURRENT_YEAR = 2026; // Season 2026/27

/**
 * Maximum verified historical depth available in OpenLigaDB per competition.
 * Past finished seasons are cached locally so repeat searches are instant.
 */
export const COMPETITION_MIN_YEAR: Record<Exclude<CompetitionId, 'other'>, number> = {
  bl1: 2001,
  bl2: 2006,
  bl3: 2008,
  dfb: 2009,
};

interface CacheEnvelope<T> {
  ts: number;
  data: T;
  permanent?: boolean;
}

function readCache<T>(key: string): { data: T; fresh: boolean } | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    if (!parsed || typeof parsed.ts !== 'number') return null;
    const fresh = parsed.permanent ? true : Date.now() - parsed.ts < CURRENT_TTL_MS;
    return { data: parsed.data, fresh };
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, data: T, permanent = false): void {
  try {
    localStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ ts: Date.now(), data, permanent })
    );
  } catch {
    try {
      // Keep storage tiny by pruning oldest entries if quota is hit
      const keys = Object.keys(localStorage).filter((k) => k.startsWith(CACHE_PREFIX));
      keys.slice(0, Math.ceil(keys.length / 2)).forEach((k) => localStorage.removeItem(k));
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
  bvb: 'bvb',
  leipzig: 'rbl',
  leverkusen: 'b04',
  stuttgart: 'vfb',
  'stuttgart ii': 'vfb2',
  frankfurt: 'sge',
  eintracht: 'sge',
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
  lautern: 'fck',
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
  fcm: 'fcm',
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

export function mapTeamNameToStadiumId(rawName: string): string | null {
  if (!rawName) return null;
  const lower = rawName.toLowerCase();

  if (/\b(ii|u21|u23)\b/.test(lower)) {
    if (lower.includes('stuttgart')) return 'vfb2';
    if (lower.includes('hoffenheim')) return 'tsg2';
    return null;
  }

  if (lower.includes('viktoria') && (lower.includes('köln') || lower.includes('koeln'))) return 'vik';
  if (lower.includes('fortuna') && (lower.includes('köln') || lower.includes('koeln'))) return 'fck-koeln';
  if (lower.includes('fortuna') && (lower.includes('düsseldorf') || lower.includes('duesseldorf'))) return 'f95';

  const norm = normalizeTeamName(rawName);
  if (MANUAL_ALIASES[norm]) return MANUAL_ALIASES[norm];

  const normFull = lower
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss');

  const keys = Object.keys(MANUAL_ALIASES).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    if (norm.includes(k) || normFull.includes(k)) {
      return MANUAL_ALIASES[k];
    }
  }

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

function parseMatch(
  raw: RawMatch,
  competition: Exclude<CompetitionId, 'other'>,
  seasonYear: number
): OpenLigaMatch {
  const dt = raw.matchDateTime ?? '';
  const date = dt.slice(0, 10);
  const time = dt.length >= 16 ? dt.slice(11, 16) : '';
  const results = raw.matchResults ?? [];
  const finalRes =
    results.find((r) => r.resultTypeID === 2) ??
    (results.length ? [...results].sort((a, b) => b.resultTypeID - a.resultTypeID)[0] : undefined);

  const homeName = raw.team1?.teamName ?? 'Unbekannt';
  const awayName = raw.team2?.teamName ?? 'Unbekannt';

  return {
    matchId: raw.matchID,
    competition,
    seasonYear,
    dateTime: dt,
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

// Track resolved DFB-Pokal league shortcut dynamically if available
async function resolveCompetitionSlugs(
  competition: Exclude<CompetitionId, 'other'>,
  seasonYear: number
): Promise<string[]> {
  if (competition !== 'dfb') return [competition];
  return ['dfb', `dfb${seasonYear}`, 'dfbpokal'];
}

export async function fetchLeagueMatches(
  competition: Exclude<CompetitionId, 'other'>,
  seasonYear: number = OPENLIGA_CURRENT_YEAR,
  forceRefresh = false
): Promise<OpenLigaMatch[]> {
  const key = `matches_${competition}_${seasonYear}`;
  const isPastSeason = seasonYear < OPENLIGA_CURRENT_YEAR;
  const cached = readCache<OpenLigaMatch[]>(key);
  if (cached && cached.fresh && !forceRefresh) return cached.data;

  const slugs = await resolveCompetitionSlugs(competition, seasonYear);
  for (const slug of slugs) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`${API_BASE}/getmatchdata/${slug}/${seasonYear}`, {
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (res.status === 429) return cached?.data ?? [];
      if (!res.ok) continue;
      const raw = (await res.json()) as RawMatch[];
      if (!Array.isArray(raw) || raw.length === 0) continue;

      const parsed = raw
        .filter((m) => m.team1?.teamName && m.team2?.teamName)
        .map((m) => parseMatch(m, competition, seasonYear));

      writeCache(key, parsed, isPastSeason);
      return parsed;
    } catch {
      continue;
    }
  }

  // Remember empty historical seasons briefly so we don't spam OpenLigaDB
  if (isPastSeason && !cached) {
    writeCache(key, [] as OpenLigaMatch[], false);
  }
  return cached?.data ?? [];
}

/**
 * Fetches all matches across available historical seasons gently (respecting API rate limits).
 * Used when a user types e.g. "Magdeburg Bochum" without picking a year first!
 */
export async function searchMatchesAcrossHistory(
  query: string,
  onProgress?: (partial: OpenLigaMatch[], scanned: number, total: number) => void,
  signal?: AbortSignal
): Promise<OpenLigaMatch[]> {
  const tokens = query
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && t !== 'vs' && t !== 'gegen' && t !== 'und');

  if (!tokens.length) return [];

  // Build list of (comp, year) ordered newest -> oldest so recent hits appear FIRST immediately
  const jobs: Array<{ comp: Exclude<CompetitionId, 'other'>; year: number }> = [];
  const comps: Array<Exclude<CompetitionId, 'other'>> = ['bl1', 'bl2', 'bl3', 'dfb'];
  for (let year = OPENLIGA_CURRENT_YEAR; year >= 2001; year--) {
    for (const comp of comps) {
      if (year >= COMPETITION_MIN_YEAR[comp]) {
        jobs.push({ comp, year });
      }
    }
  }

  const seenIds = new Set<number>();
  const collected: OpenLigaMatch[] = [];

  const matchesTokens = (m: OpenLigaMatch) => {
    const hay = `${m.homeTeamName} ${m.homeTeamShort} ${m.awayTeamName} ${m.awayTeamShort} ${m.groupName} ${m.date}`
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss');
    return tokens.every((t) => hay.includes(t));
  };

  // Scan gently in batches of 3 to stay friendly to OpenLigaDB
  const BATCH_SIZE = 3;
  let scanned = 0;
  for (let i = 0; i < jobs.length; i += BATCH_SIZE) {
    if (signal?.aborted) break;
    const batch = jobs.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(batch.map((j) => fetchLeagueMatches(j.comp, j.year)));
    scanned += batch.length;

    let addedAny = false;
    for (const list of results) {
      for (const m of list) {
        if (!seenIds.has(m.matchId) && matchesTokens(m)) {
          seenIds.add(m.matchId);
          collected.push(m);
          addedAny = true;
        }
      }
    }

    if (addedAny || scanned % 9 === 0 || scanned === jobs.length) {
      collected.sort((a, b) => b.dateTime.localeCompare(a.dateTime));
      onProgress?.([...collected], scanned, jobs.length);
    }

    // Tiny breather only when we didn't hit local cache instantly
    if (i + BATCH_SIZE < jobs.length && !signal?.aborted) {
      await new Promise((r) => setTimeout(r, 90));
    }
  }

  collected.sort((a, b) => b.dateTime.localeCompare(a.dateTime));
  return collected;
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
    const timer = window.setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${API_BASE}/getbltable/${competition}/${seasonYear}`, {
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!res.ok) return cached?.data ?? [];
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

    writeCache(key, rows, false);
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
  const now = Date.now();
  const past = matches
    .filter((m) => m.isFinished || new Date(m.dateTime).getTime() < now - 2 * 3600 * 1000)
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime));
  const upcoming = matches
    .filter((m) => !m.isFinished && new Date(m.dateTime).getTime() >= now - 2 * 3600 * 1000)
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
