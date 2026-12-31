import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Search, SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CompetitionId, OpenLigaMatch } from '../types';
import {
  COMPETITION_MIN_YEAR,
  fetchLeagueMatches,
  OPENLIGA_CURRENT_YEAR,
  searchMatchesAcrossHistory,
} from '../services/openLigaService';
import { formatDateDE } from '../utils/format';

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

export function MatchSearchModal({
  open,
  favoriteClubId,
  onClose,
  onSelectMatch,
}: MatchSearchModalProps) {
  const [query, setQuery] = useState('');
  const [detailed, setDetailed] = useState(false);

  // Detailed search controls
  const [comp, setComp] = useState<Exclude<CompetitionId, 'other'>>('bl2');
  const [seasonYear, setSeasonYear] = useState<number>(OPENLIGA_CURRENT_YEAR);
  const [matchday, setMatchday] = useState('');

  const [results, setResults] = useState<OpenLigaMatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [scanProgress, setScanProgress] = useState<{ done: number; total: number } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const seasonYears = useMemo(() => {
    const minY = COMPETITION_MIN_YEAR[comp];
    return Array.from({ length: OPENLIGA_CURRENT_YEAR - minY + 1 }, (_, i) => OPENLIGA_CURRENT_YEAR - i);
  }, [comp]);

  useEffect(() => {
    if (seasonYear < COMPETITION_MIN_YEAR[comp]) {
      setSeasonYear(OPENLIGA_CURRENT_YEAR);
    }
  }, [comp, seasonYear]);

  // Mode 1: Direct Smart Search across ALL available historical seasons (e.g. "Magdeburg Bochum")
  useEffect(() => {
    if (!open || detailed) return;
    abortRef.current?.abort();

    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setResults([]);
      setScanProgress(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;

    const timer = window.setTimeout(async () => {
      setLoading(true);
      setScanProgress({ done: 0, total: 1 });
      try {
        const finalHits = await searchMatchesAcrossHistory(
          trimmed,
          (partial, done, total) => {
            if (!controller.signal.aborted) {
              setResults(partial);
              setScanProgress({ done, total });
            }
          },
          controller.signal
        );
        if (!controller.signal.aborted) {
          setResults(finalHits);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setScanProgress(null);
        }
      }
    }, 380);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, detailed, query]);

  // Mode 2: Detailed Search (exact Competition + Season + optional Matchday)
  useEffect(() => {
    if (!open || !detailed) return;
    abortRef.current?.abort();
    let alive = true;
    setLoading(true);
    setScanProgress(null);
    fetchLeagueMatches(comp, seasonYear)
      .then((res) => {
        if (alive) setResults(res);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [open, detailed, comp, seasonYear]);

  const visibleResults = useMemo(() => {
    if (!detailed) return results;
    const q = query.trim().toLowerCase();
    const md = matchday.trim().toLowerCase();
    return results
      .filter((m) => {
        if (q && !`${m.homeTeamName} ${m.awayTeamName}`.toLowerCase().includes(q)) return false;
        if (md && !m.groupName.toLowerCase().includes(md)) return false;
        return true;
      })
      .sort((a, b) => b.dateTime.localeCompare(a.dateTime));
  }, [results, detailed, query, matchday]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[55] flex items-end justify-center bg-black/82"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="sheet-max-h flex w-full max-w-[480px] flex-col border-t border-[#2c2c2c] bg-[#0a0a0a]"
          >
            {/* Header */}
            <div className="rule-b flex shrink-0 items-center justify-between px-4 py-3">
              <div>
                <h3 className="font-display text-[22px] leading-none font-black tracking-wide text-white uppercase">
                  Spiel suchen
                </h3>
                <p className="mt-0.5 text-[10px] font-semibold tracking-[0.12em] text-[#666] uppercase">
                  OpenLigaDB
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#2c2c2c] text-white active:bg-white active:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search bar + Detailed toggle */}
            <div className="shrink-0 space-y-2.5 border-b border-[#1f1f1f] px-4 py-3">
              <div className="flex gap-2">
                <div className="flex flex-1 items-center gap-2 border border-[#333] bg-black px-3 py-2.5">
                  <Search className="h-4 w-4 shrink-0 text-[#777]" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="z. B. Magdeburg Bochum"
                    autoFocus
                    className="w-full bg-transparent text-[14px] text-white outline-none placeholder:text-[#555]"
                  />
                  {query && (
                    <button type="button" onClick={() => setQuery('')} className="text-[#777]">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setDetailed((v) => !v)}
                  className={`flex shrink-0 items-center gap-1.5 border px-3 text-[12px] font-bold uppercase ${
                    detailed
                      ? 'border-white bg-white text-black'
                      : 'border-[#333] bg-black text-white'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Filter
                </button>
              </div>

              {/* Detailed search panel (shrink-0 so competition tabs NEVER get clipped!) */}
              {detailed && (
                <div className="shrink-0 space-y-2 pt-1">
                  <div className="grid shrink-0 grid-cols-4 gap-1">
                    {COMP_TABS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setComp(t.id)}
                        className={`shrink-0 border py-2 text-[11px] font-bold uppercase ${
                          comp === t.id
                            ? 'border-white bg-white text-black'
                            : 'border-[#2c2c2c] bg-black text-[#aaa]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={seasonYear}
                      onChange={(e) => setSeasonYear(Number(e.target.value))}
                      className="border border-[#2c2c2c] bg-black px-2.5 py-2 text-[12.5px] font-bold text-white outline-none"
                    >
                      {seasonYears.map((yr) => (
                        <option key={yr} value={yr} className="bg-black">
                          {yr}/{String((yr + 1) % 100).padStart(2, '0')}
                        </option>
                      ))}
                    </select>
                    <input
                      value={matchday}
                      onChange={(e) => setMatchday(e.target.value)}
                      placeholder="Spieltag"
                      className="border border-[#2c2c2c] bg-black px-2.5 py-2 text-[12.5px] text-white outline-none placeholder:text-[#555]"
                    />
                  </div>
                </div>
              )}

              {/* Thin live historical scan bar */}
              {scanProgress && (
                <div className="flex items-center gap-2 pt-0.5 text-[10.5px] font-semibold text-[#888]">
                  <Loader2 className="h-3 w-3 animate-spin text-white" />
                  <div className="h-[2px] flex-1 bg-[#222]">
                    <div
                      className="h-full bg-white transition-all"
                      style={{
                        width: `${Math.min(100, (scanProgress.done / scanProgress.total) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="tabular">
                    {Math.round((scanProgress.done / scanProgress.total) * 100)}%
                  </span>
                </div>
              )}
            </div>

            {/* Results */}
            <div className="scroll-touch pb-safe-sheet flex-1 divide-y divide-[#1a1a1a] overflow-y-auto">
              {loading && visibleResults.length === 0 ? (
                <div className="flex items-center justify-center py-14 text-[#777]">
                  <Loader2 className="h-5 w-5 animate-spin text-white" />
                </div>
              ) : visibleResults.length === 0 ? (
                <div className="px-6 py-14 text-center text-[13px] text-[#666]">
                  {!detailed && query.trim().length < 3
                    ? 'Vereine eingeben'
                    : 'Keine Spiele gefunden'}
                </div>
              ) : (
                visibleResults.slice(0, 120).map((m) => {
                  const isFav =
                    favoriteClubId &&
                    (m.mappedHomeStadiumId === favoriteClubId ||
                      m.mappedAwayStadiumId === favoriteClubId);
                  return (
                    <button
                      key={m.matchId}
                      type="button"
                      onClick={() => onSelectMatch(m)}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left active:bg-[#1a1a1a] ${
                        isFav ? 'bg-[#111]' : 'bg-transparent'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-[10.5px] font-bold tracking-[0.12em] text-[#777] uppercase">
                          {formatDateDE(m.date)} · {m.competition === 'dfb' ? 'DFB-POKAL' : `${m.competition.replace('bl', '')}. LIGA`}
                          {m.groupName ? ` · ${m.groupName}` : ''}
                        </p>
                        <p className="mt-0.5 truncate text-[13.5px] font-bold text-white">
                          {m.homeTeamName}
                        </p>
                        <p className="truncate text-[13px] text-[#9a9a9a]">
                          {m.awayTeamName}
                        </p>
                      </div>
                      <div className="shrink-0">
                        {m.homeScore !== null && m.awayScore !== null ? (
                          <span className="font-display tabular inline-block border border-[#333] bg-black px-2.5 py-1 text-[18px] font-black text-white">
                            {m.homeScore}:{m.awayScore}
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-[#666]">
                            {m.time || '–'}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
