import { useEffect, useState } from 'react';
import { Check, ChevronRight, Settings } from 'lucide-react';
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
  const loggedMatchIds = new Set(
    visits.map((v) => v.matchId).filter((x): x is number => x !== undefined)
  );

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
    const ids = recentVisits.map((v) => v.photoIds[0]).filter((id): id is string => Boolean(id));
    if (!ids.length) return;
    let alive = true;
    getPhotosForIds(ids).then((photos: PhotoRecord[]) => {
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
    <div className="pt-safe pb-safe-nav mx-auto w-full max-w-[480px] bg-black">
      {/* Sharp monochrome top header */}
      <header className="rule-b flex items-center justify-between px-4 pb-3">
        <div className="flex items-center gap-2">
          <PitchLogo size={26} />
          <h1 className="font-display text-[26px] leading-none font-black tracking-[0.04em] text-white uppercase">
            PITCH65
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowClubPicker(true)}
            aria-label="Lieblingsverein"
            className="flex h-9 items-center gap-1.5 border border-[#2a2a2a] px-2.5 text-[12px] font-bold text-white active:bg-[#1a1a1a]"
          >
            {favoriteClub ? (
              <>
                <span className="h-2.5 w-2.5" style={{ backgroundColor: favoriteClub.colors[0] }} />
                <span className="font-display tracking-wider">{favoriteClub.clubShort}</span>
              </>
            ) : (
              <span className="font-display tracking-wider text-[#aaa]">NEUTRAL</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="Einstellungen"
            className="flex h-9 w-9 items-center justify-center border border-[#2a2a2a] text-white active:bg-[#1a1a1a]"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Purple Match-Attax Dynamic Hero Card */}
      <div className="px-4 pt-4 pb-4">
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
      </div>

      {/* Matchday Strip (last match + next match + table shortcut) */}
      {favoriteClub && (
        <section className="rule-t rule-b px-4 py-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-[3px]" style={{ backgroundColor: favoriteClub.colors[0] }} />
              <span className="font-display text-[13px] font-black tracking-[0.14em] text-white uppercase">
                MATCHDAY · {favoriteClub.clubShort}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenSchedule}
              className="font-display inline-flex items-center gap-0.5 text-[11.5px] font-bold tracking-[0.1em] text-[#999] uppercase active:text-white"
            >
              Tabelle & Plan <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {lastMatch && (
            <div className="flex items-center justify-between gap-2 border border-[#222] bg-[#0b0b0b] px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="font-display text-[10px] font-bold tracking-[0.14em] text-[#777] uppercase">
                  {formatDateWeekdayShort(lastMatch.date)}
                </p>
                <p className="mt-0.5 truncate text-[13px] font-bold text-white">
                  {lastMatch.homeTeamName} – {lastMatch.awayTeamName}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {lastMatch.homeScore !== null && lastMatch.awayScore !== null && (
                  <span className="font-display tabular border border-[#333] bg-black px-2 py-0.5 text-[17px] font-black text-white">
                    {lastMatch.homeScore}:{lastMatch.awayScore}
                  </span>
                )}
                {loggedMatchIds.has(lastMatch.matchId) ? (
                  <Check className="h-4.5 w-4.5 text-white" />
                ) : (
                  <button
                    type="button"
                    onClick={() => onLogMatch(lastMatch)}
                    className="font-display bg-white px-2.5 py-1.5 text-[11px] font-black tracking-wider text-black uppercase active:bg-[#d4d4d4]"
                  >
                    Da
                  </button>
                )}
              </div>
            </div>
          )}

          {nextMatch && (
            <button
              type="button"
              onClick={onOpenSchedule}
              className="mt-1.5 flex w-full items-center justify-between gap-2 border-t border-[#1d1d1d] pt-2 text-left"
            >
              <p className="truncate text-[12px] text-[#aaa]">
                <span className="font-display mr-1.5 font-extrabold tracking-wider text-white uppercase">
                  NEXT
                </span>
                {formatDateWeekdayShort(nextMatch.date)}
                {nextMatch.time ? ` ${nextMatch.time}` : ''} · {nextMatch.homeTeamName} –{' '}
                {nextMatch.awayTeamName}
              </p>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#555]" />
            </button>
          )}
        </section>
      )}

      {/* All-Time Stats Row (sharp hairline grid) */}
      <div className="rule-b grid grid-cols-2 divide-x divide-[#222]">
        <div className="px-4 py-4">
          <p className="font-display text-[11px] font-bold tracking-[0.16em] text-[#777] uppercase">
            Stadien gesamt
          </p>
          <p className="font-display tabular mt-1 text-[38px] leading-none font-black text-white">
            {allTimeVisitedCount}
          </p>
          <p className="mt-1 text-[11px] text-[#777]">{unlockedWimpels} Wimpel</p>
        </div>

        <div className="px-4 py-4">
          <p className="font-display text-[11px] font-bold tracking-[0.16em] text-[#777] uppercase">
            Kilometer gesamt
          </p>
          <p className="font-display tabular mt-1 text-[32px] leading-none font-black text-white">
            {allTimeHasEstimatedKm ? '~' : ''}
            {formatKm(allTimeTotalKm)}
          </p>
          <p className="mt-1.5 text-[11px] text-[#777]">
            Auswärts:{' '}
            <span className="tabular font-bold text-white">{formatKm(allTimeAwayKm)}</span>
          </p>
        </div>
      </div>

      {/* Direct always-visible entry to full chronological visits list */}
      <button
        type="button"
        onClick={() => setShowVisitsList(true)}
        className="rule-b flex w-full items-center justify-between px-4 py-3.5 text-left active:bg-[#111]"
      >
        <span className="font-display text-[14px] font-black tracking-[0.12em] text-white uppercase">
          Alle Besuche
        </span>
        <div className="flex items-center gap-2">
          <span className="font-display tabular text-[14px] font-black text-[#888]">
            {visits.length}
          </span>
          <ChevronRight className="h-4 w-4 text-[#666]" />
        </div>
      </button>

      {/* Mini Stadium Map Preview */}
      <button
        type="button"
        onClick={() => setActiveTab('map')}
        className="rule-b relative block h-[190px] w-full overflow-hidden text-left active:opacity-90"
      >
        <GermanyMap
          stadiums={miniMapStadiums}
          visitsByStadium={visitsByStadium}
          favoriteClubId={settings.favoriteClubId}
          wishlistIds={settings.wishlistIds}
          homeCity={settings.homeCity}
          mini
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black via-black/45 to-transparent px-4 py-3">
          <span className="font-display text-[13px] font-black tracking-[0.14em] text-white uppercase">
            Stadionkarte · {allTimeVisitedCount}/{STADIUMS.length}
          </span>
          <ChevronRight className="h-4 w-4 text-white" />
        </div>
      </button>

      {/* Recent Visits */}
      {recentVisits.length === 0 ? (
        <div className="px-4 py-8 text-center">
          <button
            type="button"
            onClick={onOpenNewVisit}
            className="font-display w-full border border-white bg-white py-3.5 text-[15px] font-black tracking-[0.14em] text-black uppercase active:bg-[#d4d4d4]"
          >
            + Erstes Stadion eintragen
          </button>
        </div>
      ) : (
        <section className="px-4 pt-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-[18px] font-black tracking-[0.06em] text-white uppercase">
              Zuletzt besucht
            </h3>
            <button
              type="button"
              onClick={() => setShowVisitsList(true)}
              className="font-display inline-flex items-center gap-0.5 text-[11.5px] font-bold tracking-[0.1em] text-[#888] uppercase active:text-white"
            >
              Alle <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-2">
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
                  className="w-[172px] shrink-0 overflow-hidden border border-[#262626] bg-[#0b0b0b] text-left active:opacity-85"
                >
                  <div
                    className="relative h-[86px] w-full overflow-hidden"
                    style={{
                      background: thumb ? undefined : s.colors[0],
                    }}
                  >
                    {thumb ? (
                      <img src={thumb} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="font-display text-[32px] font-black text-white/40 italic">
                          {s.clubShort}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                    <span className="font-display absolute top-2 left-2 bg-black/80 px-1.5 py-0.5 text-[9px] font-bold tracking-[0.1em] text-white uppercase">
                      {getVisitTypeLabel(v.type)}
                    </span>
                    {score && (
                      <span className="font-display tabular absolute right-2 bottom-2 inline-flex items-center gap-1 bg-black/85 px-1.5 py-0.5 text-[14px] font-black text-white">
                        <span
                          className="h-1.5 w-1.5"
                          style={{ backgroundColor: getMatchOutcomeColor(v) ?? '#888' }}
                        />
                        {score}
                      </span>
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="font-display truncate text-[14px] font-black text-white uppercase">
                      {s.name}
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] text-[#777]">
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
