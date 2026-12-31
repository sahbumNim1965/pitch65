import { Flag, MapPinPlus, Search, Star, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface QuickAddSheetProps {
  open: boolean;
  hasFavoriteClub: boolean;
  favoriteClubShort?: string;
  onClose: () => void;
  onPickMatchSearch: () => void;
  onPickMyClub: () => void;
  onPickGeneralVisit: () => void;
  onPickWishlist: () => void;
}

export function QuickAddSheet({
  open,
  hasFavoriteClub,
  favoriteClubShort,
  onClose,
  onPickMatchSearch,
  onPickMyClub,
  onPickGeneralVisit,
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/72 backdrop-blur-xs"
        >
          <motion.div
            initial={{ y: 320 }}
            animate={{ y: 0 }}
            exit={{ y: 320 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="stadium-card sheet-max-h pb-safe-sheet w-full max-w-[460px] rounded-t-[26px] px-5 pt-3"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-[24px] leading-none font-black text-[#f2efe9] uppercase">
                  Neu eintragen
                </h3>
                <p className="mt-1 text-[12px] text-[#9aa39d]">Wähle, was du hinzufügen möchtest</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#242c27] text-[#f2efe9] ring-1 ring-white/10 active:scale-90"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2.5 pb-2">
              {/* 1. OpenLigaDB Match Search */}
              <button
                type="button"
                onClick={onPickMatchSearch}
                className="flex items-center gap-3.5 rounded-2xl bg-[#eab308]/14 p-3.5 text-left ring-1 ring-[#eab308]/40 transition active:scale-[0.98]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eab308] text-[#111412]">
                  <Search className="h-5 w-5" strokeWidth={2.4} />
                </span>
                <div>
                  <p className="text-[15px] font-bold text-[#f2efe9]">Spiel suchen</p>
                  <p className="text-[12px] text-[#c7cec9]">
                    1.–3. Liga & DFB-Pokal · füllt alles automatisch aus
                  </p>
                </div>
              </button>

              {/* 2. Own Favorite Club (Heimspiel / Auswärtsfahrt) */}
              {hasFavoriteClub && (
                <button
                  type="button"
                  onClick={onPickMyClub}
                  className="flex items-center gap-3.5 rounded-2xl bg-[#f2efe9]/[0.05] p-3.5 text-left ring-1 ring-white/[0.08] transition active:scale-[0.98]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#22a055]/20 text-[#4ade80] ring-1 ring-[#22a055]/35">
                    <Flag className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[15px] font-bold text-[#f2efe9]">
                      Mein Verein {favoriteClubShort ? `(${favoriteClubShort})` : ''}
                    </p>
                    <p className="text-[12px] text-[#9aa39d]">
                      Heimspiel oder Auswärtsfahrt manuell eintragen
                    </p>
                  </div>
                </button>
              )}

              {/* 3. General Stadium Visit */}
              <button
                type="button"
                onClick={onPickGeneralVisit}
                className="flex items-center gap-3.5 rounded-2xl bg-[#f2efe9]/[0.05] p-3.5 text-left ring-1 ring-white/[0.08] transition active:scale-[0.98]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f2efe9]/10 text-[#f2efe9] ring-1 ring-white/15">
                  <MapPinPlus className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[15px] font-bold text-[#f2efe9]">Allgemeiner Stadionbesuch</p>
                  <p className="text-[12px] text-[#9aa39d]">
                    Ohne Lieblingsverein · z. B. Groundhopping
                  </p>
                </div>
              </button>

              {/* 4. Wishlist */}
              <button
                type="button"
                onClick={onPickWishlist}
                className="flex items-center gap-3.5 rounded-2xl bg-[#f2efe9]/[0.05] p-3.5 text-left ring-1 ring-white/[0.08] transition active:scale-[0.98]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eab308]/16 text-[#eab308] ring-1 ring-[#eab308]/30">
                  <Star className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[15px] font-bold text-[#f2efe9]">Wunschziel vormerken</p>
                  <p className="text-[12px] text-[#9aa39d]">
                    Stern-Pin auf der Karte inkl. Spiel-Vorschlag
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
