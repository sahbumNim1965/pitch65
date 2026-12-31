import { useEffect, useRef, useState } from 'react';
import { Box, RotateCw, Share2, Smartphone, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CardTier, Stadium, VisitRecord } from '../types';
import { TradingCard } from './TradingCard';
import { Stadium3DModel } from './Stadium3DModel';
import { shareElementAsPng } from '../services/shareService';
import {
  formatDateDE,
  formatNumber,
  formatScore,
  getCardTierLabel,
  getCompetitionLabel,
  getVisitTypeLabel,
} from '../utils/format';

interface CardDetailModalProps {
  stadium: Stadium | null;
  tier: CardTier;
  visits: VisitRecord[];
  firstVisitDate?: string;
  isFavoriteClub: boolean;
  gyroEnabled: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function CardDetailModal({
  stadium,
  tier,
  visits,
  firstVisitDate,
  isFavoriteClub,
  gyroEnabled,
  onClose,
  onToast,
}: CardDetailModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [showBack, setShowBack] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [show3D, setShow3D] = useState(false);
  const [gyroActive, setGyroActive] = useState(false);

  const isLocked = tier === 'locked';
  const canShow3D = Boolean(stadium && !isLocked && (!stadium.isFCM || isFavoriteClub));

  useEffect(() => {
    setShow3D(false);
    setShowBack(false);
    setTilt({ x: 0, y: 0 });
  }, [stadium?.id]);

  useEffect(() => {
    if (!stadium || !gyroActive || isLocked || showBack) return;
    const onOrientation = (e: DeviceOrientationEvent) => {
      const gx = Math.max(-1, Math.min(1, (e.gamma ?? 0) / 28));
      const gy = Math.max(-1, Math.min(1, ((e.beta ?? 45) - 45) / 28));
      setTilt({ x: gx, y: gy });
    };
    window.addEventListener('deviceorientation', onOrientation);
    return () => window.removeEventListener('deviceorientation', onOrientation);
  }, [stadium, gyroActive, isLocked, showBack]);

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
    if (gyroActive || showBack) return;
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

  const leagueFull =
    stadium?.league === 1
      ? '1. BUNDESLIGA'
      : stadium?.league === 2
      ? '2. BUNDESLIGA'
      : '3. LIGA';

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
            {/* Header */}
            <div className="flex w-full items-center justify-between">
              <span className="font-display border border-[#333] px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] text-white uppercase">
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
                <p className="font-display py-1 text-center text-[13px] font-black tracking-[0.16em] text-white uppercase">
                  {stadium.name}
                </p>
                <Stadium3DModel stadium={stadium} size={290} interactive autoRotate />
              </div>
            ) : (
              /*
               * 100 % iOS-Safari-safe 2-stage 3D flip!
               * Only ONE face is ever mounted at a time -> ZERO bleed-through/overlap bug!
               */
              <div
                onPointerMove={handlePointerMove}
                onPointerLeave={() => !gyroActive && setTilt({ x: 0, y: 0 })}
                onClick={() => !isLocked && setShowBack((v) => !v)}
                style={{ perspective: 1100 }}
                className="w-full cursor-pointer touch-none"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {!showBack ? (
                    <motion.div
                      key="front"
                      ref={cardRef}
                      initial={{ rotateY: -90, opacity: 0.7 }}
                      animate={{ rotateY: tilt.x * 11, rotateX: -tilt.y * 11, opacity: 1 }}
                      exit={{ rotateY: 90, opacity: 0.7 }}
                      transition={{ duration: 0.2, ease: 'easeInOut' }}
                      className="w-full"
                    >
                      <TradingCard
                        stadium={stadium}
                        tier={tier}
                        visitCount={visits.length}
                        firstVisitDate={firstVisitDate}
                        tiltX={tilt.x}
                        tiltY={tilt.y}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="back"
                      ref={cardRef}
                      initial={{ rotateY: 90, opacity: 0.7 }}
                      animate={{ rotateY: 0, rotateX: 0, opacity: 1 }}
                      exit={{ rotateY: -90, opacity: 0.7 }}
                      transition={{ duration: 0.2, ease: 'easeInOut' }}
                      className="card-print-edge w-full overflow-hidden rounded-[5px] p-[5px]"
                      style={{
                        backgroundColor: stadium.isFCM ? '#dbeafe' : '#d4d4d4',
                        aspectRatio: '3 / 4.25',
                      }}
                    >
                      <div
                        className="flex h-full w-full flex-col justify-between overflow-hidden rounded-[2px] p-4 text-white"
                        style={{
                          background: stadium.isFCM
                            ? 'linear-gradient(165deg, #003570 0%, #00142e 100%)'
                            : 'linear-gradient(165deg, #161616 0%, #080808 100%)',
                        }}
                      >
                        <div>
                          <div className="flex items-center justify-between border-b border-white/25 pb-2">
                            <span className="font-display text-[11px] font-bold tracking-[0.14em] text-white/75 uppercase">
                              {leagueFull}
                            </span>
                            <span className="font-display text-[13px] font-black text-white italic">
                              PITCH65
                            </span>
                          </div>

                          <p className="font-display mt-2.5 text-[23px] leading-none font-black text-white uppercase">
                            {stadium.club}
                          </p>
                          <p className="mt-0.5 text-[11.5px] font-semibold text-white/70">
                            {stadium.name} · {stadium.city}
                          </p>

                          <div className="mt-3 grid grid-cols-2 gap-1.5 border-y border-white/15 py-2 text-[10.5px]">
                            <div>
                              <span className="font-display block text-[9px] font-bold tracking-wider text-white/55 uppercase">
                                Kapazität
                              </span>
                              <span className="font-display tabular text-[15px] font-black text-white">
                                {formatNumber(stadium.capacity)}
                              </span>
                            </div>
                            <div>
                              <span className="font-display block text-[9px] font-bold tracking-wider text-white/55 uppercase">
                                Baujahr
                              </span>
                              <span className="font-display tabular text-[15px] font-black text-white">
                                {stadium.builtYear}
                              </span>
                            </div>
                          </div>

                          <p className="mt-2 text-[10.5px] leading-snug text-white/75">
                            {stadium.fact}
                          </p>
                        </div>

                        <div className="my-2 flex-1 overflow-y-auto">
                          <p className="font-display mb-1.5 text-[10px] font-bold tracking-[0.16em] text-white/60 uppercase">
                            BESUCHE ({visits.length})
                          </p>
                          <div className="divide-y divide-white/12 border-t border-white/15">
                            {[...visits]
                              .sort((a, b) => b.date.localeCompare(a.date))
                              .map((v) => {
                                const sc = formatScore(v);
                                return (
                                  <div
                                    key={v.id}
                                    className="flex items-center justify-between gap-2 py-1.5 text-[11px]"
                                  >
                                    <div className="min-w-0">
                                      <p className="font-display tabular font-bold tracking-wide text-white">
                                        {formatDateDE(v.date)} · {getVisitTypeLabel(v.type).toUpperCase()}
                                      </p>
                                      <p className="truncate text-[9.5px] text-white/65">
                                        {v.opponent || getCompetitionLabel(v.competition) || stadium.city}
                                      </p>
                                    </div>
                                    <span className="font-display tabular shrink-0 border border-white/25 bg-black/45 px-1.5 py-0.5 text-[14px] font-black text-white">
                                      {sc ?? '–'}
                                    </span>
                                  </div>
                                );
                              })}
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-white/20 pt-2 text-[9px] font-bold tracking-[0.12em] text-white/55 uppercase">
                          <span>{stadium.isFCM ? 'DIE GRÖẞTEN DER WELT' : 'PITCH65'}</span>
                          <span className="font-display shrink-0">
                            P65-{stadium.league}{String(stadium.builtYear).slice(-2)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Controls */}
            <div className="flex w-full items-center gap-1.5">
              {!isLocked && (
                <button
                  type="button"
                  onClick={() => {
                    setShow3D(false);
                    setShowBack((v) => !v);
                  }}
                  className={`font-display flex h-11 items-center justify-center gap-1.5 border px-3 text-[12px] font-black tracking-[0.1em] uppercase ${
                    showBack ? 'border-white bg-white text-black' : 'border-[#333] text-white'
                  }`}
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  {showBack ? 'Vorne' : 'Hinten'}
                </button>
              )}

              {!isLocked && (
                <button
                  type="button"
                  onClick={handleShare}
                  disabled={sharing}
                  className="font-display flex h-11 flex-1 items-center justify-center gap-2 bg-white text-[14px] font-black tracking-[0.1em] text-black uppercase active:bg-[#d4d4d4] disabled:opacity-60"
                >
                  <Share2 className="h-4 w-4" />
                  {sharing ? '…' : 'Teilen'}
                </button>
              )}

              {!isLocked && gyroEnabled && !showBack && (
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
                  onClick={() => {
                    setShowBack(false);
                    setShow3D((v) => !v);
                  }}
                  className={`font-display flex h-11 items-center justify-center gap-1 border px-2.5 text-[12px] font-black uppercase ${
                    show3D ? 'border-white bg-white text-black' : 'border-[#333] text-white'
                  }`}
                >
                  <Box className="h-4 w-4" />
                  3D
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
