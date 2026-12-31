import { useEffect, useRef, useState } from 'react';
import { Box, Share2, Smartphone, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CardTier, Stadium } from '../types';
import { TradingCard } from './TradingCard';
import { FCMStadium3D } from './FCMStadium3D';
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
  const canShowFCM3D = Boolean(stadium?.isFCM && isFavoriteClub && !isLocked);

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
        else onToast('Bewegungssensor nicht freigegeben');
      } catch {
        onToast('Bewegungssensor nicht verfügbar');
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
        `Meine Sammelkarte: ${stadium.name} (${stadium.club}) in Pitch65!`
      );
      if (res === 'downloaded') onToast('Karte als Bild gespeichert');
    } catch {
      onToast('Teilen hat leider nicht geklappt');
    } finally {
      setSharing(false);
    }
  };

  const nextThreshold =
    visitCount <= 0 ? 1 : visitCount < 2 ? 2 : visitCount < 3 ? 3 : visitCount < 5 ? 5 : null;

  return (
    <AnimatePresence>
      {stadium && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/84 p-5 backdrop-blur-sm"
          style={{ paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 16px) + 12px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.88, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 16, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[332px] flex-col items-center gap-3.5"
          >
            <div className="flex w-full items-center justify-between">
              <span className="font-display rounded-md bg-[#242c27] px-3 py-1 text-[12px] font-extrabold tracking-[0.14em] text-[#f2efe9] uppercase ring-1 ring-white/12">
                {getCardTierLabel(tier)}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#242c27] text-[#f2efe9] ring-1 ring-white/15 active:scale-90"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {show3D && canShowFCM3D ? (
              <div className="stadium-card w-full overflow-hidden rounded-[22px] p-4">
                <p className="font-display mb-1 text-center text-[13px] font-black tracking-[0.18em] text-sky-300 uppercase">
                  Avnet Arena
                </p>
                <FCMStadium3D size={280} interactive autoRotate />
                <p className="mt-1 text-center text-[11px] text-[#9aa39d]">
                  Zum Drehen & Kippen wischen
                </p>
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
                  className="rounded-[18px] transition-transform duration-150 ease-out"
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

            {!isLocked && !stadium.isFCM && nextThreshold && (
              <p className="text-center text-[12px] text-[#9aa39d]">
                Noch <span className="font-bold text-[#f2efe9]">{nextThreshold - visitCount}</span>{' '}
                weitere{nextThreshold - visitCount === 1 ? 'r Besuch' : ' Besuche'} bis zur nächsten
                Glitzerstufe
              </p>
            )}
            {isLocked && (
              <p className="text-center text-[12px] text-[#9aa39d]">
                Trage einen Besuch in <span className="text-[#f2efe9]">{stadium.city}</span> ein, um
                diese Sammelkarte freizuschalten.
              </p>
            )}

            <div className="flex w-full items-center gap-2">
              {!isLocked && (
                <button
                  type="button"
                  onClick={handleShare}
                  disabled={sharing}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#22a055] py-3.5 text-[14px] font-bold text-[#f2efe9] active:scale-[0.97] disabled:opacity-60"
                >
                  <Share2 className="h-4.5 w-4.5" />
                  {sharing ? 'Erstelle Bild…' : 'Teilen (WhatsApp)'}
                </button>
              )}

              {!isLocked && gyroEnabled && (
                <button
                  type="button"
                  onClick={enableGyro}
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 active:scale-90 ${
                    gyroActive
                      ? 'bg-[#eab308]/20 text-[#eab308] ring-[#eab308]/45'
                      : 'bg-[#242c27] text-[#c7cec9] ring-white/10'
                  }`}
                  aria-label="Kipp-Effekt"
                >
                  <Smartphone className="h-5 w-5" />
                </button>
              )}

              {canShowFCM3D && (
                <button
                  type="button"
                  onClick={() => setShow3D((v) => !v)}
                  className={`flex h-12 items-center justify-center gap-1.5 rounded-xl px-3.5 text-[12px] font-bold ring-1 active:scale-90 ${
                    show3D
                      ? 'bg-sky-500 text-white ring-sky-300'
                      : 'bg-[#242c27] text-sky-200 ring-sky-400/35'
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
