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

const MIN_SCALE = 0.85;
const MAX_SCALE = 4.2;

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
  const containerRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;

  // Track active touch/mouse pointers accurately (fixes jumping on 2->1 finger transition!)
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStateRef = useRef<{
    baseScale: number;
    baseTx: number;
    baseTy: number;
    startMidX: number;
    startMidY: number;
    startDist: number;
  } | null>(null);
  const panStateRef = useRef<{
    startX: number;
    startY: number;
    baseTx: number;
    baseTy: number;
  } | null>(null);
  const lastTapRef = useRef<number>(0);

  const clampView = (scale: number, tx: number, ty: number) => {
    const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));
    const el = containerRef.current;
    const w = el?.clientWidth || 380;
    const h = el?.clientHeight || 520;
    const maxPanX = Math.max(80, ((s - 0.7) * w) / 2);
    const maxPanY = Math.max(90, ((s - 0.7) * h) / 2);
    return {
      scale: s,
      tx: Math.max(-maxPanX, Math.min(maxPanX, tx)),
      ty: Math.max(-maxPanY, Math.min(maxPanY, ty)),
    };
  };

  const reanchorGesture = () => {
    const pts = Array.from(pointersRef.current.values());
    const cur = viewRef.current;
    if (pts.length >= 2) {
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      pinchStateRef.current = {
        baseScale: cur.scale,
        baseTx: cur.tx,
        baseTy: cur.ty,
        startMidX: (pts[0].x + pts[1].x) / 2,
        startMidY: (pts[0].y + pts[1].y) / 2,
        startDist: dist,
      };
      panStateRef.current = null;
    } else if (pts.length === 1) {
      pinchStateRef.current = null;
      panStateRef.current = {
        startX: pts[0].x,
        startY: pts[0].y,
        baseTx: cur.tx,
        baseTy: cur.ty,
      };
    } else {
      pinchStateRef.current = null;
      panStateRef.current = null;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mini) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    reanchorGesture();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mini || !pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(pointersRef.current.values());

    if (pts.length >= 2 && pinchStateRef.current) {
      const ps = pinchStateRef.current;
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, ps.baseScale * (dist / ps.startDist)));

      // Zoom smoothly around the exact midpoint between both fingers
      const rect = containerRef.current?.getBoundingClientRect();
      const centerX = rect ? rect.left + rect.width / 2 : 0;
      const centerY = rect ? rect.top + rect.height / 2 : 0;
      const relMidX = ps.startMidX - centerX;
      const relMidY = ps.startMidY - centerY;
      const scaleRatio = nextScale / ps.baseScale;

      const nextTx = relMidX - (relMidX - ps.baseTx) * scaleRatio + (midX - ps.startMidX);
      const nextTy = relMidY - (relMidY - ps.baseTy) * scaleRatio + (midY - ps.startMidY);
      setView(clampView(nextScale, nextTx, nextTy));
    } else if (pts.length === 1 && panStateRef.current) {
      const pan = panStateRef.current;
      const nextTx = pan.baseTx + (pts[0].x - pan.startX);
      const nextTy = pan.baseTy + (pts[0].y - pan.startY);
      setView(clampView(viewRef.current.scale, nextTx, nextTy));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    // Double-tap shortcut to zoom in / reset
    if (!mini && pointersRef.current.size === 0) {
      const now = Date.now();
      if (now - lastTapRef.current < 260 && e.target === containerRef.current) {
        setView((prev) =>
          prev.scale > 1.25 ? { scale: 1, tx: 0, ty: 0 } : clampView(2.1, prev.tx, prev.ty)
        );
      }
      lastTapRef.current = now;
    }
    reanchorGesture();
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (mini) return;
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.88 : 1.14;
    setView((prev) => clampView(prev.scale * factor, prev.tx, prev.ty));
  };

  const zoomStep = (multiplier: number) => {
    setView((prev) => {
      const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, prev.scale * multiplier));
      const ratio = nextScale / prev.scale;
      return clampView(nextScale, prev.tx * ratio, prev.ty * ratio);
    });
  };

  const resetView = () => setView({ scale: 1, tx: 0, ty: 0 });

  const pins: PinItem[] = useMemo(() => {
    const wishSet = new Set(wishlistIds);
    const coordCount = new Map<string, number>();

    return stadiums.map((stadium) => {
      const p = projectLatLng(stadium.lat, stadium.lng);
      const key = `${stadium.lat.toFixed(2)},${stadium.lng.toFixed(2)}`;
      const idx = coordCount.get(key) ?? 0;
      coordCount.set(key, idx + 1);
      const offsetAngle = idx * 2.1;
      const offsetRadius = idx === 0 ? 0 : 12;

      const list = visitsByStadium.get(stadium.id) ?? [];
      return {
        stadium,
        x: p.x + Math.cos(offsetAngle) * offsetRadius,
        y: p.y + Math.sin(offsetAngle) * offsetRadius,
        visited: list.length > 0,
        hasAway: list.some((v) => v.type === 'away'),
        isFavorite: stadium.id === favoriteClubId,
        isWishlisted: wishSet.has(stadium.id),
        visitCount: list.length,
      };
    });
  }, [stadiums, visitsByStadium, favoriteClubId, wishlistIds]);

  const homePoint = homeCity ? projectLatLng(homeCity.lat, homeCity.lng) : null;
  const pinScale = mini ? 1 : 1 / Math.pow(view.scale, 0.55);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className={`map-grid-bg relative h-full w-full overflow-hidden select-none ${
        mini ? 'pointer-events-none' : 'touch-none'
      }`}
    >
      {/* No CSS transition during gestures -> zero lag or rubber-band jump! */}
      <div
        className="flex h-full w-full items-center justify-center will-change-transform"
        style={{
          transform: `translate3d(${view.tx}px, ${view.ty}px, 0) scale(${view.scale})`,
          transformOrigin: 'center center',
        }}
      >
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="h-full w-full max-w-[680px] overflow-visible"
          role="img"
          aria-label="Gezeichnete Karte von Deutschland mit Stadien"
        >
          <defs>
            <linearGradient id="de-fill" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#1c241f" />
              <stop offset="55%" stopColor="#161d19" />
              <stop offset="100%" stopColor="#111714" />
            </linearGradient>
            <filter id="de-shadow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#000000" floodOpacity="0.65" />
            </filter>
          </defs>

          {/* Subtle cartographic lines */}
          <g opacity="0.12">
            {[160, 300, 440].map((x) => (
              <line key={`v-${x}`} x1={x} y1={0} x2={x} y2={MAP_HEIGHT} stroke="#f2efe9" strokeWidth="0.7" strokeDasharray="3 7" />
            ))}
            {[180, 340, 500, 660].map((y) => (
              <line key={`h-${y}`} x1={0} y1={y} x2={MAP_WIDTH} y2={y} stroke="#f2efe9" strokeWidth="0.7" strokeDasharray="3 7" />
            ))}
          </g>

          {/* Germany 16 Bundesländer (warm architectural floodlight map) */}
          <g filter="url(#de-shadow)">
            {GERMANY_STATES.map((state) => (
              <path
                key={state.name}
                d={state.d}
                fill="url(#de-fill)"
                stroke="rgba(242,239,233,0.2)"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Subtle rivers in muted slate-blue */}
          <g pointerEvents="none" opacity="0.45">
            {GERMANY_RIVERS.map((river) => (
              <path
                key={river.name}
                d={river.d}
                fill="none"
                stroke="#6b93a8"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Travel connection arcs from home city */}
          {homePoint && (
            <g pointerEvents="none">
              {pins
                .filter((p) => p.visited && Math.hypot(p.x - homePoint.x, p.y - homePoint.y) > 8)
                .map((p) => {
                  const mx = (homePoint.x + p.x) / 2;
                  const my =
                    (homePoint.y + p.y) / 2 -
                    Math.min(48, Math.hypot(p.x - homePoint.x, p.y - homePoint.y) * 0.16);
                  return (
                    <path
                      key={`arc-${p.stadium.id}`}
                      d={`M${homePoint.x},${homePoint.y} Q${mx},${my} ${p.x},${p.y}`}
                      fill="none"
                      stroke={p.hasAway ? '#eab308' : '#22a055'}
                      strokeWidth={mini ? '1.3' : '1.4'}
                      strokeOpacity={mini ? 0.55 : 0.45}
                      strokeDasharray={p.hasAway ? '4 4' : undefined}
                    />
                  );
                })}
            </g>
          )}

          {/* Home city dot */}
          {homePoint && (
            <g transform={`translate(${homePoint.x}, ${homePoint.y})`} pointerEvents="none">
              <circle r="6.5" fill="rgba(234,179,8,0.22)" />
              <circle r="3" fill="#eab308" stroke="#0d110f" strokeWidth="1" />
            </g>
          )}

          {/* Stadium Pins */}
          {[...pins]
            .sort((a, b) => {
              const rank = (p: PinItem) =>
                p.stadium.isFCM && p.isFavorite && p.visited
                  ? 5
                  : p.stadium.id === selectedStadiumId
                  ? 4
                  : p.isFavorite
                  ? 3
                  : p.isWishlisted
                  ? 2.5
                  : p.visited
                  ? 2
                  : 1;
              return rank(a) - rank(b);
            })
            .map((pin) => {
              const [primary, secondary] = pin.stadium.colors;
              const isSelected = pin.stadium.id === selectedStadiumId;

              // 3D miniature Avnet Arena ONLY shown when:
              // 1) FCM is the user's selected Lieblingsverein
              // 2) User has logged at least 1 real visit in Magdeburg!
              if (pin.stadium.isFCM && pin.isFavorite && pin.visited) {
                const s = (mini ? 0.85 : isSelected ? 1.28 : 1.08) * pinScale;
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
                    <ellipse cx="0" cy="8" rx="26" ry="13" fill="rgba(0,0,0,0.55)" />
                    <ellipse cx="0" cy="6" rx="25" ry="13" fill="none" stroke="#7dd3fc" strokeWidth="1.5" strokeOpacity="0.85" />
                    {/* Detailed isometric miniature Avnet Arena */}
                    <g transform="translate(-24, -24)">
                      <polygon points="4,24 24,13 44,24 24,35" fill="#1e272e" stroke="#64748b" strokeWidth="0.9" />
                      <polygon points="4,24 24,35 24,25 4,14" fill="#003a75" stroke="#0c2a4d" strokeWidth="0.6" />
                      <polygon points="24,35 44,24 44,14 24,25" fill="#0052a5" stroke="#0c2a4d" strokeWidth="0.6" />
                      <polygon points="4,24 24,35 24,32 4,21" fill="#e2e8f0" />
                      <polygon points="24,35 44,24 44,21 24,32" fill="#f8fafc" />
                      <polygon points="2,14 24,2 46,14 24,26" fill="#e5e7eb" stroke="#f8fafc" strokeWidth="0.9" />
                      <polygon points="10,14 24,6.5 38,14 24,21.5" fill="#004791" />
                      <polygon points="14,14 24,8.6 34,14 24,19.4" fill="#1d8a43" />
                      <line x1="19" y1="11.3" x2="29" y2="16.7" stroke="rgba(255,255,255,0.8)" strokeWidth="0.7" />
                    </g>
                    {!mini && (
                      <g transform="translate(0, 22)">
                        <rect
                          x="-18"
                          y="-7"
                          width="36"
                          height="14"
                          rx="4"
                          fill="#004791"
                          stroke="#f2efe9"
                          strokeWidth="1"
                        />
                        <text
                          textAnchor="middle"
                          dy="3.5"
                          fill="#ffffff"
                          fontSize="8.5"
                          fontWeight="800"
                          letterSpacing="1"
                        >
                          FCM
                        </text>
                      </g>
                    )}
                  </g>
                );
              }

              const r =
                (isSelected
                  ? 11.5
                  : pin.isFavorite
                  ? 10.5
                  : pin.visited
                  ? 8.8
                  : pin.isWishlisted
                  ? 8.6
                  : 6.4) * pinScale;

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
                  {pin.isWishlisted && !pin.visited && (
                    <circle
                      r={r * 1.35}
                      fill="none"
                      stroke="#eab308"
                      strokeWidth="1.6"
                      className="wishlist-ring"
                    />
                  )}

                  <circle
                    r={r}
                    fill={pin.visited || pin.isFavorite || isSelected ? primary : '#1b221e'}
                    stroke={
                      isSelected
                        ? '#eab308'
                        : pin.isWishlisted
                        ? '#eab308'
                        : pin.visited
                        ? '#f2efe9'
                        : primary
                    }
                    strokeWidth={(isSelected ? 2.6 : pin.visited ? 1.9 : 1.7) * pinScale}
                  />

                  {!pin.isFavorite && !pin.isWishlisted && (
                    <circle
                      r={r * 0.34}
                      fill={pin.visited ? secondary : primary}
                      opacity={pin.visited ? 0.95 : 0.85}
                    />
                  )}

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

                  {pin.isWishlisted && !pin.visited && !pin.isFavorite && (
                    <foreignObject
                      x={-r * 0.56}
                      y={-r * 0.56}
                      width={r * 1.12}
                      height={r * 1.12}
                      className="pointer-events-none"
                    >
                      <div className="flex h-full w-full items-center justify-center">
                        <Star className="h-full w-full fill-[#eab308] text-[#eab308]" />
                      </div>
                    </foreignObject>
                  )}

                  {!mini && (isSelected || view.scale >= 1.9) && (
                    <text
                      y={-r - 6 * pinScale}
                      textAnchor="middle"
                      fill="#f2efe9"
                      fontSize={9.5 * pinScale}
                      fontWeight="800"
                      style={{ textShadow: '0 2px 6px rgba(0,0,0,0.95)' }}
                    >
                      {pin.stadium.clubShort}
                    </text>
                  )}
                </g>
              );
            })}
        </svg>
      </div>

      {/* Smooth one-hand zoom controls (+ / - / Reset) */}
      {!mini && (
        <div
          className="absolute right-3.5 z-20 flex flex-col gap-1.5"
          style={{ bottom: 'calc(max(env(safe-area-inset-bottom, 0px), 12px) + 84px)' }}
        >
          <button
            type="button"
            onClick={() => zoomStep(1.35)}
            aria-label="Hineinzoomen"
            className="stadium-bar flex h-9 w-9 items-center justify-center rounded-xl text-[#f2efe9] active:scale-90"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => zoomStep(0.74)}
            aria-label="Herauszoomen"
            className="stadium-bar flex h-9 w-9 items-center justify-center rounded-xl text-[#f2efe9] active:scale-90"
          >
            <Minus className="h-4 w-4" />
          </button>
          {(view.scale !== 1 || Math.abs(view.tx) > 2 || Math.abs(view.ty) > 2) && (
            <button
              type="button"
              onClick={resetView}
              aria-label="Karte zurücksetzen"
              className="stadium-bar flex h-9 w-9 items-center justify-center rounded-xl text-[#eab308] active:scale-90"
            >
              <LocateFixed className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
