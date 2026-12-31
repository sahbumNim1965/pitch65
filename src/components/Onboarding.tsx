import { useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STADIUM_BY_ID } from '../data/stadiums';
import type { BackupPayload, HomeCity } from '../types';
import { ClubPickerModal } from './ClubPickerModal';
import { CityPickerModal } from './CityPickerModal';
import { PitchLogo } from './PitchLogo';

export function Onboarding() {
  const { updateSettings, importBackup, showToast } = useApp();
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
      showToast('Ungültige Backup-Datei');
    }
  };

  return (
    <div className="pt-safe pb-safe-sheet flex min-h-full flex-col justify-between bg-black px-5">
      <div className="pt-14">
        <PitchLogo size={54} />
        <h1 className="font-display mt-5 text-[52px] leading-[0.9] font-black tracking-[0.02em] text-white uppercase">
          PITCH65
        </h1>
        <div className="mt-4 h-[2px] w-10 bg-white" />
      </div>

      <div className="mx-auto w-full max-w-[440px]">
        <div className="border-t border-[#262626]">
          <button
            type="button"
            onClick={() => setClubModal(true)}
            className="rule-b flex w-full items-center justify-between py-4 text-left active:bg-[#111]"
          >
            <div>
              <p className="font-display text-[11px] font-bold tracking-[0.16em] text-[#777] uppercase">
                Lieblingsverein
              </p>
              <p className="mt-0.5 flex items-center gap-2 text-[16px] font-bold text-white">
                {selectedClub && (
                  <span
                    className="inline-block h-2.5 w-2.5"
                    style={{ backgroundColor: selectedClub.colors[0] }}
                  />
                )}
                {selectedClub ? selectedClub.club : 'Neutral'}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-[#666]" />
          </button>

          <button
            type="button"
            onClick={() => setCityModal(true)}
            className="rule-b flex w-full items-center justify-between py-4 text-left active:bg-[#111]"
          >
            <div>
              <p className="font-display text-[11px] font-bold tracking-[0.16em] text-[#777] uppercase">
                Wohnort
              </p>
              <p className="mt-0.5 text-[16px] font-bold text-white">
                {homeCity ? homeCity.name : 'Optional'}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-[#666]" />
          </button>
        </div>

        <button
          type="button"
          onClick={finish}
          className="font-display mt-7 w-full bg-white py-4 text-[18px] font-black tracking-[0.14em] text-black uppercase active:bg-[#d4d4d4]"
        >
          Starten
        </button>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="font-display mt-3 w-full py-2.5 text-center text-[12px] font-bold tracking-[0.14em] text-[#777] uppercase active:text-white"
        >
          Backup importieren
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
