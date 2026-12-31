import { useMemo, useState } from 'react';
import { ArrowLeft, Bus, Home, MapPin, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { STADIUM_BY_ID } from '../data/stadiums';
import {
  formatDateDE,
  formatScore,
  getCompetitionLabel,
  getMatchOutcomeColor,
  getVisitTypeLabel,
} from '../utils/format';
import type { VisitRecord } from '../types';

interface VisitsListViewProps {
  open: boolean;
  onClose: () => void;
  onEditVisit: (visit: VisitRecord) => void;
}

export function VisitsListView({ open, onClose, onEditVisit }: VisitsListViewProps) {
  const { visits } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'home' | 'away'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visits.filter((v) => {
      if (filter === 'home' && v.type !== 'home') return false;
      if (filter === 'away' && v.type !== 'away') return false;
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
  }, [visits, query, filter]);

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
                className="stadium-subtle flex h-10 w-10 items-center justify-center rounded-full text-[#f2efe9] active:scale-90"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h2 className="font-display text-[24px] leading-none font-black text-[#f2efe9] uppercase">
                  Alle Einträge
                </h2>
                <p className="mt-0.5 text-[11.5px] text-[#9aa39d]">{visits.length} Besuche insgesamt</p>
              </div>
            </header>

            <div className="mb-2.5 flex items-center gap-2 rounded-xl bg-[#f2efe9]/[0.06] px-3 py-2 ring-1 ring-white/10">
              <Search className="h-4 w-4 text-[#8c968f]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Stadion, Gegner, Notiz…"
                className="w-full bg-transparent text-[13.5px] text-[#f2efe9] outline-none placeholder:text-[#6f7872]"
              />
            </div>

            <div className="mb-3 flex gap-1.5">
              {([
                { id: 'all', label: 'Alle' },
                { id: 'home', label: 'Heimspiele' },
                { id: 'away', label: 'Auswärtsfahrten' },
              ] as const).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`rounded-lg px-3 py-1.5 text-[11.5px] font-bold ${
                    filter === f.id ? 'bg-[#eab308] text-[#111412]' : 'stadium-subtle text-[#c7cec9]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="py-12 text-center text-[13px] text-[#8c968f]">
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
                        className="stadium-card flex items-center justify-between gap-3 rounded-xl p-3 text-left active:scale-[0.98]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[13px] font-black ring-1 ring-white/15"
                            style={{
                              background: `linear-gradient(135deg, ${st.colors[0]}, ${st.colors[1]})`,
                              color: st.accentText ?? '#ffffff',
                            }}
                          >
                            {st.clubShort}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-bold text-[#f2efe9]">{st.name}</p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#9aa39d]">
                              <span className="tabular">{formatDateDE(v.date)}</span>
                              <span
                                className={`inline-flex items-center gap-0.5 font-bold ${
                                  v.type === 'away'
                                    ? 'text-[#eab308]'
                                    : v.type === 'home'
                                    ? 'text-[#4ade80]'
                                    : 'text-[#f2efe9]'
                                }`}
                              >
                                {v.type === 'away' ? (
                                  <Bus className="h-3 w-3" />
                                ) : v.type === 'home' ? (
                                  <Home className="h-3 w-3" />
                                ) : (
                                  <MapPin className="h-3 w-3" />
                                )}
                                {getVisitTypeLabel(v.type)}
                              </span>
                              {v.competition && v.competition !== 'other' && (
                                <span>· {getCompetitionLabel(v.competition)}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        {score && (
                          <span className="font-display tabular inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-black/45 px-2.5 py-0.5 text-[17px] font-black text-white ring-1 ring-white/10">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: getMatchOutcomeColor(v) ?? '#a8a29e' }}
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
