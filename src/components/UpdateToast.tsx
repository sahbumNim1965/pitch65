import { RefreshCw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface UpdateToastProps {
  visible: boolean;
  onUpdate: () => void;
  onDismiss: () => void;
}

export function UpdateToast({ visible, onUpdate, onDismiss }: UpdateToastProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: -70, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -70, opacity: 0 }}
          className="fixed inset-x-0 top-0 z-50 flex justify-center px-4"
          style={{ paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 12px) + 6px)' }}
        >
          <div className="flex w-full max-w-[400px] items-center justify-between gap-3 border border-[#3a3a3a] bg-black px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <RefreshCw className="h-4 w-4 text-white" />
              <p className="font-display text-[14px] font-bold tracking-wider text-white uppercase">
                Update verfügbar
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onUpdate}
                className="font-display bg-white px-3 py-1 text-[12px] font-black tracking-wider text-black uppercase"
              >
                Laden
              </button>
              <button type="button" onClick={onDismiss} aria-label="Schließen" className="text-[#888]">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
