import type { CarRouteCacheEntry, DistanceMode, HomeCity, Stadium, VisitRecord } from '../types';
import { STADIUM_BY_ID } from '../data/stadiums';

const EARTH_RADIUS_KM = 6371;

export function makeRouteKey(home: HomeCity, stadiumId: string): string {
  return `${home.lat.toFixed(3)},${home.lng.toFixed(3)}->${stadiumId}`;
}

/**
 * Computes great-circle ("Luftlinie") distance in kilometers.
 */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

/**
 * Fetches shortest driving distance via free public OSRM endpoint.
 * Returns null if offline or rate-limited.
 */
export async function fetchShortestCarDistanceKm(
  home: HomeCity,
  stadium: Stadium
): Promise<number | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${home.lng},${home.lat};${stadium.lng},${stadium.lat}?overview=false&alternatives=true`;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    const res = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      code?: string;
      routes?: Array<{ distance: number }>;
    };
    if (data.code !== 'Ok' || !data.routes?.length) return null;
    const shortestMeters = Math.min(...data.routes.map((r) => r.distance));
    return Math.round((shortestMeters / 1000) * 10) / 10;
  } catch {
    return null;
  }
}

export function getDistanceToStadium(
  home: HomeCity | null,
  stadium: Stadium | undefined,
  mode: DistanceMode,
  carRouteCache: Record<string, CarRouteCacheEntry>
): { km: number; isEstimated: boolean } | null {
  if (!home || !stadium) return null;
  const air = haversineKm(home.lat, home.lng, stadium.lat, stadium.lng);
  if (mode === 'air') return { km: air, isEstimated: false };

  const key = makeRouteKey(home, stadium.id);
  const cached = carRouteCache[key];
  if (cached) return { km: cached.distanceKm, isEstimated: false };

  // Clean fallback estimate until OSRM route is fetched
  return { km: Math.round(air * 1.24), isEstimated: true };
}

export function sumVisitDistances(
  visits: VisitRecord[],
  home: HomeCity | null,
  mode: DistanceMode,
  carRouteCache: Record<string, CarRouteCacheEntry>
): { km: number; hasEstimated: boolean } {
  if (!home) return { km: 0, hasEstimated: false };
  let km = 0;
  let hasEstimated = false;
  for (const v of visits) {
    const stadium = STADIUM_BY_ID[v.stadiumId];
    const d = getDistanceToStadium(home, stadium, mode, carRouteCache);
    if (d) {
      km += d.km;
      if (d.isEstimated) hasEstimated = true;
    }
  }
  return { km: Math.round(km), hasEstimated };
}

/**
 * Optional online city lookup via OpenStreetMap Nominatim.
 */
export async function searchGermanCitiesOnline(query: string): Promise<HomeCity[]> {
  if (!query.trim() || query.trim().length < 2) return [];
  if (typeof navigator !== 'undefined' && !navigator.onLine) return [];
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query.trim()
    )}&countrycodes=de&format=json&addressdetails=1&limit=6`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as Array<{
      display_name: string;
      lat: string;
      lon: string;
      address?: {
        city?: string;
        town?: string;
        village?: string;
        municipality?: string;
        state?: string;
      };
    }>;
    return data.map((item) => ({
      name:
        item.address?.city ||
        item.address?.town ||
        item.address?.village ||
        item.address?.municipality ||
        item.display_name.split(',')[0],
      state: item.address?.state,
      lat: Number(item.lat),
      lng: Number(item.lon),
    }));
  } catch {
    return [];
  }
}
