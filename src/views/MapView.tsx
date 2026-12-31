import { useEffect, useMemo, useState } from 'react';
import { STADIUM_BY_ID, STADIUMS } from '../data/stadiums';
import { useApp } from '../context/AppContext';
import { GermanyMap } from '../components/GermanyMap';
import { StadiumSheet } from '../components/StadiumSheet';
import type { Stadium, VisitRecord } from '../types';

export type MapFilter = 'mine' | 'visited' | 'away' | 'dfb' | 'wishlist' | 'all' | 1 | 2 | 3;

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
  { id: 'dfb', label: 'DFB-Pokal' },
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
        case 'dfb':
          return vList.some((v) => v.competition === 'dfb' || v.tags.includes('Pokal'));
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
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-black">
      {/* Crisp monochrome header + DFB-Pokal filter */}
      <div className="pt-safe rule-b shrink-0 bg-black px-4 pb-2.5">
        <div className="mb-2 flex items-center justify-between">
          <h1 className="font-display text-[26px] leading-none font-black tracking-[0.04em] text-white uppercase">
            Stadionkarte
          </h1>
          <span className="font-display tabular border border-[#2c2c2c] px-2 py-0.5 text-[13px] font-black text-white">
            {filteredStadiums.length}
          </span>
        </div>

        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={String(f.id)}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`font-display shrink-0 border px-2.5 py-1 text-[11.5px] font-bold tracking-[0.08em] uppercase ${
                  active
                    ? 'border-white bg-white text-black'
                    : 'border-[#262626] bg-black text-[#999]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Full razor-sharp vector zoom canvas */}
      <div className="relative flex-1 pb-[62px]">
        <GermanyMap
          stadiums={filteredStadiums}
          visitsByStadium={visitsByStadium}
          favoriteClubId={settings.favoriteClubId}
          wishlistIds={settings.wishlistIds}
          homeCity={settings.homeCity}
          selectedStadiumId={selectedStadium?.id}
          onSelectStadium={setSelectedStadium}
        />

        {filter === 'mine' && filteredStadiums.length === 0 && (
          <div
            className="fixed inset-x-0 z-10 flex justify-center px-4"
            style={{ bottom: 'calc(max(env(safe-area-inset-bottom, 0px), 8px) + 90px)' }}
          >
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="font-display border border-white bg-black px-4 py-2 text-[12px] font-bold tracking-[0.12em] text-white uppercase"
            >
              Alle 56 anzeigen
            </button>
          </div>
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
