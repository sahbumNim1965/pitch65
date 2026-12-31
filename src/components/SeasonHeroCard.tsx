import { motion } from 'framer-motion';
import { Calendar, Route } from 'lucide-react';
import type { LeagueId } from '../types';
import { formatKm } from '../utils/format';

interface SeasonHeroCardProps {
  seasonId: string;
  visitedCount: number;
  totalStadiums: number;
  leagueVisited: Record<LeagueId, number>;
  leagueTotals: Record<LeagueId, number>;
  awayKm: number;
  totalKm: number;
  hasEstimatedKm?: boolean;
  archived?: boolean;
  distanceLabel?: string;
}

const LEAGUE_COLORS: Record<LeagueId, string> = {
  1: '#34d399', // Mint
  2: '#38bdf8', // Sky
  3: '#a78bfa', // Violet
};

export function SeasonHeroCard({
  seasonId,
  visitedCount,
  totalStadiums,
  leagueVisited,
  leagueTotals,
  awayKm,
  totalKm,
  hasEstimatedKm = false,
  archived = false,
  distanceLabel = 'Luftlinie',
}: SeasonHeroCardProps) {
  const percent = totalStadiums > 0 ? Math.round((visitedCount / totalStadiums) * 100) : 0;

  return (
    <div
      className={`glass-panel relative overflow-hidden rounded-[28px] p-5 ${
        archived ? 'ring-1 ring-amber-300/25' : ''
      }`}
    >
      {/* Subtle architectural pitch accent glow */}
      <div
        className="pointer-events-none absolute -top-14 -right-12 h-44 w-44 rounded-full blur-3xl"
        style={{
          background: archived
            ? 'radial-gradient(circle, rgba(251,191,36,0.22), transparent 70%)'
            : 'radial-gradient(circle, rgba(52,211,153,0.22), transparent 70%)',
        }}
      />
      <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-sky-400/10 blur-3xl" />

      {/* Header row */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-white/[0.07] ring-1 ring-white/10">
            <Calendar className="h-3.5 w-3.5 text-emerald-300" />
          </span>
          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] text-slate-400 uppercase">
              {archived ? 'Abgeschlossen' : 'Profiligen'}
            </p>
            <h2 className="text-[15px] font-extrabold tracking-tight text-white">
              Saison {seasonId}
            </h2>
          </div>
        </div>
        <span
          className={`tabular rounded-full px-3 py-1 text-[12px] font-bold ring-1 ${
            archived
              ? 'bg-amber-400/15 text-amber-200 ring-amber-300/30'
              : 'bg-emerald-400/15 text-emerald-300 ring-emerald-300/25'
          }`}
        >
          {percent} %
        </span>
      </div>

      {/* Main counter */}
      <div className="relative z-10 mt-4 flex items-baseline gap-2">
        <span className="tabular text-[40px] leading-none font-black tracking-tight text-white">
          {visitedCount}
        </span>
        <span className="tabular text-[18px] font-semibold text-slate-400">
          / {totalStadiums} Stadien
        </span>
      </div>

      {/* Three League Progress Rings */}
      <div className="relative z-10 mt-4 grid grid-cols-3 gap-2.5">
        {([1, 2, 3] as LeagueId[]).map((league) => {
          const val = leagueVisited[league] ?? 0;
          const total = leagueTotals[league] ?? 18;
          const frac = total > 0 ? Math.min(1, val / total) : 0;
          const r = 22;
          const circ = 2 * Math.PI * r;
          const offset = circ * (1 - frac);
          const color = LEAGUE_COLORS[league];

          return (
            <div
              key={league}
              className="flex flex-col items-center rounded-2xl bg-white/[0.04] px-2 py-2.5 ring-1 ring-white/[0.06]"
            >
              <div className="relative flex h-[54px] w-[54px] items-center justify-center">
                <svg width="54" height="54" viewBox="0 0 54 54" className="-rotate-90">
                  <circle
                    cx="27"
                    cy="27"
                    r={r}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="4.5"
                  />
                  <motion.circle
                    cx="27"
                    cy="27"
                    r={r}
                    fill="none"
                    stroke={color}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    initial={{ strokeDashoffset: circ }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 0.75, ease: 'easeOut' }}
                  />
                </svg>
                <span className="tabular absolute text-[12px] font-extrabold text-white">
                  {val}
                </span>
              </div>
              <p className="mt-1 text-[10.5px] font-bold text-slate-200">{league}. Liga</p>
              <p className="tabular text-[9.5px] text-slate-400">von {total}</p>
            </div>
          );
        })}
      </div>

      {/* Season km footer */}
      <div className="relative z-10 mt-3.5 flex items-center justify-between rounded-2xl bg-black/25 px-3.5 py-2.5 ring-1 ring-white/[0.06]">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
          <Route className="h-3.5 w-3.5 text-sky-300" />
          <span>{distanceLabel}</span>
        </div>
        <div className="flex items-center gap-3 text-[11.5px]">
          <span className="text-slate-400">
            Auswärts{' '}
            <strong className="tabular text-white">
              {hasEstimatedKm ? 'ca. ' : ''}
              {formatKm(awayKm)}
            </strong>
          </span>
          <span className="h-3 w-px bg-white/10" />
          <span className="text-slate-400">
            Gesamt{' '}
            <strong className="tabular text-white">
              {hasEstimatedKm ? 'ca. ' : ''}
              {formatKm(totalKm)}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
}
