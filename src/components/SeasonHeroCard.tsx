import { motion } from 'framer-motion';
import { Route, Shield } from 'lucide-react';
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
  1: '#fde047', // Gold
  2: '#e9d5ff', // Light Hero Lilac
  3: '#c4b5fd', // Violet
};

/**
 * Dynamic Season Hero Trading Card (Match-Attax Hero / One-to-Watch inspired!)
 * Royal Purple foil frame with angled light bands, crisp stats & 3 league rings.
 */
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
      className="relative overflow-hidden rounded-[22px] p-[2.5px] shadow-[0_18px_40px_-14px_rgba(76,29,149,0.75)]"
      style={{
        background: archived
          ? 'linear-gradient(135deg, #fde68a 0%, #7c3aed 48%, #d97706 100%)'
          : 'linear-gradient(135deg, #e9d5ff 0%, #9333ea 35%, #5b21b6 68%, #f3e8ff 100%)',
      }}
    >
      <div
        className="relative overflow-hidden rounded-[19.5px] p-4"
        style={{
          background:
            'radial-gradient(120% 90% at 88% 8%, rgba(168,85,247,0.45) 0%, transparent 52%), linear-gradient(155deg, #3b0764 0%, #2e1065 44%, #1a0b38 100%)',
        }}
      >
        {/* Classic diagonal card graphic stripes */}
        <svg
          viewBox="0 0 400 240"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16]"
          preserveAspectRatio="none"
        >
          <polygon points="240,0 315,0 185,240 110,240" fill="#e9d5ff" />
          <polygon points="330,0 365,0 235,240 200,240" fill="#c084fc" />
          <polygon points="0,195 400,155 400,240 0,240" fill="#0f0722" opacity="0.5" />
        </svg>

        {/* Foil light sweep */}
        <div
          className="card-foil-sweep pointer-events-none absolute inset-0 opacity-35 mix-blend-screen"
          style={{
            backgroundImage:
              'linear-gradient(118deg, transparent 18%, rgba(233,213,255,0.45) 46%, rgba(255,255,255,0.6) 50%, rgba(168,85,247,0.45) 56%, transparent 80%)',
          }}
        />

        {/* Inner stamped card border line */}
        <div className="pointer-events-none absolute inset-2 rounded-[14px] border border-white/15" />

        {/* Header banner (authentic trading-card feel) */}
        <div className="relative z-10 flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f2efe9]/12 ring-1 ring-white/25">
              <Shield className="h-4 w-4 text-[#fde047]" />
            </span>
            <div>
              <p className="font-display text-[11px] leading-none font-extrabold tracking-[0.18em] text-[#e9d5ff] uppercase">
                {archived ? 'ARCHIVIERTE HERO CARD' : 'DYNAMISCHE HERO CARD'}
              </p>
              <h2 className="font-display mt-0.5 text-[22px] leading-none font-black tracking-wide text-white uppercase">
                Saison {seasonId}
              </h2>
            </div>
          </div>

          {/* Card Rating / Percent Shield */}
          <div className="flex flex-col items-center rounded-xl bg-black/35 px-3 py-1.5 ring-1 ring-white/25">
            <span className="font-display tabular text-[22px] leading-none font-black text-[#fde047]">
              {percent}%
            </span>
            <span className="font-display text-[9px] font-bold tracking-[0.14em] text-[#e9d5ff] uppercase">
              Quote
            </span>
          </div>
        </div>

        {/* Main stadium scoreline */}
        <div className="relative z-10 mt-3.5 flex items-baseline gap-2 px-1">
          <span className="font-display tabular text-[46px] leading-none font-black tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
            {visitedCount}
          </span>
          <span className="font-display tabular text-[20px] font-bold tracking-wide text-[#d8b4fe] uppercase">
            / {totalStadiums} Stadien
          </span>
        </div>

        {/* Three League Progress Rings */}
        <div className="relative z-10 mt-3.5 grid grid-cols-3 gap-2 px-0.5">
          {([1, 2, 3] as LeagueId[]).map((league) => {
            const val = leagueVisited[league] ?? 0;
            const total = leagueTotals[league] ?? 18;
            const frac = total > 0 ? Math.min(1, val / total) : 0;
            const r = 21;
            const circ = 2 * Math.PI * r;
            const offset = circ * (1 - frac);
            const color = LEAGUE_COLORS[league];

            return (
              <div
                key={league}
                className="flex flex-col items-center rounded-xl bg-black/32 px-2 py-2.5 ring-1 ring-white/15"
              >
                <div className="relative flex h-[50px] w-[50px] items-center justify-center">
                  <svg width="50" height="50" viewBox="0 0 50 50" className="-rotate-90">
                    <circle
                      cx="25"
                      cy="25"
                      r={r}
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="4.5"
                    />
                    <motion.circle
                      cx="25"
                      cy="25"
                      r={r}
                      fill="none"
                      stroke={color}
                      strokeWidth="4.5"
                      strokeLinecap="butt"
                      strokeDasharray={circ}
                      initial={{ strokeDashoffset: circ }}
                      animate={{ strokeDashoffset: offset }}
                      transition={{ duration: 0.75, ease: 'easeOut' }}
                    />
                  </svg>
                  <span className="font-display tabular absolute text-[17px] font-black text-white">
                    {val}
                  </span>
                </div>
                <p className="font-display mt-1 text-[12px] leading-none font-extrabold tracking-wide text-white uppercase">
                  {league}. Liga
                </p>
                <p className="tabular mt-0.5 text-[9.5px] font-medium text-[#d8b4fe]">
                  von {total}
                </p>
              </div>
            );
          })}
        </div>

        {/* Bottom card stat strip */}
        <div className="relative z-10 mt-3 flex items-center justify-between rounded-xl bg-black/42 px-3 py-2 ring-1 ring-white/15">
          <div className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-wider text-[#e9d5ff] uppercase">
            <Route className="h-3.5 w-3.5 text-[#fde047]" />
            <span>{distanceLabel}</span>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="text-[#d8b4fe]">
              Auswärts{' '}
              <strong className="font-display tabular text-[13.5px] font-extrabold text-white">
                {hasEstimatedKm ? 'ca. ' : ''}
                {formatKm(awayKm)}
              </strong>
            </span>
            <span className="h-3 w-px bg-white/20" />
            <span className="text-[#d8b4fe]">
              Gesamt{' '}
              <strong className="font-display tabular text-[13.5px] font-extrabold text-white">
                {hasEstimatedKm ? 'ca. ' : ''}
                {formatKm(totalKm)}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
