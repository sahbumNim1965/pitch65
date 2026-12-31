import { ChevronRight, X } from 'lucide-react';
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
  const rows = [
    { label: 'Spiel suchen', sub: '', action: onPickMatchSearch, highlight: true },
    ...(hasFavoriteClub
      ? [{ label: `Mein Verein ${favoriteClubShort ? `(${favoriteClubShort})` : ''}`, sub: 'Heim / Auswärts', action: onPickMyClub, highlight: false }]
      : []),
    { label: 'Stadionbesuch', sub: 'Allgemein', action: onPickGeneralVisit, highlight: false },
    { label: 'Wunschziel', sub: 'Stadionkarte', action: onPickWishlist, highlight: false },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/78"
        >
          <motion.div
            initial={{ y: 280 }}
            animate={{ y: 0 }}
            exit={{ y: 280 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="sheet-max-h pb-safe-sheet w-full max-w-[480px] border-t border-[#2c2c2c] bg-[#0a0a0a]"
          >
            <div className="rule-b flex items-center justify-between px-4 py-3">
              <h3 className="font-display text-[22px] leading-none font-black text-white uppercase">
                Eintragen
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

            <div className="divide-y divide-[#1d1d1d]">
              {rows.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={r.action}
                  className={`flex w-full items-center justify-between px-4 py-4 text-left active:bg-[#1a1a1a] ${
                    r.highlight ? 'bg-white text-black active:bg-[#d4d4d4]' : 'text-white'
                  }`}
                >
                  <div>
                    <p className="font-display text-[19px] leading-none font-black tracking-wide uppercase">
                      {r.label}
                    </p>
                    {r.sub && (
                      <p className={`mt-1 text-[11px] font-semibold uppercase ${r.highlight ? 'text-[#444]' : 'text-[#777]'}`}>
                        {r.sub}
                      </p>
                    )}
                  </div>
                  <ChevronRight className={`h-5 w-5 ${r.highlight ? 'text-black' : 'text-[#666]'}`} />
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
