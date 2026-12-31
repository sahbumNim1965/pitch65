import { Bus, MapPinPlus, Star, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface QuickAddSheetProps {
  open: boolean;
  onClose: () => void;
  onPickGeneralVisit: () => void;
  onPickAwayTrip: () => void;
  onPickWishlist: () => void;
}

export function QuickAddSheet({
  open,
  onClose,
  onPickGeneralVisit,
  onPickAwayTrip,
  onPickWishlist,
}: QuickAddSheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/68 backdrop-blur-sm"
        >
          <motion.div
            initial={{ y: 260 }}
            animate={{ y: 0 }}
            exit={{ y: 260 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel pb-safe-sheet w-full max-w-[460px] rounded-t-[32px] px-5 pt-3"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-[18px] font-extrabold text-white">Neu eintragen</h3>
                <p className="text-[12px] text-slate-400">Was möchtest du zu Pitch65 hinzufügen?</p>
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

            <div className="flex flex-col gap-2.5 pb-2">
              <button
                type="button"
                onClick={onPickGeneralVisit}
                className="flex items-center gap-3.5 rounded-2xl bg-white/[0.05] p-3.5 text-left ring-1 ring-white/[0.08] transition hover:bg-white/[0.08] active:scale-[0.98]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/18 text-emerald-300 ring-1 ring-emerald-300/25">
                  <MapPinPlus className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[15px] font-bold text-white">Stadionbesuch</p>
                  <p className="text-[12px] text-slate-400">
                    Datum, Ergebnis, Notizen & Fotos eintragen
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={onPickAwayTrip}
                className="flex items-center gap-3.5 rounded-2xl bg-white/[0.05] p-3.5 text-left ring-1 ring-white/[0.08] transition hover:bg-white/[0.08] active:scale-[0.98]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-400/18 text-sky-300 ring-1 ring-sky-300/25">
                  <Bus className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[15px] font-bold text-white">Auswärtsfahrt</p>
                  <p className="text-[12px] text-slate-400">
                    Zählt zu Auswärtsfahrten & Gesamtstadien
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={onPickWishlist}
                className="flex items-center gap-3.5 rounded-2xl bg-white/[0.05] p-3.5 text-left ring-1 ring-white/[0.08] transition hover:bg-white/[0.08] active:scale-[0.98]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-400/18 text-amber-300 ring-1 ring-amber-300/25">
                  <Star className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[15px] font-bold text-white">Wunschziel vormerken</p>
                  <p className="text-[12px] text-slate-400">
                    Wird als Stern-Pin auf der Karte markiert
                  </p>
                </div>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
