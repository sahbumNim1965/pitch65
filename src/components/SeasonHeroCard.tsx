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

/**
 * Physical-style Purple Match-Attax Dynamic Hero Card!
 * Uses real scanned purple holographic foil texture (public/art/hero-card-art.jpg),
 * sharp cardstock border, giant diagonal background lettering & crisp stats.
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
      className="card-print-edge relative overflow-hidden rounded-[4px] p-[4px]"
      style={{ backgroundColor: archived ? '#e5c158' : '#d8b4fe' }}
    >
      <div className="relative overflow-hidden rounded-[1px] bg-[#1e0b3a] p-4">
        {/* Real scanned purple metallic foil background */}
        <img
          src="./art/hero-card-art.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />

        {/* Giant diagonal Hero typography bleeding behind stats */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <span className="font-display -rotate-[14deg] text-[72px] leading-none font-black tracking-[0.06em] whitespace-nowrap text-white/[0.14] uppercase">
            HERO {seasonId}
          </span>
        </div>

        {/* Foil shimmer sweep */}
        <div
          className="card-foil-sweep pointer-events-none absolute inset-0 opacity-35 mix-blend-screen"
          style={{
            backgroundImage:
              'linear-gradient(118deg, transparent 20%, rgba(233,213,255,0.48) 46%, rgba(255,255,255,0.7) 50%, rgba(168,85,247,0.5) 56%, transparent 80%)',
          }}
        />

        {/* Ink vignette for sharp white contrast */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,6,34,0.3) 0%, rgba(16,6,34,0.55) 56%, rgba(8,2,18,0.92) 100%)',
          }}
        />

        {/* Top header (Match Attax Hero stamp + PITCH65 mark) */}
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <p className="font-display text-[11px] leading-none font-extrabold tracking-[0.22em] text-purple-200 uppercase">
              {archived ? 'ARCHIV · HERO CARD' : 'DYNAMIC HERO CARD'}
            </p>
            <h2 className="font-display mt-0.5 text-[28px] leading-none font-black tracking-wide text-white uppercase">
              SAISON {seasonId}
            </h2>
          </div>
          <span className="font-display text-[14px] font-black tracking-[0.08em] text-white italic">
            PITCH65
          </span>
        </div>

        {/* Big central scoreline & percentage */}
        <div className="relative z-10 mt-3 flex items-end justify-between border-b border-white/25 pb-2.5">
          <div className="flex items-baseline gap-2">
            <span className="font-display tabular text-[52px] leading-[0.88] font-black text-white">
              {visitedCount}
            </span>
            <span className="font-display tabular text-[22px] font-extrabold text-purple-200">
              / {totalStadiums}
            </span>
          </div>

          <div className="flex flex-col items-end leading-none">
            <span className="font-display tabular text-[34px] font-black text-white">
              {percent}%
            </span>
            <span className="font-display text-[10px] font-bold tracking-[0.16em] text-purple-200 uppercase">
              GESAMT
            </span>
          </div>
        </div>

        {/* Crisp 3-column league stat row (no bubbly inner boxes!) */}
        <div className="relative z-10 mt-2.5 grid grid-cols-3 divide-x divide-white/20">
          {([1, 2, 3] as LeagueId[]).map((league) => {
            const val = leagueVisited[league] ?? 0;
            const total = leagueTotals[league] ?? 18;
            return (
              <div key={league} className="px-2 text-center first:pl-0 last:pr-0">
                <p className="font-display tabular text-[24px] leading-none font-black text-white">
                  {val}
                  <span className="text-[14px] font-bold text-purple-200">/{total}</span>
                </p>
                <p className="font-display mt-0.5 text-[10px] font-extrabold tracking-[0.14em] text-purple-200 uppercase">
                  {league}. LIGA
                </p>
              </div>
            );
          })}
        </div>

        {/* Bottom printed stat strip */}
        <div className="relative z-10 mt-3 flex items-center justify-between border-t border-white/20 pt-2 text-[10px] font-bold tracking-[0.14em] text-purple-100 uppercase">
          <span>{distanceLabel}</span>
          <div className="flex items-center gap-3">
            <span>
              AUSW <strong className="font-display tabular text-[13px] font-black text-white">{hasEstimatedKm ? '~' : ''}{formatKm(awayKm)}</strong>
            </span>
            <span>
              GES <strong className="font-display tabular text-[13px] font-black text-white">{hasEstimatedKm ? '~' : ''}{formatKm(totalKm)}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
