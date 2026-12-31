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
  gyroEnabled: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function CardDetailModal({
  stadium,
  tier,
  visitCount,
  firstVisitDate,
  gyroEnabled,
  onClose,
  onToast,
}: CardDetailModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [sharing, setSharing] = useState(false);
  const [show3D, setShow3D] = useState(false);
  const [gyroActive, setGyroActive] = useState(false);

  useEffect(() => {
    setShow3D(false);
    setTilt({ x: 0, y: 0 });
  }, [stadium?.id]);

  // Optional iPhone/Android gyroscope tilt
  useEffect(() => {
    if (!stadium || !gyroActive || tier === 'locked') return;
    const onOrientation = (e: DeviceOrientationEvent) => {
      const gx = Math.max(-1, Math.min(1, (e.gamma ?? 0) / 28));
      const gy = Math.max(-1, Math.min(1, ((e.beta ?? 45) - 45) / 28));
      setTilt({ x: gx, y: gy });
    };
    window.addEventListener('deviceorientation', onOrientation);
    return () => window.removeEventListener('deviceorientation', onOrientation);
  }, [stadium, gyroActive, tier]);

  const enableGyro = async () => {
    const dev = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof dev?.requestPermission === 'function') {
      try {
        const res = await dev.requestPermission();
        if (res === 'granted') {
          setGyroActive((v) => !v);
        } else {
          onToast('Bewegungssensor nicht freigegeben');
        }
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
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x, y });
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

  const isLocked = tier === 'locked';
  const nextThreshold =
    visitCount <= 0 ? 1 : visitCount < 2 ? 2 : visitCount < 3 ? 3 : visitCount < 5 ? 5 : null;

  return (
    <AnimatePresence>
      {stadium && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/82 p-5 backdrop-blur-xl"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.86, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 18, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[340px] flex-col items-center gap-4"
          >
            {/* Top close bar */}
            <div className="flex w-full items-center justify-between">
              <span className="rounded-full bg-white/[0.08] px-3 py-1 text-[11px] font-semibold text-slate-300 ring-1 ring-white/10">
                {getCardTierLabel(tier)}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-white ring-1 ring-white/10 active:scale-90"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Interactive 3D tilt card OR 3D FCM stadium view */}
            {show3D && stadium.isFCM ? (
              <div className="glass-panel w-full overflow-hidden rounded-[26px] p-4">
                <p className="mb-1 text-center text-[11px] font-bold tracking-[0.18em] text-sky-300 uppercase">
                  3D Avnet Arena
                </p>
                <FCMStadium3D size={280} interactive autoRotate />
                <p className="mt-1 text-center text-[11px] text-slate-400">
                  Zum Drehen wischen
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
                  className="rounded-[26px] transition-transform duration-150 ease-out"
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

            {/* Next tier info for non-FCM unlocked cards */}
            {!isLocked && !stadium.isFCM && nextThreshold && (
              <p className="text-center text-[12px] text-slate-400">
                Noch <span className="font-bold text-white">{nextThreshold - visitCount}</span>{' '}
                weitere{nextThreshold - visitCount === 1 ? 'r Besuch' : ' Besuche'} bis zur nächsten
                Glitzerstufe
              </p>
            )}
            {isLocked && (
              <p className="text-center text-[12px] text-slate-400">
                Trage einen Besuch in <span className="text-white">{stadium.city}</span> ein, um
                diese Karte freizuschalten
                {stadium.isFCM ? ' – inklusive einzigartigem FCM-Glitzereffekt.' : '.'}
              </p>
            )}

            {/* Action buttons */}
            <div className="flex w-full items-center gap-2.5">
              {!isLocked && (
                <button
                  type="button"
                  onClick={handleShare}
                  disabled={sharing}
                  className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-sky-400 py-3.5 text-[14px] font-bold text-[#05120e] shadow-[0_8px_28px_rgba(52,211,153,0.3)] active:scale-[0.97] disabled:opacity-60"
                >
                  <Share2 className="h-4.5 w-4.5" />
                  {sharing ? 'Erstelle Bild…' : 'Teilen (WhatsApp)'}
                </button>
              )}

              {!isLocked && gyroEnabled && (
                <button
                  type="button"
                  onClick={enableGyro}
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 active:scale-90 ${
                    gyroActive
                      ? 'bg-sky-400/20 text-sky-300 ring-sky-400/40'
                      : 'bg-white/[0.06] text-slate-300 ring-white/10'
                  }`}
                  aria-label="Kipp-Effekt per Bewegungssensor"
                  title="Kipp-Effekt"
                >
                  <Smartphone className="h-5 w-5" />
                </button>
              )}

              {stadium.isFCM && !isLocked && (
                <button
                  type="button"
                  onClick={() => setShow3D((v) => !v)}
                  className={`flex h-12 items-center justify-center gap-1.5 rounded-2xl px-3.5 text-[12px] font-bold ring-1 active:scale-90 ${
                    show3D
                      ? 'bg-sky-500 text-white ring-sky-300/60'
                      : 'bg-white/[0.08] text-sky-200 ring-sky-400/30'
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
