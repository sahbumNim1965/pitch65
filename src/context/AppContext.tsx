import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  type AppSettings,
  type AppTab,
  type ArchivedSeasonCard,
  type BackupPayload,
  type CarRouteCacheEntry,
  type DistanceMode,
  type HomeCity,
  type PhotoQuality,
  type PhotoRecord,
  type Stadium,
  type StorageUsageInfo,
  type VisitRecord,
  type VisitType,
  type WimpelStatus,
} from '../types';
import { CURRENT_SEASON_ID, resolveSeasonForDate } from '../data/seasons';
import { STADIUM_BY_ID, STADIUMS } from '../data/stadiums';
import { evaluateWimpels } from '../data/wimpels';
import { DEFAULT_SETTINGS, storageService } from '../services/storageService';
import {
  fetchShortestCarDistanceKm,
  makeRouteKey,
  sumVisitDistances,
} from '../services/distanceService';
import {
  computeSeasonStats,
  createArchivedSeasonSnapshot,
  type SeasonStats,
} from '../services/seasonService';
import { createId } from '../utils/format';

export interface SaveVisitInput {
  id?: string;
  stadiumId: string;
  type: VisitType;
  date: string;
  homeScore: number | null;
  awayScore: number | null;
  opponent?: string;
  notes: string;
  tags: VisitRecord['tags'];
  newPhotos: PhotoRecord[];
  keptPhotoIds: string[];
  removedPhotoIds: string[];
}

export interface SeasonTransitionPayload {
  archivedCard: ArchivedSeasonCard;
  newSeasonId: string;
}

interface AppContextValue {
  loaded: boolean;
  settings: AppSettings;
  visits: VisitRecord[];
  carRouteCache: Record<string, CarRouteCacheEntry>;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  // Derived metrics
  currentSeasonStats: SeasonStats;
  allTimeUniqueStadiumIds: Set<string>;
  allTimeVisitedCount: number;
  allTimeAwayKm: number;
  allTimeTotalKm: number;
  allTimeHasEstimatedKm: boolean;
  wimpels: WimpelStatus[];
  favoriteClub: Stadium | null;
  visitsByStadium: Map<string, VisitRecord[]>;
  carRoutesLoading: boolean;
  // Actions
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  setFavoriteClub: (clubId: string | null) => Promise<void>;
  setHomeCity: (city: HomeCity | null) => Promise<void>;
  setDistanceMode: (mode: DistanceMode) => Promise<void>;
  setPhotoQuality: (q: PhotoQuality) => Promise<void>;
  toggleWishlist: (stadiumId: string) => Promise<void>;
  saveVisit: (input: SaveVisitInput) => Promise<{ visit: VisitRecord; isFirstVisitToStadium: boolean }>;
  deleteVisit: (id: string) => Promise<void>;
  getPhotosForIds: (ids: string[]) => Promise<PhotoRecord[]>;
  refreshCarRoutes: (force?: boolean) => Promise<void>;
  exportBackup: (includePhotos: boolean) => Promise<BackupPayload>;
  importBackup: (payload: BackupPayload) => Promise<void>;
  resetAllData: () => Promise<void>;
  getStorageUsage: () => Promise<StorageUsageInfo>;
  // Season transition hook (automatically triggers when a future update bumps CURRENT_SEASON_ID)
  pendingSeasonTransition: SeasonTransitionPayload | null;
  completeSeasonTransition: () => Promise<void>;
  // Global UI trigger
  showVisitsList: boolean;
  setShowVisitsList: (v: boolean) => void;
  showSettings: boolean;
  setShowSettings: (v: boolean) => void;
  showClubPicker: boolean;
  setShowClubPicker: (v: boolean) => void;
  focusStadiumId: string | null;
  setFocusStadiumId: (id: string | null) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [visits, setVisits] = useState<VisitRecord[]>([]);
  const [carRouteCache, setCarRouteCache] = useState<Record<string, CarRouteCacheEntry>>({});
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [carRoutesLoading, setCarRoutesLoading] = useState(false);
  const [pendingSeasonTransition, setPendingSeasonTransition] =
    useState<SeasonTransitionPayload | null>(null);

