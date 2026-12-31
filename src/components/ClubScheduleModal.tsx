import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Loader2, RefreshCw, Trophy, X } from 'lucide-react';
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
          className="app-bg pt-safe fixed inset-0 z-50 flex flex-col"
        >
          <div className="mx-auto flex h-full w-full max-w-[460px] flex-col px-4">
            <header className="mb-3 flex items-center justify-between pt-1">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[13px] font-black ring-1 ring-white/20"
                  style={{
                    background: `linear-gradient(135deg, ${club.colors[0]}, ${club.colors[1]})`,
                    color: club.accentText ?? '#ffffff',
                  }}
                >
                  {club.clubShort}
                </span>
                <div className="min-w-0">
                  <h2 className="font-display truncate text-[22px] leading-none font-black text-[#f2efe9] uppercase">
                    {club.club}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[#9aa39d]">
                    {club.league}. Liga · Saison 2026/27
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void load(true)}
                  disabled={loading}
                  aria-label="Aktualisieren"
                  className="stadium-subtle flex h-10 w-10 items-center justify-center rounded-full text-[#f2efe9] active:scale-90"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Schließen"
                  className="stadium-subtle flex h-10 w-10 items-center justify-center rounded-full text-[#f2efe9] active:scale-90"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </header>

            {/* 3 crisp tabs */}
            <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-[#f2efe9]/[0.05] p-1">
              {([
                { id: 'last', label: 'Letzte' },
                { id: 'next', label: 'Nächste' },
                { id: 'table', label: 'Tabelle' },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`font-display rounded-lg py-2 text-[14px] font-extrabold tracking-wider uppercase transition ${
                    tab === t.id ? 'bg-[#eab308] text-[#111412]' : 'text-[#c7cec9]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto">
              {loading && !lastMatches.length && !table.length ? (
                <div className="flex flex-col items-center gap-2 py-16 text-[#9aa39d]">
                  <Loader2 className="h-6 w-6 animate-spin text-[#eab308]" />
                  <p className="text-[12.5px]">Lade Daten von OpenLigaDB…</p>
                </div>
              ) : tab === 'table' ? (
                table.length === 0 ? (
                  <p className="py-12 text-center text-[13px] text-[#8c968f]">
                    Aktuell keine Tabelle verfügbar.
                  </p>
                ) : (
                  <div className="stadium-card overflow-hidden rounded-2xl">
                    <div className="grid grid-cols-[26px_1fr_32px_40px_36px] items-center gap-1 border-b border-white/[0.08] px-3 py-2 text-[10px] font-bold tracking-wider text-[#8c968f] uppercase">
                      <span>#</span>
                      <span>Verein</span>
                      <span className="text-center">Sp</span>
                      <span className="text-center">Diff</span>
                      <span className="text-right">Pkt</span>
                    </div>
                    <div className="divide-y divide-white/[0.05]">
                      {table.map((row, idx) => {
                        const isMine = row.mappedStadiumId === club.id;
                        return (
                          <div
                            key={row.teamName}
                            className={`grid grid-cols-[26px_1fr_32px_40px_36px] items-center gap-1 px-3 py-2.5 text-[12.5px] ${
                              isMine ? 'bg-[#eab308]/16 font-bold text-white' : 'text-[#e2e0da]'
                            }`}
                          >
                            <span className="tabular font-bold text-[#9aa39d]">{idx + 1}</span>
                            <span className="truncate font-semibold">{row.teamName}</span>
                            <span className="tabular text-center text-[#9aa39d]">{row.matches}</span>
                            <span className="tabular text-center text-[#9aa39d]">
                              {row.goalDiff > 0 ? `+${row.goalDiff}` : row.goalDiff}
                            </span>
                            <span className="font-display tabular text-right text-[16px] font-black text-[#f2efe9]">
                              {row.points}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )
              ) : (
                <div className="flex flex-col gap-2 pb-6">
                  {(tab === 'last' ? lastMatches : nextMatches).length === 0 ? (
                    <div className="stadium-card rounded-2xl p-6 text-center text-[13px] text-[#8c968f]">
                      <Calendar className="mx-auto mb-2 h-6 w-6 opacity-50" />
                      Keine Spiele gefunden.
                    </div>
                  ) : (
                    (tab === 'last' ? lastMatches : nextMatches).map((m) => {
                      const isHome = m.mappedHomeStadiumId === club.id;
                      const alreadyLogged = loggedMatchIds.has(m.matchId);
                      return (
                        <div
                          key={m.matchId}
                          className="stadium-card flex items-center justify-between gap-2 rounded-2xl p-3.5"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#9aa39d]">
                              <span
                                className={`rounded px-1.5 py-0.5 text-[9.5px] font-bold uppercase ${
                                  isHome
                                    ? 'bg-[#22a055]/20 text-[#4ade80]'
                                    : 'bg-[#eab308]/20 text-[#fde047]'
                                }`}
                              >
                                {isHome ? 'Heim' : 'Auswärts'}
                              </span>
                              <span>{formatDateWeekdayShort(m.date)}</span>
                              {m.time && <span>· {m.time}</span>}
                            </div>
                            <p className="mt-1 truncate text-[13.5px] font-bold text-[#f2efe9]">
                              {m.homeTeamName} – {m.awayTeamName}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {tab === 'last' && m.homeScore !== null && m.awayScore !== null && (
                              <span className="font-display tabular rounded-lg bg-black/45 px-2.5 py-1 text-[17px] font-black text-white">
                                {m.homeScore}:{m.awayScore}
                              </span>
                            )}
                            {tab === 'last' &&
                              (alreadyLogged ? (
                                <CheckCircle2 className="h-5 w-5 text-[#22a055]" />
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => onLogMatch(m)}
                                  className="rounded-lg bg-[#22a055] px-2.5 py-1.5 text-[11px] font-bold text-[#f2efe9] active:scale-95"
                                >
                                  Ich war da
                                </button>
                              ))}
                            {tab === 'next' && <Trophy className="h-4 w-4 text-[#eab308]/60" />}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
