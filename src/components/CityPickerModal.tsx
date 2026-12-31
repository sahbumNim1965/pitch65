import { useEffect, useMemo, useState } from 'react';
import { Check, Loader2, MapPin, Search, X } from 'lucide-react';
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
        const res = await searchGermanCitiesOnline(query);
        setOnlineResults(res);
      } finally {
        setSearchingOnline(false);
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [query, open, localMatches.length]);

  const combined = useMemo(() => {
    const seen = new Set(localMatches.map((c) => c.name.toLowerCase()));
    const extra = onlineResults.filter((c) => !seen.has(c.name.toLowerCase()));
    return [...localMatches, ...extra];
  }, [localMatches, onlineResults]);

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
            className="glass-panel flex max-h-[84vh] w-full max-w-[460px] flex-col rounded-t-[32px] pt-3"
          >
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/20" />
            <div className="flex items-center justify-between px-5 pb-3">
              <div>
                <h3 className="text-[18px] font-extrabold text-white">Wohnort wählen</h3>
                <p className="text-[11.5px] text-slate-400">
                  Nur lokal gespeichert · für deine km-Berechnung
                </p>
              </div>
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
                  placeholder="Stadt oder Ort eingeben…"
                  className="w-full bg-transparent text-[14px] text-white outline-none placeholder:text-slate-500"
                />
                {searchingOnline && <Loader2 className="h-4 w-4 animate-spin text-emerald-300" />}
              </div>
            </div>

            <div className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto px-4">
              {selectedCity && !query.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    onSelect(null);
                    onClose();
                  }}
                  className="mb-2 w-full rounded-2xl bg-white/[0.04] px-3.5 py-2.5 text-left text-[13px] font-semibold text-rose-300 ring-1 ring-white/[0.06]"
                >
                  Wohnort entfernen
                </button>
              )}

              <div className="flex flex-col gap-1.5 pb-4">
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
                      className={`flex w-full items-center justify-between rounded-2xl p-3 text-left ring-1 transition ${
                        isSel
                          ? 'bg-emerald-400/15 ring-emerald-400/40'
                          : 'bg-white/[0.03] ring-white/[0.05] hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <MapPin className="h-4 w-4 shrink-0 text-emerald-300" />
                        <div>
                          <p className="text-[14px] font-bold text-white">{c.name}</p>
                          {c.state && <p className="text-[11px] text-slate-400">{c.state}</p>}
                        </div>
                      </div>
                      {isSel && <Check className="h-4.5 w-4.5 text-emerald-300" />}
                    </button>
                  );
                })}
                {!combined.length && !searchingOnline && (
                  <p className="py-8 text-center text-[13px] text-slate-400">
                    Keinen Ort gefunden. Probiere eine andere Schreibweise (online werden auch kleine Orte gesucht).
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
