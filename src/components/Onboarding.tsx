import { useRef, useState } from 'react';
import { ArrowRight, Compass, MapPin, Upload } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { STADIUM_BY_ID } from '../data/stadiums';
import type { BackupPayload, HomeCity } from '../types';
import { ClubPickerModal } from './ClubPickerModal';
import { CityPickerModal } from './CityPickerModal';
import { PitchLogo } from './PitchLogo';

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
      <div className="pt-8 text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[22px] bg-[#161c18] shadow-[0_14px_34px_rgba(0,0,0,0.65)] ring-1 ring-[#eab308]/25">
          <PitchLogo size={54} />
        </div>
        <h1 className="font-display text-[42px] leading-none font-black tracking-[0.04em] text-[#f2efe9] uppercase">
          Pitch65
        </h1>
        <p className="mt-2 text-[14px] text-[#9aa39d]">
          Stadion-Logbuch, Sammelalbum & Wimpelraum
        </p>

        <div className="mt-6 flex items-center justify-center gap-2">
          <span className={`h-1.5 rounded-full transition-all ${step === 1 ? 'w-7 bg-[#eab308]' : 'w-2 bg-white/20'}`} />
          <span className={`h-1.5 rounded-full transition-all ${step === 2 ? 'w-7 bg-[#eab308]' : 'w-2 bg-white/20'}`} />
        </div>
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="stadium-card mx-auto w-full max-w-[400px] rounded-[24px] p-5"
      >
        {step === 1 ? (
          <>
            <p className="font-display text-[12px] font-extrabold tracking-[0.18em] text-[#eab308] uppercase">
              Schritt 1 von 2
            </p>
            <h2 className="font-display mt-1 text-[26px] leading-none font-black text-[#f2efe9] uppercase">
              Dein Lieblingsverein
            </h2>
            <p className="mt-2 text-[13px] text-[#9aa39d]">
              Für Spielplan, Tabelle & Heimstadion. Du kannst auch neutral starten und es jederzeit ändern.
            </p>

            <button
              type="button"
              onClick={() => setClubModal(true)}
              className="mt-5 flex w-full items-center justify-between rounded-xl bg-[#f2efe9]/[0.05] p-3.5 text-left ring-1 ring-white/12 active:scale-[0.98]"
            >
              {selectedClub ? (
                <div className="flex items-center gap-3">
                  <span
                    className="font-display flex h-10 w-10 items-center justify-center rounded-lg text-[13px] font-black ring-1 ring-white/20"
                    style={{
                      background: `linear-gradient(135deg, ${selectedClub.colors[0]}, ${selectedClub.colors[1]})`,
                      color: selectedClub.accentText ?? '#ffffff',
                    }}
                  >
                    {selectedClub.clubShort}
                  </span>
                  <div>
                    <p className="text-[14px] font-bold text-[#f2efe9]">{selectedClub.club}</p>
                    <p className="text-[11.5px] text-[#9aa39d]">{selectedClub.name}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f2efe9]/10 text-[#eab308]">
                    <Compass className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[14px] font-bold text-[#f2efe9]">Kein Verein / Neutral</p>
                    <p className="text-[11.5px] text-[#9aa39d]">Tippen zum Auswählen</p>
                  </div>
                </div>
              )}
              <span className="text-[12px] font-bold text-[#eab308]">Wählen</span>
            </button>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#22a055] py-3.5 text-[15px] font-bold text-[#f2efe9] active:scale-[0.98]"
            >
              Weiter <ArrowRight className="h-4.5 w-4.5" />
            </button>
          </>
        ) : (
          <>
            <p className="font-display text-[12px] font-extrabold tracking-[0.18em] text-[#eab308] uppercase">
              Schritt 2 von 2
            </p>
            <h2 className="font-display mt-1 text-[26px] leading-none font-black text-[#f2efe9] uppercase">
              Dein Wohnort (optional)
            </h2>
            <p className="mt-2 text-[13px] text-[#9aa39d]">
              Für deine Kilometer-Statistik ab Wohnort. Bleibt ausschließlich auf deinem Handy.
            </p>

            <button
              type="button"
              onClick={() => setCityModal(true)}
              className="mt-5 flex w-full items-center justify-between rounded-xl bg-[#f2efe9]/[0.05] p-3.5 text-left ring-1 ring-white/12 active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#eab308]/16 text-[#eab308]">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[14px] font-bold text-[#f2efe9]">
                    {homeCity ? homeCity.name : 'Noch kein Wohnort'}
                  </p>
                  <p className="text-[11.5px] text-[#9aa39d]">
                    {homeCity?.state ?? 'Tippen zum Auswählen'}
                  </p>
                </div>
              </div>
              <span className="text-[12px] font-bold text-[#eab308]">Wählen</span>
            </button>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl bg-[#f2efe9]/[0.06] px-4 py-3.5 text-[14px] font-semibold text-[#c7cec9] ring-1 ring-white/10"
              >
                Zurück
              </button>
              <button
                type="button"
                onClick={finish}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#22a055] py-3.5 text-[15px] font-bold text-[#f2efe9] active:scale-[0.98]"
              >
                Los geht’s
              </button>
            </div>
          </>
        )}
      </motion.div>

      <div className="pb-4 text-center">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-semibold text-[#9aa39d] hover:text-[#f2efe9]"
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
