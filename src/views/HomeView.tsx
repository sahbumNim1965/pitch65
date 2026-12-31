import { useEffect, useState } from 'react';
import {
  Bus,
  ChevronRight,
  Compass,
  MapPin,
  Plus,
  Route,
  Settings,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STADIUM_BY_ID, STADIUMS } from '../data/stadiums';
import { SeasonHeroCard } from '../components/SeasonHeroCard';
import { GermanyMap } from '../components/GermanyMap';
import {
  formatDateShort,
  formatKm,
  formatScore,
  getMatchOutcomeColor,
} from '../utils/format';
import type { PhotoRecord, VisitRecord } from '../types';

interface HomeViewProps {
  onOpenNewVisit: () => void;
  onEditVisit: (visit: VisitRecord) => void;
}

export function HomeView({ onOpenNewVisit, onEditVisit }: HomeViewProps) {
  const {
    settings,
    visits,
    favoriteClub,
    currentSeasonStats,
    allTimeVisitedCount,
    allTimeAwayKm,
    allTimeTotalKm,
    allTimeHasEstimatedKm,
    visitsByStadium,
    wimpels,
    setActiveTab,
    setShowSettings,
    setShowClubPicker,
    setShowVisitsList,
    getPhotosForIds,
  } = useApp();

  const [thumbMap, setThumbMap] = useState<Record<string, string>>({});
  const recentVisits = visits.slice(0, 6);

  useEffect(() => {
    const firstPhotoIds = recentVisits
      .map((v) => v.photoIds[0])
      .filter((id): id is string => Boolean(id));
    if (!firstPhotoIds.length) return;
    let alive = true;
    getPhotosForIds(firstPhotoIds).then((photos: PhotoRecord[]) => {
      if (!alive) return;
      const next: Record<string, string> = {};
      for (const p of photos) next[p.id] = p.dataUrl;
      setThumbMap(next);
    });
    return () => {
      alive = false;
    };
  }, [visits, getPhotosForIds]);

  const unlockedWimpels = wimpels.filter((w) => w.unlocked).length;
  const distLabel = settings.distanceMode === 'car' ? 'Autostrecke' : 'Luftlinie';
  const wishSet = new Set(settings.wishlistIds);
  const miniMapStadiums = STADIUMS.filter(
    (s) =>
      (visitsByStadium.get(s.id)?.length ?? 0) > 0 ||
      wishSet.has(s.id) ||
      s.id === settings.favoriteClubId
  );

  return (
    <div className="pt-safe pb-safe-nav mx-auto w-full max-w-[460px] px-4">
      {/* Top App Bar */}
      <header className="mb-4 flex items-center justify-between pt-1">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-gradient-to-br from-slate-800 to-[#090d14] ring-1 ring-white/12">
            <svg width="22" height="18" viewBox="0 0 120 98" fill="none">
              <rect x="6" y="6" width="108" height="86" rx="16" stroke="#34d399" strokeWidth="9" />
              <circle cx="60" cy="49" r="16" stroke="#38bdf8" strokeWidth="7" />
            </svg>
          </div>
          <h1 className="text-[22px] font-black tracking-tight text-white">Pitch65</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowClubPicker(true)}
            aria-label="Lieblingsverein ändern"
            className="glass-subtle flex h-9 items-center gap-1.5 rounded-full px-3 text-[12px] font-bold text-white active:scale-95"
          >
            {favoriteClub ? (
              <>
                <span
                  className="h-2.5 w-2.5 rounded-full ring-1 ring-white/30"
                  style={{ backgroundColor: favoriteClub.colors[0] }}
                />
                <span>{favoriteClub.clubShort}</span>
              </>
            ) : (
              <>
                <Compass className="h-3.5 w-3.5 text-emerald-300" />
                <span className="text-slate-200">Neutral</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="Einstellungen"
            className="glass-subtle flex h-9 w-9 items-center justify-center rounded-full text-slate-200 active:scale-90"
          >
            <Settings className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {/* Active Season Hero Card (resets cleanly on future season update!) */}
      <SeasonHeroCard
        seasonId={currentSeasonStats.seasonId}
        visitedCount={currentSeasonStats.visitedCount}
        totalStadiums={currentSeasonStats.totalStadiums}
        leagueVisited={currentSeasonStats.leagueVisited}
        leagueTotals={currentSeasonStats.leagueTotals}
        awayKm={currentSeasonStats.awayKm}
        totalKm={currentSeasonStats.totalKm}
        hasEstimatedKm={currentSeasonStats.hasEstimatedKm}
        distanceLabel={distLabel}
      />

      {/* All-Time Stats Row (season-independent!) */}
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <div className="glass-panel rounded-[22px] p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold tracking-wider uppercase">Gesamt</span>
            <Trophy className="h-4 w-4 text-emerald-300" />
          </div>
          <p className="tabular mt-2 text-[26px] leading-none font-black text-white">
            {allTimeVisitedCount}
          </p>
          <p className="mt-1 text-[11.5px] text-slate-400">
            Stadien · {unlockedWimpels} Wimpel
          </p>
        </div>

        <div className="glass-panel rounded-[22px] p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold tracking-wider uppercase">Kilometer</span>
            <Route className="h-4 w-4 text-sky-300" />
          </div>
          <p className="tabular mt-2 text-[22px] leading-none font-black text-white">
            {allTimeHasEstimatedKm ? 'ca. ' : ''}
            {formatKm(allTimeTotalKm)}
          </p>
          <p className="mt-1.5 text-[11.5px] text-slate-400">
            Auswärts:{' '}
            <span className="tabular font-semibold text-slate-200">
              {formatKm(allTimeAwayKm)}
            </span>
          </p>
        </div>
      </div>

      {/* Prompt to set home city if none configured yet */}
      {!settings.homeCity && (
        <button
          type="button"
          onClick={() => setShowSettings(true)}
          className="glass-subtle mt-2.5 flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left"
        >
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-sky-300" />
            <span className="text-[12px] font-medium text-slate-300">
              Wohnort festlegen für deine Kilometer-Statistik
            </span>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-500" />
        </button>
      )}

      {/* Mini Drawn Map Preview */}
      <button
        type="button"
        onClick={() => setActiveTab('map')}
        className="glass-panel relative mt-3 block h-[196px] w-full overflow-hidden rounded-[26px] text-left active:scale-[0.99]"
      >
        <GermanyMap
          stadiums={miniMapStadiums}
          visitsByStadium={visitsByStadium}
          favoriteClubId={settings.favoriteClubId}
          wishlistIds={settings.wishlistIds}
          homeCity={settings.homeCity}
          mini
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#07090e]/95 via-[#07090e]/50 to-transparent p-3.5">
          <div>
            <p className="text-[10px] font-bold tracking-[0.16em] text-emerald-300 uppercase">
              Deutschland-Karte
            </p>
            <p className="text-[13.5px] font-bold text-white">
              {allTimeVisitedCount} von {STADIUMS.length} markiert
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
            Öffnen <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </button>

      {/* Recent Visits OR Inviting Empty State */}
      {recentVisits.length === 0 ? (
        <div className="glass-panel mt-3 overflow-hidden rounded-[26px] p-5 text-center">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-300/25">
            <Sparkles className="h-5.5 w-5.5" />
          </span>
          <h3 className="mt-3 text-[17px] font-extrabold text-white">
            Dein erster Kick wartet
          </h3>
          <p className="mx-auto mt-1 max-w-[260px] text-[12.5px] leading-relaxed text-slate-400">
            Trage dein erstes Stadion ein und schalte sofort deine erste Sammelkarte frei.
          </p>
          <button
            type="button"
            onClick={onOpenNewVisit}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-sky-400 py-3 text-[14px] font-bold text-[#05120e] active:scale-[0.98]"
          >
            <Plus className="h-4.5 w-4.5" /> Ersten Besuch eintragen
          </button>
        </div>
      ) : (
        <section className="mt-5">
          <div className="mb-2.5 flex items-center justify-between px-0.5">
            <h3 className="text-[15px] font-extrabold text-white">Zuletzt besucht</h3>
            <button
              type="button"
              onClick={() => setShowVisitsList(true)}
              className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-emerald-300"
            >
              Alle ansehen <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
            {recentVisits.map((v) => {
              const s = STADIUM_BY_ID[v.stadiumId];
              if (!s) return null;
              const thumb = v.photoIds[0] ? thumbMap[v.photoIds[0]] : undefined;
              const score = formatScore(v);
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onEditVisit(v)}
                  className="glass-panel relative w-[184px] shrink-0 overflow-hidden rounded-[22px] text-left active:scale-[0.97]"
                >
                  <div
                    className="relative h-[86px] w-full overflow-hidden"
                    style={{
                      background: thumb
                        ? undefined
                        : `linear-gradient(135deg, ${s.colors[0]}aa, #0b111e)`,
                    }}
                  >
                    {thumb ? (
                      <img src={thumb} alt={s.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-[22px] font-black tracking-[0.14em] text-white/35">
                          {s.clubShort}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090e18]/90 via-transparent to-transparent" />
                    <span
                      className={`absolute top-2 left-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-bold backdrop-blur-md ${
                        v.type === 'away'
                          ? 'bg-sky-500/35 text-sky-100'
                          : 'bg-emerald-500/30 text-emerald-100'
                      }`}
                    >
                      {v.type === 'away' ? (
                        <Bus className="h-2.5 w-2.5" />
                      ) : (
                        <MapPin className="h-2.5 w-2.5" />
                      )}
                      {v.type === 'away' ? 'Auswärts' : 'Besuch'}
                    </span>
                    {score && (
                      <span className="tabular absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-lg bg-black/65 px-2 py-0.5 text-[11px] font-extrabold text-white backdrop-blur-md">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: getMatchOutcomeColor(v) ?? '#94a3b8' }}
                        />
                        {score}
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="truncate text-[13px] font-bold text-white">{s.name}</p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {formatDateShort(v.date)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
