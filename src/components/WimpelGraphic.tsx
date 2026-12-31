import type { WimpelDefinition } from '../types';

interface WimpelGraphicProps {
  definition: WimpelDefinition;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
}

type PennantShape = 'triangle' | 'shield' | 'swallowtail' | 'banner';

function getShape(def: WimpelDefinition): PennantShape {
  if (def.rarity === 'legendary') return 'banner';
  let h = 0;
  for (let i = 0; i < def.id.length; i++) h += def.id.charCodeAt(i);
  const shapes: PennantShape[] = ['shield', 'triangle', 'swallowtail'];
  return shapes[h % shapes.length];
}

function getPattern(def: WimpelDefinition): number {
  let h = 0;
  for (let i = 0; i < def.id.length; i++) h += def.id.charCodeAt(i) * (i + 2);
  return h % 4;
}

function shapePath(shape: PennantShape, inset = 0): string {
  const l = 16 + inset;
  const r = 104 - inset;
  const t = 26 + inset;
  switch (shape) {
    case 'triangle':
      // Classic sharp triangular football pennant
      return `M ${l} ${t} L ${r} ${t} L 60 ${149 - inset} Z`;
    case 'swallowtail':
      // Authentic notched swallowtail pennant
      return `M ${l} ${t} L ${r} ${t} L ${r} ${138 - inset} L 60 ${114 - inset * 0.4} L ${l} ${138 - inset} Z`;
    case 'banner':
      // Grand wide curved-bottom collector pennant (Legendary!)
      return `M ${l - 3} ${t} L ${r + 3} ${t} L ${r + 3} ${108 - inset} Q 85 ${126 - inset} 60 ${152 - inset} Q 35 ${126 - inset} ${l - 3} ${108 - inset} Z`;
    case 'shield':
    default:
      // Classic rounded-shoulder German club pennant
      return `M ${l} ${t} L ${r} ${t} L ${r} ${102 - inset} Q ${r} ${122 - inset} 60 ${148 - inset} Q ${l} ${122 - inset} ${l} ${102 - inset} Z`;
  }
}

/**
 * Multi-shape, stitched, real-cloth football pennant hanging from a brass nail
 * with twisted cord, wood rod, individual bottom fringe strands & authentic drape shadows!
 */
