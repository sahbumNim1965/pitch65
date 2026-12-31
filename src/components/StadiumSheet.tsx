import { useEffect, useState } from 'react';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Plus,
  Star,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { OpenLigaMatch, PhotoRecord, Stadium, VisitRecord } from '../types';
import { useApp } from '../context/AppContext';
import { getDistanceToStadium } from '../services/distanceService';
import { fetchNextHomeMatchForStadium } from '../services/openLigaService';
import { getAwayInfo, getMapsSearchUrl } from '../data/awayInfo';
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

  const [sheetTab, setSheetTab] = useState<'info' | 'away'>('info');
  const [visitIndex, setVisitIndex] = useState(0);
  const [photos, setPhotos] = useState<PhotoRecord[]>([]);
  const [show3D, setShow3D] = useState(false);
  const [nextHomeMatch, setNextHomeMatch] = useState<OpenLigaMatch | null>(null);

  const stadiumVisits = stadium ? visitsByStadium.get(stadium.id) ?? [] : [];
  const activeVisit = stadiumVisits[visitIndex] ?? stadiumVisits[0];
  const isWishlisted = stadium ? settings.wishlistIds.includes(stadium.id) : false;
  const isFavorite = stadium ? settings.favoriteClubId === stadium.id : false;

  const canShow3D = Boolean(
    stadium &&
      stadiumVisits.length > 0 &&
      (!stadium.isFCM || isFavorite)
  );

  useEffect(() => {
    setSheetTab('info');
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
  const awayInfo = stadium ? getAwayInfo(stadium) : null;

  return (
    <AnimatePresence>
      {stadium && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/76"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="sheet-max-h pb-safe-sheet flex w-full max-w-[480px] flex-col border-t border-[#2c2c2c] bg-[#0a0a0a]"
          >
            <div className="h-[3px] w-full shrink-0" style={{ backgroundColor: stadium.colors[0] }} />

            <div className="shrink-0 px-4 pt-3 pb-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-[11px] font-bold tracking-[0.12em] text-[#888] uppercase">
                    {stadium.league === 3 ? '3. LIGA' : `${stadium.league}. BUNDESLIGA`} · {stadium.city} · {formatNumber(stadium.capacity)}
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
              <div className="mt-3.5 grid grid-cols-[1fr_auto_auto] gap-1.5">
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

              {/* Tabs: Übersicht | Gästeblock */}
              <div className="mt-3 grid grid-cols-2 border-b border-[#222]">
                <button
                  type="button"
                  onClick={() => setSheetTab('info')}
                  className={`font-display relative py-2 text-[12px] font-black tracking-[0.14em] uppercase ${
                    sheetTab === 'info' ? 'text-white' : 'text-[#666]'
                  }`}
                >
                  Übersicht
                  {sheetTab === 'info' && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-white" />}
                </button>
                <button
                  type="button"
                  onClick={() => setSheetTab('away')}
                  className={`font-display relative py-2 text-[12px] font-black tracking-[0.14em] uppercase ${
                    sheetTab === 'away' ? 'text-white' : 'text-[#666]'
                  }`}
                >
                  Gästeblock
                  {sheetTab === 'away' && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-white" />}
                </button>
              </div>
            </div>

            <div className="scroll-touch flex-1 overflow-y-auto px-4 pt-3 pb-3">
              {sheetTab === 'away' && awayInfo ? (
                <div className="divide-y divide-[#1e1e1e] border border-[#242424] bg-[#0e0e0e]">
                  <div className="px-3 py-2.5">
                    <p className="font-display text-[10px] font-bold tracking-[0.14em] text-[#777] uppercase">
                      Stadionöffnung
                    </p>
                    <p className="mt-0.5 text-[13.5px] font-bold text-white">{awayInfo.opening}</p>
                  </div>

                  <div className="px-3 py-2.5">
                    <p className="font-display text-[10px] font-bold tracking-[0.14em] text-[#777] uppercase">
                      Gästeparkplatz
                    </p>
                    <p className="mt-0.5 text-[13.5px] font-bold text-white">{awayInfo.parkingName}</p>
                    <p className="text-[12px] text-[#aaa]">{awayInfo.parkingAddress}</p>
                    <a
                      href={getMapsSearchUrl(awayInfo.parkingAddress)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-display mt-2 inline-flex items-center gap-1 border border-[#333] px-2.5 py-1 text-[11px] font-bold tracking-wider text-white uppercase active:bg-white active:text-black"
                    >
                      In Karten öffnen <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-[#1e1e1e]">
                    <div className="px-3 py-2.5">
                      <p className="font-display text-[9.5px] font-bold tracking-wider text-[#777] uppercase">
                        Parken
                      </p>
                      <p className="mt-0.5 text-[12px] font-bold text-white">{awayInfo.parkingFee}</p>
                    </div>
                    <div className="px-3 py-2.5">
                      <p className="font-display text-[9.5px] font-bold tracking-wider text-[#777] uppercase">
                        Stehplatz
                      </p>
                      <p className="mt-0.5 text-[12px] font-bold text-white">{awayInfo.standingPrice}</p>
                    </div>
                    <div className="px-3 py-2.5">
                      <p className="font-display text-[9.5px] font-bold tracking-wider text-[#777] uppercase">
                        Sitzplatz
                      </p>
                      <p className="mt-0.5 text-[12px] font-bold text-white">{awayInfo.seatingPrice}</p>
                    </div>
                  </div>

                  {awayInfo.note && (
                    <div className="px-3 py-2.5">
                      <p className="text-[12px] text-[#bbb]">{awayInfo.note}</p>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {canShow3D && (
                    <div className="mb-3">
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
                        {show3D ? '3D ausblenden' : '3D-Stadion öffnen'}
                      </button>

                      {show3D && (
                        <div className="mt-2 border border-[#222] bg-black">
                          <Stadium3DModel stadium={stadium} size={230} interactive autoRotate />
                        </div>
                      )}
                    </div>
                  )}

                  {isWishlisted && nextHomeMatch && (
                    <div className="mb-3 border border-[#333] bg-[#111] px-3 py-2.5">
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
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
