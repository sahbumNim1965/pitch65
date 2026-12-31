import { useMemo, useRef, useState } from 'react';
import { Home, LocateFixed, Star } from 'lucide-react';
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
  /** Compact non-interactive preview card used on Home screen */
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
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const gestureRef = useRef<{
    startDist: number;
    startScale: number;
    startTx: number;
    startTy: number;
    startCx: number;
    startCy: number;
    moved: boolean;
  } | null>(null);

  const pins: PinItem[] = useMemo(() => {
    const wishSet = new Set(wishlistIds);
    // Group overlapping stadiums (e.g. same venue: Hannover/Havelse, Aspach/VfB II) with tiny visual offset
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

  // Draw subtle travel arcs from home city to visited stadiums
  const homePoint = homeCity ? projectLatLng(homeCity.lat, homeCity.lng) : null;

  const clampTranslate = (scale: number, tx: number, ty: number) => {
    const maxPanX = (scale - 1) * 260 + 110;
    const maxPanY = (scale - 1) * 340 + 130;
    return {
      tx: Math.max(-maxPanX, Math.min(maxPanX, tx)),
      ty: Math.max(-maxPanY, Math.min(maxPanY, ty)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mini) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(pointersRef.current.values());
    if (pts.length === 1) {
      gestureRef.current = {
        startDist: 0,
        startScale: view.scale,
        startTx: view.tx,
        startTy: view.ty,
        startCx: pts[0].x,
        startCy: pts[0].y,
        moved: false,
      };
    } else if (pts.length === 2) {
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      gestureRef.current = {
        startDist: dist,
        startScale: view.scale,
        startTx: view.tx,
        startTy: view.ty,
        startCx: (pts[0].x + pts[1].x) / 2,
        startCy: (pts[0].y + pts[1].y) / 2,
        moved: true,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mini || !pointersRef.current.has(e.pointerId) || !gestureRef.current) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(pointersRef.current.values());
    const g = gestureRef.current;

    if (pts.length === 1) {
      const dx = pts[0].x - g.startCx;
      const dy = pts[0].y - g.startCy;
      if (Math.hypot(dx, dy) > 4) g.moved = true;
      const clamped = clampTranslate(g.startScale, g.startTx + dx, g.startTy + dy);
      setView({ scale: g.startScale, tx: clamped.tx, ty: clamped.ty });
    } else if (pts.length >= 2 && g.startDist > 0) {
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const nextScale = Math.max(0.85, Math.min(4.2, g.startScale * (dist / g.startDist)));
      const cx = (pts[0].x + pts[1].x) / 2;
      const cy = (pts[0].y + pts[1].y) / 2;
      const clamped = clampTranslate(nextScale, g.startTx + (cx - g.startCx), g.startTy + (cy - g.startCy));
      setView({ scale: nextScale, tx: clamped.tx, ty: clamped.ty });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size === 0) {
      gestureRef.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (mini) return;
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.9 : 1.12;
    setView((prev) => {
      const scale = Math.max(0.85, Math.min(4.2, prev.scale * factor));
      const clamped = clampTranslate(scale, prev.tx, prev.ty);
      return { scale, tx: clamped.tx, ty: clamped.ty };
    });
  };

  const resetView = () => setView({ scale: 1, tx: 0, ty: 0 });

  // Inverse pin scale so markers stay crisp when zooming in!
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
      {/* Transformed vector canvas */}
      <div
        className="flex h-full w-full items-center justify-center transition-transform duration-75 ease-out"
        style={{
          transform: `translate(${view.tx}px, ${view.ty}px) scale(${view.scale})`,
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
              <stop offset="0%" stopColor="#121b2c" />
              <stop offset="55%" stopColor="#0f1726" />
              <stop offset="100%" stopColor="#0b111d" />
            </linearGradient>
            <filter id="de-shadow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#000000" floodOpacity="0.65" />
            </filter>
            <filter id="pin-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle latitude / longitude cartographic grid lines */}
          <g opacity="0.16">
            {[160, 300, 440].map((x) => (
              <line key={`v-${x}`} x1={x} y1={0} x2={x} y2={MAP_HEIGHT} stroke="#64748b" strokeWidth="0.7" strokeDasharray="3 6" />
            ))}
            {[180, 340, 500, 660].map((y) => (
              <line key={`h-${y}`} x1={0} y1={y} x2={MAP_WIDTH} y2={y} stroke="#64748b" strokeWidth="0.7" strokeDasharray="3 6" />
            ))}
          </g>

          {/* Germany silhouette + 16 Bundesländer (drawn architectural style) */}
          <g filter="url(#de-shadow)">
            {GERMANY_STATES.map((state) => (
              <path
                key={state.name}
                d={state.d}
                fill="url(#de-fill)"
                stroke="rgba(148,163,184,0.22)"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Outer contour highlight for crisp drawn look */}
          <g pointerEvents="none" opacity="0.32">
            {GERMANY_STATES.map((state) => (
              <path
                key={`ol-${state.name}`}
                d={state.d}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="0.35"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Subtle stylized rivers */}
          <g pointerEvents="none" opacity="0.45">
            {GERMANY_RIVERS.map((river) => (
              <path
                key={river.name}
                d={river.d}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="0.42"
              />
            ))}
          </g>

          {/* Travel connection arcs from home city to visited stadiums */}
          {homePoint && (
            <g pointerEvents="none">
              {pins
                .filter((p) => p.visited && Math.hypot(p.x - homePoint.x, p.y - homePoint.y) > 8)
                .map((p) => {
                  const mx = (homePoint.x + p.x) / 2;
                  const my = (homePoint.y + p.y) / 2 - Math.min(48, Math.hypot(p.x - homePoint.x, p.y - homePoint.y) * 0.16);
                  return (
                    <path
                      key={`arc-${p.stadium.id}`}
                      d={`M${homePoint.x},${homePoint.y} Q${mx},${my} ${p.x},${p.y}`}
                      fill="none"
                      stroke={p.hasAway ? '#34d399' : '#38bdf8'}
                      strokeWidth={mini ? '1.3' : '1.4'}
                      strokeOpacity={mini ? 0.5 : 0.38}
                      strokeDasharray={p.hasAway ? '4 4' : undefined}
                    />
                  );
                })}
            </g>
          )}

          {/* Home city tiny pulse dot */}
          {homePoint && (
            <g transform={`translate(${homePoint.x}, ${homePoint.y})`} pointerEvents="none">
              <circle r="7" fill="rgba(52,211,153,0.18)" />
              <circle r="3" fill="#34d399" stroke="#07090e" strokeWidth="1" />
            </g>
          )}

          {/* Render regular stadium pins first, then visited, then favorite, then FCM 3D on top */}
          {[...pins]
            .sort((a, b) => {
              const rank = (p: PinItem) =>
                p.stadium.isFCM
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

              // Custom miniature isometric 3D stadium icon for 1. FC Magdeburg
              // ONLY shown after the user has logged at least one real visit there!
              if (pin.stadium.isFCM && pin.visited) {
                const s = (mini ? 0.85 : isSelected ? 1.25 : 1.05) * pinScale;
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
                    {/* Glowing ring underneath */}
                    <ellipse
                      cx="0"
                      cy="6"
                      rx="26"
                      ry="14"
                      fill="rgba(0,112,209,0.28)"
                      filter="url(#pin-glow)"
                    />
                    {pin.visited && (
                      <ellipse
                        cx="0"
                        cy="6"
                        rx="24"
                        ry="13"
                        fill="none"
                        stroke="#7dd3fc"
                        strokeWidth="1.6"
                        strokeOpacity="0.9"
                      />
                    )}
                    {/* Miniature isometric 3D Avnet Arena SVG (crisp at every zoom!) */}
                    <g transform="translate(-22, -22)">
                      {/* Base slab */}
                      <polygon points="4,22 22,12 40,22 22,32" fill="#0b1629" stroke="#38bdf8" strokeWidth="1" />
                      {/* Outer blue walls (left & right isometric faces) */}
                      <polygon points="4,22 22,32 22,23 4,13" fill="#004691" stroke="#0c2a4d" strokeWidth="0.6" />
                      <polygon points="22,32 40,22 40,13 22,23" fill="#0066cc" stroke="#0c2a4d" strokeWidth="0.6" />
                      {/* White lower stripe */}
                      <polygon points="4,22 22,32 22,29 4,19" fill="#e2e8f0" opacity="0.85" />
                      <polygon points="22,32 40,22 40,19 22,29" fill="#f8fafc" opacity="0.9" />
                      {/* Roof deck */}
                      <polygon points="2,13 22,2 42,13 22,24" fill="#e2e8f0" stroke="#ffffff" strokeWidth="0.9" />
                      {/* Blue inner fascia */}
                      <polygon points="10,13 22,6.5 34,13 22,19.5" fill="#0052a5" />
                      {/* Green pitch inside */}
                      <polygon points="13,13 22,8.3 31,13 22,17.7" fill="#22a14a" />
                      <line x1="17.5" y1="10.7" x2="26.5" y2="15.3" stroke="rgba(255,255,255,0.75)" strokeWidth="0.6" />
                      {/* Floodlight dots */}
                      <circle cx="4" cy="12" r="1.6" fill="#e0f2fe" />
                      <circle cx="40" cy="12" r="1.6" fill="#e0f2fe" />
                      <circle cx="22" cy="2" r="1.6" fill="#e0f2fe" />
                    </g>
                    {!mini && (
                      <g transform="translate(0, 22)">
                        <rect
                          x="-24"
                          y="-7"
                          width="48"
                          height="14"
                          rx="7"
                          fill="#004691"
                          stroke="#7dd3fc"
                          strokeWidth="1"
                        />
                        <text
                          textAnchor="middle"
                          dy="3.5"
                          fill="#ffffff"
                          fontSize="8.5"
                          fontWeight="800"
                          letterSpacing="0.8"
                        >
                          FCM 3D
                        </text>
                      </g>
                    )}
                  </g>
                );
              }

              const r = (isSelected ? 11.5 : pin.isFavorite ? 10.5 : pin.visited ? 8.8 : pin.isWishlisted ? 8.5 : 6.4) * pinScale;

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
                  {/* Wishlist pulse ring */}
                  {pin.isWishlisted && !pin.visited && (
                    <circle
                      r={r * 1.35}
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="1.6"
                      className="wishlist-ring"
                    />
                  )}

                  {/* Selected / favorite glow ring */}
                  {(isSelected || pin.isFavorite) && (
                    <circle
                      r={r * 1.65}
                      fill={isSelected ? '#34d399' : primary}
                      opacity={isSelected ? 0.28 : 0.24}
                      filter="url(#pin-glow)"
                    />
                  )}

                  {/* Main stadium pin dot */}
                  <circle
                    r={r}
                    fill={pin.visited || pin.isFavorite || isSelected ? primary : '#1e293b'}
                    stroke={
                      isSelected
                        ? '#34d399'
                        : pin.isWishlisted
                        ? '#fbbf24'
                        : pin.visited
                        ? '#ffffff'
                        : primary
                    }
                    strokeWidth={(isSelected ? 2.6 : pin.visited ? 1.9 : 1.7) * pinScale}
                  />

                  {/* Secondary club color center dot */}
                  {!pin.isFavorite && !pin.isWishlisted && (
                    <circle
                      r={r * 0.36}
                      fill={pin.visited ? secondary : primary}
                      opacity={pin.visited ? 0.95 : 0.85}
                    />
                  )}

                  {/* Favorite house marker */}
                  {pin.isFavorite && (
                    <foreignObject
                      x={-r * 0.58}
                      y={-r * 0.58}
                      width={r * 1.16}
                      height={r * 1.16}
                      className="pointer-events-none"
                    >
                      <div className="flex h-full w-full items-center justify-center">
                        <Home className="h-full w-full text-white" strokeWidth={2.6} />
                      </div>
                    </foreignObject>
                  )}

                  {/* Wishlist star marker */}
                  {pin.isWishlisted && !pin.visited && !pin.isFavorite && (
                    <foreignObject
                      x={-r * 0.58}
                      y={-r * 0.58}
                      width={r * 1.16}
                      height={r * 1.16}
                      className="pointer-events-none"
                    >
                      <div className="flex h-full w-full items-center justify-center">
                        <Star className="h-full w-full fill-amber-300 text-amber-300" />
                      </div>
                    </foreignObject>
                  )}

                  {/* Label when zoomed in or selected */}
                  {!mini && (isSelected || view.scale >= 1.9) && (
                    <text
                      y={-r - 6 * pinScale}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize={9.5 * pinScale}
                      fontWeight="700"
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

      {/* Reset zoom button (interactive mode only, shown when zoomed/panned) */}
      {!mini && (view.scale !== 1 || view.tx !== 0 || view.ty !== 0) && (
        <button
          type="button"
          onClick={resetView}
          className="glass-pill absolute right-4 bottom-[106px] z-20 flex h-10 w-10 items-center justify-center rounded-full text-slate-200 active:scale-90"
          aria-label="Karte zurücksetzen"
        >
          <LocateFixed className="h-4.5 w-4.5" />
        </button>
      )}
    </div>
  );
}
