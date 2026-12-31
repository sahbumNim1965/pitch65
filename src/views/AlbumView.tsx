import { useMemo, useState } from 'react';
import { Check, LayoutGrid, List, Lock } from 'lucide-react';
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
      if (a.isFCM !== b.isFCM) return a.isFCM ? -1 : 1;
      const ac = visitsByStadium.get(a.id)?.length ?? 0;
      const bc = visitsByStadium.get(b.id)?.length ?? 0;
      if ((ac > 0) !== (bc > 0)) return ac > 0 ? -1 : 1;
      return a.league - b.league || a.club.localeCompare(b.club, 'de');
    });
  }, [leagueFilter, statusFilter, visitsByStadium]);

  const percent = Math.round((allTimeVisitedCount / STADIUMS.length) * 100);

  return (
    <div className="pt-safe pb-safe-nav mx-auto w-full max-w-[480px] bg-black">
      <header className="rule-b px-4 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-[28px] leading-none font-black tracking-[0.04em] text-white uppercase">
              Sammelalbum
            </h1>
            <p className="font-display tabular mt-0.5 text-[12px] font-bold tracking-[0.12em] text-[#777] uppercase">
              {allTimeVisitedCount} / {STADIUMS.length} · {percent}%
            </p>
          </div>
          <div className="flex border border-[#2a2a2a]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Karten"
              className={`flex h-9 w-9 items-center justify-center ${
                viewMode === 'grid' ? 'bg-white text-black' : 'text-[#888]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="Liste"
              className={`flex h-9 w-9 items-center justify-center border-l border-[#2a2a2a] ${
                viewMode === 'list' ? 'bg-white text-black' : 'text-[#888]'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="mt-2.5 h-[2px] w-full bg-[#222]">
          <div className="h-full bg-white transition-all duration-500" style={{ width: `${percent}%` }} />
        </div>
      </header>

      <div className="px-4 pt-3">
        {settings.archivedSeasons.length > 0 && (
          <section className="mb-4 space-y-3">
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
          </section>
        )}

        <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto">
          {(['all', 1, 2, 3] as LeagueFilter[]).map((lf) => (
            <button
              key={String(lf)}
              type="button"
              onClick={() => setLeagueFilter(lf)}
              className={`font-display shrink-0 border px-3 py-1 text-[11.5px] font-bold tracking-[0.08em] uppercase ${
                leagueFilter === lf
                  ? 'border-white bg-white text-black'
                  : 'border-[#262626] text-[#999]'
              }`}
            >
              {lf === 'all' ? 'Alle' : `${lf}. Liga`}
            </button>
          ))}
        </div>

        <div className="mb-4 flex gap-3 border-b border-[#1d1d1d]">
          {([
            { id: 'all', label: 'Alle' },
            { id: 'unlocked', label: 'Frei' },
            { id: 'locked', label: 'Fehlt' },
          ] as Array<{ id: StatusFilter; label: string }>).map((sf) => (
            <button
              key={sf.id}
              type="button"
              onClick={() => setStatusFilter(sf.id)}
              className={`font-display relative pb-2 text-[12px] font-bold tracking-[0.12em] uppercase ${
                statusFilter === sf.id ? 'text-white' : 'text-[#666]'
              }`}
            >
              {sf.label}
              {statusFilter === sf.id && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-white" />
              )}
            </button>
          ))}
        </div>

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-3 gap-2">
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
                  className="text-left active:scale-95"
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
          <div className="-mx-4 divide-y divide-[#1a1a1a]">
            {filtered.map((stadium) => {
              const list = visitsByStadium.get(stadium.id) ?? [];
              const unlocked = list.length > 0;
              const tier = getCardTier(stadium, list.length);
              return (
                <button
                  key={stadium.id}
                  type="button"
                  onClick={() => onOpenCard(stadium)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left active:bg-[#111]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="font-display flex h-9 w-9 shrink-0 items-center justify-center text-[12px] font-black"
                      style={{
                        backgroundColor: unlocked ? stadium.colors[0] : '#171717',
                        color: unlocked ? stadium.accentText ?? '#ffffff' : '#555',
                      }}
                    >
                      {unlocked ? stadium.clubShort : <Lock className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0">
                      <p className={`truncate text-[13.5px] font-bold ${unlocked ? 'text-white' : 'text-[#777]'}`}>
                        {stadium.club}
                      </p>
                      <p className="truncate text-[11px] text-[#666]">
                        {stadium.name} · {formatNumber(stadium.capacity)}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    {unlocked ? (
                      <>
                        <span className="font-display inline-flex items-center gap-1 text-[13px] font-black text-white">
                          <Check className="h-3.5 w-3.5" /> {list.length}×
                        </span>
                        <p className="text-[9px] text-[#777] uppercase">{getCardTierLabel(tier)}</p>
                      </>
                    ) : (
                      <span className="font-display text-[11px] font-bold text-[#555]">
                        {stadium.league === 3 ? '3. Liga' : `${stadium.league}. BL`}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
