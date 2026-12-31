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

  const showFcmLegend =
    settings.favoriteClubId === 'fcm' && (visitsByStadium.get('fcm')?.length ?? 0) > 0;

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-20 mx-auto max-w-[520px] px-4"
        style={{ paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 16px) + 6px)' }}
      >
        <div className="pointer-events-auto mb-2.5 flex items-center justify-between">
          <div>
            <h1 className="font-display text-[26px] leading-none font-black tracking-wide text-[#f2efe9] uppercase">
              Deutschland-Karte
            </h1>
            <p className="mt-0.5 text-[11px] font-medium text-[#9aa39d]">
              Pin tippen · Zwei Finger oder + / − zoomen
            </p>
          </div>
          <span className="stadium-bar tabular rounded-lg px-2.5 py-1 text-[11.5px] font-bold text-[#eab308]">
            {filteredStadiums.length}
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
                className={`shrink-0 rounded-lg px-3 py-1.5 text-[11.5px] font-bold transition active:scale-95 ${
                  active
                    ? 'bg-[#eab308] text-[#111412]'
                    : 'stadium-bar text-[#d2d7d3]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-full w-full pt-[98px] pb-[78px]">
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

      {filter === 'mine' && filteredStadiums.length === 0 && (
        <div
          className="fixed inset-x-0 z-10 flex justify-center px-4"
          style={{ bottom: 'calc(max(env(safe-area-inset-bottom, 0px), 12px) + 120px)' }}
        >
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="stadium-bar rounded-full px-4 py-2 text-[12px] font-bold text-[#f2efe9] active:scale-95"
          >
            Noch leer · <span className="text-[#eab308]">Alle 56 anzeigen</span>
          </button>
        </div>
      )}

      <div
        className="pointer-events-none fixed left-4 z-10 flex items-center gap-3 rounded-lg bg-[#141a16]/90 px-3 py-1.5 text-[10px] font-bold text-[#c7cec9] ring-1 ring-white/10"
        style={{ bottom: 'calc(max(env(safe-area-inset-bottom, 0px), 12px) + 80px)' }}
      >
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#f2efe9] ring-1 ring-[#22a055]" /> Besucht
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#eab308]" /> Wunsch
        </span>
        {showFcmLegend && (
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#0066cc]" /> FCM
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
