import { useEffect, useState } from 'react';
import { Check, Loader2, RefreshCw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { LeagueTableRow, OpenLigaMatch, Stadium } from '../types';
import {
  fetchLeagueMatches,
  fetchLeagueTable,
  filterMatchesForClub,
  getLastAndNextMatches,
  leagueIdToCompetition,
  OPENLIGA_CURRENT_YEAR,
} from '../services/openLigaService';
import { formatDateWeekdayShort } from '../utils/format';

interface ClubScheduleModalProps {
  open: boolean;
  club: Stadium | null;
  loggedMatchIds: Set<number>;
  onClose: () => void;
  onLogMatch: (match: OpenLigaMatch) => void;
}

export function ClubScheduleModal({
  open,
  club,
  loggedMatchIds,
  onClose,
  onLogMatch,
}: ClubScheduleModalProps) {
  const [tab, setTab] = useState<'last' | 'next' | 'table'>('next');
  const [loading, setLoading] = useState(false);
  const [lastMatches, setLastMatches] = useState<OpenLigaMatch[]>([]);
  const [nextMatches, setNextMatches] = useState<OpenLigaMatch[]>([]);
  const [table, setTable] = useState<LeagueTableRow[]>([]);

  const load = async (force = false) => {
    if (!club) return;
    setLoading(true);
    try {
      const comp = leagueIdToCompetition(club.league);
      const [allMatches, tbl] = await Promise.all([
        fetchLeagueMatches(comp, OPENLIGA_CURRENT_YEAR, force),
        fetchLeagueTable(comp as 'bl1' | 'bl2' | 'bl3', OPENLIGA_CURRENT_YEAR, force),
      ]);
      const clubMatches = filterMatchesForClub(allMatches, club.id);
      const split = getLastAndNextMatches(clubMatches);
      setLastMatches(split.last);
      setNextMatches(split.next);
      setTable(tbl);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open || !club) return;
    void load(false);
  }, [open, club?.id]);

  return (
    <AnimatePresence>
      {open && club && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pt-safe fixed inset-0 z-50 flex flex-col bg-black"
        >
          <div className="mx-auto flex h-full w-full max-w-[480px] flex-col">
            <header className="rule-b flex items-center justify-between px-4 pb-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="h-7 w-[3px] shrink-0" style={{ backgroundColor: club.colors[0] }} />
                <div className="min-w-0">
                  <h2 className="font-display truncate text-[24px] leading-none font-black text-white uppercase">
                    {club.club}
                  </h2>
                  <p className="font-display mt-0.5 text-[10.5px] font-bold tracking-[0.14em] text-[#777] uppercase">
                    {club.league}. LIGA · 2026/27
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void load(true)}
                  disabled={loading}
                  aria-label="Aktualisieren"
                  className="flex h-10 w-10 items-center justify-center border border-[#2c2c2c] text-white"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Schließen"
                  className="flex h-10 w-10 items-center justify-center border border-[#2c2c2c] text-white active:bg-white active:text-black"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </header>

            <div className="rule-b grid shrink-0 grid-cols-3">
              {([
                { id: 'last', label: 'Letzte' },
                { id: 'next', label: 'Nächste' },
                { id: 'table', label: 'Tabelle' },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`font-display relative py-3 text-[13px] font-black tracking-[0.14em] uppercase ${
                    tab === t.id ? 'text-white' : 'text-[#666]'
                  }`}
                >
                  {t.label}
                  {tab === t.id && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-white" />
                  )}
                </button>
              ))}
            </div>

            <div className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto">
              {loading && !lastMatches.length && !table.length ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="h-5 w-5 animate-spin text-white" />
                </div>
              ) : tab === 'table' ? (
                <div>
                  <div className="rule-b grid grid-cols-[28px_1fr_30px_40px_36px] items-center gap-1 px-4 py-2 text-[10px] font-bold tracking-wider text-[#666] uppercase">
                    <span>#</span>
                    <span>Verein</span>
                    <span className="text-center">Sp</span>
                    <span className="text-center">Diff</span>
                    <span className="text-right">Pkt</span>
                  </div>
                  <div className="divide-y divide-[#1a1a1a]">
                    {table.map((row, idx) => {
                      const isMine = row.mappedStadiumId === club.id;
                      return (
                        <div
                          key={row.teamName}
                          className={`grid grid-cols-[28px_1fr_30px_40px_36px] items-center gap-1 px-4 py-2.5 text-[12.5px] ${
                            isMine ? 'bg-[#161616] font-bold text-white' : 'text-[#ccc]'
                          }`}
                          style={isMine ? { borderLeft: `3px solid ${club.colors[0]}` } : undefined}
                        >
                          <span className="tabular font-bold text-[#777]">{idx + 1}</span>
                          <span className="truncate font-semibold">{row.teamName}</span>
                          <span className="tabular text-center text-[#777]">{row.matches}</span>
                          <span className="tabular text-center text-[#777]">
                            {row.goalDiff > 0 ? `+${row.goalDiff}` : row.goalDiff}
                          </span>
                          <span className="font-display tabular text-right text-[17px] font-black text-white">
                            {row.points}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-[#1a1a1a]">
                  {(tab === 'last' ? lastMatches : nextMatches).map((m) => {
                    const isHome = m.mappedHomeStadiumId === club.id;
                    const alreadyLogged = loggedMatchIds.has(m.matchId);
                    return (
                      <div
                        key={m.matchId}
                        className="flex items-center justify-between gap-2 px-4 py-3.5"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-[10.5px] font-bold tracking-[0.12em] text-[#777] uppercase">
                            {isHome ? 'H' : 'A'} · {formatDateWeekdayShort(m.date)}
                            {m.time ? ` · ${m.time}` : ''}
                          </p>
                          <p className="mt-0.5 truncate text-[13.5px] font-bold text-white">
                            {m.homeTeamName} – {m.awayTeamName}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {tab === 'last' && m.homeScore !== null && m.awayScore !== null && (
                            <span className="font-display tabular border border-[#333] px-2 py-0.5 text-[18px] font-black text-white">
                              {m.homeScore}:{m.awayScore}
                            </span>
                          )}
                          {tab === 'last' &&
                            (alreadyLogged ? (
                              <Check className="h-4.5 w-4.5 text-white" />
                            ) : (
                              <button
                                type="button"
                                onClick={() => onLogMatch(m)}
                                className="font-display bg-white px-2.5 py-1.5 text-[11px] font-black tracking-wider text-black uppercase active:bg-[#d4d4d4]"
                              >
                                Da
                              </button>
                            ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
