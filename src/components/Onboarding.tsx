import { useRef, useState } from 'react';
import { ArrowRight, Compass, MapPin, Upload } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { STADIUM_BY_ID } from '../data/stadiums';
import type { BackupPayload, HomeCity } from '../types';
import { ClubPickerModal } from './ClubPickerModal';
import { CityPickerModal } from './CityPickerModal';

export function Onboarding() {
  const { updateSettings, importBackup, showToast } = useApp();
  const [step, setStep] = useState<1 | 2>(1);
  const [favClubId, setFavClubId] = useState<string | null>(null);
  const [homeCity, setHomeCity] = useState<HomeCity | null>(null);
  const [clubModal, setClubModal] = useState(false);
  const [cityModal, setCityModal] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const selectedClub = favClubId ? STADIUM_BY_ID[favClubId] : null;

  const finish = async () => {
    await updateSettings({
      favoriteClubId: favClubId,
      homeCity,
      onboardingDone: true,
    });
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const text = await file.text();
      const payload = JSON.parse(text) as BackupPayload;
      await importBackup(payload);
    } catch {
      showToast('Backup-Datei konnte nicht gelesen werden');
    }
  };

  return (
    <div className="app-bg pt-safe pb-safe-sheet flex min-h-full flex-col justify-between px-6">
      {/* Header brand */}
      <div className="pt-8 text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[26px] bg-gradient-to-br from-slate-800 to-[#070b12] shadow-[0_14px_40px_rgba(52,211,153,0.18)] ring-1 ring-white/10">
          <svg width="46" height="38" viewBox="0 0 120 98" fill="none">
            <rect
              x="6"
              y="6"
              width="108"
              height="86"
              rx="16"
              stroke="#34d399"
              strokeWidth="7"
            />
            <line x1="60" y1="6" x2="60" y2="92" stroke="#34d399" strokeOpacity="0.45" strokeWidth="4" />
            <circle cx="60" cy="49" r="16" stroke="#38bdf8" strokeWidth="5.5" />
            <circle cx="60" cy="49" r="4" fill="#6ee7b7" />
          </svg>
        </div>
        <h1 className="text-[34px] font-black tracking-tight text-white">Pitch65</h1>
        <p className="mt-1.5 text-[14px] text-slate-400">
          Dein Stadion-Logbuch, Sammelalbum & Wimpelraum
        </p>

        {/* Step dots */}
        <div className="mt-6 flex items-center justify-center gap-2">
          <span className={`h-1.5 rounded-full transition-all ${step === 1 ? 'w-7 bg-emerald-400' : 'w-2 bg-white/20'}`} />
          <span className={`h-1.5 rounded-full transition-all ${step === 2 ? 'w-7 bg-emerald-400' : 'w-2 bg-white/20'}`} />
        </div>
      </div>

      {/* Main step card */}
      <motion.div
        key={step}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="glass-panel mx-auto w-full max-w-[400px] rounded-[28px] p-5"
      >
        {step === 1 ? (
          <>
            <p className="text-[11px] font-bold tracking-[0.18em] text-emerald-300 uppercase">
              Schritt 1 von 2
            </p>
            <h2 className="mt-1 text-[21px] font-extrabold text-white">
              Dein Lieblingsverein
            </h2>
            <p className="mt-1 text-[13px] text-slate-400">
              Wird auf der Karte als Heimat markiert. Du kannst auch neutral starten und es jederzeit ändern.
            </p>

            <button
              type="button"
              onClick={() => setClubModal(true)}
              className="mt-5 flex w-full items-center justify-between rounded-2xl bg-white/[0.06] p-3.5 text-left ring-1 ring-white/12 active:scale-[0.98]"
            >
              {selectedClub ? (
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-[10px] font-black ring-1 ring-white/20"
                    style={{
                      background: `linear-gradient(135deg, ${selectedClub.colors[0]}, ${selectedClub.colors[1]})`,
                      color: selectedClub.accentText ?? '#ffffff',
                    }}
                  >
                    {selectedClub.clubShort}
                  </span>
                  <div>
                    <p className="text-[14px] font-bold text-white">{selectedClub.club}</p>
                    <p className="text-[11.5px] text-slate-400">{selectedClub.name}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.08] text-emerald-300">
                    <Compass className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[14px] font-bold text-white">Kein Verein / Neutral</p>
                    <p className="text-[11.5px] text-slate-400">Tippen, um einen Verein zu wählen</p>
                  </div>
                </div>
              )}
              <span className="text-[12px] font-semibold text-emerald-300">Wählen</span>
            </button>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-sky-400 py-3.5 text-[15px] font-bold text-[#05120e] active:scale-[0.98]"
            >
              Weiter <ArrowRight className="h-4.5 w-4.5" />
            </button>
          </>
        ) : (
          <>
            <p className="text-[11px] font-bold tracking-[0.18em] text-sky-300 uppercase">
              Schritt 2 von 2
            </p>
            <h2 className="mt-1 text-[21px] font-extrabold text-white">
              Dein Wohnort (optional)
            </h2>
            <p className="mt-1 text-[13px] text-slate-400">
              Damit berechnet Pitch65 deine Kilometer zu jedem Stadion. Bleibt nur auf deinem Handy.
            </p>

            <button
              type="button"
              onClick={() => setCityModal(true)}
              className="mt-5 flex w-full items-center justify-between rounded-2xl bg-white/[0.06] p-3.5 text-left ring-1 ring-white/12 active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-400/15 text-sky-300">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[14px] font-bold text-white">
                    {homeCity ? homeCity.name : 'Noch kein Wohnort'}
                  </p>
                  <p className="text-[11.5px] text-slate-400">
                    {homeCity?.state ?? 'Tippen zum Auswählen'}
                  </p>
                </div>
              </div>
              <span className="text-[12px] font-semibold text-sky-300">Wählen</span>
            </button>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-2xl bg-white/[0.06] px-4 py-3.5 text-[14px] font-semibold text-slate-300 ring-1 ring-white/10"
              >
                Zurück
              </button>
              <button
                type="button"
                onClick={finish}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-sky-400 py-3.5 text-[15px] font-bold text-[#05120e] active:scale-[0.98]"
              >
                Los geht’s
              </button>
            </div>
          </>
        )}
      </motion.div>

      {/* Subtle backup restore link */}
      <div className="pb-4 text-center">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-semibold text-slate-400 hover:text-white"
        >
          <Upload className="h-3.5 w-3.5" />
          Bestehendes Backup importieren
        </button>
        <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImport} />
      </div>

      <ClubPickerModal
        open={clubModal}
        selectedClubId={favClubId}
        onSelect={setFavClubId}
        onClose={() => setClubModal(false)}
      />
      <CityPickerModal
        open={cityModal}
        selectedCity={homeCity}
        onSelect={setHomeCity}
        onClose={() => setCityModal(false)}
      />
    </div>
  );
}
