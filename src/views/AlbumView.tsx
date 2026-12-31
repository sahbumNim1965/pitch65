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
            <h1 className="font-display text-[30px] leading-none font-black tracking-wide text-[#f2efe9] uppercase">
              Sammelalbum
            </h1>
            <p className="mt-1 text-[12px] text-[#9aa39d]">
              {allTimeVisitedCount} / {STADIUMS.length} Sammelkarten ({percent} %)
            </p>
          </div>

          <div className="stadium-subtle flex items-center gap-0.5 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Kartenansicht"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                viewMode === 'grid' ? 'bg-[#eab308] text-[#111412]' : 'text-[#9aa39d]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="Listenansicht"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                viewMode === 'list' ? 'bg-[#eab308] text-[#111412]' : 'text-[#9aa39d]'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-full rounded-full bg-[#22a055] transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </header>

      {/* Archived Purple Season Hero Cards */}
      {settings.archivedSeasons.length > 0 && (
        <section className="mb-4">
          <p className="font-display mb-2 flex items-center gap-1.5 text-[12px] font-extrabold tracking-[0.16em] text-[#eab308] uppercase">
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

      <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto pb-0.5">
        {(['all', 1, 2, 3] as LeagueFilter[]).map((lf) => (
          <button
            key={String(lf)}
            type="button"
            onClick={() => setLeagueFilter(lf)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-[11.5px] font-bold transition ${
              leagueFilter === lf
                ? 'bg-[#eab308] text-[#111412]'
                : 'stadium-subtle text-[#c7cec9]'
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
            className={`rounded-lg px-3 py-1 text-[11px] font-bold transition ${
              statusFilter === sf.id
                ? 'bg-[#f2efe9] text-[#111412]'
                : 'text-[#9aa39d]'
            }`}
          >
            {sf.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="stadium-card rounded-2xl px-5 py-10 text-center">
          <p className="text-[14px] font-semibold text-[#c7cec9]">
            Keine Karten in diesem Filter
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
                className="stadium-card flex items-center justify-between gap-3 rounded-xl p-3 text-left active:scale-[0.98]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[13px] font-black ring-1 ring-white/15"
                    style={{
                      background: unlocked
                        ? `linear-gradient(135deg, ${stadium.colors[0]}, ${stadium.colors[1]})`
                        : 'rgba(255,255,255,0.05)',
                      color: unlocked ? stadium.accentText ?? '#ffffff' : '#6c756f',
                    }}
                  >
                    {unlocked ? stadium.clubShort : <Lock className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0">
                    <p className={`truncate text-[13.5px] font-bold ${unlocked ? 'text-[#f2efe9]' : 'text-[#8c968f]'}`}>
                      {stadium.club}
                    </p>
                    <p className="truncate text-[11px] text-[#9aa39d]">
                      {stadium.name} · {formatNumber(stadium.capacity)} Plätze
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  {unlocked ? (
                    <>
                      <span className="inline-flex items-center gap-1 rounded bg-[#22a055]/20 px-2 py-0.5 text-[10px] font-bold text-[#4ade80]">
                        <Check className="h-3 w-3" /> {list.length}×
                      </span>
                      <p className="mt-0.5 text-[9.5px] text-[#9aa39d]">
                        {getCardTierLabel(tier)}
                      </p>
                    </>
                  ) : (
                    <span className="text-[10.5px] font-semibold text-[#6f7872]">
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
