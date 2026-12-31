import { useEffect, useMemo, useState } from 'react';
import { Check, Loader2, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { GERMAN_CITIES } from '../data/cities';
import type { HomeCity } from '../types';
import { searchGermanCitiesOnline } from '../services/distanceService';

interface CityPickerModalProps {
  open: boolean;
  selectedCity: HomeCity | null;
  onSelect: (city: HomeCity | null) => void;
  onClose: () => void;
}

/**
 * Fullscreen picker so the search input stays pinned at the TOP above the iOS keyboard!
 */
export function CityPickerModal({ open, selectedCity, onSelect, onClose }: CityPickerModalProps) {
  const [query, setQuery] = useState('');
  const [onlineResults, setOnlineResults] = useState<HomeCity[]>([]);
  const [searchingOnline, setSearchingOnline] = useState(false);

  const localMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const unique = new Map<string, HomeCity>();
    for (const c of GERMAN_CITIES) {
      if (!unique.has(c.name)) unique.set(c.name, c);
    }
    const all = Array.from(unique.values());
    if (!q) return all;
    return all.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.state?.toLowerCase().includes(q) ?? false)
    );
  }, [query]);

  useEffect(() => {
    if (!open || query.trim().length < 3 || localMatches.length >= 4) {
      setOnlineResults([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      setSearchingOnline(true);
      try {
        setOnlineResults(await searchGermanCitiesOnline(query));
      } finally {
        setSearchingOnline(false);
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [query, open, localMatches.length]);

  const combined = useMemo(() => {
    const seen = new Set(localMatches.map((c) => c.name.toLowerCase()));
    return [...localMatches, ...onlineResults.filter((c) => !seen.has(c.name.toLowerCase()))];
  }, [localMatches, onlineResults]);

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
                Wohnort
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
                  placeholder="Stadt suchen"
                  className="w-full bg-transparent text-[15px] text-white outline-none placeholder:text-[#555]"
                />
                {searchingOnline && <Loader2 className="h-4 w-4 animate-spin text-white" />}
                {query && !searchingOnline && (
                  <button type="button" onClick={() => setQuery('')} className="text-[#777]">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="scroll-touch pb-safe-sheet flex-1 divide-y divide-[#1a1a1a] overflow-y-auto">
              {selectedCity && !query.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    onSelect(null);
                    onClose();
                  }}
                  className="w-full px-4 py-3 text-left text-[13px] font-bold text-red-400"
                >
                  Wohnort entfernen
                </button>
              )}

              {combined.map((c, idx) => {
                const isSel = selectedCity?.name === c.name;
                return (
                  <button
                    key={`${c.name}-${idx}`}
                    type="button"
                    onClick={() => {
                      onSelect(c);
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between px-4 py-3 text-left active:bg-[#161616] ${
                      isSel ? 'bg-[#141414]' : ''
                    }`}
                  >
                    <div>
                      <p className="text-[14.5px] font-bold text-white">{c.name}</p>
                      {c.state && <p className="text-[11px] text-[#777]">{c.state}</p>}
                    </div>
                    {isSel && <Check className="h-4.5 w-4.5 text-white" />}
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
