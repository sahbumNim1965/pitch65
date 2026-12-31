import { useEffect, useMemo, useState } from 'react';
import { STADIUM_BY_ID, STADIUMS } from '../data/stadiums';
import { useApp } from '../context/AppContext';
import { GermanyMap } from '../components/GermanyMap';
import { StadiumSheet } from '../components/StadiumSheet';
import type { Stadium, VisitRecord } from '../types';

export type MapFilter = 'mine' | 'visited' | 'away' | 'wishlist' | 'all' | 1 | 2 | 3;

interface MapViewProps {
  onAddVisitForStadium: (stadiumId: string) => void;
  onEditVisit: (visit: VisitRecord) => void;
  onOpenCard: (stadium: Stadium) => void;
  filterOverride?: MapFilter | null;
  onClearFilterOverride?: () => void;
}

const FILTERS: Array<{ id: MapFilter; label: string }> = [
  { id: 'mine', label: 'Meine' },
  { id: 'visited', label: 'Besucht' },
  { id: 'away', label: 'Auswärts' },
  { id: 'wishlist', label: 'Wunschliste' },
  { id: 'all', label: 'Alle (56)' },
  { id: 1, label: '1. Liga' },
  { id: 2, label: '2. Liga' },
  { id: 3, label: '3. Liga' },
];

export function MapView({
  onAddVisitForStadium,
  onEditVisit,
  onOpenCard,
  filterOverride = null,
  onClearFilterOverride,
}: MapViewProps) {
  const { settings, visitsByStadium, focusStadiumId, setFocusStadiumId } = useApp();
  const [filter, setFilter] = useState<MapFilter>('mine');
  const [selectedStadium, setSelectedStadium] = useState<Stadium | null>(null);

  useEffect(() => {
    if (filterOverride) {
      setFilter(filterOverride);
      onClearFilterOverride?.();
    }
  }, [filterOverride, onClearFilterOverride]);

  useEffect(() => {
    if (focusStadiumId && STADIUM_BY_ID[focusStadiumId]) {
      setSelectedStadium(STADIUM_BY_ID[focusStadiumId]);
      setFocusStadiumId(null);
    }
  }, [focusStadiumId, setFocusStadiumId]);

  const filteredStadiums = useMemo(() => {
    const wishSet = new Set(settings.wishlistIds);
    return STADIUMS.filter((s) => {
      const vList = visitsByStadium.get(s.id) ?? [];
      switch (filter) {
        case 'mine':
          return (
            vList.length > 0 ||
            wishSet.has(s.id) ||
            s.id === settings.favoriteClubId
          );
        case 'visited':
          return vList.length > 0;
        case 'away':
          return vList.some((v) => v.type === 'away');
        case 'wishlist':
          return wishSet.has(s.id);
        case 1:
        case 2:
        case 3:
          return s.league === filter;
        default:
          return true;
      }
    });
  }, [filter, visitsByStadium, settings.wishlistIds, settings.favoriteClubId]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Top overlay header + filter pills */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-20 mx-auto max-w-[520px] px-4"
        style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 12px)' }}
      >
        <div className="pointer-events-auto mb-2.5 flex items-center justify-between">
          <div>
            <h1 className="text-[20px] font-black tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              Deutschland-Karte
            </h1>
            <p className="text-[11px] font-medium text-slate-300/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
              Pin tippen · Zoomen mit zwei Fingern
            </p>
          </div>
          <span className="glass-pill tabular rounded-full px-3 py-1 text-[11.5px] font-bold text-emerald-300">
            {filteredStadiums.length} Stadien
          </span>
        </div>

        <div className="no-scrollbar pointer-events-auto flex gap-1.5 overflow-x-auto pb-1">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={String(f.id)}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition active:scale-95 ${
                  active
                    ? 'bg-emerald-400 text-[#05120e] shadow-[0_4px_14px_rgba(52,211,153,0.35)]'
                    : 'glass-pill text-slate-200'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen drawn Germany map */}
      <div className="h-full w-full pt-[92px] pb-[78px]">
        <GermanyMap
          stadiums={filteredStadiums}
          visitsByStadium={visitsByStadium}
          favoriteClubId={settings.favoriteClubId}
          wishlistIds={settings.wishlistIds}
          homeCity={settings.homeCity}
          selectedStadiumId={selectedStadium?.id}
          onSelectStadium={setSelectedStadium}
        />
      </div>

      {/* Helpful floating pill when the personal map is still empty */}
      {filter === 'mine' && filteredStadiums.length === 0 && (
        <div
          className="fixed inset-x-0 z-10 flex justify-center px-4"
          style={{ bottom: 'calc(max(env(safe-area-inset-bottom, 0px), 12px) + 114px)' }}
        >
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="glass-pill rounded-full px-4 py-2 text-[12px] font-semibold text-slate-200 active:scale-95"
          >
            Noch leer · <span className="text-emerald-300">Alle 56 anzeigen</span>
          </button>
        </div>
      )}

      {/* Subtle compact legend */}
      <div
        className="pointer-events-none fixed left-4 z-10 flex items-center gap-3 rounded-full bg-black/50 px-3 py-1.5 text-[10px] font-semibold text-slate-300 ring-1 ring-white/10 backdrop-blur-md"
        style={{ bottom: 'calc(max(env(safe-area-inset-bottom, 0px), 12px) + 76px)' }}
      >
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-white ring-1 ring-emerald-400" /> Besucht
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-300" /> Wunsch
        </span>
        {(visitsByStadium.get('fcm')?.length ?? 0) > 0 && (
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-sky-400" /> 3D
          </span>
        )}
      </div>

      <StadiumSheet
        stadium={selectedStadium}
        onClose={() => setSelectedStadium(null)}
        onAddVisit={(id) => {
          setSelectedStadium(null);
          onAddVisitForStadium(id);
        }}
        onEditVisit={(visit) => {
          setSelectedStadium(null);
          onEditVisit(visit);
        }}
        onOpenCard={(st) => {
          setSelectedStadium(null);
          onOpenCard(st);
        }}
      />
    </div>
  );
}
