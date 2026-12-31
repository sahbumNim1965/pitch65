import type { Stadium, VisitRecord, WimpelDefinition, WimpelStatus } from '../types';
import { STADIUM_BY_ID } from './stadiums';

export const WIMPEL_DEFINITIONS: WimpelDefinition[] = [
  {
    id: 'first-ground',
    title: 'Anpfiff',
    subtitle: 'Erstes Stadion',
    description: 'Trage deinen allerersten Stadionbesuch in Pitch65 ein.',
    category: 'start',
    colors: ['#0f2922', '#34d399', '#e2e8f0'],
    iconName: 'flag',
    rarity: 'common',
    target: 1,
  },
  {
    id: 'first-away',
    title: 'Auf Achse',
    subtitle: 'Erste Auswärtsfahrt',
    description: 'Absolviere deine erste Auswärtsfahrt.',
    category: 'travel',
    colors: ['#162447', '#38bdf8', '#f8fafc'],
    iconName: 'bus',
    rarity: 'common',
    target: 1,
  },
  {
    id: 'fcm-home',
    title: 'Blau-Weißes Herz',
    subtitle: '1. FC Magdeburg',
    description: 'Besuche die Avnet Arena (MDCC-Arena) in Magdeburg.',
    category: 'club',
    colors: ['#004691', '#0070d1', '#ffffff'],
    iconName: 'crown',
    rarity: 'legendary',
    target: 1,
  },
  {
    id: 'five-grounds',
    title: 'Stammgast',
    subtitle: '5 Stadien besucht',
    description: 'Besuche insgesamt 5 verschiedene Stadien.',
    category: 'start',
    colors: ['#1e293b', '#38bdf8', '#cbd5e1'],
    iconName: 'mapPin',
    rarity: 'common',
    target: 5,
  },
  {
    id: 'ten-grounds',
    title: 'Groundhopper',
    subtitle: '10 Stadien besucht',
    description: 'Knacke die Marke von 10 verschiedenen Stadien.',
    category: 'start',
    colors: ['#1a1f36', '#818cf8', '#f1f5f9'],
    iconName: 'compass',
    rarity: 'rare',
    target: 10,
  },
  {
    id: 'twentyfive-grounds',
    title: 'Arenen-Jäger',
    subtitle: '25 Stadien besucht',
    description: 'Besuche 25 verschiedene Stadien in den Profiligen.',
    category: 'start',
    colors: ['#2b193d', '#c084fc', '#fde68a'],
    iconName: 'trophy',
    rarity: 'epic',
    target: 25,
  },
  {
    id: 'five-away',
    title: 'Auswärtsblock',
    subtitle: '5 Auswärtsfahrten',
    description: 'Trage 5 Auswärtsfahrten in dein Logbuch ein.',
    category: 'travel',
    colors: ['#0d2538', '#06b6d4', '#e0f2fe'],
    iconName: 'route',
    rarity: 'rare',
    target: 5,
  },
  {
    id: 'fifteen-away',
    title: 'Allesfahrer',
    subtitle: '15 Auswärtsfahrten',
    description: '15 Auswärtsfahrten – egal wie weit der Weg ist.',
    category: 'travel',
    colors: ['#2d1b1e', '#f97316', '#fde047'],
    iconName: 'flame',
    rarity: 'epic',
    target: 15,
  },
  {
    id: 'km-1000',
    title: '1.000 km Club',
    subtitle: 'Tausend Kilometer',
    description: 'Lege insgesamt 1.000 km zu deinen Stadien zurück.',
    category: 'travel',
    colors: ['#0f2933', '#2dd4bf', '#ffffff'],
    iconName: 'zap',
    rarity: 'rare',
    target: 1000,
  },
  {
    id: 'km-5000',
    title: 'Kilometerfresser',
    subtitle: '5.000 Kilometer',
    description: 'Sammle insgesamt 5.000 km ab deinem Wohnort.',
    category: 'travel',
    colors: ['#312008', '#fbbf24', '#fef3c7'],
    iconName: 'award',
    rarity: 'legendary',
    target: 5000,
  },
  {
    id: 'floodlight',
    title: 'Flutlicht-Romantik',
    subtitle: 'Abendspiel',
    description: 'Trage ein Spiel mit dem Tag „Flutlicht“ ein.',
    category: 'special',
    colors: ['#0f172a', '#fde047', '#38bdf8'],
    iconName: 'moon',
    rarity: 'common',
    target: 1,
  },
  {
    id: 'derby',
    title: 'Derby-Fieber',
    subtitle: 'Derby miterlebt',
    description: 'Erlebe ein Spiel mit dem Tag „Derby“ live im Stadion.',
    category: 'special',
    colors: ['#3b0d14', '#ef4444', '#fca5a5'],
    iconName: 'shield',
    rarity: 'rare',
    target: 1,
  },
  {
    id: 'rain',
    title: 'Wetterfest',
    subtitle: 'Regenschlacht',
    description: 'Auch bei Regen im Block – trage einen „Regen“-Tag ein.',
    category: 'special',
    colors: ['#162436', '#60a5fa', '#cbd5e1'],
    iconName: 'cloudRain',
    rarity: 'common',
    target: 1,
  },
  {
    id: 'ost-tour',
    title: 'Ost-Tour',
    subtitle: '4 Ost-Stadien',
    description: 'Besuche 4 verschiedene Stadien von Ost-Vereinen.',
    category: 'special',
    colors: ['#0f2342', '#38bdf8', '#ffffff'],
    iconName: 'star',
    rarity: 'rare',
    target: 4,
  },
  {
    id: 'repeat-5',
    title: 'Wiederholungstäter',
    subtitle: '5× im selben Stadion',
    description: 'Besuche ein und dasselbe Stadion mindestens 5 Mal.',
    category: 'special',
    colors: ['#26183b', '#e879f9', '#f5d0fe'],
    iconName: 'repeat',
    rarity: 'epic',
    target: 5,
  },
  {
    id: 'photographer',
    title: 'Kurven-Chronist',
    subtitle: '5 Fotos gesammelt',
    description: 'Halte deine Stadionbesuche mit insgesamt 5 Fotos fest.',
    category: 'special',
    colors: ['#102520', '#4ade80', '#dcfce7'],
    iconName: 'camera',
    rarity: 'common',
    target: 5,
  },
  {
    id: 'league-2-half',
    title: 'Halbzeit 2. Liga',
    subtitle: '9 / 18 Stadien',
    description: 'Besuche mindestens die Hälfte aller Zweitliga-Stadien.',
    category: 'league',
    colors: ['#182334', '#f59e0b', '#fef3c7'],
    iconName: 'trophy',
    rarity: 'epic',
    target: 9,
  },
  {
    id: 'all-three-leagues',
    title: 'Ligen-Dreierpack',
    subtitle: 'Liga 1, 2 & 3',
    description: 'Besuche mindestens je 1 Stadion in der 1., 2. und 3. Liga.',
    category: 'league',
    colors: ['#0d2b24', '#34d399', '#38bdf8'],
    iconName: 'award',
    rarity: 'rare',
    target: 3,
  },
];

