import { useMemo, useState } from 'react';
import { Check, LayoutGrid, List, Lock, Sparkles } from 'lucide-react';
import { STADIUMS } from '../data/stadiums';
import { useApp } from '../context/AppContext';
import { TradingCard } from '../components/TradingCard';
import { SeasonHeroCard } from '../components/SeasonHeroCard';
import { formatNumber, getCardTier, getCardTierLabel } from '../utils/format';
import type { LeagueId, Stadium } from '../types';

interface AlbumViewProps {
  onOpenCard: (stadium: Stadium) => void;
}

type LeagueFilter = 'all' | LeagueId;
type StatusFilter = 'all' | 'unlocked' | 'locked';

export function AlbumView({ onOpenCard }: AlbumViewProps) {
  const { settings, visitsByStadium, allTimeVisitedCount } = useApp();
  const [leagueFilter, setLeagueFilter] = useState<LeagueFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filtered = useMemo(() => {
    return STADIUMS.filter((s) => {
      if (leagueFilter !== 'all' && s.league !== leagueFilter) return false;
      const count = visitsByStadium.get(s.id)?.length ?? 0;
      if (statusFilter === 'unlocked' && count === 0) return false;
      if (statusFilter === 'locked' && count > 0) return false;
      return true;
    }).sort((a, b) => {
      // Keep signature FCM card easy to spot at the top when unlocked/in same filter
      if (a.isFCM !== b.isFCM) return a.isFCM ? -1 : 1;
      const ac = visitsByStadium.get(a.id)?.length ?? 0;
      const bc = visitsByStadium.get(b.id)?.length ?? 0;
      if ((ac > 0) !== (bc > 0)) return ac > 0 ? -1 : 1;
      return a.league - b.league || a.club.localeCompare(b.club, 'de');
    });
  }, [leagueFilter, statusFilter, visitsByStadium]);

  const percent = Math.round((allTimeVisitedCount / STADIUMS.length) * 100);

  return (
    <div className="pt-safe pb-safe-nav mx-auto w-full max-w-[460px] px-4">
      <header className="mb-3.5 pt-1">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[24px] font-black tracking-tight text-white">Sammelalbum</h1>
            <p className="text-[12px] text-slate-400">
              {allTimeVisitedCount} / {STADIUMS.length} Karten freigeschaltet ({percent} %)
            </p>
          </div>

          {/* Grid / List toggle */}
          <div className="glass-subtle flex items-center gap-0.5 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Kartenansicht"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                viewMode === 'grid' ? 'bg-white/15 text-white' : 'text-slate-400'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="Listenansicht"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                viewMode === 'list' ? 'bg-white/15 text-white' : 'text-slate-400'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Slim progress bar */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </header>

      {/* Archived Season Hero Cards (populated automatically on future season updates!) */}
      {settings.archivedSeasons.length > 0 && (
        <section className="mb-4">
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.16em] text-amber-300 uppercase">
            <Sparkles className="h-3.5 w-3.5" /> Saison-Archiv
          </p>
          <div className="flex flex-col gap-3">
            {settings.archivedSeasons.map((arch) => {
              const totalVisited =
                arch.leagueVisited[1] + arch.leagueVisited[2] + arch.leagueVisited[3];
              const totalAll =
                arch.leagueTotals[1] + arch.leagueTotals[2] + arch.leagueTotals[3];
              return (
                <SeasonHeroCard
                  key={arch.seasonId}
                  seasonId={arch.seasonId}
                  visitedCount={totalVisited}
                  totalStadiums={totalAll}
                  leagueVisited={arch.leagueVisited}
                  leagueTotals={arch.leagueTotals}
                  awayKm={arch.awayKmAir}
                  totalKm={arch.totalKmAir}
                  archived
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Filter pills */}
      <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto pb-0.5">
        {(['all', 1, 2, 3] as LeagueFilter[]).map((lf) => (
          <button
            key={String(lf)}
            type="button"
            onClick={() => setLeagueFilter(lf)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition ${
              leagueFilter === lf
                ? 'bg-emerald-400 text-[#05120e]'
                : 'glass-subtle text-slate-300'
            }`}
          >
            {lf === 'all' ? 'Alle Ligen' : `${lf}. Liga`}
          </button>
        ))}
      </div>

      <div className="mb-4 flex gap-1.5">
        {([
          { id: 'all', label: 'Alle' },
          { id: 'unlocked', label: 'Freigeschaltet' },
          { id: 'locked', label: 'Fehlt noch' },
        ] as Array<{ id: StatusFilter; label: string }>).map((sf) => (
          <button
            key={sf.id}
            type="button"
            onClick={() => setStatusFilter(sf.id)}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
              statusFilter === sf.id
                ? 'bg-white/15 text-white ring-1 ring-white/20'
                : 'text-slate-400'
            }`}
          >
            {sf.label}
          </button>
        ))}
      </div>

      {/* Cards Grid OR Compact List */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl px-5 py-10 text-center">
          <p className="text-[14px] font-semibold text-slate-300">
            Keine Karten in diesem Filter
          </p>
          <p className="mt-1 text-[12px] text-slate-500">
            Besuche ein Stadion über das +, um neue Karten freizuschalten.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-3 gap-2.5">
          {filtered.map((stadium) => {
            const list = visitsByStadium.get(stadium.id) ?? [];
            const tier = getCardTier(stadium, list.length);
            const firstDate = list.length
              ? [...list].sort((a, b) => a.date.localeCompare(b.date))[0]?.date
              : undefined;

            return (
              <button
                key={stadium.id}
                type="button"
                onClick={() => onOpenCard(stadium)}
                className="text-left transition-transform active:scale-95"
              >
                <TradingCard
                  stadium={stadium}
                  tier={tier}
                  visitCount={list.length}
                  firstVisitDate={firstDate}
                  compact
                />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((stadium) => {
            const list = visitsByStadium.get(stadium.id) ?? [];
            const unlocked = list.length > 0;
            const tier = getCardTier(stadium, list.length);
            return (
              <button
                key={stadium.id}
                type="button"
                onClick={() => onOpenCard(stadium)}
                className="glass-panel flex items-center justify-between gap-3 rounded-2xl p-3 text-left active:scale-[0.98]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[10px] font-black ring-1 ring-white/15"
                    style={{
                      background: unlocked
                        ? `linear-gradient(135deg, ${stadium.colors[0]}, ${stadium.colors[1]})`
                        : 'rgba(255,255,255,0.05)',
                      color: unlocked ? stadium.accentText ?? '#ffffff' : '#64748b',
                    }}
                  >
                    {unlocked ? stadium.clubShort : <Lock className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0">
                    <p className={`truncate text-[13.5px] font-bold ${unlocked ? 'text-white' : 'text-slate-400'}`}>
                      {stadium.club}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {stadium.name} · {formatNumber(stadium.capacity)} Plätze
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  {unlocked ? (
                    <>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        <Check className="h-3 w-3" /> {list.length}×
                      </span>
                      <p className="mt-0.5 text-[9.5px] text-slate-500">
                        {getCardTierLabel(tier)}
                      </p>
                    </>
                  ) : (
                    <span className="text-[10.5px] font-semibold text-slate-500">
                      {stadium.league}. Liga
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
