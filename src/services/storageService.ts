import {
  CURRENT_SCHEMA_VERSION,
  type AppSettings,
  type BackupPayload,
  type CarRouteCacheEntry,
  type PhotoRecord,
  type StorageUsageInfo,
  type VisitRecord,
} from '../types';
import { CURRENT_SEASON_ID } from '../data/seasons';

const DB_NAME = 'pitch65_db';
const DB_VERSION = 1;

const STORE_SETTINGS = 'settings';
const STORE_VISITS = 'visits';
const STORE_PHOTOS = 'photos';
const STORE_CAR_ROUTES = 'carRoutes';

export const DEFAULT_SETTINGS: AppSettings = {
  favoriteClubId: null,
  homeCity: null,
  distanceMode: 'air',
  photoQuality: 'standard',
  gyroEnabled: true,
  onboardingDone: false,
  lastSeenSeason: CURRENT_SEASON_ID,
  archivedSeasons: [],
  wishlistIds: [],
};

/**
 * Clean repository interface so the persistence layer can later be swapped
 * (e.g., to Supabase/Firebase for cloud sync & login) without touching the UI.
 */
export interface Pitch65Repository {
  getSettings(): Promise<AppSettings>;
  saveSettings(settings: AppSettings): Promise<void>;
  getAllVisits(): Promise<VisitRecord[]>;
  saveVisit(visit: VisitRecord): Promise<void>;
  deleteVisit(id: string): Promise<void>;
  getPhotosByIds(ids: string[]): Promise<PhotoRecord[]>;
  getAllPhotos(): Promise<PhotoRecord[]>;
  savePhotos(photos: PhotoRecord[]): Promise<void>;
  deletePhotosByIds(ids: string[]): Promise<void>;
  getAllCarRoutes(): Promise<CarRouteCacheEntry[]>;
  saveCarRoute(entry: CarRouteCacheEntry): Promise<void>;
  exportBackup(includePhotos: boolean): Promise<BackupPayload>;
  importBackup(payload: BackupPayload): Promise<void>;
  clearAll(): Promise<void>;
  getStorageUsage(): Promise<StorageUsageInfo>;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_VISITS)) {
        db.createObjectStore(STORE_VISITS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
        const store = db.createObjectStore(STORE_PHOTOS, { keyPath: 'id' });
        store.createIndex('visitId', 'visitId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_CAR_ROUTES)) {
        db.createObjectStore(STORE_CAR_ROUTES, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function runTx<T>(
  storeNames: string | string[],
  mode: IDBTransactionMode,
  executor: (tx: IDBTransaction) => Promise<T>
): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(storeNames, mode);
        let result: T;
        executor(tx)
          .then((res) => {
            result = res;
          })
          .catch(reject);
        tx.oncomplete = () => {
          db.close();
          resolve(result);
        };
        tx.onerror = () => {
          db.close();
          reject(tx.error);
        };
      })
  );
}

function reqToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const storageService: Pitch65Repository = {
  async getSettings() {
    try {
      const row = await runTx(STORE_SETTINGS, 'readonly', async (tx) => {
        return reqToPromise<{ key: string; value: Partial<AppSettings> } | undefined>(
          tx.objectStore(STORE_SETTINGS).get('app_settings')
        );
      });
      if (!row?.value) return { ...DEFAULT_SETTINGS };
      return {
        ...DEFAULT_SETTINGS,
        ...row.value,
        archivedSeasons: row.value.archivedSeasons ?? [],
        wishlistIds: row.value.wishlistIds ?? [],
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  },

  async saveSettings(settings) {
    await runTx(STORE_SETTINGS, 'readwrite', async (tx) => {
      await reqToPromise(
        tx.objectStore(STORE_SETTINGS).put({ key: 'app_settings', value: settings })
      );
    });
  },

  async getAllVisits() {
    return runTx(STORE_VISITS, 'readonly', async (tx) => {
      const list = await reqToPromise<VisitRecord[]>(tx.objectStore(STORE_VISITS).getAll());
      return list.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
    });
  },

  async saveVisit(visit) {
    await runTx(STORE_VISITS, 'readwrite', async (tx) => {
      await reqToPromise(tx.objectStore(STORE_VISITS).put(visit));
    });
  },

  async deleteVisit(id) {
    await runTx([STORE_VISITS, STORE_PHOTOS], 'readwrite', async (tx) => {
      const visit = await reqToPromise<VisitRecord | undefined>(
        tx.objectStore(STORE_VISITS).get(id)
      );
      if (visit?.photoIds?.length) {
        const photosStore = tx.objectStore(STORE_PHOTOS);
        await Promise.all(visit.photoIds.map((pid) => reqToPromise(photosStore.delete(pid))));
      }
      await reqToPromise(tx.objectStore(STORE_VISITS).delete(id));
    });
  },

  async getPhotosByIds(ids) {
    if (!ids.length) return [];
    return runTx(STORE_PHOTOS, 'readonly', async (tx) => {
      const store = tx.objectStore(STORE_PHOTOS);
      const results = await Promise.all(
        ids.map((id) => reqToPromise<PhotoRecord | undefined>(store.get(id)))
      );
      return results.filter((p): p is PhotoRecord => p !== undefined);
    });
  },

  async getAllPhotos() {
    return runTx(STORE_PHOTOS, 'readonly', async (tx) => {
      return reqToPromise<PhotoRecord[]>(tx.objectStore(STORE_PHOTOS).getAll());
    });
  },

  async savePhotos(photos) {
    if (!photos.length) return;
    await runTx(STORE_PHOTOS, 'readwrite', async (tx) => {
      const store = tx.objectStore(STORE_PHOTOS);
      await Promise.all(photos.map((p) => reqToPromise(store.put(p))));
    });
  },

  async deletePhotosByIds(ids) {
    if (!ids.length) return;
    await runTx(STORE_PHOTOS, 'readwrite', async (tx) => {
      const store = tx.objectStore(STORE_PHOTOS);
      await Promise.all(ids.map((id) => reqToPromise(store.delete(id))));
    });
  },

  async getAllCarRoutes() {
    return runTx(STORE_CAR_ROUTES, 'readonly', async (tx) => {
      return reqToPromise<CarRouteCacheEntry[]>(tx.objectStore(STORE_CAR_ROUTES).getAll());
    });
  },

  async saveCarRoute(entry) {
    await runTx(STORE_CAR_ROUTES, 'readwrite', async (tx) => {
      await reqToPromise(tx.objectStore(STORE_CAR_ROUTES).put(entry));
    });
  },

  async exportBackup(includePhotos) {
    const [settings, visits, photos, carRoutes] = await Promise.all([
      this.getSettings(),
      this.getAllVisits(),
      includePhotos ? this.getAllPhotos() : Promise.resolve([]),
      this.getAllCarRoutes(),
    ]);

    return {
      app: 'Pitch65',
      schemaVersion: CURRENT_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      includesPhotos: includePhotos,
      settings,
      visits: includePhotos
        ? visits
        : visits.map((v) => ({ ...v, photoIds: [] })),
      photos,
      carRoutes,
    };
  },

  async importBackup(payload) {
    if (!payload || payload.app !== 'Pitch65' || !Array.isArray(payload.visits)) {
      throw new Error('Ungültige Pitch65-Backup-Datei.');
    }

    const sanitizedSettings: AppSettings = {
      ...DEFAULT_SETTINGS,
      ...(payload.settings ?? {}),
      onboardingDone: true,
      archivedSeasons: payload.settings?.archivedSeasons ?? [],
      wishlistIds: payload.settings?.wishlistIds ?? [],
    };

    await runTx(
      [STORE_SETTINGS, STORE_VISITS, STORE_PHOTOS, STORE_CAR_ROUTES],
      'readwrite',
      async (tx) => {
        const sStore = tx.objectStore(STORE_SETTINGS);
        const vStore = tx.objectStore(STORE_VISITS);
        const pStore = tx.objectStore(STORE_PHOTOS);
        const rStore = tx.objectStore(STORE_CAR_ROUTES);

        await Promise.all([
          reqToPromise(sStore.clear()),
          reqToPromise(vStore.clear()),
          reqToPromise(pStore.clear()),
          reqToPromise(rStore.clear()),
        ]);

        await reqToPromise(sStore.put({ key: 'app_settings', value: sanitizedSettings }));
        await Promise.all(payload.visits.map((v) => reqToPromise(vStore.put(v))));
        if (Array.isArray(payload.photos)) {
          await Promise.all(payload.photos.map((p) => reqToPromise(pStore.put(p))));
        }
        if (Array.isArray(payload.carRoutes)) {
          await Promise.all(payload.carRoutes.map((r) => reqToPromise(rStore.put(r))));
        }
      }
    );
  },

  async clearAll() {
    await runTx(
      [STORE_SETTINGS, STORE_VISITS, STORE_PHOTOS, STORE_CAR_ROUTES],
      'readwrite',
      async (tx) => {
        await Promise.all([
          reqToPromise(tx.objectStore(STORE_SETTINGS).clear()),
          reqToPromise(tx.objectStore(STORE_VISITS).clear()),
          reqToPromise(tx.objectStore(STORE_PHOTOS).clear()),
          reqToPromise(tx.objectStore(STORE_CAR_ROUTES).clear()),
        ]);
      }
    );
  },

  async getStorageUsage() {
    const [visits, photos] = await Promise.all([this.getAllVisits(), this.getAllPhotos()]);
    const photosBytes = photos.reduce((acc, p) => acc + (p.sizeBytes || p.dataUrl.length), 0);
    const visitsBytes = new Blob([JSON.stringify(visits)]).size;
    return {
      visitCount: visits.length,
      photoCount: photos.length,
      photosBytes,
      totalEstimatedBytes: photosBytes + visitsBytes,
    };
  },
};
