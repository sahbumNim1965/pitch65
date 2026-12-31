import { useMemo, useState } from 'react';
import { ArrowLeft, Bus, MapPin, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { STADIUM_BY_ID } from '../data/stadiums';
import { formatDateDE, formatScore, getMatchOutcomeColor } from '../utils/format';
import type { VisitRecord } from '../types';

interface VisitsListViewProps {
  open: boolean;
  onClose: () => void;
  onEditVisit: (visit: VisitRecord) => void;
}

export function VisitsListView({ open, onClose, onEditVisit }: VisitsListViewProps) {
  const { visits } = useApp();
  const [query, setQuery] = useState('');
  const [onlyAway, setOnlyAway] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visits.filter((v) => {
      if (onlyAway && v.type !== 'away') return false;
      if (!q) return true;
      const st = STADIUM_BY_ID[v.stadiumId];
      return (
        st?.name.toLowerCase().includes(q) ||
        st?.club.toLowerCase().includes(q) ||
        st?.city.toLowerCase().includes(q) ||
        v.opponent?.toLowerCase().includes(q) ||
        v.notes.toLowerCase().includes(q)
      );
    });
  }, [visits, query, onlyAway]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          className="app-bg pt-safe fixed inset-0 z-50 flex flex-col"
        >
          <div className="mx-auto flex h-full w-full max-w-[460px] flex-col px-4">
            <header className="mb-3 flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                aria-label="Zurück"
                className="glass-subtle flex h-9 w-9 items-center justify-center rounded-full text-white active:scale-90"
              >
                <ArrowLeft className="h-4.5 w-4.5" />
              </button>
              <div>
                <h2 className="text-[20px] font-black text-white">Alle Einträge</h2>
                <p className="text-[11.5px] text-slate-400">{visits.length} Besuche insgesamt</p>
              </div>
            </header>

            <div className="mb-3 flex items-center gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-2xl bg-white/[0.06] px-3 py-2 ring-1 ring-white/10">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Stadion, Gegner, Notiz…"
                  className="w-full bg-transparent text-[13.5px] text-white outline-none placeholder:text-slate-500"
                />
              </div>
              <button
                type="button"
                onClick={() => setOnlyAway((v) => !v)}
                className={`shrink-0 rounded-2xl px-3 py-2 text-[12px] font-bold ring-1 ${
                  onlyAway
                    ? 'bg-sky-400/20 text-sky-200 ring-sky-300/40'
                    : 'bg-white/[0.05] text-slate-300 ring-white/10'
                }`}
              >
                Auswärts
              </button>
            </div>

            <div className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="py-12 text-center text-[13px] text-slate-500">
                  Keine passenden Einträge gefunden.
                </p>
              ) : (
                <div className="flex flex-col gap-2 pb-6">
                  {filtered.map((v) => {
                    const st = STADIUM_BY_ID[v.stadiumId];
                    if (!st) return null;
                    const score = formatScore(v);
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onEditVisit(v);
                        }}
                        className="glass-panel flex items-center justify-between gap-3 rounded-2xl p-3 text-left active:scale-[0.98]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[10px] font-black ring-1 ring-white/15"
                            style={{
                              background: `linear-gradient(135deg, ${st.colors[0]}, ${st.colors[1]})`,
                              color: st.accentText ?? '#ffffff',
                            }}
                          >
                            {st.clubShort}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-bold text-white">{st.name}</p>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                              <span className="tabular">{formatDateDE(v.date)}</span>
                              <span
                                className={`inline-flex items-center gap-0.5 font-semibold ${
                                  v.type === 'away' ? 'text-sky-300' : 'text-emerald-300'
                                }`}
                              >
                                {v.type === 'away' ? (
                                  <Bus className="h-3 w-3" />
                                ) : (
                                  <MapPin className="h-3 w-3" />
                                )}
                                {v.type === 'away' ? 'Auswärts' : 'Besuch'}
                              </span>
                            </div>
                          </div>
                        </div>
                        {score && (
                          <span className="tabular inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-black/40 px-2.5 py-1 text-[12.5px] font-extrabold text-white ring-1 ring-white/10">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: getMatchOutcomeColor(v) ?? '#94a3b8' }}
                            />
                            {score}
                          </span>
                        )}
                      </button>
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
