import type { WimpelDefinition } from '../types';

interface WimpelGraphicProps {
  definition: WimpelDefinition;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
}

/**
 * Authentic physical stitched cloth football pennant hanging directly on the real
 * clubhouse wood/slate wall. Zero UI boxes, zero generic icon circles!
 */
export function WimpelGraphic({
  definition,
  unlocked,
  size = 'md',
  animate = true,
}: WimpelGraphicProps) {
  const [bodyColor, accentColor, trimColor] = definition.colors;
  const dims =
    size === 'lg'
      ? { w: 196, h: 258, mainSize: 16, subSize: 8.5 }
      : size === 'sm'
      ? { w: 68, h: 92, mainSize: 8, subSize: 5 }
      : { w: 102, h: 140, mainSize: 10.5, subSize: 6.2 };

  const uid = `pen-${definition.id}-${size}`;
  const isLegendary = definition.rarity === 'legendary';
  const words = definition.title.toUpperCase().split(' ');
  const line1 = words[0] ?? '';
  const line2 = words.slice(1).join(' ');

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
      <svg
        width={dims.w}
        height={dims.h}
        viewBox="0 0 120 166"
        className="overflow-visible"
      >
        <defs>
          <linearGradient id={`${uid}-fabric`} x1="0" y1="0" x2="1" y2="0.6">
            <stop offset="0%" stopColor={bodyColor} />
            <stop offset="52%" stopColor={accentColor} />
            <stop offset="100%" stopColor={bodyColor} />
          </linearGradient>
          <pattern id={`${uid}-twill`} width="3" height="3" patternUnits="userSpaceOnUse">
            <path d="M0 3L3 0" stroke="rgba(255,255,255,0.08)" strokeWidth="0.65" />
            <path d="M0 0L3 3" stroke="rgba(0,0,0,0.09)" strokeWidth="0.5" />
          </pattern>
          <linearGradient id={`${uid}-drape`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(0,0,0,0.38)" />
            <stop offset="22%" stopColor="rgba(255,255,255,0.18)" />
            <stop offset="48%" stopColor="rgba(0,0,0,0.08)" />
            <stop offset="76%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.42)" />
          </linearGradient>
          <linearGradient id={`${uid}-brass`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>
          <filter id={`${uid}-drop`} x="-30%" y="-8%" width="160%" height="135%">
            <feDropShadow dx="4" dy="10" stdDeviation="6" floodColor="#000000" floodOpacity="0.82" />
          </filter>
        </defs>

        {/* Brass wall nail */}
        <circle cx="60" cy="6" r="3.8" fill={`url(#${uid}-brass)`} stroke="#fef3c7" strokeOpacity={unlocked ? 0.5 : 0.16} strokeWidth="0.7" />

        {!unlocked ? (
          <g opacity="0.34">
            <path
              d="M 20 26 L 100 26 L 100 100 L 60 148 L 20 100 Z"
              fill="rgba(0,0,0,0.28)"
              stroke="#a8a29e"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
          </g>
        ) : (
          <g filter={`url(#${uid}-drop)`}>
            {/* Twisted hanging cord */}
            <path
              d="M 20 22 L 60 7 L 100 22"
              fill="none"
              stroke={isLegendary ? '#f59e0b' : '#e7e2d5'}
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Wooden rod + brass caps */}
            <rect x="10" y="20" width="100" height="5" fill="#3a281c" stroke="#1b120c" strokeWidth="0.8" />
            <circle cx="10" cy="22.5" r="3.5" fill={`url(#${uid}-brass)`} />
            <circle cx="110" cy="22.5" r="3.5" fill={`url(#${uid}-brass)`} />

            {/* Thick stitched fringe border */}
            <path
              d="M 15 25 L 105 25 L 105 104 L 60 153 L 15 104 Z"
              fill={isLegendary ? '#d97706' : trimColor}
            />
            <path
              d="M 15 25 L 105 25 L 105 104 L 60 153 L 15 104 Z"
              fill="none"
              stroke="rgba(0,0,0,0.3)"
              strokeWidth="1.4"
              strokeDasharray="2 2.5"
            />

            {/* Main cloth pennant */}
            <path
              d="M 19 28 L 101 28 L 101 101 L 60 147 L 19 101 Z"
              fill={`url(#${uid}-fabric)`}
            />

            {/* Classic horizontal embroidered stripe */}
            <rect x="19" y="42" width="82" height="5" fill="rgba(255,255,255,0.22)" />
            <path d="M 19 96 L 101 96 L 96 102 L 24 102 Z" fill="rgba(0,0,0,0.25)" />

            {/* Woven twill texture */}
            <path
              d="M 19 28 L 101 28 L 101 101 L 60 147 L 19 101 Z"
              fill={`url(#${uid}-twill)`}
            />

            {/* Realistic cloth drape shading */}
            <path
              d="M 19 28 L 101 28 L 101 101 L 60 147 L 19 101 Z"
              fill={`url(#${uid}-drape)`}
            />

            {/* Embroidered golden/white inner stitch */}
            <path
              d="M 24 33 L 96 33 L 96 98 L 60 138 L 24 98 Z"
              fill="none"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="0.9"
              strokeDasharray="2.8 2.2"
            />

            {/* Embroidered typography directly on the cloth */}
            <text
              x="60"
              y={line2 ? 71 : 76}
              textAnchor="middle"
              fill="#f8f5ef"
              fontSize={dims.mainSize * 1.15}
              fontWeight="900"
              letterSpacing="0.8"
              style={{
                fontFamily: 'Barlow Condensed, sans-serif',
                textShadow: '0 1px 2px rgba(0,0,0,0.65)',
              }}
            >
              {line1.slice(0, 12)}
            </text>
            {line2 && (
              <text
                x="60"
                y="84"
                textAnchor="middle"
                fill="#f8f5ef"
                fontSize={dims.mainSize * 1.05}
                fontWeight="900"
                letterSpacing="0.8"
                style={{ fontFamily: 'Barlow Condensed, sans-serif' }}
              >
                {line2.slice(0, 12)}
              </text>
            )}
            <text
              x="60"
              y="112"
              textAnchor="middle"
              fill="rgba(255,255,255,0.82)"
              fontSize={dims.subSize * 1.08}
              fontWeight="700"
              letterSpacing="0.7"
              style={{ fontFamily: 'Barlow Condensed, sans-serif' }}
            >
              {definition.subtitle.toUpperCase().slice(0, 16)}
            </text>

            {/* Bottom tassel */}
            <line x1="60" y1="152" x2="60" y2="157" stroke={isLegendary ? '#f59e0b' : trimColor} strokeWidth="2.4" />
            <path
              d="M 55 156 L 65 156 L 67 165 L 53 165 Z"
              fill={isLegendary ? '#d97706' : trimColor}
            />
          </g>
        )}
      </svg>
    </div>
  );
}
