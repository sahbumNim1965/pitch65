export type LeagueId = 1 | 2 | 3;

export type CompetitionId = 'bl1' | 'bl2' | 'bl3' | 'dfb' | 'other';

export type VisitType = 'home' | 'away' | 'general';

export type DistanceMode = 'air' | 'car';

export type PhotoQuality = 'standard' | 'high';

export type MatchTag = 'Flutlicht' | 'Derby' | 'Pokal' | 'Regen' | 'Ausverkauft' | 'Erstes Mal';

export type AppTab = 'home' | 'map' | 'album' | 'wimpel';

export type CardTier = 'locked' | 'club' | 'foil-single' | 'foil-dual' | 'prism' | 'fcm-legend';

export interface Stadium {
  id: string;
  club: string;
  clubShort: string;
  league: LeagueId;
  season: string;
  name: string;
  formerName?: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  capacity: number;
  builtYear: number;
  colors: [string, string]; // [primary, secondary]
  accentText?: string; // Optional high-contrast label color on primary
  isEast?: boolean;
  isFCM?: boolean;
  fact: string;
  nickname?: string;
}

export interface SeasonDefinition {
  id: string; // e.g. '2026/27'
  label: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  leagueCounts: Record<LeagueId, number>;
  totalStadiums: number;
}

export interface ArchivedSeasonCard {
  seasonId: string;
  closedAt: string;
  visitedStadiumIds: string[];
  leagueVisited: Record<LeagueId, number>;
  leagueTotals: Record<LeagueId, number>;
  awayKmAir: number;
  totalKmAir: number;
  awayKmCar: number | null;
  totalKmCar: number | null;
  visitCount: number;
}

export interface PhotoRecord {
  id: string;
  visitId: string;
  dataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
  createdAt: string;
}

export interface VisitRecord {
  id: string;
  stadiumId: string;
  type: VisitType;
  competition?: CompetitionId;
  matchId?: number; // OpenLigaDB matchID when imported from API
  kickoffTime?: string; // e.g. '20:30'
  date: string; // YYYY-MM-DD
  homeScore: number | null;
  awayScore: number | null;
  opponent?: string;
  notes: string;
  tags: MatchTag[];
  photoIds: string[];
  seasonId: string;
  createdAt: string;
  updatedAt: string;
}

export interface OpenLigaMatch {
  matchId: number;
  competition: Exclude<CompetitionId, 'other'>;
  seasonYear: number;
  dateTime: string; // ISO
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  isFinished: boolean;
  groupName: string;
  homeTeamName: string;
  homeTeamShort: string;
  awayTeamName: string;
  awayTeamShort: string;
  homeScore: number | null;
  awayScore: number | null;
  mappedHomeStadiumId: string | null;
  mappedAwayStadiumId: string | null;
}

export interface LeagueTableRow {
  teamName: string;
  shortName: string;
  mappedStadiumId: string | null;
  matches: number;
  won: number;
  draw: number;
  lost: number;
  goals: number;
  opponentGoals: number;
  goalDiff: number;
  points: number;
}

export interface HomeCity {
  name: string;
  state?: string;
  lat: number;
  lng: number;
}

export interface CarRouteCacheEntry {
  key: string;
  distanceKm: number;
  updatedAt: string;
}

export interface AppSettings {
  favoriteClubId: string | null;
  homeCity: HomeCity | null;
  distanceMode: DistanceMode;
  photoQuality: PhotoQuality;
  gyroEnabled: boolean;
  onboardingDone: boolean;
  lastSeenSeason: string;
  archivedSeasons: ArchivedSeasonCard[];
  wishlistIds: string[];
}

export interface WimpelDefinition {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: 'start' | 'travel' | 'club' | 'special' | 'league';
  colors: [string, string, string];
  iconName:
    | 'flag'
    | 'bus'
    | 'compass'
    | 'flame'
    | 'moon'
    | 'trophy'
    | 'star'
    | 'mapPin'
    | 'repeat'
    | 'crown'
    | 'camera'
    | 'shield'
    | 'zap'
    | 'route'
    | 'award'
    | 'cloudRain';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  target?: number;
}

export interface WimpelStatus {
  definition: WimpelDefinition;
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  target: number;
}

export interface BackupPayload {
  app: 'Pitch65';
  schemaVersion: number;
  exportedAt: string;
  includesPhotos: boolean;
  settings: AppSettings;
  visits: VisitRecord[];
  photos: PhotoRecord[];
  carRoutes: CarRouteCacheEntry[];
}

export const CURRENT_SCHEMA_VERSION = 2;

export interface StorageUsageInfo {
  visitCount: number;
  photoCount: number;
  photosBytes: number;
  totalEstimatedBytes: number;
}
