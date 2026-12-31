import { useEffect, useState } from 'react';
import {
  Box,
  Bus,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Home,
  MapPin,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { OpenLigaMatch, PhotoRecord, Stadium, VisitRecord } from '../types';
import { useApp } from '../context/AppContext';
import { getDistanceToStadium } from '../services/distanceService';
import { fetchNextHomeMatchForStadium } from '../services/openLigaService';
import {
  formatDateDE,
  formatDateWeekdayShort,
  formatKm,
  formatNumber,
  formatScore,
  getCardTier,
  getCompetitionLabel,
  getMatchOutcomeColor,
  getVisitTypeLabel,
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
  const [nextHomeMatch, setNextHomeMatch] = useState<OpenLigaMatch | null>(null);

  const stadiumVisits = stadium ? visitsByStadium.get(stadium.id) ?? [] : [];
  const activeVisit = stadiumVisits[visitIndex] ?? stadiumVisits[0];
  const isWishlisted = stadium ? settings.wishlistIds.includes(stadium.id) : false;
  const isFavorite = stadium ? settings.favoriteClubId === stadium.id : false;

  // 3D Avnet Arena ONLY unlocked for FCM fans after at least 1 visit!
  const canShowFCM3D = Boolean(stadium?.isFCM && isFavorite && stadiumVisits.length > 0);

  useEffect(() => {
    setVisitIndex(0);
    setShow3D(false);
    setNextHomeMatch(null);
  }, [stadium?.id]);

  // Fetch upcoming home match suggestion from OpenLigaDB for wishlist stadiums
  useEffect(() => {
    if (!stadium || !isWishlisted) return;
    let alive = true;
    fetchNextHomeMatchForStadium(stadium)
      .then((m) => {
        if (alive) setNextHomeMatch(m);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [stadium?.id, isWishlisted]);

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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/62 backdrop-blur-[2px]"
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
            className="stadium-card sheet-max-h pb-safe-sheet flex w-full max-w-[460px] flex-col rounded-t-[26px] pt-3"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" />

            <div className="scroll-touch overflow-y-auto px-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="font-display flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-[15px] font-black ring-1 ring-white/20"
                    style={{
                      background: `linear-gradient(135deg, ${stadium.colors[0]}, ${stadium.colors[1]})`,
                      color: stadium.accentText ?? '#ffffff',
                    }}
                  >
                    {stadium.clubShort}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display truncate text-[22px] leading-none font-black text-[#f2efe9] uppercase">
                      {stadium.name}
                    </h3>
                    <p className="mt-1 truncate text-[12.5px] text-[#c7cec9]">
                      {stadium.club} · {stadium.league}. Liga
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#9aa39d]">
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
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#242c27] text-[#f2efe9] ring-1 ring-white/10 active:scale-90"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Action bar */}
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onAddVisit(stadium.id)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#22a055] py-2.5 text-[13px] font-bold text-[#f2efe9] active:scale-95"
                >
                  <Plus className="h-4 w-4" /> Besuch eintragen
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(stadium.id)}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 active:scale-90 ${
                    isWishlisted
                      ? 'bg-[#eab308]/20 text-[#eab308] ring-[#eab308]/50'
                      : 'bg-[#f2efe9]/[0.06] text-[#c7cec9] ring-white/10'
                  }`}
                  aria-label="Wunschliste"
                >
                  <Star className={`h-4.5 w-4.5 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenCard(stadium)}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 active:scale-90 ${
                    tier === 'fcm-legend'
                      ? 'bg-sky-500/25 text-sky-200 ring-sky-300/50'
                      : 'bg-[#f2efe9]/[0.06] text-[#f2efe9] ring-white/10'
                  }`}
                  aria-label="Sammelkarte öffnen"
                >
                  <Sparkles className="h-4.5 w-4.5" />
                </button>

                {canShowFCM3D && (
                  <button
                    type="button"
                    onClick={() => setShow3D((v) => !v)}
                    className={`flex h-10 items-center gap-1 rounded-xl px-2.5 text-[11px] font-bold ring-1 active:scale-90 ${
                      show3D
                        ? 'bg-sky-500 text-white ring-sky-300'
                        : 'bg-sky-500/18 text-sky-200 ring-sky-300/35'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" /> 3D
                  </button>
                )}
              </div>

              {/* Next Home Match suggestion for wishlist stadiums */}
              {isWishlisted && nextHomeMatch && (
                <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-[#eab308]/12 px-3 py-2.5 ring-1 ring-[#eab308]/35">
                  <Calendar className="h-4 w-4 shrink-0 text-[#eab308]" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold tracking-wider text-[#eab308] uppercase">
                      Nächstes Heimspiel (Tipp)
                    </p>
                    <p className="truncate text-[12.5px] font-bold text-[#f2efe9]">
                      {formatDateWeekdayShort(nextHomeMatch.date)}
                      {nextHomeMatch.time ? ` · ${nextHomeMatch.time}` : ''} · vs.{' '}
                      {nextHomeMatch.awayTeamName}
                    </p>
                  </div>
                </div>
              )}

              {/* Interactive realistic 3D Avnet Arena (strictly FCM favorite + visited) */}
              {canShowFCM3D && show3D && (
                <div className="mt-4 overflow-hidden rounded-2xl bg-[#0b131e] p-3 ring-1 ring-sky-400/25">
                  <FCMStadium3D size={230} interactive autoRotate />
                  <p className="mt-1 text-center text-[11px] text-sky-200/80">
                    Ziehen zum Drehen & Kippen der Avnet Arena
                  </p>
                </div>
              )}

              {/* Visits */}
              <div className="mt-4 pb-2">
                {stadiumVisits.length === 0 ? (
                  <div className="rounded-xl bg-[#f2efe9]/[0.04] p-4 text-center ring-1 ring-white/[0.06]">
                    <p className="text-[13px] font-semibold text-[#f2efe9]">
                      Hier warst du noch nicht
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#9aa39d]">{stadium.fact}</p>
                  </div>
                ) : (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-[11px] font-bold tracking-wider text-[#9aa39d] uppercase">
                        Deine Besuche ({stadiumVisits.length})
                      </p>
                      {stadiumVisits.length > 1 && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={visitIndex <= 0}
                            onClick={() => setVisitIndex((i) => Math.max(0, i - 1))}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.08] text-white disabled:opacity-30"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <span className="tabular px-1.5 text-[11px] font-semibold text-[#c7cec9]">
                            {visitIndex + 1} / {stadiumVisits.length}
                          </span>
                          <button
                            type="button"
                            disabled={visitIndex >= stadiumVisits.length - 1}
                            onClick={() =>
                              setVisitIndex((i) => Math.min(stadiumVisits.length - 1, i + 1))
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.08] text-white disabled:opacity-30"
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
                        className="rounded-xl bg-[#f2efe9]/[0.05] p-3.5 ring-1 ring-white/[0.08]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                                activeVisit.type === 'away'
                                  ? 'bg-[#eab308]/20 text-[#fde047]'
                                  : activeVisit.type === 'home'
                                  ? 'bg-[#22a055]/25 text-[#4ade80]'
                                  : 'bg-[#f2efe9]/12 text-[#f2efe9]'
                              }`}
                            >
                              {activeVisit.type === 'away' ? (
                                <Bus className="h-3 w-3" />
                              ) : activeVisit.type === 'home' ? (
                                <Home className="h-3 w-3" />
                              ) : (
                                <MapPin className="h-3 w-3" />
                              )}
                              {getVisitTypeLabel(activeVisit.type)}
                            </span>
                            {activeVisit.competition && activeVisit.competition !== 'other' && (
                              <span className="rounded bg-black/40 px-2 py-0.5 text-[10px] font-bold text-[#c7cec9]">
                                {getCompetitionLabel(activeVisit.competition)}
                              </span>
                            )}
                            <span className="tabular text-[12px] font-semibold text-[#c7cec9]">
                              {formatDateDE(activeVisit.date)}
                            </span>
                          </div>

                          {formatScore(activeVisit) && (
                            <span className="font-display tabular inline-flex items-center gap-1.5 rounded-lg bg-black/45 px-2.5 py-0.5 text-[17px] font-black text-white ring-1 ring-white/10">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{
                                  backgroundColor:
                                    getMatchOutcomeColor(activeVisit) ?? '#a8a29e',
                                }}
                              />
                              {formatScore(activeVisit)}
                            </span>
                          )}
                        </div>

                        {activeVisit.opponent && (
                          <p className="mt-2 text-[13px] font-bold text-[#f2efe9]">
                            {activeVisit.opponent}
                          </p>
                        )}

                        {activeVisit.tags.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {activeVisit.tags.map((t) => (
                              <span
                                key={t}
                                className="rounded bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-[#c7cec9]"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}

                        {activeVisit.notes && (
                          <p className="mt-2 text-[12.5px] leading-relaxed text-[#c7cec9]">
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
                            className="inline-flex items-center gap-1 rounded-lg bg-white/[0.08] px-3 py-1.5 text-[11.5px] font-semibold text-[#f2efe9]"
                          >
                            <Edit3 className="h-3.5 w-3.5" /> Bearbeiten
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteVisit(activeVisit.id);
                              setVisitIndex(0);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/14 px-3 py-1.5 text-[11.5px] font-semibold text-rose-300"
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
