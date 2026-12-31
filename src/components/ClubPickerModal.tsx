import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { STADIUMS } from '../data/stadiums';

interface ClubPickerModalProps {
  open: boolean;
  selectedClubId: string | null;
  onSelect: (clubId: string | null) => void;
  onClose: () => void;
  title?: string;
}

/**
 * Fullscreen picker so the search input stays pinned at the TOP above the iOS keyboard!
 */
export function ClubPickerModal({
  open,
  selectedClubId,
  onSelect,
  onClose,
  title = 'Lieblingsverein',
}: ClubPickerModalProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STADIUMS.filter((s) =>
      !q
        ? true
        : s.club.toLowerCase().includes(q) ||
          s.clubShort.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q)
    ).sort((a, b) => a.league - b.league || a.club.localeCompare(b.club, 'de'));
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pt-safe fixed inset-0 z-[60] flex flex-col bg-black"
        >
          <div className="mx-auto flex h-full w-full max-w-[480px] flex-col">
            <div className="rule-b flex shrink-0 items-center justify-between px-4 pb-3">
              <h3 className="font-display text-[24px] leading-none font-black text-white uppercase">
                {title}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-10 w-10 items-center justify-center border border-[#2c2c2c] text-white active:bg-white active:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rule-b shrink-0 px-4 py-2.5">
              <div className="flex items-center gap-2 border border-[#333] bg-[#0a0a0a] px-3 py-2.5">
                <Search className="h-4 w-4 shrink-0 text-[#777]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Verein oder Stadt"
                  className="w-full bg-transparent text-[15px] text-white outline-none placeholder:text-[#555]"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} className="text-[#777]">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="scroll-touch pb-safe-sheet flex-1 divide-y divide-[#1a1a1a] overflow-y-auto">
              {!query.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    onSelect(null);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between px-4 py-3.5 text-left ${
                    selectedClubId === null ? 'bg-[#141414]' : ''
                  }`}
                >
                  <span className="text-[14.5px] font-bold text-white">Neutral</span>
                  {selectedClubId === null && <Check className="h-4.5 w-4.5 text-white" />}
                </button>
              )}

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
                    className={`flex w-full items-center justify-between px-4 py-3 text-left active:bg-[#161616] ${
                      isSel ? 'bg-[#141414]' : ''
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="font-display flex h-9 w-9 shrink-0 items-center justify-center text-[12px] font-black"
                        style={{
                          backgroundColor: s.colors[0],
                          color: s.accentText ?? '#ffffff',
                        }}
                      >
                        {s.clubShort}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-bold text-white">{s.club}</p>
                        <p className="truncate text-[11px] text-[#777]">
                          {s.league === 3 ? '3. Liga' : `${s.league}. Bundesliga`} · {s.city}
                        </p>
                      </div>
                    </div>
                    {isSel && <Check className="h-4.5 w-4.5 shrink-0 text-white" />}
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
