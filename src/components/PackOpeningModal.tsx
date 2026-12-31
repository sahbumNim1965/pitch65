import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Stadium } from '../types';
import { TradingCard } from './TradingCard';
import { getCardTier } from '../utils/format';

interface PackOpeningModalProps {
  stadium: Stadium | null;
  onClose: () => void;
}

export function PackOpeningModal({ stadium, onClose }: PackOpeningModalProps) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!stadium) {
      setRevealed(false);
      return;
    }
    setRevealed(false);
    const t = window.setTimeout(() => setRevealed(true), 460);
    return () => window.clearTimeout(t);
  }, [stadium]);

  if (!stadium) return null;

  const isFCM = Boolean(stadium.isFCM);
  const tier = getCardTier(stadium, 1);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black px-6"
      >
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-5 text-center"
        >
          <p className="font-display text-[12px] font-bold tracking-[0.22em] text-[#888] uppercase">
            {isFCM ? 'DIE GRÖẞTEN DER WELT' : 'FREIGESCHALTET'}
          </p>
          <h2 className="font-display mt-1 text-[34px] leading-none font-black text-white uppercase">
            {stadium.club}
          </h2>
        </motion.div>

        <div className="w-full max-w-[272px]" style={{ perspective: 1100 }}>
          <motion.div
            initial={{ rotateY: 180, scale: 0.78 }}
            animate={{ rotateY: revealed ? 0 : 180, scale: revealed ? 1 : 0.85 }}
            transition={{ type: 'spring', stiffness: 190, damping: 19 }}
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
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 12 }}
          transition={{ delay: 0.25 }}
          onClick={onClose}
          className="font-display mt-7 w-full max-w-[272px] bg-white py-3.5 text-[15px] font-black tracking-[0.14em] text-black uppercase active:bg-[#d4d4d4]"
        >
          Zum Sammelalbum
        </motion.button>
      </motion.div>
    </AnimatePresence>
  );
}
