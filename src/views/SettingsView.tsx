import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  ChevronRight,
  Compass,
  Download,
  HardDrive,
  Loader2,
  MapPin,
  RefreshCw,
  Route,
  Smartphone,
  Trash2,
  Upload,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { CityPickerModal } from '../components/CityPickerModal';
import { downloadJsonFile } from '../services/shareService';
import { formatBytes } from '../utils/format';
import type { BackupPayload, StorageUsageInfo } from '../types';

interface SettingsViewProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsView({ open, onClose }: SettingsViewProps) {
  const {
    settings,
    favoriteClub,
    carRoutesLoading,
    setHomeCity,
    setDistanceMode,
    setPhotoQuality,
    updateSettings,
    setShowClubPicker,
    refreshCarRoutes,
    exportBackup,
    importBackup,
    resetAllData,
    getStorageUsage,
    showToast,
  } = useApp();

  const [cityModal, setCityModal] = useState(false);
  const [usage, setUsage] = useState<StorageUsageInfo | null>(null);
  const [busyExport, setBusyExport] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setConfirmReset(false);
    getStorageUsage().then(setUsage).catch(() => {});
  }, [open, getStorageUsage]);

  const handleExport = async (includePhotos: boolean) => {
    setBusyExport(true);
    try {
      const payload = await exportBackup(includePhotos);
      const dateStamp = new Date().toISOString().slice(0, 10);
      const suffix = includePhotos ? 'voll' : 'kompakt';
      downloadJsonFile(payload, `pitch65-backup-${suffix}-${dateStamp}.json`);
      showToast(includePhotos ? 'Vollständiges Backup gespeichert' : 'Backup (ohne Fotos) gespeichert');
    } catch {
      showToast('Backup-Export fehlgeschlagen');
    } finally {
      setBusyExport(false);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const text = await file.text();
      const payload = JSON.parse(text) as BackupPayload;
      await importBackup(payload);
      const nextUsage = await getStorageUsage();
      setUsage(nextUsage);
    } catch {
      showToast('Ungültige Backup-Datei');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          className="app-bg pt-safe fixed inset-0 z-50 flex flex-col"
        >
          <div className="mx-auto flex h-full w-full max-w-[460px] flex-col px-4">
            <header className="mb-4 flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                aria-label="Zurück"
                className="stadium-subtle flex h-10 w-10 items-center justify-center rounded-full text-[#f2efe9] active:scale-90"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h2 className="font-display text-[28px] leading-none font-black text-[#f2efe9] uppercase">
                Einstellungen
              </h2>
            </header>

            <div className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto">
              {/* Club & Home City */}
              <p className="mb-2 px-1 text-[11px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                Profil
              </p>
              <div className="glass-panel mb-5 divide-y divide-white/[0.06] overflow-hidden rounded-[24px]">
                <button
                  type="button"
                  onClick={() => setShowClubPicker(true)}
                  className="flex w-full items-center justify-between p-4 text-left active:bg-white/[0.04]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.07]">
                      {favoriteClub ? (
                        <span
                          className="h-4 w-4 rounded-full ring-1 ring-white/30"
                          style={{ backgroundColor: favoriteClub.colors[0] }}
                        />
                      ) : (
                        <Compass className="h-4 w-4 text-emerald-300" />
                      )}
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-white">Lieblingsverein</p>
                      <p className="text-[12px] text-slate-400">
                        {favoriteClub ? favoriteClub.club : 'Kein Verein / Neutral'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-500" />
                </button>

                <button
                  type="button"
                  onClick={() => setCityModal(true)}
                  className="flex w-full items-center justify-between p-4 text-left active:bg-white/[0.04]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-400/15 text-sky-300">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-white">Wohnort</p>
                      <p className="text-[12px] text-slate-400">
                        {settings.homeCity ? settings.homeCity.name : 'Noch nicht festgelegt'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-500" />
                </button>
              </div>

              {/* Distance Mode */}
              <p className="mb-2 px-1 text-[11px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                Kilometer-Berechnung
              </p>
              <div className="glass-panel mb-5 rounded-[24px] p-4">
                <div className="flex items-center gap-2 text-[13px] font-bold text-white">
                  <Route className="h-4 w-4 text-sky-300" />
                  Berechnungsart
                </div>
                <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-white/[0.05] p-1">
                  <button
                    type="button"
                    onClick={() => setDistanceMode('air')}
                    className={`rounded-xl py-2.5 text-[12.5px] font-bold transition ${
                      settings.distanceMode === 'air'
                        ? 'bg-emerald-400 text-[#05120e]'
                        : 'text-slate-300'
                    }`}
                  >
                    Luftlinie
                  </button>
                  <button
                    type="button"
                    onClick={() => setDistanceMode('car')}
                    className={`rounded-xl py-2.5 text-[12.5px] font-bold transition ${
                      settings.distanceMode === 'car'
                        ? 'bg-sky-400 text-[#041421]'
                        : 'text-slate-300'
                    }`}
                  >
                    Autostrecke
                  </button>
                </div>
                <p className="mt-2.5 text-[11.5px] leading-relaxed text-slate-400">
                  {settings.distanceMode === 'air'
                    ? 'Sofort und 100 % offline berechnet – keine Daten verlassen dein Handy.'
                    : 'Kürzeste Straßenstrecke (kostenlos via OSRM). Wird nach dem ersten Abruf lokal gespeichert.'}
                </p>
                {settings.distanceMode === 'car' && settings.homeCity && (
                  <button
                    type="button"
                    disabled={carRoutesLoading}
                    onClick={() => refreshCarRoutes(true)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] px-3 py-1.5 text-[12px] font-semibold text-sky-200 ring-1 ring-white/10"
                  >
                    {carRoutesLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                    Strecken neu abrufen
                  </button>
                )}
              </div>

              {/* Photo quality & gyro */}
              <p className="mb-2 px-1 text-[11px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                Darstellung & Fotos
              </p>
              <div className="glass-panel mb-5 divide-y divide-white/[0.06] overflow-hidden rounded-[24px]">
                <div className="p-4">
                  <div className="flex items-center gap-2 text-[13px] font-bold text-white">
                    <Camera className="h-4 w-4 text-emerald-300" />
                    Foto-Qualität
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-white/[0.05] p-1">
                    <button
                      type="button"
                      onClick={() => setPhotoQuality('standard')}
                      className={`rounded-xl py-2 text-[12px] font-bold transition ${
                        settings.photoQuality === 'standard'
                          ? 'bg-emerald-400 text-[#05120e]'
                          : 'text-slate-300'
                      }`}
                    >
                      Standard (1600 px)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoQuality('high')}
                      className={`rounded-xl py-2 text-[12px] font-bold transition ${
                        settings.photoQuality === 'high'
                          ? 'bg-sky-400 text-[#041421]'
                          : 'text-slate-300'
                      }`}
                    >
                      Extra hoch (2048 px)
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => updateSettings({ gyroEnabled: !settings.gyroEnabled })}
                  className="flex w-full items-center justify-between p-4 text-left"
                >
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-4 w-4 text-slate-300" />
                    <div>
                      <p className="text-[13.5px] font-bold text-white">
                        Karten-Kipp-Effekt (Gyroskop)
                      </p>
                      <p className="text-[11.5px] text-slate-400">
                        Optionaler Glitzereffekt beim Kippen des Handys
                      </p>
                    </div>
                  </div>
                  <span
                    className={`flex h-6 w-11 items-center rounded-full p-0.5 transition ${
                      settings.gyroEnabled ? 'justify-end bg-emerald-400' : 'justify-start bg-white/15'
                    }`}
                  >
                    <span className="h-5 w-5 rounded-full bg-white shadow" />
                  </span>
                </button>
              </div>

              {/* Storage & Backup */}
              <p className="mb-2 px-1 text-[11px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                Speicher & Backup
              </p>
              <div className="glass-panel mb-5 rounded-[24px] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[13.5px] font-bold text-white">
                    <HardDrive className="h-4 w-4 text-emerald-300" />
                    Lokaler Speicher
                  </div>
                  <span className="tabular text-[12px] font-bold text-emerald-300">
                    {usage ? formatBytes(usage.totalEstimatedBytes) : '…'}
                  </span>
                </div>
                {usage && (
                  <p className="mt-1 text-[11.5px] text-slate-400">
                    {usage.visitCount} Einträge · {usage.photoCount} Fotos (
                    {formatBytes(usage.photosBytes)})
                  </p>
                )}

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={busyExport}
                    onClick={() => handleExport(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-sky-400 py-3 text-[13.5px] font-bold text-[#05120e] active:scale-[0.98]"
                  >
                    <Download className="h-4 w-4" />
                    Backup exportieren (mit Fotos)
                  </button>
                  <button
                    type="button"
                    disabled={busyExport}
                    onClick={() => handleExport(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white/[0.06] py-2.5 text-[13px] font-semibold text-slate-200 ring-1 ring-white/10 active:scale-[0.98]"
                  >
                    <Download className="h-4 w-4 text-slate-400" />
                    Kompaktes Backup (ohne Fotos)
                  </button>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white/[0.06] py-2.5 text-[13px] font-semibold text-slate-200 ring-1 ring-white/10 active:scale-[0.98]"
                  >
                    <Upload className="h-4 w-4 text-sky-300" />
                    Backup importieren
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={handleImport}
                  />
                </div>
                <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
                  Speichere die Backup-Datei in deiner Dateien-App (z. B. iCloud Drive). Auf einem neuen Handy kannst du sie hier 1:1 wieder einspielen.
                </p>
              </div>

              {/* Danger zone */}
              <div className="mb-8 px-1">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-500/10 py-3 text-[13px] font-semibold text-rose-300 ring-1 ring-rose-400/20"
                  >
                    <Trash2 className="h-4 w-4" />
                    Alle lokalen Daten löschen
                  </button>
                ) : (
                  <div className="rounded-2xl bg-rose-500/15 p-3.5 ring-1 ring-rose-400/35">
                    <p className="text-center text-[12.5px] font-semibold text-rose-100">
                      Wirklich alle Einträge, Fotos & Einstellungen auf diesem Gerät löschen?
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="flex-1 rounded-xl bg-white/10 py-2 text-[12.5px] font-semibold text-white"
                      >
                        Abbrechen
                      </button>
                      <button
                        type="button"
                        onClick={resetAllData}
                        className="flex-1 rounded-xl bg-rose-500 py-2 text-[12.5px] font-bold text-white"
                      >
                        Endgültig löschen
                      </button>
                    </div>
                  </div>
                )}

                <p className="mt-5 text-center text-[10.5px] font-semibold tracking-wider text-[#6f7872] uppercase">
                  Pitch65 v2.0 · Saison 2026/27 · OpenLigaDB · Lokal
                </p>
              </div>
            </div>
          </div>

          <CityPickerModal
            open={cityModal}
            selectedCity={settings.homeCity}
            onSelect={setHomeCity}
            onClose={() => setCityModal(false)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
