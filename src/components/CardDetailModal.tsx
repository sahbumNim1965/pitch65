import { useEffect, useRef, useState } from 'react';
import { Box, Share2, Smartphone, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CardTier, Stadium } from '../types';
import { TradingCard } from './TradingCard';
import { Stadium3DModel } from './Stadium3DModel';
import { shareElementAsPng } from '../services/shareService';
import { getCardTierLabel } from '../utils/format';

interface CardDetailModalProps {
  stadium: Stadium | null;
  tier: CardTier;
  visitCount: number;
  firstVisitDate?: string;
  isFavoriteClub: boolean;
  gyroEnabled: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function CardDetailModal({
  stadium,
  tier,
  visitCount,
  firstVisitDate,
  isFavoriteClub,
  gyroEnabled,
  onClose,
  onToast,
}: CardDetailModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [sharing, setSharing] = useState(false);
  const [show3D, setShow3D] = useState(false);
  const [gyroActive, setGyroActive] = useState(false);

  const isLocked = tier === 'locked';
  const canShow3D = Boolean(stadium && !isLocked && (!stadium.isFCM || isFavoriteClub));

  useEffect(() => {
    setShow3D(false);
    setTilt({ x: 0, y: 0 });
  }, [stadium?.id]);

  useEffect(() => {
    if (!stadium || !gyroActive || isLocked) return;
    const onOrientation = (e: DeviceOrientationEvent) => {
      const gx = Math.max(-1, Math.min(1, (e.gamma ?? 0) / 28));
      const gy = Math.max(-1, Math.min(1, ((e.beta ?? 45) - 45) / 28));
      setTilt({ x: gx, y: gy });
    };
    window.addEventListener('deviceorientation', onOrientation);
    return () => window.removeEventListener('deviceorientation', onOrientation);
  }, [stadium, gyroActive, isLocked]);

  const enableGyro = async () => {
    const dev = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof dev?.requestPermission === 'function') {
      try {
        const res = await dev.requestPermission();
        if (res === 'granted') setGyroActive((v) => !v);
      } catch {
        onToast('Sensor nicht verfügbar');
      }
    } else {
      setGyroActive((v) => !v);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (gyroActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTilt({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    });
  };

  const handleShare = async () => {
    if (!cardRef.current || !stadium) return;
    setSharing(true);
    try {
      const res = await shareElementAsPng(
        cardRef.current,
        `pitch65-${stadium.clubShort.toLowerCase()}.png`,
        `${stadium.name} – Pitch65`,
        `${stadium.name} (${stadium.club}) – Pitch65`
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
      {stadium && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/94 p-5"
          style={{ paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 16px) + 10px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[330px] flex-col items-center gap-3.5"
          >
            <div className="flex w-full items-center justify-between">
              <span className="font-display border border-[#333] px-2.5 py-1 text-[11px] font-bold tracking-[0.16em] text-white uppercase">
                {getCardTierLabel(tier)}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-10 w-10 items-center justify-center border border-[#333] text-white active:bg-white active:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {show3D && canShow3D ? (
              <div className="w-full border border-[#2c2c2c] bg-[#080808] p-2">
                <p className="font-display py-1 text-center text-[13px] font-black tracking-[0.18em] text-white uppercase">
                  {stadium.name}
                </p>
                <Stadium3DModel stadium={stadium} size={290} interactive autoRotate />
              </div>
            ) : (
              <div
                onPointerMove={handlePointerMove}
                onPointerLeave={() => !gyroActive && setTilt({ x: 0, y: 0 })}
                style={{ perspective: 900 }}
                className="w-full touch-none"
              >
                <div
                  ref={cardRef}
                  className="transition-transform duration-150 ease-out"
                  style={{
                    transform: `rotateY(${tilt.x * 13}deg) rotateX(${-tilt.y * 13}deg)`,
                  }}
                >
                  <TradingCard
                    stadium={stadium}
                    tier={tier}
                    visitCount={visitCount}
                    firstVisitDate={firstVisitDate}
                    tiltX={tilt.x}
                    tiltY={tilt.y}
                  />
                </div>
              </div>
            )}

            <div className="flex w-full items-center gap-1.5">
              {!isLocked && (
                <button
                  type="button"
                  onClick={handleShare}
                  disabled={sharing}
                  className="font-display flex flex-1 items-center justify-center gap-2 bg-white py-3 text-[15px] font-black tracking-[0.12em] text-black uppercase active:bg-[#d4d4d4] disabled:opacity-60"
                >
                  <Share2 className="h-4 w-4" />
                  {sharing ? 'Lädt…' : 'Teilen'}
                </button>
              )}

              {!isLocked && gyroEnabled && (
                <button
                  type="button"
                  onClick={enableGyro}
                  aria-label="Kipp-Effekt"
                  className={`flex h-11 w-11 shrink-0 items-center justify-center border ${
                    gyroActive ? 'border-white bg-white text-black' : 'border-[#333] text-white'
                  }`}
                >
                  <Smartphone className="h-4.5 w-4.5" />
                </button>
              )}

              {canShow3D && (
                <button
                  type="button"
                  onClick={() => setShow3D((v) => !v)}
                  className={`font-display flex h-11 items-center justify-center gap-1.5 border px-3 text-[12px] font-black tracking-[0.1em] uppercase ${
                    show3D ? 'border-white bg-white text-black' : 'border-[#333] text-white'
                  }`}
                >
                  <Box className="h-4 w-4" />
                  {show3D ? 'Karte' : '3D'}
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
