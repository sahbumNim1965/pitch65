import { useMemo, useState } from 'react';
import { Check, Compass, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { STADIUMS } from '../data/stadiums';

interface ClubPickerModalProps {
  open: boolean;
  selectedClubId: string | null;
  onSelect: (clubId: string | null) => void;
  onClose: () => void;
  title?: string;
}

export function ClubPickerModal({
  open,
  selectedClubId,
  onSelect,
  onClose,
  title = 'Lieblingsverein wählen',
}: ClubPickerModalProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = STADIUMS.filter((s) =>
      !q
        ? true
        : s.club.toLowerCase().includes(q) ||
          s.clubShort.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q)
    );
    return list.sort((a, b) => a.league - b.league || a.club.localeCompare(b.club, 'de'));
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[55] flex items-end justify-center bg-black/75 backdrop-blur-md"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel flex max-h-[88vh] w-full max-w-[460px] flex-col rounded-t-[32px] pt-3"
          >
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/20" />
            <div className="flex items-center justify-between px-5 pb-3">
              <h3 className="text-[18px] font-extrabold text-white">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-5 pb-3">
              <div className="flex items-center gap-2 rounded-2xl bg-white/[0.06] px-3.5 py-2.5 ring-1 ring-white/10">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Verein, Kürzel oder Stadt suchen…"
                  className="w-full bg-transparent text-[14px] text-white outline-none placeholder:text-slate-500"
                />
              </div>
            </div>

            <div className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto px-4">
              {/* Neutral option */}
              {!query.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    onSelect(null);
                    onClose();
                  }}
                  className={`mb-2 flex w-full items-center justify-between rounded-2xl p-3 text-left ring-1 transition ${
                    selectedClubId === null
                      ? 'bg-emerald-400/15 ring-emerald-400/40'
                      : 'bg-white/[0.04] ring-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.08] text-emerald-300">
                      <Compass className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-white">Kein Verein / Neutral</p>
                      <p className="text-[11.5px] text-slate-400">Ich bin neutraler Groundhopper</p>
                    </div>
                  </div>
                  {selectedClubId === null && <Check className="h-5 w-5 text-emerald-300" />}
                </button>
              )}

              <div className="flex flex-col gap-1.5 pb-4">
                {filtered.map((s) => {
                  const isSel = selectedClubId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        onSelect(s.id);
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between rounded-2xl p-2.5 text-left ring-1 transition ${
                        isSel
                          ? 'bg-emerald-400/15 ring-emerald-400/40'
                          : 'bg-white/[0.03] ring-white/[0.05] hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[10px] font-black tracking-wide ring-1 ring-white/20"
                          style={{
                            background: `linear-gradient(135deg, ${s.colors[0]}, ${s.colors[1]})`,
                            color: s.accentText ?? '#ffffff',
                          }}
                        >
                          {s.clubShort}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-bold text-white">{s.club}</p>
                          <p className="truncate text-[11.5px] text-slate-400">
                            {s.league}. Liga · {s.city}
                          </p>
                        </div>
                      </div>
                      {isSel && <Check className="h-5 w-5 shrink-0 text-emerald-300" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