  const [showVisitsList, setShowVisitsList] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showClubPicker, setShowClubPicker] = useState(false);
  const [focusStadiumId, setFocusStadiumId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  // Load persisted state from IndexedDB on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [loadedSettings, loadedVisits, loadedRoutes] = await Promise.all([
          storageService.getSettings(),
          storageService.getAllVisits(),
          storageService.getAllCarRoutes(),
        ]);
        if (!active) return;

        const cacheMap: Record<string, CarRouteCacheEntry> = {};
        for (const r of loadedRoutes) cacheMap[r.key] = r;

        setSettings(loadedSettings);
        setVisits(loadedVisits);
        setCarRouteCache(cacheMap);

        // Detect season rollover on future app updates (e.g. 2026/27 -> 2027/28)
        if (
          loadedSettings.onboardingDone &&
          loadedSettings.lastSeenSeason &&
          loadedSettings.lastSeenSeason !== CURRENT_SEASON_ID
        ) {
          const alreadyArchived = loadedSettings.archivedSeasons.some(
            (a) => a.seasonId === loadedSettings.lastSeenSeason
          );
          if (!alreadyArchived) {
            const snapshot = createArchivedSeasonSnapshot(
              loadedSettings.lastSeenSeason,
              loadedVisits,
              loadedSettings.homeCity,
              cacheMap
            );
            setPendingSeasonTransition({
              archivedCard: snapshot,
              newSeasonId: CURRENT_SEASON_ID,
            });
          }
        }
      } finally {
        if (active) setLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      storageService.saveSettings(next).catch(() => {});
      return next;
    });
  }, []);

  const setFavoriteClub = useCallback(
    async (clubId: string | null) => {
      await updateSettings({ favoriteClubId: clubId });
    },
    [updateSettings]
  );

  const setHomeCity = useCallback(
    async (city: HomeCity | null) => {
      await updateSettings({ homeCity: city });
    },
    [updateSettings]
  );

  const setDistanceMode = useCallback(
    async (mode: DistanceMode) => {
      await updateSettings({ distanceMode: mode });
    },
    [updateSettings]
  );

  const setPhotoQuality = useCallback(
    async (q: PhotoQuality) => {
      await updateSettings({ photoQuality: q });
    },
    [updateSettings]
  );

  const toggleWishlist = useCallback(
    async (stadiumId: string) => {
      setSettings((prev) => {
        const exists = prev.wishlistIds.includes(stadiumId);
        const wishlistIds = exists
          ? prev.wishlistIds.filter((id) => id !== stadiumId)
          : [...prev.wishlistIds, stadiumId];
        const next = { ...prev, wishlistIds };
        storageService.saveSettings(next).catch(() => {});
        return next;
      });
    },
    []
  );

  const refreshCarRoutes = useCallback(
    async (force = false) => {
      const home = settings.homeCity;
      if (!home) return;
      const stadiumIds = Array.from(new Set(visits.map((v) => v.stadiumId)));
      if (!stadiumIds.length) return;

      const missing = stadiumIds.filter((id) => {
        if (force) return true;
        const key = makeRouteKey(home, id);
        return !carRouteCache[key];
      });
      if (!missing.length) return;

      setCarRoutesLoading(true);
      try {
        for (const id of missing) {
          const stadium = STADIUM_BY_ID[id];
          if (!stadium) continue;
          const km = await fetchShortestCarDistanceKm(home, stadium);
          if (km !== null) {
            const entry: CarRouteCacheEntry = {
              key: makeRouteKey(home, id),
              distanceKm: km,
              updatedAt: new Date().toISOString(),
            };
            await storageService.saveCarRoute(entry);
            setCarRouteCache((prev) => ({ ...prev, [entry.key]: entry }));
          }
        }
      } finally {
        setCarRoutesLoading(false);
      }
    },
    [settings.homeCity, visits, carRouteCache]
  );

  // Automatically fetch missing shortest car routes when user picks 'car' mode
  useEffect(() => {
    if (!loaded || settings.distanceMode !== 'car' || !settings.homeCity) return;
    void refreshCarRoutes(false);
  }, [loaded, settings.distanceMode, settings.homeCity, visits.length, refreshCarRoutes]);

  const saveVisit = useCallback(
    async (input: SaveVisitInput) => {
      const existingCountForStadium = visits.filter(
        (v) => v.stadiumId === input.stadiumId && v.id !== input.id
      ).length;
      const isFirstVisitToStadium = !input.id && existingCountForStadium === 0;

      const now = new Date().toISOString();
      const visitId = input.id ?? createId();

      // Fix visitId on new photos
      const preparedPhotos: PhotoRecord[] = input.newPhotos.map((p) => ({
        ...p,
        visitId,
      }));

      if (input.removedPhotoIds.length) {
        await storageService.deletePhotosByIds(input.removedPhotoIds);
      }
      if (preparedPhotos.length) {
        await storageService.savePhotos(preparedPhotos);
      }

      const visit: VisitRecord = {
        id: visitId,
        stadiumId: input.stadiumId,
        type: input.type,
        date: input.date,
        homeScore: input.homeScore,
        awayScore: input.awayScore,
        opponent: input.opponent?.trim() || undefined,
        notes: input.notes.trim(),
        tags: input.tags,
        photoIds: [...input.keptPhotoIds, ...preparedPhotos.map((p) => p.id)],
        seasonId: resolveSeasonForDate(input.date),
        createdAt: input.id
          ? visits.find((v) => v.id === input.id)?.createdAt ?? now
          : now,
        updatedAt: now,
      };

      await storageService.saveVisit(visit);

      setVisits((prev) => {
        const filtered = prev.filter((v) => v.id !== visit.id);
        return [visit, ...filtered].sort(
          (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
        );
      });

      // If stadium was on wishlist and just visited, gently remove from wishlist
      if (isFirstVisitToStadium && settings.wishlistIds.includes(input.stadiumId)) {
        await updateSettings({
          wishlistIds: settings.wishlistIds.filter((id) => id !== input.stadiumId),
        });
      }

      return { visit, isFirstVisitToStadium };
    },
    [visits, settings.wishlistIds, updateSettings]
  );

  const deleteVisit = useCallback(async (id: string) => {
    await storageService.deleteVisit(id);
    setVisits((prev) => prev.filter((v) => v.id !== id));
    showToast('Eintrag gelöscht');
  }, [showToast]);

  const getPhotosForIds = useCallback(async (ids: string[]) => {
    return storageService.getPhotosByIds(ids);
  }, []);

  const exportBackup = useCallback(async (includePhotos: boolean) => {
    return storageService.exportBackup(includePhotos);
  }, []);

  const importBackup = useCallback(async (payload: BackupPayload) => {
    await storageService.importBackup(payload);
    const [loadedSettings, loadedVisits, loadedRoutes] = await Promise.all([
      storageService.getSettings(),
      storageService.getAllVisits(),
      storageService.getAllCarRoutes(),
    ]);
    const cacheMap: Record<string, CarRouteCacheEntry> = {};
    for (const r of loadedRoutes) cacheMap[r.key] = r;
    setSettings(loadedSettings);
    setVisits(loadedVisits);
    setCarRouteCache(cacheMap);
    showToast('Backup erfolgreich wiederhergestellt');
  }, [showToast]);

  const resetAllData = useCallback(async () => {
    await storageService.clearAll();
    setSettings({ ...DEFAULT_SETTINGS });
    setVisits([]);
    setCarRouteCache({});
    setShowSettings(false);
    setShowVisitsList(false);
    setActiveTab('home');
    showToast('Alle lokalen Daten gelöscht');
  }, [showToast]);

  const getStorageUsage = useCallback(async () => {
    return storageService.getStorageUsage();
  }, []);

  const completeSeasonTransition = useCallback(async () => {
    if (!pendingSeasonTransition) return;
    const { archivedCard, newSeasonId } = pendingSeasonTransition;
    setSettings((prev) => {
      const next: AppSettings = {
        ...prev,
        lastSeenSeason: newSeasonId,
        archivedSeasons: [
          archivedCard,
          ...prev.archivedSeasons.filter((a) => a.seasonId !== archivedCard.seasonId),
        ],
      };
      storageService.saveSettings(next).catch(() => {});
      return next;
    });
    setPendingSeasonTransition(null);
  }, [pendingSeasonTransition]);

  // Memoized derived stats
  const visitsByStadium = useMemo(() => {
    const map = new Map<string, VisitRecord[]>();
    for (const v of visits) {
      const list = map.get(v.stadiumId) ?? [];
      list.push(v);
      map.set(v.stadiumId, list);
    }
    return map;
  }, [visits]);

  const allTimeUniqueStadiumIds = useMemo(
    () => new Set(visits.map((v) => v.stadiumId)),
    [visits]
  );

  const allTimeAwayDist = useMemo(
    () =>
      sumVisitDistances(
        visits.filter((v) => v.type === 'away'),
        settings.homeCity,
        settings.distanceMode,
        carRouteCache
      ),
    [visits, settings.homeCity, settings.distanceMode, carRouteCache]
  );

  const allTimeTotalDist = useMemo(
    () => sumVisitDistances(visits, settings.homeCity, settings.distanceMode, carRouteCache),
    [visits, settings.homeCity, settings.distanceMode, carRouteCache]
  );

  const currentSeasonStats = useMemo(
    () =>
      computeSeasonStats(
        CURRENT_SEASON_ID,
        visits,
        settings.homeCity,
        settings.distanceMode,
        carRouteCache
      ),
    [visits, settings.homeCity, settings.distanceMode, carRouteCache]
  );

  const wimpels = useMemo(
    () => evaluateWimpels(visits, allTimeTotalDist.km, STADIUMS),
    [visits, allTimeTotalDist.km]
  );

  const favoriteClub = settings.favoriteClubId
    ? STADIUM_BY_ID[settings.favoriteClubId] ?? null
    : null;

  const value: AppContextValue = {
    loaded,
    settings,
    visits,
    carRouteCache,
    activeTab,
    setActiveTab,
    currentSeasonStats,
    allTimeUniqueStadiumIds,
    allTimeVisitedCount: allTimeUniqueStadiumIds.size,
    allTimeAwayKm: allTimeAwayDist.km,
    allTimeTotalKm: allTimeTotalDist.km,
    allTimeHasEstimatedKm: allTimeAwayDist.hasEstimated || allTimeTotalDist.hasEstimated,
    wimpels,
    favoriteClub,
    visitsByStadium,
    carRoutesLoading,
    updateSettings,
    setFavoriteClub,
    setHomeCity,
    setDistanceMode,
    setPhotoQuality,
    toggleWishlist,
    saveVisit,
    deleteVisit,
    getPhotosForIds,
    refreshCarRoutes,
    exportBackup,
    importBackup,
    resetAllData,
    getStorageUsage,
    pendingSeasonTransition,
    completeSeasonTransition,
    showVisitsList,
    setShowVisitsList,
    showSettings,
    setShowSettings,
    showClubPicker,
    setShowClubPicker,
    focusStadiumId,
    setFocusStadiumId,
    toastMessage,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
