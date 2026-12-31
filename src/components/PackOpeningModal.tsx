import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Stadium } from '../types';
import { TradingCard } from './TradingCard';
import { getCardTier } from '../utils/format';

interface PackOpeningModalProps {
  stadium: Stadium | null;
  onClose: () => void;
}

/**
 * Celebratory pack-opening reveal shown the very first time a stadium is logged.
 * 1. FC Magdeburg receives an extra dramatic royal-blue-and-white starlight reveal!
 */
export function PackOpeningModal({ stadium, onClose }: PackOpeningModalProps) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!stadium) {
      setRevealed(false);
      return;
    }
    setRevealed(false);
    const t = window.setTimeout(() => setRevealed(true), 520);
    return () => window.clearTimeout(t);
  }, [stadium]);

  if (!stadium) return null;

  const isFCM = Boolean(stadium.isFCM);
  const [primary, secondary] = stadium.colors;
  const tier = getCardTier(stadium, 1);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-black/90 px-6 backdrop-blur-2xl"
      >
        {/* Ambient radial starburst */}
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: revealed ? 1.35 : 0.8, opacity: revealed ? 0.85 : 0.35 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="pointer-events-none absolute h-[420px] w-[420px] rounded-full blur-3xl"
          style={{
            background: isFCM
              ? 'radial-gradient(circle, rgba(56,189,248,0.65) 0%, rgba(0,82,165,0.45) 45%, transparent 72%)'
              : `radial-gradient(circle, ${primary}aa 0%, ${secondary}44 45%, transparent 72%)`,
          }}
        />

        {/* Floating confetti particles */}
        {revealed &&
          Array.from({ length: isFCM ? 22 : 14 }).map((_, i) => {
            const angle = (i / (isFCM ? 22 : 14)) * Math.PI * 2;
            const dist = 120 + (i % 4) * 38;
            return (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{
                  x: Math.cos(angle) * dist,
                  y: Math.sin(angle) * dist,
                  scale: [0, 1.3, 0.4],
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 1.25, ease: 'easeOut' }}
                className="pointer-events-none absolute h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: isFCM
                    ? i % 2 === 0
                      ? '#ffffff'
                      : '#38bdf8'
                    : i % 2 === 0
                    ? primary
                    : secondary,
                }}
              />
            );
          })}

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="relative z-10 mb-5 flex flex-col items-center text-center"
        >
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] uppercase ${
              isFCM
                ? 'bg-sky-400/20 text-sky-200 ring-1 ring-sky-300/50'
                : 'bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-300/35'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isFCM ? 'Signature-Glitzerkarte!' : 'Neue Karte freigeschaltet'}
          </span>
          <h2 className="mt-2.5 text-[24px] font-black tracking-tight text-white">
            {stadium.club}
          </h2>
        </motion.div>

        {/* Card flip reveal */}
        <div className="relative z-10 w-full max-w-[275px]" style={{ perspective: 1100 }}>
          <motion.div
            initial={{ rotateY: 180, scale: 0.72 }}
            animate={{ rotateY: revealed ? 0 : 180, scale: revealed ? 1 : 0.8 }}
            transition={{ type: 'spring', stiffness: 180, damping: 18 }}
          >
            <TradingCard
              stadium={stadium}
              tier={tier}
              visitCount={1}
              firstVisitDate={new Date().toISOString().slice(0, 10)}
            />
          </motion.div>
        </div>

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 16 }}
          transition={{ delay: 0.25 }}
          onClick={onClose}
          className={`relative z-10 mt-7 w-full max-w-[275px] rounded-2xl py-3.5 text-[15px] font-bold active:scale-95 ${
            isFCM
              ? 'bg-gradient-to-r from-sky-300 via-white to-sky-300 text-[#04234a] shadow-[0_8px_30px_rgba(56,189,248,0.5)]'
              : 'bg-gradient-to-r from-emerald-400 to-sky-400 text-[#05120e]'
          }`}
        >
          Ins Sammelalbum
        </motion.button>
      </motion.div>
    </AnimatePresence>
  );
}
