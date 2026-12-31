import { useEffect, useState } from 'react';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Plus,
  Star,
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
  getCompetitionLabel,
  getMatchOutcomeColor,
  getVisitTypeLabel,
} from '../utils/format';
import { Stadium3DModel } from './Stadium3DModel';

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

  // All visited stadiums unlock their modular 3D model!
  // FCM stays exclusive to FCM fans (favorite + visited).
  const canShow3D = Boolean(
    stadium &&
      stadiumVisits.length > 0 &&
      (!stadium.isFCM || isFavorite)
  );

  useEffect(() => {
    setVisitIndex(0);
    setShow3D(false);
    setNextHomeMatch(null);
  }, [stadium?.id]);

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

  return (
    <AnimatePresence>
      {stadium && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/72"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="sheet-max-h pb-safe-sheet flex w-full max-w-[480px] flex-col border-t border-[#2c2c2c] bg-[#0a0a0a]"
          >
            {/* Club color accent top rule */}
            <div className="h-[3px] w-full shrink-0" style={{ backgroundColor: stadium.colors[0] }} />

            <div className="scroll-touch overflow-y-auto px-4 pt-3 pb-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-[11px] font-bold tracking-[0.14em] text-[#888] uppercase">
                    {stadium.league}. LIGA · {stadium.city} · {formatNumber(stadium.capacity)}
                    {distInfo ? ` · ${distInfo.isEstimated ? '~' : ''}${formatKm(distInfo.km)}` : ''}
                  </p>
                  <h3 className="font-display mt-0.5 truncate text-[26px] leading-none font-black text-white uppercase">
                    {stadium.name}
                  </h3>
                  <p className="mt-1 text-[12.5px] font-semibold text-[#aaa]">
                    {stadium.club}
                    {isFavorite ? ' · HEIM' : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Schließen"
                  className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#2c2c2c] text-white active:bg-white active:text-black"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Action buttons */}
              <div className="mt-4 grid grid-cols-[1fr_auto_auto] gap-1.5">
                <button
                  type="button"
                  onClick={() => onAddVisit(stadium.id)}
                  className="font-display flex items-center justify-center gap-1.5 bg-white py-2.5 text-[14px] font-black tracking-[0.1em] text-black uppercase active:bg-[#d4d4d4]"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.8} /> Eintragen
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(stadium.id)}
                  aria-label="Wunschliste"
                  className={`flex h-10 w-10 items-center justify-center border ${
                    isWishlisted ? 'border-white bg-white text-black' : 'border-[#333] text-white'
                  }`}
                >
                  <Star className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenCard(stadium)}
                  className="font-display border border-[#333] px-3 text-[12px] font-black tracking-[0.1em] text-white uppercase active:bg-white active:text-black"
                >
                  Karte
                </button>
              </div>

              {/* 3D Stadium model toggle for every visited stadium */}
              {canShow3D && (
                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={() => setShow3D((v) => !v)}
                    className={`font-display flex w-full items-center justify-center gap-1.5 border py-2 text-[12px] font-bold tracking-[0.14em] uppercase ${
                      show3D
                        ? 'border-white bg-white text-black'
                        : 'border-[#2c2c2c] bg-[#111] text-white'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" />
                    {show3D ? '3D-Modell ausblenden' : '3D-Stadion öffnen'}
                  </button>

                  {show3D && (
                    <div className="mt-2 border border-[#222] bg-black">
                      <Stadium3DModel stadium={stadium} size={230} interactive autoRotate />
                    </div>
                  )}
                </div>
              )}

              {/* Wishlist next home match */}
              {isWishlisted && nextHomeMatch && (
                <div className="mt-3 border border-[#333] bg-[#111] px-3 py-2.5">
                  <p className="font-display text-[10px] font-bold tracking-[0.16em] text-[#999] uppercase">
                    Nächstes Heimspiel
                  </p>
                  <p className="mt-0.5 text-[13px] font-bold text-white">
                    {formatDateWeekdayShort(nextHomeMatch.date)}
                    {nextHomeMatch.time ? ` · ${nextHomeMatch.time}` : ''} · vs.{' '}
                    {nextHomeMatch.awayTeamName}
                  </p>
                </div>
              )}

              {/* Visits */}
              <div className="mt-4">
                {stadiumVisits.length > 0 && (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="font-display text-[12px] font-bold tracking-[0.14em] text-[#888] uppercase">
                        Besuche ({stadiumVisits.length})
                      </p>
                      {stadiumVisits.length > 1 && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={visitIndex <= 0}
                            onClick={() => setVisitIndex((i) => Math.max(0, i - 1))}
                            className="flex h-7 w-7 items-center justify-center border border-[#333] text-white disabled:opacity-30"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <span className="tabular px-1.5 text-[11px] font-bold text-[#aaa]">
                            {visitIndex + 1}/{stadiumVisits.length}
                          </span>
                          <button
                            type="button"
                            disabled={visitIndex >= stadiumVisits.length - 1}
                            onClick={() =>
                              setVisitIndex((i) => Math.min(stadiumVisits.length - 1, i + 1))
                            }
                            className="flex h-7 w-7 items-center justify-center border border-[#333] text-white disabled:opacity-30"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {activeVisit && (
                      <div className="border border-[#242424] bg-[#101010] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-display text-[12px] font-bold tracking-[0.1em] text-[#999] uppercase">
                            {formatDateDE(activeVisit.date)} · {getVisitTypeLabel(activeVisit.type)}
                            {activeVisit.competition && activeVisit.competition !== 'other'
                              ? ` · ${getCompetitionLabel(activeVisit.competition)}`
                              : ''}
                          </p>
                          {formatScore(activeVisit) && (
                            <span className="font-display tabular inline-flex items-center gap-1.5 border border-[#333] bg-black px-2 py-0.5 text-[18px] font-black text-white">
                              <span
                                className="h-1.5 w-1.5"
                                style={{
                                  backgroundColor:
                                    getMatchOutcomeColor(activeVisit) ?? '#888',
                                }}
                              />
                              {formatScore(activeVisit)}
                            </span>
                          )}
                        </div>

                        {activeVisit.opponent && (
                          <p className="mt-1.5 text-[13.5px] font-bold text-white">
                            {activeVisit.opponent}
                          </p>
                        )}
                        {activeVisit.notes && (
                          <p className="mt-1.5 text-[12.5px] text-[#bbb]">{activeVisit.notes}</p>
                        )}
                        {photos.length > 0 && (
                          <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto">
                            {photos.map((p) => (
                              <img
                                key={p.id}
                                src={p.dataUrl}
                                alt=""
                                className="h-24 w-32 shrink-0 object-cover"
                              />
                            ))}
                          </div>
                        )}
                        <div className="mt-3 flex justify-end gap-2 border-t border-[#222] pt-2">
                          <button
                            type="button"
                            onClick={() => onEditVisit(activeVisit)}
                            className="border border-[#333] px-3 py-1 text-[11px] font-bold text-white uppercase"
                          >
                            Bearbeiten
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteVisit(activeVisit.id);
                              setVisitIndex(0);
                            }}
                            className="border border-[#444] px-3 py-1 text-[11px] font-bold text-red-400 uppercase"
                          >
                            Löschen
                          </button>
                        </div>
                      </div>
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
