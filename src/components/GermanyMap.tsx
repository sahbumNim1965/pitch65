import { useMemo, useRef, useState } from 'react';
import { Home, LocateFixed, Minus, Plus, Star } from 'lucide-react';
import {
  GERMANY_RIVERS,
  GERMANY_STATES,
  MAP_HEIGHT,
  MAP_WIDTH,
  projectLatLng,
} from '../data/germanyMap';
import type { HomeCity, Stadium, VisitRecord } from '../types';
import { getStadiumArchitecture } from './Stadium3DModel';

interface GermanyMapProps {
  stadiums: Stadium[];
  visitsByStadium: Map<string, VisitRecord[]>;
  favoriteClubId: string | null;
  wishlistIds: string[];
  homeCity: HomeCity | null;
  selectedStadiumId?: string | null;
  onSelectStadium?: (stadium: Stadium) => void;
  mini?: boolean;
}

interface PinItem {
  stadium: Stadium;
  x: number;
  y: number;
  visited: boolean;
  hasAway: boolean;
  isFavorite: boolean;
  isWishlisted: boolean;
  visitCount: number;
}

interface ViewBoxState {
  cx: number;
  cy: number;
  scale: number;
}

const MIN_SCALE = 0.85;
const MAX_SCALE = 6.5;

/**
 * True SVG viewBox vector zoom map!
 * NEVER uses CSS transform: scale() so zooming up to 6.5× stays 100 % razor-sharp on iOS Safari!
 */