export function WimpelGraphic({
  definition,
  unlocked,
  size = 'md',
  animate = true,
}: WimpelGraphicProps) {
  const [bodyColor, accentColor, trimColor] = definition.colors;
  const shape = getShape(definition);
  const patternIdx = getPattern(definition);
  const isLegendary = definition.rarity === 'legendary';

  const dims =
    size === 'lg'
      ? { w: 204, h: 270, mainSize: 15.5, subSize: 8.2 }
      : size === 'sm'
      ? { w: 68, h: 92, mainSize: 7.5, subSize: 4.8 }
      : { w: 106, h: 146, mainSize: 10.5, subSize: 6.2 };

  const uid = `wp3-${definition.id}-${size}`;
  const clipId = `${uid}-clip`;
  const outerD = shapePath(shape, 0);
  const innerD = shapePath(shape, 4);
  const stitchD = shapePath(shape, 7.5);
  const gold = isLegendary ? '#eab308' : trimColor;

  const words = definition.title.toUpperCase().split(' ');
  const line1 = words[0] ?? '';
  const line2 = words.slice(1).join(' ');

  // Multi-strand fringe points for bottom tip / edges
  const fringePositions =
    shape === 'swallowtail'
      ? [20, 26, 32, 88, 94, 100]
      : [52, 56, 60, 64, 68];

  return (
    <div
      className={`relative flex flex-col items-center select-none ${
        unlocked && animate ? 'wimpel-sway' : ''
      }`}
      style={{
        width: dims.w,
        animationDelay: unlocked ? `${(definition.id.length % 5) * 0.45}s` : undefined,
      }}
    >
      <svg width={dims.w} height={dims.h} viewBox="0 0 120 170" className="overflow-visible">
        <defs>
          <clipPath id={clipId}>
            <path d={innerD} />
          </clipPath>
          <linearGradient id={`${uid}-base`} x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor={bodyColor} />
            <stop offset="100%" stopColor={accentColor} />
          </linearGradient>
          <pattern id={`${uid}-twill`} width="2.5" height="2.5" patternUnits="userSpaceOnUse">
            <path d="M0 2.5L2.5 0" stroke="rgba(255,255,255,0.09)" strokeWidth="0.6" />
            <path d="M0 0L2.5 2.5" stroke="rgba(0,0,0,0.12)" strokeWidth="0.5" />
          </pattern>
          {/* Realistic vertical fabric fold lighting */}
          <linearGradient id={`${uid}-fold`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(0,0,0,0.44)" />
            <stop offset="18%" stopColor="rgba(255,255,255,0.18)" />
            <stop offset="36%" stopColor="rgba(0,0,0,0.12)" />
            <stop offset="56%" stopColor="rgba(255,255,255,0.16)" />
            <stop offset="78%" stopColor="rgba(0,0,0,0.1)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.48)" />
          </linearGradient>
          <linearGradient id={`${uid}-brass`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="48%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>
          <linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6b4f3a" />
            <stop offset="50%" stopColor="#4a3425" />
            <stop offset="100%" stopColor="#261911" />
          </linearGradient>
          <filter id={`${uid}-shadow`} x="-30%" y="-8%" width="160%" height="135%">
            <feDropShadow dx="4" dy="11" stdDeviation="6.5" floodColor="#000000" floodOpacity="0.88" />
          </filter>
        </defs>

        {/* Brass wall nail */}
        <circle cx="60" cy="6" r="3.6" fill={`url(#${uid}-brass)`} stroke="#fef9c3" strokeOpacity={unlocked ? 0.55 : 0.16} strokeWidth="0.7" />

        {!unlocked ? (
          <g opacity="0.32">
            <path d={outerD} fill="rgba(0,0,0,0.28)" stroke="#b5aba0" strokeWidth="1.2" strokeDasharray="3.5 3.5" />
          </g>
        ) : (
          <g filter={`url(#${uid}-shadow)`}>
            {/* Twisted cord hanging loop */}
            <path
              d="M 20 22 L 60 6.5 L 100 22"
              fill="none"
              stroke={isLegendary ? '#fde047' : '#e7e2d5'}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M 20 22 L 60 6.5 L 100 22"
              fill="none"
              stroke="rgba(0,0,0,0.35)"
              strokeWidth="2.2"
              strokeDasharray="2 3"
            />

            {/* Wooden dowel bar with turned brass finials */}
            <rect x="8" y="20" width="104" height="5.5" fill={`url(#${uid}-wood)`} stroke="#1a110b" strokeWidth="0.7" />
            <circle cx="7.5" cy="22.8" r="3.8" fill={`url(#${uid}-brass)`} />
            <circle cx="112.5" cy="22.8" r="3.8" fill={`url(#${uid}-brass)`} />

            {/* Outer braided trim cord */}
            <path d={outerD} fill={gold} />
            <path
              d={outerD}
              fill="none"
              stroke="rgba(0,0,0,0.35)"
              strokeWidth="1.5"
              strokeDasharray="2 2.5"
            />

            {/* Inner clipped cloth body with unique pattern */}
            <g clipPath={`url(#${clipId})`}>
              <rect x="0" y="0" width="120" height="170" fill={bodyColor} />

              {patternIdx === 0 && (
                // Bold diagonal sash
                <>
                  <polygon points="-10,118 130,34 130,58 -10,142" fill={accentColor} />
                  <polygon points="-10,124 130,40 130,44 -10,128" fill="rgba(255,255,255,0.45)" />
                </>
              )}
              {patternIdx === 1 && (
                // Vertical half split
                <rect x="60" y="0" width="70" height="170" fill={accentColor} />
              )}
              {patternIdx === 2 && (
                // Classic athletic stripes
                <>
                  <rect x="30" y="0" width="14" height="170" fill={accentColor} opacity="0.88" />
                  <rect x="53" y="0" width="14" height="170" fill={accentColor} opacity="0.88" />
                  <rect x="76" y="0" width="14" height="170" fill={accentColor} opacity="0.88" />
                </>
              )}
              {patternIdx === 3 && (
                // Classic horizontal chevron bands
                <>
                  <polygon points="0,42 60,64 120,42 120,56 60,78 0,56" fill={accentColor} />
                  <rect x="0" y="26" width="120" height="10" fill={`url(#${uid}-base)`} />
                </>
              )}

              {/* Subtle twill weave + cloth drape shading */}
              <rect x="0" y="0" width="120" height="170" fill={`url(#${uid}-twill)`} />
              <rect x="0" y="0" width="120" height="170" fill={`url(#${uid}-fold)`} />
            </g>

            {/* Stitched inner thread line */}
            <path
              d={stitchD}
              fill="none"
              stroke={isLegendary ? 'rgba(254,240,138,0.75)' : 'rgba(255,255,255,0.52)'}
              strokeWidth="0.9"
              strokeDasharray="2.5 2.2"
            />

            {/* Small embroidered top crown/star accent */}
            <polygon
              points="60,36 62.2,41.2 67.8,41.6 63.5,45 64.9,50.4 60,47.5 55.1,50.4 56.5,45 52.2,41.6 57.8,41.2"
              fill={isLegendary ? '#fde047' : 'rgba(255,255,255,0.88)'}
              stroke="rgba(0,0,0,0.4)"
              strokeWidth="0.7"
            />

            {/* Embroidered title directly on fabric */}
            <text
              x="60"
              y={line2 ? 73 : 78}
              textAnchor="middle"
              fill="#f9f6f0"
              fontSize={dims.mainSize * 1.12}
              fontWeight="900"
              letterSpacing="0.8"
              style={{
                fontFamily: 'Barlow Condensed, sans-serif',
                textShadow: '0 1.5px 2.5px rgba(0,0,0,0.78)',
              }}
            >
              {line1.slice(0, 12)}
            </text>
            {line2 && (
              <text
                x="60"
                y="86"
                textAnchor="middle"
                fill="#f9f6f0"
                fontSize={dims.mainSize}
                fontWeight="900"
                letterSpacing="0.7"
                style={{
                  fontFamily: 'Barlow Condensed, sans-serif',
                  textShadow: '0 1.5px 2.5px rgba(0,0,0,0.78)',
                }}
              >
                {line2.slice(0, 12)}
              </text>
            )}

            {/* Small embroidered divider line + subtitle */}
            <line x1="42" y1={line2 ? 93 : 86} x2="78" y2={line2 ? 93 : 86} stroke={gold} strokeWidth="1" opacity="0.85" />
            <text
              x="60"
              y={line2 ? 105 : 99}
              textAnchor="middle"
              fill="rgba(255,255,255,0.88)"
              fontSize={dims.subSize * 1.05}
              fontWeight="700"
              letterSpacing="0.6"
              style={{ fontFamily: 'Barlow Condensed, sans-serif' }}
            >
              {definition.subtitle.toUpperCase().slice(0, 16)}
            </text>

            {/* Realistic multi-strand tassel / fringe */}
            {fringePositions.map((fx) => {
              const fy = shape === 'swallowtail' ? 137 : shape === 'banner' ? 148 : 146;
              return (
                <line
                  key={fx}
                  x1={fx}
                  y1={fy}
                  x2={fx + (fx < 60 ? -0.6 : fx > 60 ? 0.6 : 0)}
                  y2={fy + 12}
                  stroke={gold}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              );
            })}
            {/* Knot collar holding center tassel */}
            {shape !== 'swallowtail' && (
              <rect x="53" y="144" width="14" height="4" rx="1.5" fill={gold} stroke="rgba(0,0,0,0.35)" strokeWidth="0.6" />
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
