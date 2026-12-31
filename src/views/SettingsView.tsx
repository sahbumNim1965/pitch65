import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Download, Trash2, Upload } from 'lucide-react';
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
      downloadJsonFile(payload, `pitch65-${includePhotos ? 'voll' : 'kompakt'}-${dateStamp}.json`);
      showToast('Backup gespeichert');
    } catch {
      showToast('Export fehlgeschlagen');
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
      setUsage(await getStorageUsage());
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
          className="pt-safe fixed inset-0 z-50 flex flex-col bg-black"
        >
          <div className="mx-auto flex h-full w-full max-w-[480px] flex-col">
            <header className="rule-b flex items-center gap-3 px-4 pb-3">
              <button
                type="button"
                onClick={onClose}
                aria-label="Zurück"
                className="flex h-10 w-10 items-center justify-center border border-[#2c2c2c] text-white active:bg-white active:text-black"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h2 className="font-display text-[26px] leading-none font-black text-white uppercase">
                Einstellungen
              </h2>
            </header>

            <div className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto">
              {/* Profile */}
              <div className="divide-y divide-[#1f1f1f] border-b border-[#1f1f1f]">
                <button
                  type="button"
                  onClick={() => setShowClubPicker(true)}
                  className="flex w-full items-center justify-between px-4 py-4 text-left active:bg-[#111]"
                >
                  <div>
                    <p className="font-display text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                      Lieblingsverein
                    </p>
                    <p className="mt-0.5 flex items-center gap-2 text-[15px] font-bold text-white">
                      {favoriteClub && (
                        <span className="h-2.5 w-2.5" style={{ backgroundColor: favoriteClub.colors[0] }} />
                      )}
                      {favoriteClub ? favoriteClub.club : 'Neutral'}
                    </p>
                  </div>
                  <ChevronRight className="h-4.5 w-4.5 text-[#666]" />
                </button>

                <button
                  type="button"
                  onClick={() => setCityModal(true)}
                  className="flex w-full items-center justify-between px-4 py-4 text-left active:bg-[#111]"
                >
                  <div>
                    <p className="font-display text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                      Wohnort
                    </p>
                    <p className="mt-0.5 text-[15px] font-bold text-white">
                      {settings.homeCity ? settings.homeCity.name : 'Nicht festgelegt'}
                    </p>
                  </div>
                  <ChevronRight className="h-4.5 w-4.5 text-[#666]" />
                </button>
              </div>

              {/* Distance mode */}
              <div className="rule-b px-4 py-4">
                <p className="font-display mb-2.5 text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                  Kilometer
                </p>
                <div className="grid grid-cols-2 border border-[#2c2c2c]">
                  <button
                    type="button"
                    onClick={() => setDistanceMode('air')}
                    className={`font-display py-2.5 text-[13px] font-black tracking-wider uppercase ${
                      settings.distanceMode === 'air' ? 'bg-white text-black' : 'text-[#888]'
                    }`}
                  >
                    Luftlinie
                  </button>
                  <button
                    type="button"
                    onClick={() => setDistanceMode('car')}
                    className={`font-display border-l border-[#2c2c2c] py-2.5 text-[13px] font-black tracking-wider uppercase ${
                      settings.distanceMode === 'car' ? 'bg-white text-black' : 'text-[#888]'
                    }`}
                  >
                    Autostrecke
                  </button>
                </div>
                {settings.distanceMode === 'car' && settings.homeCity && (
                  <button
                    type="button"
                    disabled={carRoutesLoading}
                    onClick={() => refreshCarRoutes(true)}
                    className="font-display mt-2.5 text-[11.5px] font-bold tracking-wider text-[#aaa] uppercase underline"
                  >
                    {carRoutesLoading ? 'Berechne…' : 'Strecken aktualisieren'}
                  </button>
                )}
              </div>

              {/* Photo quality & gyro */}
              <div className="rule-b px-4 py-4">
                <p className="font-display mb-2.5 text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                  Foto-Qualität
                </p>
                <div className="grid grid-cols-2 border border-[#2c2c2c]">
                  <button
                    type="button"
                    onClick={() => setPhotoQuality('standard')}
                    className={`font-display py-2.5 text-[12.5px] font-black tracking-wider uppercase ${
                      settings.photoQuality === 'standard' ? 'bg-white text-black' : 'text-[#888]'
                    }`}
                  >
                    1600 px
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoQuality('high')}
                    className={`font-display border-l border-[#2c2c2c] py-2.5 text-[12.5px] font-black tracking-wider uppercase ${
                      settings.photoQuality === 'high' ? 'bg-white text-black' : 'text-[#888]'
                    }`}
                  >
                    2048 px
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => updateSettings({ gyroEnabled: !settings.gyroEnabled })}
                className="rule-b flex w-full items-center justify-between px-4 py-4 text-left"
              >
                <span className="text-[14px] font-bold text-white">Karten-Gyroskop</span>
                <span
                  className={`font-display border px-2.5 py-0.5 text-[11px] font-black uppercase ${
                    settings.gyroEnabled
                      ? 'border-white bg-white text-black'
                      : 'border-[#333] text-[#777]'
                  }`}
                >
                  {settings.gyroEnabled ? 'AN' : 'AUS'}
                </span>
              </button>

              {/* Backup */}
              <div className="rule-b px-4 py-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-display text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                    Backup
                  </p>
                  <span className="tabular text-[12px] font-bold text-white">
                    {usage ? formatBytes(usage.totalEstimatedBytes) : '…'}
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={busyExport}
                    onClick={() => handleExport(true)}
                    className="font-display flex items-center justify-center gap-2 bg-white py-3 text-[13.5px] font-black tracking-[0.1em] text-black uppercase active:bg-[#d4d4d4]"
                  >
                    <Download className="h-4 w-4" /> Export (mit Fotos)
                  </button>
                  <button
                    type="button"
                    disabled={busyExport}
                    onClick={() => handleExport(false)}
                    className="font-display flex items-center justify-center gap-2 border border-[#333] py-2.5 text-[13px] font-bold tracking-[0.1em] text-white uppercase"
                  >
                    <Download className="h-4 w-4" /> Export (ohne Fotos)
                  </button>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="font-display flex items-center justify-center gap-2 border border-[#333] py-2.5 text-[13px] font-bold tracking-[0.1em] text-white uppercase"
                  >
                    <Upload className="h-4 w-4" /> Importieren
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={handleImport}
                  />
                </div>
              </div>

              {/* Reset */}
              <div className="px-4 py-5">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="font-display flex w-full items-center justify-center gap-2 border border-[#333] py-3 text-[13px] font-bold tracking-[0.1em] text-red-400 uppercase"
                  >
                    <Trash2 className="h-4 w-4" /> Daten löschen
                  </button>
                ) : (
                  <div className="border border-red-500/40 bg-red-950/20 p-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="font-display flex-1 border border-[#444] py-2 text-[12px] font-bold text-white uppercase"
                      >
                        Abbrechen
                      </button>
                      <button
                        type="button"
                        onClick={resetAllData}
                        className="font-display flex-1 bg-red-600 py-2 text-[12px] font-black text-white uppercase"
                      >
                        Löschen
                      </button>
                    </div>
                  </div>
                )}

                <p className="font-display mt-6 text-center text-[10.5px] font-bold tracking-[0.2em] text-[#4a4a4a] uppercase">
                  Pitch65 v3.0 · 2026/27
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
