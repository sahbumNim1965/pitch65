import { useEffect, useState } from 'react';
import {
  Box,
  Bus,
  ChevronLeft,
  ChevronRight,
  Edit3,
  MapPin,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { PhotoRecord, Stadium, VisitRecord } from '../types';
import { useApp } from '../context/AppContext';
import { getDistanceToStadium } from '../services/distanceService';
import {
  formatDateDE,
  formatKm,
  formatNumber,
  formatScore,
  getCardTier,
  getMatchOutcomeColor,
} from '../utils/format';
import { FCMStadium3D } from './FCMStadium3D';

interface StadiumSheetProps {
  stadium: Stadium | null;
  onClose: () => void;
  onAddVisit: (stadiumId: string) => void;
  onEditVisit: (visit: VisitRecord) => void;
  onOpenCard: (stadium: Stadium) => void;
}

export function StadiumSheet({
  stadium,
  onClose,
  onAddVisit,
  onEditVisit,
  onOpenCard,
}: StadiumSheetProps) {
  const {
    settings,
    carRouteCache,
    visitsByStadium,
    toggleWishlist,
    deleteVisit,
    getPhotosForIds,
  } = useApp();

  const [visitIndex, setVisitIndex] = useState(0);
  const [photos, setPhotos] = useState<PhotoRecord[]>([]);
  const [show3D, setShow3D] = useState(false);

  const stadiumVisits = stadium ? visitsByStadium.get(stadium.id) ?? [] : [];
  const activeVisit = stadiumVisits[visitIndex] ?? stadiumVisits[0];

  useEffect(() => {
    setVisitIndex(0);
    setShow3D(false);
  }, [stadium?.id]);

  useEffect(() => {
    if (!activeVisit?.photoIds?.length) {
      setPhotos([]);
      return;
    }
    let alive = true;
    getPhotosForIds(activeVisit.photoIds).then((res) => {
      if (alive) setPhotos(res);
    });
    return () => {
      alive = false;
    };
  }, [activeVisit, getPhotosForIds]);

  const isWishlisted = stadium ? settings.wishlistIds.includes(stadium.id) : false;
  const isFavorite = stadium ? settings.favoriteClubId === stadium.id : false;
  const distInfo = stadium
    ? getDistanceToStadium(settings.homeCity, stadium, settings.distanceMode, carRouteCache)
    : null;
  const tier = stadium ? getCardTier(stadium, stadiumVisits.length) : 'locked';

  return (
    <AnimatePresence>
      {stadium && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110) onClose();
            }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel pb-safe-sheet flex max-h-[82vh] w-full max-w-[460px] flex-col rounded-t-[32px] pt-3"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" />

            <div className="scroll-touch overflow-y-auto px-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-[12px] font-black ring-1 ring-white/20"
                    style={{
                      background: `linear-gradient(135deg, ${stadium.colors[0]}, ${stadium.colors[1]})`,
                      color: stadium.accentText ?? '#ffffff',
                    }}
                  >
                    {stadium.clubShort}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate text-[18px] font-extrabold text-white">
                        {stadium.name}
                      </h3>
                    </div>
                    <p className="truncate text-[12.5px] text-slate-300">
                      {stadium.club} · {stadium.league}. Liga
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {stadium.city} · {formatNumber(stadium.capacity)} Plätze
                      {distInfo ? ` · ${distInfo.isEstimated ? 'ca. ' : ''}${formatKm(distInfo.km)}` : ''}
                      {isFavorite ? ' · Heim' : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Schließen"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Action bar */}
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onAddVisit(stadium.id)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-sky-400 py-2.5 text-[13px] font-bold text-[#05120e] active:scale-95"
                >
                  <Plus className="h-4 w-4" /> Besuch eintragen
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(stadium.id)}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1 active:scale-90 ${
                    isWishlisted
                      ? 'bg-amber-400/20 text-amber-300 ring-amber-300/45'
                      : 'bg-white/[0.06] text-slate-300 ring-white/10'
                  }`}
                  aria-label="Wunschliste"
                  title="Wunschliste"
                >
                  <Star className={`h-4.5 w-4.5 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenCard(stadium)}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1 active:scale-90 ${
                    tier === 'fcm-legend'
                      ? 'bg-sky-500/25 text-sky-200 ring-sky-300/50'
                      : 'bg-white/[0.06] text-slate-200 ring-white/10'
                  }`}
                  aria-label="Sammelkarte öffnen"
                  title="Sammelkarte"
                >
                  <Sparkles className="h-4.5 w-4.5" />
                </button>

                {stadium.isFCM && stadiumVisits.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShow3D((v) => !v)}
                    className={`flex h-10 items-center gap-1 rounded-2xl px-2.5 text-[11px] font-bold ring-1 active:scale-90 ${
                      show3D
                        ? 'bg-sky-500 text-white ring-sky-300'
                        : 'bg-sky-500/18 text-sky-200 ring-sky-300/35'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" /> 3D
                  </button>
                )}
              </div>

              {/* Interactive 3D Avnet Arena view for FCM (unlocked after first visit) */}
              {stadium.isFCM && stadiumVisits.length > 0 && show3D && (
                <div className="mt-4 overflow-hidden rounded-2xl bg-[#071326] p-3 ring-1 ring-sky-400/25">
                  <FCMStadium3D size={210} interactive autoRotate />
                  <p className="mt-1 text-center text-[11px] text-sky-200/75">
                    Wischen, um die Avnet Arena zu drehen
                  </p>
                </div>
              )}

              {/* Visits section */}
              <div className="mt-4 pb-2">
                {stadiumVisits.length === 0 ? (
                  <div className="rounded-2xl bg-white/[0.04] p-4 text-center ring-1 ring-white/[0.06]">
                    <p className="text-[13px] font-semibold text-slate-200">
                      Hier warst du noch nicht
                    </p>
                    <p className="mt-1 text-[11.5px] text-slate-400">
                      {stadium.fact}
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                        Deine Besuche ({stadiumVisits.length})
                      </p>
                      {stadiumVisits.length > 1 && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={visitIndex <= 0}
                            onClick={() => setVisitIndex((i) => Math.max(0, i - 1))}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.07] text-white disabled:opacity-30"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <span className="tabular px-1.5 text-[11px] font-semibold text-slate-300">
                            {visitIndex + 1} / {stadiumVisits.length}
                          </span>
                          <button
                            type="button"
                            disabled={visitIndex >= stadiumVisits.length - 1}
                            onClick={() =>
                              setVisitIndex((i) => Math.min(stadiumVisits.length - 1, i + 1))
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.07] text-white disabled:opacity-30"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {activeVisit && (
                      <motion.div
                        key={activeVisit.id}
                        initial={{ opacity: 0.4, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="rounded-2xl bg-white/[0.05] p-3.5 ring-1 ring-white/[0.08]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                                activeVisit.type === 'away'
                                  ? 'bg-sky-400/18 text-sky-300'
                                  : 'bg-emerald-400/18 text-emerald-300'
                              }`}
                            >
                              {activeVisit.type === 'away' ? (
                                <Bus className="h-3 w-3" />
                              ) : (
                                <MapPin className="h-3 w-3" />
                              )}
                              {activeVisit.type === 'away' ? 'Auswärtsfahrt' : 'Besuch'}
                            </span>
                            <span className="tabular text-[12px] font-semibold text-slate-300">
                              {formatDateDE(activeVisit.date)}
                            </span>
                          </div>

                          {formatScore(activeVisit) && (
                            <span className="tabular inline-flex items-center gap-1.5 rounded-xl bg-black/45 px-2.5 py-1 text-[13px] font-black text-white ring-1 ring-white/10">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{
                                  backgroundColor:
                                    getMatchOutcomeColor(activeVisit) ?? '#94a3b8',
                                }}
                              />
                              {formatScore(activeVisit)}
                            </span>
                          )}
                        </div>

                        {activeVisit.opponent && (
                          <p className="mt-2 text-[13px] font-bold text-white">
                            {activeVisit.opponent}
                          </p>
                        )}

                        {activeVisit.tags.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {activeVisit.tags.map((t) => (
                              <span
                                key={t}
                                className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-slate-300"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}

                        {activeVisit.notes && (
                          <p className="mt-2 text-[12.5px] leading-relaxed text-slate-300">
                            {activeVisit.notes}
                          </p>
                        )}

                        {photos.length > 0 && (
                          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
                            {photos.map((p) => (
                              <img
                                key={p.id}
                                src={p.dataUrl}
                                alt="Besuchsfoto"
                                className="h-28 w-36 shrink-0 rounded-xl object-cover ring-1 ring-white/15"
                              />
                            ))}
                          </div>
                        )}

                        <div className="mt-3 flex items-center justify-end gap-2 border-t border-white/[0.07] pt-2.5">
                          <button
                            type="button"
                            onClick={() => onEditVisit(activeVisit)}
                            className="inline-flex items-center gap-1 rounded-xl bg-white/[0.07] px-3 py-1.5 text-[11.5px] font-semibold text-slate-200"
                          >
                            <Edit3 className="h-3.5 w-3.5" /> Bearbeiten
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteVisit(activeVisit.id);
                              setVisitIndex(0);
                            }}
                            className="inline-flex items-center gap-1 rounded-xl bg-rose-500/12 px-3 py-1.5 text-[11.5px] font-semibold text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Löschen
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
