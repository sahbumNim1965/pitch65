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
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className="fixed inset-x-0 top-0 z-50 flex justify-center px-4"
          style={{ paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 12px) + 6px)' }}
        >
          <div className="stadium-bar flex w-full max-w-[400px] items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#eab308]/20 text-[#eab308]">
                <RefreshCw className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-bold text-[#f2efe9]">Update verfügbar</p>
                <p className="text-[11px] text-[#9aa39d]">Tippen für die neue Version</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onUpdate}
                className="rounded-lg bg-[#22a055] px-3 py-1.5 text-[12px] font-bold text-[#f2efe9] active:scale-95"
              >
                Laden
              </button>
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Schließen"
                className="rounded-lg p-1 text-[#9aa39d]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
