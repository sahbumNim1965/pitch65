import type { CardTier, CompetitionId, Stadium, VisitRecord, VisitType } from '../types';

export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('de-DE');
}

export function formatKm(km: number): string {
  if (!Number.isFinite(km) || km <= 0) return '0 km';
  return `${Math.round(km).toLocaleString('de-DE')} km`;
}

export function formatDateDE(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateShort(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateWeekdayShort(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('de-DE', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  });
}

export function formatScore(visit: VisitRecord): string | null {
  if (visit.homeScore === null || visit.awayScore === null) return null;
  return `${visit.homeScore} : ${visit.awayScore}`;
}

export function getMatchOutcomeColor(visit: VisitRecord): string | null {
  if (visit.homeScore === null || visit.awayScore === null) return null;
  if (visit.homeScore === visit.awayScore) return '#a8a29e';
  if (visit.type === 'away') {
    return visit.awayScore > visit.homeScore ? '#22c55e' : '#ef4444';
  }
  return visit.homeScore > visit.awayScore ? '#22c55e' : '#ef4444';
}

export function getVisitTypeLabel(type: VisitType): string {
  switch (type) {
    case 'home':
      return 'Heimspiel';
    case 'away':
      return 'Auswärts';
    default:
      return 'Besuch';
  }
}

export function getCompetitionLabel(comp?: CompetitionId): string {
  switch (comp) {
    case 'bl1':
      return '1. Liga';
    case 'bl2':
      return '2. Liga';
    case 'bl3':
      return '3. Liga';
    case 'dfb':
      return 'DFB-Pokal';
    case 'other':
      return 'Sonstiges';
    default:
      return '';
  }
}

export function getCardTier(stadium: Stadium, visitCount: number): CardTier {
  if (visitCount <= 0) return 'locked';
  if (stadium.isFCM) return 'fcm-legend';
  if (visitCount >= 5) return 'prism';
  if (visitCount >= 3) return 'foil-dual';
  if (visitCount >= 2) return 'foil-single';
  return 'club';
}

export function getCardTierLabel(tier: CardTier): string {
  switch (tier) {
    case 'locked':
      return 'Gesperrt';
    case 'club':
      return 'Base Card';
    case 'foil-single':
      return 'Glitzer I';
    case 'foil-dual':
      return 'Dual Foil';
    case 'prism':
      return 'Prism Star';
    case 'fcm-legend':
      return 'FCM Signature';
  }
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getContrastText(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#ffffff';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? '#0a0f18' : '#ffffff';
}
