import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { SeasonTransitionPayload } from '../context/AppContext';
import { SeasonHeroCard } from './SeasonHeroCard';

interface SeasonArchiveModalProps {
  transition: SeasonTransitionPayload | null;
  onComplete: () => void;
}

/**
 * Plays automatically when a future Pitch65 update advances CURRENT_SEASON_ID
 * (e.g. 2026/27 -> 2027/28): the finished Hero card gracefully shrinks and flies
 * toward the Album tab, and the new empty Hero card materializes!
 */
export function SeasonArchiveModal({ transition, onComplete }: SeasonArchiveModalProps) {
  const [phase, setPhase] = useState<'summary' | 'fly' | 'fresh'>('summary');

  useEffect(() => {
    if (!transition) return;
    setPhase('summary');
  }, [transition]);

  if (!transition) return null;

  const { archivedCard, newSeasonId } = transition;
  const totalVisited =
    archivedCard.leagueVisited[1] +
    archivedCard.leagueVisited[2] +
    archivedCard.leagueVisited[3];
  const totalAll =
    archivedCard.leagueTotals[1] +
    archivedCard.leagueTotals[2] +
    archivedCard.leagueTotals[3];

  const startTransition = () => {
    setPhase('fly');
    window.setTimeout(() => setPhase('fresh'), 780);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/92 px-5 backdrop-blur-2xl"
      >
        <div className="w-full max-w-[360px]">
          {phase !== 'fresh' ? (
            <motion.div
              animate={
                phase === 'fly'
                  ? { y: 310, x: 75, scale: 0.16, opacity: 0, rotate: 8 }
                  : { y: 0, x: 0, scale: 1, opacity: 1, rotate: 0 }
              }
              transition={{ duration: 0.72, ease: [0.32, 0, 0.24, 1] }}
            >
              <div className="mb-4 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-[11px] font-bold tracking-[0.16em] text-amber-200 uppercase ring-1 ring-amber-300/35">
                  <Sparkles className="h-3.5 w-3.5" />
                  Saison abgeschlossen
                </span>
                <h2 className="mt-2 text-[22px] font-black text-white">
                  Deine Saison {archivedCard.seasonId}
                </h2>
                <p className="mt-1 text-[13px] text-slate-400">
                  Diese Karte wandert jetzt dauerhaft in dein Sammelalbum.
                </p>
              </div>
              <SeasonHeroCard
                seasonId={archivedCard.seasonId}
                visitedCount={totalVisited}
                totalStadiums={totalAll}
                leagueVisited={archivedCard.leagueVisited}
                leagueTotals={archivedCard.leagueTotals}
                awayKm={archivedCard.awayKmAir}
                totalKm={archivedCard.totalKmAir}
                archived
              />
              <button
                type="button"
                onClick={startTransition}
                className="mt-5 w-full rounded-2xl bg-gradient-to-r from-amber-300 to-emerald-400 py-3.5 text-[15px] font-bold text-[#05120e] active:scale-95"
              >
                Ins Album archivieren
              </button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ scale: 0.78, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            >
              <div className="mb-4 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-[11px] font-bold tracking-[0.16em] text-emerald-300 uppercase ring-1 ring-emerald-300/35">
                  <Sparkles className="h-3.5 w-3.5" />
                  Neue Saison
                </span>
                <h2 className="mt-2 text-[24px] font-black text-white">
                  Willkommen in {newSeasonId}
                </h2>
                <p className="mt-1 text-[13px] text-slate-400">
                  Deine Ringe starten frisch bei 0 – deine Sammelkarten & Wimpel bleiben natürlich komplett erhalten.
                </p>
              </div>
              <SeasonHeroCard
                seasonId={newSeasonId}
                visitedCount={0}
                totalStadiums={56}
                leagueVisited={{ 1: 0, 2: 0, 3: 0 }}
                leagueTotals={{ 1: 18, 2: 18, 3: 20 }}
                awayKm={0}
                totalKm={0}
              />
              <button
                type="button"
                onClick={onComplete}
                className="mt-5 w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-sky-400 py-3.5 text-[15px] font-bold text-[#05120e] active:scale-95"
              >
                Los geht’s in {newSeasonId}
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
