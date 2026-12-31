import { useRef, useState } from 'react';
import { Share2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { WimpelStatus } from '../types';
import { WimpelGraphic } from './WimpelGraphic';
import { shareElementAsPng } from '../services/shareService';
import { formatDateDE, formatNumber } from '../utils/format';

interface WimpelDetailModalProps {
  status: WimpelStatus | null;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const RARITY_LABELS = {
  common: 'Standard',
  rare: 'Selten',
  epic: 'Episch',
  legendary: 'Legendär',
};

export function WimpelDetailModal({ status, onClose, onToast }: WimpelDetailModalProps) {
  const shareRef = useRef<HTMLDivElement>(null);
  const [sharing, setSharing] = useState(false);

  const handleShare = async () => {
    if (!shareRef.current || !status) return;
    setSharing(true);
    try {
      const res = await shareElementAsPng(
        shareRef.current,
        `pitch65-wimpel-${status.definition.id}.png`,
        `${status.definition.title} – Pitch65`,
        `Ich habe den Wimpel „${status.definition.title}“ in Pitch65 freigeschaltet!`
      );
      if (res === 'downloaded') onToast('Wimpel als Bild gespeichert');
    } catch {
      onToast('Teilen hat leider nicht geklappt');
    } finally {
      setSharing(false);
    }
  };

  return (
    <AnimatePresence>
      {status && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-5 backdrop-blur-sm"
          style={{ paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 16px) + 12px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 12, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[330px] flex-col items-center gap-3.5"
          >
            <div className="flex w-full justify-end">
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1e2420] text-[#f2efe9] ring-1 ring-white/15 active:scale-90"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              ref={shareRef}
              className="clubhouse-wall flex w-full flex-col items-center rounded-[22px] px-6 py-7 text-center"
            >
              <span className="font-display rounded-md bg-black/45 px-3 py-0.5 text-[11px] font-bold tracking-[0.18em] text-[#eab308] uppercase ring-1 ring-[#eab308]/30">
                {RARITY_LABELS[status.definition.rarity]}
              </span>
              <div className="mt-4">
                <WimpelGraphic definition={status.definition} unlocked={status.unlocked} size="lg" animate={false} />
              </div>
              <h3 className="font-display mt-3 text-[28px] leading-none font-black tracking-wide text-[#f2efe9] uppercase">
                {status.definition.title}
              </h3>
              <p className="mt-1 text-[12px] font-bold text-[#eab308]">
                {status.definition.subtitle}
              </p>
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#c9c3b8]">
                {status.definition.description}
              </p>

              <div className="mt-5 w-full">
                <div className="mb-1.5 flex justify-between text-[11px] font-semibold text-[#a8a095]">
                  <span>{status.unlocked ? 'Freigeschaltet' : 'Fortschritt'}</span>
                  <span className="font-display tabular text-[13px] font-bold text-[#f2efe9]">
                    {formatNumber(status.progress)} / {formatNumber(status.target)}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-black/45">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, (status.progress / status.target) * 100)}%`,
                      background: status.unlocked ? '#eab308' : '#574c3f',
                    }}
                  />
                </div>
                {status.unlockedAt && (
                  <p className="mt-2 text-[11px] text-[#a8a095]">
                    Erreicht am {formatDateDE(status.unlockedAt)}
                  </p>
                )}
              </div>

              <p className="font-display mt-4 text-[10px] font-bold tracking-[0.24em] text-[#786b5c] uppercase">
                Pitch65 · Wimpelraum
              </p>
            </div>

            {status.unlocked && (
              <button
                type="button"
                onClick={handleShare}
                disabled={sharing}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#22a055] py-3.5 text-[14px] font-bold text-[#f2efe9] active:scale-[0.97] disabled:opacity-60"
              >
                <Share2 className="h-4.5 w-4.5" />
                {sharing ? 'Erstelle Bild…' : 'Wimpel teilen (WhatsApp)'}
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
