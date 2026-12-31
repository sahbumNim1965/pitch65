import { useEffect, useMemo, useState } from 'react';
import { Loader2, Search, Trophy, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CompetitionId, OpenLigaMatch } from '../types';
import { fetchLeagueMatches, OPENLIGA_CURRENT_YEAR } from '../services/openLigaService';
import { formatDateWeekdayShort } from '../utils/format';

interface MatchSearchModalProps {
  open: boolean;
  favoriteClubId: string | null;
  onClose: () => void;
  onSelectMatch: (match: OpenLigaMatch) => void;
}

const COMP_TABS: Array<{ id: Exclude<CompetitionId, 'other'>; label: string }> = [
  { id: 'bl1', label: '1. Liga' },
  { id: 'bl2', label: '2. Liga' },
  { id: 'bl3', label: '3. Liga' },
  { id: 'dfb', label: 'DFB-Pokal' },
];

const SEASON_YEARS = Array.from({ length: 11 }, (_, i) => OPENLIGA_CURRENT_YEAR - i);

export function MatchSearchModal({
  open,
  favoriteClubId,
  onClose,
  onSelectMatch,
}: MatchSearchModalProps) {
  const [comp, setComp] = useState<Exclude<CompetitionId, 'other'>>('bl2');
  const [seasonYear, setSeasonYear] = useState<number>(OPENLIGA_CURRENT_YEAR);
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<OpenLigaMatch[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setLoading(true);
    fetchLeagueMatches(comp, seasonYear)
      .then((res) => {
        if (alive) setMatches(res);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [open, comp, seasonYear]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = matches.filter((m) => {
      if (!q) return true;
      return (
        m.homeTeamName.toLowerCase().includes(q) ||
        m.awayTeamName.toLowerCase().includes(q) ||
        m.groupName.toLowerCase().includes(q) ||
        m.date.includes(q)
      );
    });
    // Sort most recent played matches first so finding recent/favorite games is effortless
    return list.sort((a, b) => {
      if (a.isFinished !== b.isFinished) return a.isFinished ? -1 : 1;
      return b.dateTime.localeCompare(a.dateTime);
    });
  }, [matches, query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[55] flex items-end justify-center bg-black/78 backdrop-blur-sm"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="stadium-card sheet-max-h flex w-full max-w-[460px] flex-col rounded-t-[26px] pt-3"
          >
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/20" />
            <div className="flex items-center justify-between px-5 pb-3">
              <div className="flex items-center gap-2.5">
                <Trophy className="h-5 w-5 text-[#eab308]" />
                <div>
                  <h3 className="font-display text-[22px] leading-none font-black tracking-wide text-[#f2efe9] uppercase">
                    Spiel suchen
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#9aa39d]">
                    OpenLigaDB · kostenlos · inkl. DFB-Pokal
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#242c27] text-[#f2efe9] ring-1 ring-white/10 active:scale-90"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Competition tabs */}
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-5 pb-2.5">
              {COMP_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setComp(t.id)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-[12px] font-bold transition ${
                    comp === t.id
                      ? 'bg-[#eab308] text-[#111412]'
                      : 'bg-[#f2efe9]/[0.06] text-[#c7cec9]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Season & Search row */}
            <div className="flex gap-2 px-5 pb-3">
              <select
                value={seasonYear}
                onChange={(e) => setSeasonYear(Number(e.target.value))}
                className="shrink-0 rounded-xl bg-[#f2efe9]/[0.06] px-2.5 py-2 text-[12.5px] font-bold text-[#f2efe9] ring-1 ring-white/10 outline-none"
              >
                {SEASON_YEARS.map((yr) => (
                  <option key={yr} value={yr} className="bg-[#151b18]">
                    {yr}/{String((yr + 1) % 100).padStart(2, '0')}
                  </option>
                ))}
              </select>
              <div className="flex flex-1 items-center gap-2 rounded-xl bg-[#f2efe9]/[0.06] px-3 py-2 ring-1 ring-white/10">
                <Search className="h-4 w-4 text-[#8c968f]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Verein oder Spieltag…"
                  className="w-full bg-transparent text-[13.5px] text-[#f2efe9] outline-none placeholder:text-[#6f7872]"
                />
              </div>
            </div>

            {/* Match results */}
            <div className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto px-4">
              {loading ? (
                <div className="flex flex-col items-center justify-center gap-2 py-14 text-[#9aa39d]">
                  <Loader2 className="h-6 w-6 animate-spin text-[#eab308]" />
                  <p className="text-[12.5px]">Lade Spiele von OpenLigaDB…</p>
                </div>
              ) : filtered.length === 0 ? (
                <p className="py-12 text-center text-[13px] text-[#8c968f]">
                  Keine Spiele gefunden (für die Suche wird kurz Internet benötigt).
                </p>
              ) : (
                <div className="flex flex-col gap-1.5 pb-4">
                  {filtered.slice(0, 80).map((m) => {
                    const involvesFav =
                      favoriteClubId &&
                      (m.mappedHomeStadiumId === favoriteClubId ||
                        m.mappedAwayStadiumId === favoriteClubId);
                    const hasStadium = Boolean(m.mappedHomeStadiumId);

                    return (
                      <button
                        key={m.matchId}
                        type="button"
                        onClick={() => onSelectMatch(m)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl p-3 text-left ring-1 transition active:scale-[0.98] ${
                          involvesFav
                            ? 'bg-[#22a055]/14 ring-[#22a055]/45'
                            : 'bg-[#f2efe9]/[0.04] ring-white/[0.06]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#9aa39d]">
                            <span>{formatDateWeekdayShort(m.date)}</span>
                            {m.time && <span>· {m.time}</span>}
                            {m.groupName && <span>· {m.groupName}</span>}
                          </div>
                          <p className="mt-0.5 truncate text-[13.5px] font-bold text-[#f2efe9]">
                            {m.homeTeamName}
                          </p>
                          <p className="truncate text-[13px] text-[#c7cec9]">
                            vs. {m.awayTeamName}
                          </p>
                          {!hasStadium && (
                            <p className="mt-0.5 text-[10px] text-[#eab308]">
                              Stadion manuell zuordnen
                            </p>
                          )}
                        </div>
                        <div className="shrink-0 text-right">
                          {m.isFinished && m.homeScore !== null && m.awayScore !== null ? (
                            <span className="font-display tabular inline-block rounded-lg bg-black/45 px-2.5 py-1 text-[17px] font-black text-[#f2efe9] ring-1 ring-white/10">
                              {m.homeScore} : {m.awayScore}
                            </span>
                          ) : (
                            <span className="rounded-lg bg-white/[0.06] px-2 py-1 text-[10.5px] font-bold text-[#9aa39d]">
                              Anstoß
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