export function GermanyMap({
  stadiums,
  visitsByStadium,
  favoriteClubId,
  wishlistIds,
  homeCity,
  selectedStadiumId,
  onSelectStadium,
  mini = false,
}: GermanyMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [view, setView] = useState<ViewBoxState>({
    cx: MAP_WIDTH / 2,
    cy: MAP_HEIGHT / 2,
    scale: 1,
  });
  const viewRef = useRef(view);
  viewRef.current = view;

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{
    baseScale: number;
    baseCx: number;
    baseCy: number;
    startMidX: number;
    startMidY: number;
    startDist: number;
  } | null>(null);
  const panRef = useRef<{
    startX: number;
    startY: number;
    baseCx: number;
    baseCy: number;
  } | null>(null);
  const lastTapRef = useRef<number>(0);

  const clampView = (cx: number, cy: number, scale: number): ViewBoxState => {
    const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));
    const padX = MAP_WIDTH * 0.45;
    const padY = MAP_HEIGHT * 0.45;
    return {
      cx: Math.max(-padX + MAP_WIDTH / 2, Math.min(MAP_WIDTH / 2 + padX, cx)),
      cy: Math.max(-padY + MAP_HEIGHT / 2, Math.min(MAP_HEIGHT / 2 + padY, cy)),
      scale: s,
    };
  };

  // Convert screen pixel delta to SVG coordinate units cleanly
  const pxToSvgUnits = (scale: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    const vbW = MAP_WIDTH / scale;
    const vbH = MAP_HEIGHT / scale;
    if (!rect || rect.width === 0 || rect.height === 0) return vbW / 380;
    return Math.max(vbW / rect.width, vbH / rect.height);
  };

  const reanchor = () => {
    const pts = Array.from(pointersRef.current.values());
    const cur = viewRef.current;
    if (pts.length >= 2) {
      pinchRef.current = {
        baseScale: cur.scale,
        baseCx: cur.cx,
        baseCy: cur.cy,
        startMidX: (pts[0].x + pts[1].x) / 2,
        startMidY: (pts[0].y + pts[1].y) / 2,
        startDist: Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)),
      };
      panRef.current = null;
    } else if (pts.length === 1) {
      pinchRef.current = null;
      panRef.current = {
        startX: pts[0].x,
        startY: pts[0].y,
        baseCx: cur.cx,
        baseCy: cur.cy,
      };
    } else {
      pinchRef.current = null;
      panRef.current = null;
    }
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (mini) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    reanchor();
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (mini || !pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(pointersRef.current.values());

    if (pts.length >= 2 && pinchRef.current) {
      const p = pinchRef.current;
      const dist = Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, p.baseScale * (dist / p.startDist)));
      const units = pxToSvgUnits(nextScale);
      const nextCx = p.baseCx - (midX - p.startMidX) * units;
      const nextCy = p.baseCy - (midY - p.startMidY) * units;
      setView(clampView(nextCx, nextCy, nextScale));
    } else if (pts.length === 1 && panRef.current) {
      const pan = panRef.current;
      const units = pxToSvgUnits(viewRef.current.scale);
      const nextCx = pan.baseCx - (pts[0].x - pan.startX) * units;
      const nextCy = pan.baseCy - (pts[0].y - pan.startY) * units;
      setView(clampView(nextCx, nextCy, viewRef.current.scale));
    }
  };

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (!mini && pointersRef.current.size === 0) {
      const now = Date.now();
      if (now - lastTapRef.current < 260 && e.target === svgRef.current) {
        setView((prev) =>
          prev.scale > 1.4
            ? { cx: MAP_WIDTH / 2, cy: MAP_HEIGHT / 2, scale: 1 }
            : clampView(prev.cx, prev.cy, 2.4)
        );
      }
      lastTapRef.current = now;
    }
    reanchor();
  };

  const onWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    if (mini) return;
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.86 : 1.16;
    setView((prev) => clampView(prev.cx, prev.cy, prev.scale * factor));
  };

  const zoomStep = (mult: number) =>
    setView((prev) => clampView(prev.cx, prev.cy, prev.scale * mult));

  const resetView = () => setView({ cx: MAP_WIDTH / 2, cy: MAP_HEIGHT / 2, scale: 1 });

  const vbW = MAP_WIDTH / view.scale;
  const vbH = MAP_HEIGHT / view.scale;
  const vbX = view.cx - vbW / 2;
  const vbY = view.cy - vbH / 2;

  const pins: PinItem[] = useMemo(() => {
    const wishSet = new Set(wishlistIds);
    const coordCount = new Map<string, number>();

    return stadiums.map((stadium) => {
      const p = projectLatLng(stadium.lat, stadium.lng);
      const key = `${stadium.lat.toFixed(2)},${stadium.lng.toFixed(2)}`;
      const idx = coordCount.get(key) ?? 0;
      coordCount.set(key, idx + 1);
      const angle = idx * 2.1;
      const rad = idx === 0 ? 0 : 12;

      const list = visitsByStadium.get(stadium.id) ?? [];
      return {
        stadium,
        x: p.x + Math.cos(angle) * rad,
        y: p.y + Math.sin(angle) * rad,
        visited: list.length > 0,
        hasAway: list.some((v) => v.type === 'away'),
        isFavorite: stadium.id === favoriteClubId,
        isWishlisted: wishSet.has(stadium.id),
        visitCount: list.length,
      };
    });
  }, [stadiums, visitsByStadium, favoriteClubId, wishlistIds]);

  const homePoint = homeCity ? projectLatLng(homeCity.lat, homeCity.lng) : null;
  const pinScale = mini ? 1 : 1 / Math.pow(view.scale, 0.58);

  return (
    <div className="map-canvas-bg relative h-full w-full overflow-hidden select-none">
      <svg
        ref={svgRef}
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        className={`h-full w-full ${mini ? 'pointer-events-none' : 'touch-none'}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Stadionkarte"
      >
        {/* Pure minimalist monochrome Germany states */}
        <g>
          {GERMANY_STATES.map((state) => (
            <path
              key={state.name}
              d={state.d}
              fill="#121212"
              stroke="#343434"
              strokeWidth={1.1 * pinScale}
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Subtle rivers */}
        <g pointerEvents="none">
          {GERMANY_RIVERS.map((river) => (
            <path
              key={river.name}
              d={river.d}
              fill="none"
              stroke="#2a2a2a"
              strokeWidth={1.3 * pinScale}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Crisp white/club connection lines from Wohnort */}
        {homePoint && (
          <g pointerEvents="none">
            {pins
              .filter((p) => p.visited && Math.hypot(p.x - homePoint.x, p.y - homePoint.y) > 8)
              .map((p) => {
                const mx = (homePoint.x + p.x) / 2;
                const my =
                  (homePoint.y + p.y) / 2 -
                  Math.min(46, Math.hypot(p.x - homePoint.x, p.y - homePoint.y) * 0.16);
                return (
                  <path
                    key={`arc-${p.stadium.id}`}
                    d={`M${homePoint.x},${homePoint.y} Q${mx},${my} ${p.x},${p.y}`}
                    fill="none"
                    stroke={p.stadium.colors[0]}
                    strokeWidth={1.2 * pinScale}
                    strokeOpacity={0.55}
                    strokeDasharray={p.hasAway ? `${4 * pinScale} ${4 * pinScale}` : undefined}
                  />
                );
              })}
          </g>
        )}

        {/* Home city dot */}
        {homePoint && (
          <g transform={`translate(${homePoint.x}, ${homePoint.y})`} pointerEvents="none">
            <circle r={5 * pinScale} fill="rgba(255,255,255,0.22)" />
            <circle r={2.5 * pinScale} fill="#ffffff" stroke="#000000" strokeWidth={0.8 * pinScale} />
          </g>
        )}

        {/* Render Pins / Isometric 3D Stadium Miniatures */}
        {[...pins]
          .sort((a, b) => {
            const rank = (p: PinItem) =>
              p.stadium.isFCM && p.isFavorite && p.visited
                ? 5
                : p.stadium.id === selectedStadiumId
                ? 4
                : p.isFavorite
                ? 3
                : p.visited
                ? 2.2
                : p.isWishlisted
                ? 2
                : 1;
            return rank(a) - rank(b);
          })
          .map((pin) => {
            const [primary, secondary] = pin.stadium.colors;
            const isSelected = pin.stadium.id === selectedStadiumId;
            const arch = getStadiumArchitecture(pin.stadium);

            // Visited stadiums appear as crisp isometric 3D stadium miniatures in club colors!
            // (And FCM shows its signature custom miniature with "FCM" label ONLY when FCM is favorite + visited)
            if (pin.visited) {
              const showFcmHero = pin.stadium.isFCM && pin.isFavorite;
              const s = (mini ? 0.72 : showFcmHero ? 1.16 : isSelected ? 1.12 : 0.88) * pinScale;

              return (
                <g
                  key={pin.stadium.id}
                  transform={`translate(${pin.x}, ${pin.y}) scale(${s})`}
                  className={mini ? '' : 'cursor-pointer'}
                  onClick={(e) => {
                    if (mini) return;
                    e.stopPropagation();
                    onSelectStadium?.(pin.stadium);
                  }}
                >
                  <ellipse cx="0" cy="6" rx="22" ry="11" fill="rgba(0,0,0,0.65)" />
                  {arch === 'oval' ? (
                    <g transform="translate(0, -2)">
                      <ellipse cx="0" cy="5" rx="20" ry="11" fill={primary} stroke="#ffffff" strokeWidth="1" />
                      <ellipse cx="0" cy="2" rx="19" ry="10" fill="#e5e7eb" stroke="#000" strokeWidth="0.6" />
                      <ellipse cx="0" cy="2" rx="11" ry="5.5" fill="#1a7a3e" stroke={secondary} strokeWidth="1.2" />
                    </g>
                  ) : (
                    <g transform="translate(-22, -22)">
                      <polygon points="4,22 22,12 40,22 22,32" fill="#141414" stroke={showFcmHero ? '#ffffff' : '#525252'} strokeWidth="0.9" />
                      <polygon points="4,22 22,32 22,23 4,13" fill={primary} stroke="#000" strokeWidth="0.6" />
                      <polygon points="22,32 40,22 40,13 22,23" fill={primary} opacity="0.82" stroke="#000" strokeWidth="0.6" />
                      <polygon points="4,22 22,32 22,29 4,19" fill={secondary} opacity="0.85" />
                      <polygon points="22,32 40,22 40,19 22,29" fill={secondary} opacity="0.92" />
                      <polygon points="2,13 22,2 42,13 22,24" fill="#e5e5e5" stroke="#ffffff" strokeWidth="0.8" />
                      <polygon points="10,13 22,6.5 34,13 22,19.5" fill={primary} />
                      <polygon points="14,13 22,8.5 30,13 22,17.5" fill="#1d8543" />
                      {arch === 'classic' && (
                        <>
                          <line x1="4" y1="12" x2="2" y2="2" stroke="#fff" strokeWidth="1.2" />
                          <line x1="40" y1="12" x2="42" y2="2" stroke="#fff" strokeWidth="1.2" />
                        </>
                      )}
                    </g>
                  )}

                  {!mini && (showFcmHero || isSelected || view.scale >= 1.8) && (
                    <g transform={`translate(0, ${showFcmHero ? 20 : 17})`}>
                      <rect
                        x="-17"
                        y="-6.5"
                        width="34"
                        height="13"
                        fill={showFcmHero ? '#004791' : '#000000'}
                        stroke="#ffffff"
                        strokeWidth="0.9"
                      />
                      <text
                        textAnchor="middle"
                        dy="3.3"
                        fill="#ffffff"
                        fontSize="8"
                        fontWeight="800"
                        letterSpacing="0.8"
                      >
                        {showFcmHero ? 'FCM' : pin.stadium.clubShort}
                      </text>
                    </g>
                  )}
                </g>
              );
            }

            // Unvisited / Favorite / Wishlist pins
            const r = (isSelected ? 10.5 : pin.isFavorite ? 9.5 : pin.isWishlisted ? 8 : 5.8) * pinScale;

            return (
              <g
                key={pin.stadium.id}
                transform={`translate(${pin.x}, ${pin.y})`}
                className={mini ? '' : 'cursor-pointer'}
                onClick={(e) => {
                  if (mini) return;
                  e.stopPropagation();
                  onSelectStadium?.(pin.stadium);
                }}
              >
                {pin.isWishlisted && (
                  <circle
                    r={r * 1.4}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={1.3 * pinScale}
                    className="wishlist-ring"
                  />
                )}
                <circle
                  r={r}
                  fill={pin.isFavorite || isSelected ? primary : '#0c0c0c'}
                  stroke={isSelected ? '#ffffff' : pin.isWishlisted ? '#ffffff' : primary}
                  strokeWidth={(isSelected ? 2.2 : 1.5) * pinScale}
                />
                {pin.isFavorite && (
                  <foreignObject
                    x={-r * 0.56}
                    y={-r * 0.56}
                    width={r * 1.12}
                    height={r * 1.12}
                    className="pointer-events-none"
                  >
                    <div className="flex h-full w-full items-center justify-center">
                      <Home className="h-full w-full text-white" strokeWidth={2.5} />
                    </div>
                  </foreignObject>
                )}
                {pin.isWishlisted && !pin.isFavorite && (
                  <foreignObject
                    x={-r * 0.56}
                    y={-r * 0.56}
                    width={r * 1.12}
                    height={r * 1.12}
                    className="pointer-events-none"
                  >
                    <div className="flex h-full w-full items-center justify-center">
                      <Star className="h-full w-full fill-white text-white" />
                    </div>
                  </foreignObject>
                )}
                {!mini && (isSelected || view.scale >= 2.1) && (
                  <text
                    y={-r - 5 * pinScale}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={9 * pinScale}
                    fontWeight="800"
                  >
                    {pin.stadium.clubShort}
                  </text>
                )}
              </g>
            );
          })}
      </svg>

      {/* Sharp monochrome zoom controls */}
      {!mini && (
        <div
          className="absolute right-3 z-20 flex flex-col border border-[#2c2c2c] bg-black"
          style={{ bottom: 'calc(max(env(safe-area-inset-bottom, 0px), 8px) + 74px)' }}
        >
          <button
            type="button"
            onClick={() => zoomStep(1.4)}
            aria-label="Hineinzoomen"
            className="flex h-9 w-9 items-center justify-center border-b border-[#242424] text-white active:bg-white active:text-black"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => zoomStep(0.72)}
            aria-label="Herauszoomen"
            className="flex h-9 w-9 items-center justify-center text-white active:bg-white active:text-black"
          >
            <Minus className="h-4 w-4" />
          </button>
          {(view.scale !== 1 ||
            Math.abs(view.cx - MAP_WIDTH / 2) > 4 ||
            Math.abs(view.cy - MAP_HEIGHT / 2) > 4) && (
            <button
              type="button"
              onClick={resetView}
              aria-label="Zurücksetzen"
              className="flex h-9 w-9 items-center justify-center border-t border-[#242424] text-white active:bg-white active:text-black"
            >
              <LocateFixed className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
