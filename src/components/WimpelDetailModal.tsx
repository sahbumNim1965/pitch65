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
        `Wimpel „${status.definition.title}“ in Pitch65`
      );
      if (res === 'downloaded') onToast('Gespeichert');
    } catch {
      onToast('Teilen fehlgeschlagen');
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-5"
          style={{ paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 16px) + 10px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[330px] flex-col items-center gap-3"
          >
            <div className="flex w-full justify-end">
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-10 w-10 items-center justify-center border border-[#333] text-white active:bg-white active:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              ref={shareRef}
              className="relative flex w-full flex-col items-center overflow-hidden border border-[#2c2c2c] px-6 py-8 text-center"
              style={{
                backgroundImage: 'url(./art/clubhouse-wall.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <WimpelGraphic definition={status.definition} unlocked={status.unlocked} size="lg" animate={false} />
              <h3 className="font-display mt-4 text-[28px] leading-none font-black text-white uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                {status.definition.title}
              </h3>
              <p className="mt-1 text-[12px] font-bold text-[#e5e5e5]">
                {status.definition.subtitle}
              </p>
              <div className="mt-4 w-full">
                <div className="mb-1 flex justify-between text-[11px] font-bold text-[#d4d4d4]">
                  <span>{status.unlocked ? 'FREIGESCHALTET' : 'FORTSCHRITT'}</span>
                  <span className="tabular">
                    {formatNumber(status.progress)}/{formatNumber(status.target)}
                  </span>
                </div>
                <div className="h-[3px] w-full bg-white/20">
                  <div
                    className="h-full bg-white"
                    style={{
                      width: `${Math.min(100, (status.progress / status.target) * 100)}%`,
                    }}
                  />
                </div>
                {status.unlockedAt && (
                  <p className="mt-2 text-[11px] text-[#bbb]">{formatDateDE(status.unlockedAt)}</p>
                )}
              </div>
            </div>

            {status.unlocked && (
              <button
                type="button"
                onClick={handleShare}
                disabled={sharing}
                className="font-display flex w-full items-center justify-center gap-2 bg-white py-3 text-[15px] font-black tracking-[0.12em] text-black uppercase active:bg-[#d4d4d4]"
              >
                <Share2 className="h-4 w-4" />
                {sharing ? 'Lädt…' : 'Teilen'}
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