export function evaluateWimpels(
  visits: VisitRecord[],
  totalKm: number,
  stadiums: Stadium[] = Object.values(STADIUM_BY_ID)
): WimpelStatus[] {
  const uniqueStadiumIds = new Set(visits.map((v) => v.stadiumId));
  const visitsByStadium = new Map<string, VisitRecord[]>();
  for (const v of visits) {
    const list = visitsByStadium.get(v.stadiumId) ?? [];
    list.push(v);
    visitsByStadium.set(v.stadiumId, list);
  }

  const awayVisits = visits.filter((v) => v.type === 'away');
  const maxSameStadium = Math.max(0, ...Array.from(visitsByStadium.values()).map((l) => l.length));
  const totalPhotos = visits.reduce((acc, v) => acc + v.photoIds.length, 0);

  const visitedEast = Array.from(uniqueStadiumIds).filter((id) => STADIUM_BY_ID[id]?.isEast);
  const visitedLeagues = new Set(
    Array.from(uniqueStadiumIds)
      .map((id) => STADIUM_BY_ID[id]?.league)
      .filter((l): l is 1 | 2 | 3 => l !== undefined)
  );
  const league2Visited = stadiums.filter(
    (s) => s.league === 2 && uniqueStadiumIds.has(s.id)
  ).length;

  const sortedByDate = [...visits].sort((a, b) => a.date.localeCompare(b.date));
  const findFirstDate = (pred: (v: VisitRecord) => boolean) =>
    sortedByDate.find(pred)?.date;

  return WIMPEL_DEFINITIONS.map((def) => {
    const target = def.target ?? 1;
    let progress = 0;
    let unlockedAt: string | undefined;

    switch (def.id) {
      case 'first-ground':
        progress = uniqueStadiumIds.size;
        unlockedAt = sortedByDate[0]?.date;
        break;
      case 'first-away':
        progress = awayVisits.length;
        unlockedAt = findFirstDate((v) => v.type === 'away');
        break;
      case 'fcm-home':
        progress = uniqueStadiumIds.has('fcm') ? 1 : 0;
        unlockedAt = findFirstDate((v) => v.stadiumId === 'fcm');
        break;
      case 'five-grounds':
        progress = uniqueStadiumIds.size;
        unlockedAt = getNthUniqueStadiumDate(sortedByDate, 5);
        break;
      case 'ten-grounds':
        progress = uniqueStadiumIds.size;
        unlockedAt = getNthUniqueStadiumDate(sortedByDate, 10);
        break;
      case 'twentyfive-grounds':
        progress = uniqueStadiumIds.size;
        unlockedAt = getNthUniqueStadiumDate(sortedByDate, 25);
        break;
      case 'five-away':
        progress = awayVisits.length;
        unlockedAt = [...awayVisits].sort((a, b) => a.date.localeCompare(b.date))[4]?.date;
        break;
      case 'fifteen-away':
        progress = awayVisits.length;
        unlockedAt = [...awayVisits].sort((a, b) => a.date.localeCompare(b.date))[14]?.date;
        break;
      case 'km-1000':
        progress = Math.round(totalKm);
        break;
      case 'km-5000':
        progress = Math.round(totalKm);
        break;
      case 'floodlight':
        progress = visits.some((v) => v.tags.includes('Flutlicht')) ? 1 : 0;
        unlockedAt = findFirstDate((v) => v.tags.includes('Flutlicht'));
        break;
      case 'derby':
        progress = visits.some((v) => v.tags.includes('Derby')) ? 1 : 0;
        unlockedAt = findFirstDate((v) => v.tags.includes('Derby'));
        break;
      case 'rain':
        progress = visits.some((v) => v.tags.includes('Regen')) ? 1 : 0;
        unlockedAt = findFirstDate((v) => v.tags.includes('Regen'));
        break;
      case 'ost-tour':
        progress = visitedEast.length;
        break;
      case 'repeat-5':
        progress = maxSameStadium;
        break;
      case 'photographer':
        progress = totalPhotos;
        break;
      case 'league-2-half':
        progress = league2Visited;
        break;
      case 'all-three-leagues':
        progress = visitedLeagues.size;
        break;
    }

    const unlocked = progress >= target;
    return {
      definition: def,
      unlocked,
      unlockedAt: unlocked ? unlockedAt : undefined,
      progress: Math.min(progress, target),
      target,
    };
  });
}

function getNthUniqueStadiumDate(sortedVisits: VisitRecord[], n: number): string | undefined {
  const seen = new Set<string>();
  for (const v of sortedVisits) {
    seen.add(v.stadiumId);
    if (seen.size >= n) return v.date;
  }
  return undefined;
}
