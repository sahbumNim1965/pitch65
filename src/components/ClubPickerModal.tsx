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
          className="fixed inset-0 z-[58] flex items-end justify-center bg-black/78 backdrop-blur-xs"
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
            <div className="flex shrink-0 items-center justify-between px-5 pb-3">
              <h3 className="font-display text-[22px] font-black text-[#f2efe9] uppercase">
                {title}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#242c27] text-[#f2efe9] ring-1 ring-white/15 active:scale-90"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-5 pb-3">
              <div className="flex items-center gap-2 rounded-xl bg-[#f2efe9]/[0.06] px-3.5 py-2.5 ring-1 ring-white/10">
                <Search className="h-4 w-4 text-[#8c968f]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Verein, Kürzel oder Stadt suchen…"
                  className="w-full bg-transparent text-[14px] text-[#f2efe9] outline-none placeholder:text-[#6f7872]"
                />
              </div>
            </div>

            <div className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto px-4">
              {!query.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    onSelect(null);
                    onClose();
                  }}
                  className={`mb-2 flex w-full items-center justify-between rounded-xl p-3 text-left ring-1 transition ${
                    selectedClubId === null
                      ? 'bg-[#22a055]/18 ring-[#22a055]/50'
                      : 'bg-[#f2efe9]/[0.04] ring-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f2efe9]/10 text-[#eab308]">
                      <Compass className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-[#f2efe9]">Kein Verein / Neutral</p>
                      <p className="text-[11.5px] text-[#9aa39d]">Ich bin neutraler Groundhopper</p>
                    </div>
                  </div>
                  {selectedClubId === null && <Check className="h-5 w-5 text-[#22a055]" />}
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
                      className={`flex w-full items-center justify-between rounded-xl p-2.5 text-left ring-1 transition ${
                        isSel
                          ? 'bg-[#22a055]/18 ring-[#22a055]/50'
                          : 'bg-[#f2efe9]/[0.03] ring-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[13px] font-black ring-1 ring-white/20"
                          style={{
                            background: `linear-gradient(135deg, ${s.colors[0]}, ${s.colors[1]})`,
                            color: s.accentText ?? '#ffffff',
                          }}
                        >
                          {s.clubShort}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-bold text-[#f2efe9]">{s.club}</p>
                          <p className="truncate text-[11.5px] text-[#9aa39d]">
                            {s.league}. Liga · {s.city}
                          </p>
                        </div>
                      </div>
                      {isSel && <Check className="h-5 w-5 shrink-0 text-[#22a055]" />}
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
