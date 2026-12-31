import { useEffect, useState } from 'react';
import {
  Bus,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Compass,
  Home,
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
import { PitchLogo } from '../components/PitchLogo';
import {
  fetchLeagueMatches,
  filterMatchesForClub,
  getLastAndNextMatches,
  leagueIdToCompetition,
  OPENLIGA_CURRENT_YEAR,
} from '../services/openLigaService';
import {
  formatDateShort,
  formatDateWeekdayShort,
  formatKm,
  formatScore,
  getMatchOutcomeColor,
  getVisitTypeLabel,
} from '../utils/format';
import type { OpenLigaMatch, PhotoRecord, VisitRecord } from '../types';

interface HomeViewProps {
  onOpenNewVisit: () => void;
  onEditVisit: (visit: VisitRecord) => void;
  onOpenSchedule: () => void;
  onLogMatch: (match: OpenLigaMatch) => void;
}

export function HomeView({
  onOpenNewVisit,
  onEditVisit,
  onOpenSchedule,
  onLogMatch,
}: HomeViewProps) {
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
  const [lastMatch, setLastMatch] = useState<OpenLigaMatch | null>(null);
  const [nextMatch, setNextMatch] = useState<OpenLigaMatch | null>(null);
  const recentVisits = visits.slice(0, 6);
  const loggedMatchIds = new Set(visits.map((v) => v.matchId).filter((x): x is number => x !== undefined));

  // Fetch favorite club's last & next match for Matchday card
  useEffect(() => {
    if (!favoriteClub) {
      setLastMatch(null);
      setNextMatch(null);
      return;
    }
    let alive = true;
    const comp = leagueIdToCompetition(favoriteClub.league);
    fetchLeagueMatches(comp, OPENLIGA_CURRENT_YEAR)
      .then((all) => {
        if (!alive) return;
        const clubMatches = filterMatchesForClub(all, favoriteClub.id);
        const split = getLastAndNextMatches(clubMatches);
        setLastMatch(split.last[0] ?? null);
        setNextMatch(split.next[0] ?? null);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [favoriteClub?.id]);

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
      {/* Crisp top app bar with generous Dynamic Island offset */}
      <header className="mb-4 flex items-center justify-between pt-1">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#161c18] ring-1 ring-white/12">
            <PitchLogo size={26} />
          </div>
          <h1 className="font-display text-[28px] leading-none font-black tracking-[0.04em] text-[#f2efe9] uppercase">
            Pitch65
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowClubPicker(true)}
            aria-label="Lieblingsverein ändern"
            className="stadium-subtle flex h-9 items-center gap-1.5 rounded-full px-3 text-[12px] font-bold text-[#f2efe9] active:scale-95"
          >
            {favoriteClub ? (
              <>
                <span
                  className="h-2.5 w-2.5 rounded-full ring-1 ring-white/30"
                  style={{ backgroundColor: favoriteClub.colors[0] }}
                />
                <span className="font-display tracking-wider">{favoriteClub.clubShort}</span>
              </>
            ) : (
              <>
                <Compass className="h-3.5 w-3.5 text-[#eab308]" />
                <span>Neutral</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="Einstellungen"
            className="stadium-subtle flex h-9 w-9 items-center justify-center rounded-full text-[#f2efe9] active:scale-90"
          >
            <Settings className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {/* Purple Dynamic Season Hero Trading Card */}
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

      {/* Favorite Club Matchday Card (Last match "Ich war da" + Next match + Table shortcut) */}
      {favoriteClub && (
        <section className="stadium-card mt-3 rounded-[20px] p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="font-display flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-black"
                style={{
                  backgroundColor: favoriteClub.colors[0],
                  color: favoriteClub.accentText ?? '#fff',
                }}
              >
                {favoriteClub.clubShort}
              </span>
              <span className="font-display text-[13px] font-black tracking-[0.12em] text-[#eab308] uppercase">
                Matchday · {favoriteClub.club}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenSchedule}
              className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#c7cec9] hover:text-white"
            >
              Tabelle <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {lastMatch ? (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-black/30 px-3 py-2.5 ring-1 ring-white/[0.06]">
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold tracking-wider text-[#8c968f] uppercase">
                  Letztes Spiel · {formatDateWeekdayShort(lastMatch.date)}
                </p>
                <p className="mt-0.5 truncate text-[12.5px] font-bold text-[#f2efe9]">
                  {lastMatch.homeTeamName} – {lastMatch.awayTeamName}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {lastMatch.homeScore !== null && lastMatch.awayScore !== null && (
                  <span className="font-display tabular rounded-md bg-white/[0.08] px-2 py-0.5 text-[16px] font-black text-white">
                    {lastMatch.homeScore}:{lastMatch.awayScore}
                  </span>
                )}
                {loggedMatchIds.has(lastMatch.matchId) ? (
                  <CheckCircle2 className="h-5 w-5 text-[#22a055]" />
                ) : (
                  <button
                    type="button"
                    onClick={() => onLogMatch(lastMatch)}
                    className="rounded-lg bg-[#22a055] px-2.5 py-1.5 text-[11px] font-bold text-[#f2efe9] active:scale-95"
                  >
                    Ich war da
                  </button>
                )}
              </div>
            </div>
          ) : null}

          {nextMatch && (
            <button
              type="button"
              onClick={onOpenSchedule}
              className="mt-2 flex w-full items-center justify-between gap-2 rounded-xl bg-[#f2efe9]/[0.04] px-3 py-2 text-left ring-1 ring-white/[0.06]"
            >
              <div className="flex min-w-0 items-center gap-2">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#eab308]" />
                <p className="truncate text-[12px] text-[#c7cec9]">
                  <strong className="text-[#f2efe9]">Nächstes:</strong>{' '}
                  {formatDateWeekdayShort(nextMatch.date)}
                  {nextMatch.time ? ` ${nextMatch.time}` : ''} · {nextMatch.homeTeamName} –{' '}
                  {nextMatch.awayTeamName}
                </p>
              </div>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#6f7872]" />
            </button>
          )}

          {!lastMatch && !nextMatch && (
            <button
              type="button"
              onClick={onOpenSchedule}
              className="flex w-full items-center justify-between rounded-xl bg-[#f2efe9]/[0.04] px-3 py-2.5 text-[12.5px] font-semibold text-[#c7cec9]"
            >
              <span>Spielplan & Tabelle öffnen</span>
              <ChevronRight className="h-4 w-4 text-[#eab308]" />
            </button>
          )}
        </section>
      )}

      {/* All-Time Stats Row (season-independent!) */}
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <div className="stadium-card rounded-[20px] p-4">
          <div className="flex items-center justify-between text-[#9aa39d]">
            <span className="font-display text-[12px] font-extrabold tracking-[0.12em] uppercase">
              Gesamt
            </span>
            <Trophy className="h-4 w-4 text-[#eab308]" />
          </div>
          <p className="font-display tabular mt-1.5 text-[34px] leading-none font-black text-[#f2efe9]">
            {allTimeVisitedCount}
          </p>
          <p className="mt-1 text-[11.5px] text-[#9aa39d]">
            Stadien · {unlockedWimpels} Wimpel
          </p>
        </div>

        <div className="stadium-card rounded-[20px] p-4">
          <div className="flex items-center justify-between text-[#9aa39d]">
            <span className="font-display text-[12px] font-extrabold tracking-[0.12em] uppercase">
              Kilometer
            </span>
            <Route className="h-4 w-4 text-[#22a055]" />
          </div>
          <p className="font-display tabular mt-1.5 text-[28px] leading-none font-black text-[#f2efe9]">
            {allTimeHasEstimatedKm ? 'ca. ' : ''}
            {formatKm(allTimeTotalKm)}
          </p>
          <p className="mt-1.5 text-[11.5px] text-[#9aa39d]">
            Auswärts:{' '}
            <span className="tabular font-bold text-[#f2efe9]">
              {formatKm(allTimeAwayKm)}
            </span>
          </p>
        </div>
      </div>

      {/* Prompt for home city if missing */}
      {!settings.homeCity && (
        <button
          type="button"
          onClick={() => setShowSettings(true)}
          className="stadium-subtle mt-2.5 flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left"
        >
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-[#eab308]" />
            <span className="text-[12px] font-medium text-[#c7cec9]">
              Wohnort festlegen für deine Kilometer-Statistik
            </span>
          </div>
          <ChevronRight className="h-4 w-4 text-[#6f7872]" />
        </button>
      )}

      {/* Mini Drawn Map Preview */}
      <button
        type="button"
        onClick={() => setActiveTab('map')}
        className="stadium-card relative mt-3 block h-[196px] w-full overflow-hidden rounded-[22px] text-left active:scale-[0.99]"
      >
        <GermanyMap
          stadiums={miniMapStadiums}
          visitsByStadium={visitsByStadium}
          favoriteClubId={settings.favoriteClubId}
          wishlistIds={settings.wishlistIds}
          homeCity={settings.homeCity}
          mini
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#0d110f]/95 via-[#0d110f]/55 to-transparent p-3.5">
          <div>
            <p className="font-display text-[11px] font-extrabold tracking-[0.18em] text-[#eab308] uppercase">
              Deutschland-Karte
            </p>
            <p className="text-[13.5px] font-bold text-[#f2efe9]">
              {allTimeVisitedCount} von {STADIUMS.length} besucht
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#f2efe9]/12 px-2.5 py-1 text-[11px] font-bold text-[#f2efe9] ring-1 ring-white/15">
            Öffnen <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </button>

      {/* Recent Visits OR Clean Empty State */}
      {recentVisits.length === 0 ? (
        <div className="stadium-card mt-3 rounded-[22px] p-5 text-center">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#eab308]/16 text-[#eab308] ring-1 ring-[#eab308]/30">
            <Sparkles className="h-5.5 w-5.5" />
          </span>
          <h3 className="font-display mt-3 text-[22px] leading-none font-black text-[#f2efe9] uppercase">
            Dein erster Kick wartet
          </h3>
          <p className="mx-auto mt-1.5 max-w-[260px] text-[12.5px] leading-relaxed text-[#9aa39d]">
            Suche ein Spiel oder trage dein erstes Stadion ein, um sofort deine erste Sammelkarte freizuschalten.
          </p>
          <button
            type="button"
            onClick={onOpenNewVisit}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#22a055] py-3 text-[14px] font-bold text-[#f2efe9] active:scale-[0.98]"
          >
            <Plus className="h-4.5 w-4.5" /> Ersten Besuch eintragen
          </button>
        </div>
      ) : (
        <section className="mt-5">
          <div className="mb-2.5 flex items-center justify-between px-0.5">
            <h3 className="font-display text-[19px] font-black tracking-wide text-[#f2efe9] uppercase">
              Zuletzt besucht
            </h3>
            <button
              type="button"
              onClick={() => setShowVisitsList(true)}
              className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#eab308]"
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
                  className="stadium-card relative w-[184px] shrink-0 overflow-hidden rounded-[18px] text-left active:scale-[0.97]"
                >
                  <div
                    className="relative h-[86px] w-full overflow-hidden"
                    style={{
                      background: thumb
                        ? undefined
                        : `linear-gradient(135deg, ${s.colors[0]}bb, #131815)`,
                    }}
                  >
                    {thumb ? (
                      <img src={thumb} alt={s.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="font-display text-[30px] font-black tracking-[0.1em] text-white/40 italic">
                          {s.clubShort}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121714]/95 via-transparent to-transparent" />
                    <span
                      className={`absolute top-2 left-2 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9.5px] font-bold uppercase ${
                        v.type === 'away'
                          ? 'bg-[#eab308]/85 text-[#111412]'
                          : v.type === 'home'
                          ? 'bg-[#22a055]/85 text-white'
                          : 'bg-black/65 text-[#f2efe9]'
                      }`}
                    >
                      {v.type === 'away' ? (
                        <Bus className="h-2.5 w-2.5" />
                      ) : v.type === 'home' ? (
                        <Home className="h-2.5 w-2.5" />
                      ) : (
                        <MapPin className="h-2.5 w-2.5" />
                      )}
                      {getVisitTypeLabel(v.type)}
                    </span>
                    {score && (
                      <span className="font-display tabular absolute right-2 bottom-2 inline-flex items-center gap-1 rounded bg-black/75 px-2 py-0.5 text-[14px] font-black text-white">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: getMatchOutcomeColor(v) ?? '#a8a29e' }}
                        />
                        {score}
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="truncate text-[13px] font-bold text-[#f2efe9]">{s.name}</p>
                    <p className="mt-0.5 truncate text-[11px] text-[#9aa39d]">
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
