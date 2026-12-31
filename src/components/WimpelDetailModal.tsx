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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-5 backdrop-blur-xl"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.88, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 12, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[330px] flex-col items-center gap-4"
          >
            <div className="flex w-full justify-end">
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-white ring-1 ring-white/10"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Shareable pennant card */}
            <div
              ref={shareRef}
              className="glass-panel flex w-full flex-col items-center rounded-[28px] px-6 py-7 text-center"
              style={{
                background: status.unlocked
                  ? `radial-gradient(circle at 50% 25%, ${status.definition.colors[1]}33 0%, rgba(12,17,28,0.95) 68%)`
                  : undefined,
              }}
            >
              <span className="rounded-full bg-white/[0.08] px-3 py-0.5 text-[10px] font-bold tracking-[0.18em] text-slate-300 uppercase">
                {RARITY_LABELS[status.definition.rarity]}
              </span>
              <div className="mt-4">
                <WimpelGraphic definition={status.definition} unlocked={status.unlocked} size="lg" animate={false} />
              </div>
              <h3 className="mt-4 text-[22px] font-black tracking-tight text-white">
                {status.definition.title}
              </h3>
              <p className="mt-0.5 text-[12px] font-semibold text-emerald-300">
                {status.definition.subtitle}
              </p>
              <p className="mt-2.5 text-[13px] leading-relaxed text-slate-300">
                {status.definition.description}
              </p>

              {/* Progress bar */}
              <div className="mt-5 w-full">
                <div className="mb-1.5 flex justify-between text-[11px] font-semibold text-slate-400">
                  <span>{status.unlocked ? 'Freigeschaltet' : 'Fortschritt'}</span>
                  <span className="tabular text-white">
                    {formatNumber(status.progress)} / {formatNumber(status.target)}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, (status.progress / status.target) * 100)}%`,
                      background: status.unlocked
                        ? `linear-gradient(90deg, ${status.definition.colors[1]}, #34d399)`
                        : '#475569',
                    }}
                  />
                </div>
                {status.unlockedAt && (
                  <p className="mt-2 text-[11px] text-slate-400">
                    Erreicht am {formatDateDE(status.unlockedAt)}
                  </p>
                )}
              </div>

              <p className="mt-4 text-[9px] font-bold tracking-[0.22em] text-white/30 uppercase">
                Pitch65 · Wimpelraum
              </p>
            </div>

            {status.unlocked && (
              <button
                type="button"
                onClick={handleShare}
                disabled={sharing}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-sky-400 py-3.5 text-[14px] font-bold text-[#05120e] active:scale-[0.97] disabled:opacity-60"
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
