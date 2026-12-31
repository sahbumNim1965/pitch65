import { useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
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
          className="pt-safe fixed inset-0 z-50 flex flex-col bg-black"
        >
          <div className="mx-auto flex h-full w-full max-w-[480px] flex-col">
            <header className="rule-b flex items-center gap-3 px-4 pb-3">
              <button
                type="button"
                onClick={onClose}
                aria-label="Zurück"
                className="flex h-10 w-10 items-center justify-center border border-[#2c2c2c] text-white active:bg-white active:text-black"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h2 className="font-display text-[24px] leading-none font-black text-white uppercase">
                  Einträge
                </h2>
                <p className="font-display text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                  {visits.length} gesamt
                </p>
              </div>
            </header>

            <div className="rule-b px-4 py-2.5">
              <div className="flex items-center gap-2 border border-[#333] bg-black px-3 py-2">
                <Search className="h-4 w-4 text-[#777]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Suchen"
                  className="w-full bg-transparent text-[13.5px] text-white outline-none placeholder:text-[#555]"
                />
              </div>
              <div className="mt-2 flex gap-1.5">
                {([
                  { id: 'all', label: 'Alle' },
                  { id: 'home', label: 'Heim' },
                  { id: 'away', label: 'Auswärts' },
                ] as const).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`font-display border px-3 py-1 text-[11.5px] font-bold tracking-wider uppercase ${
                      filter === f.id
                        ? 'border-white bg-white text-black'
                        : 'border-[#262626] text-[#888]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="scroll-touch pb-safe-sheet flex-1 divide-y divide-[#1a1a1a] overflow-y-auto">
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
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left active:bg-[#141414]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="font-display flex h-9 w-9 shrink-0 items-center justify-center text-[12px] font-black"
                        style={{
                          backgroundColor: st.colors[0],
                          color: st.accentText ?? '#ffffff',
                        }}
                      >
                        {st.clubShort}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-bold text-white">{st.name}</p>
                        <p className="font-display mt-0.5 text-[10.5px] font-bold tracking-[0.1em] text-[#777] uppercase">
                          {formatDateDE(v.date)} · {getVisitTypeLabel(v.type)}
                          {v.competition && v.competition !== 'other'
                            ? ` · ${getCompetitionLabel(v.competition)}`
                            : ''}
                        </p>
                      </div>
                    </div>
                    {score && (
                      <span className="font-display tabular inline-flex shrink-0 items-center gap-1.5 border border-[#333] px-2 py-0.5 text-[16px] font-black text-white">
                        <span
                          className="h-1.5 w-1.5"
                          style={{ backgroundColor: getMatchOutcomeColor(v) ?? '#888' }}
                        />
                        {score}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
