import {
  Award,
  Bus,
  Camera,
  CloudRain,
  Compass,
  Crown,
  Flag,
  Flame,
  MapPin,
  Moon,
  Repeat,
  Route,
  Shield,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import type { WimpelDefinition } from '../types';

const ICONS = {
  flag: Flag,
  bus: Bus,
  compass: Compass,
  flame: Flame,
  moon: Moon,
  trophy: Trophy,
  star: Star,
  mapPin: MapPin,
  repeat: Repeat,
  crown: Crown,
  camera: Camera,
  shield: Shield,
  zap: Zap,
  route: Route,
  award: Award,
  cloudRain: CloudRain,
};

interface WimpelGraphicProps {
  definition: WimpelDefinition;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
}

/**
 * Realistic woven-cloth football pennant hanging from a brass nail on a clubhouse wall.
 * Locked state renders as an empty brass hook with a subtle chalk silhouette outline!
 */
export function WimpelGraphic({
  definition,
  unlocked,
  size = 'md',
  animate = true,
}: WimpelGraphicProps) {
  const Icon = ICONS[definition.iconName] ?? Flag;
  const [bodyColor, accentColor, trimColor] = definition.colors;

  const dims =
    size === 'lg'
      ? { w: 192, h: 256, icon: 36, titleSize: 11 }
      : size === 'sm'
      ? { w: 72, h: 98, icon: 16, titleSize: 6 }
      : { w: 104, h: 144, icon: 20, titleSize: 7.5 };

  const uid = `wp-${definition.id}-${size}`;
  const isLegendary = definition.rarity === 'legendary';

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
        viewBox="0 0 120 164"
        className="overflow-visible"
      >
        <defs>
          <linearGradient id={`${uid}-cloth`} x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor={bodyColor} />
            <stop offset="48%" stopColor={accentColor} />
            <stop offset="100%" stopColor={bodyColor} />
          </linearGradient>
          <pattern id={`${uid}-weave`} width="4" height="4" patternUnits="userSpaceOnUse">
            <path d="M0 4L4 0M-1 1L1 -1M3 5L5 3" stroke="rgba(255,255,255,0.06)" strokeWidth="0.7" />
          </pattern>
          <linearGradient id={`${uid}-fold`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(0,0,0,0.32)" />
            <stop offset="28%" stopColor="rgba(255,255,255,0.16)" />
            <stop offset="56%" stopColor="rgba(0,0,0,0.08)" />
            <stop offset="82%" stopColor="rgba(255,255,255,0.09)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.36)" />
          </linearGradient>
          <linearGradient id={`${uid}-brass`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="50%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#713f12" />
          </linearGradient>
          <filter id={`${uid}-shadow`} x="-25%" y="-10%" width="150%" height="135%">
            <feDropShadow dx="3" dy="8" stdDeviation="5" floodColor="#000000" floodOpacity="0.68" />
          </filter>
        </defs>

        {/* Brass wall nail */}
        <circle cx="60" cy="6" r="4" fill="url(#${uid}-brass)" />
        <circle cx="60" cy="6" r="4" fill={unlocked ? '#d97706' : '#574c3f'} stroke="#fef3c7" strokeOpacity={unlocked ? 0.55 : 0.2} strokeWidth="0.8" />

        {!unlocked ? (
          /* Locked: empty brass hook + subtle chalk silhouette on clubhouse wall */
          <g opacity="0.48">
            <path d="M 30 24 L 60 8 L 90 24" fill="none" stroke="#857563" strokeWidth="1.2" strokeDasharray="3 3" />
            <path
              d="M 18 24 L 102 24 L 102 98 L 60 144 L 18 98 Z"
              fill="rgba(0,0,0,0.22)"
              stroke="#786b5c"
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />
          </g>
        ) : (
          <g filter={`url(#${uid}-shadow)`}>
            {/* Twisted hanging cord */}
            <path
              d="M 21 22 L 60 7 L 99 22"
              fill="none"
              stroke={isLegendary ? '#fde047' : '#e7e2d7'}
              strokeWidth="2.1"
              strokeLinecap="round"
            />

            {/* Wooden dowel bar with brass end caps */}
            <rect x="10" y="20" width="100" height="5.5" rx="2" fill="#4a3728" stroke="#291d14" strokeWidth="0.8" />
            <circle cx="10" cy="22.7" r="3.6" fill={`url(#${uid}-brass)`} />
            <circle cx="110" cy="22.7" r="3.6" fill={`url(#${uid}-brass)`} />

            {/* Outer classic braided gold/cream fringe border */}
            <path
              d="M 16 25 L 104 25 L 104 102 L 60 149 L 16 102 Z"
              fill={isLegendary ? '#eab308' : trimColor}
            />

            {/* Main woven pennant cloth */}
            <path
              d="M 19 27 L 101 27 L 101 100 L 60 144 L 19 100 Z"
              fill={`url(#${uid}-cloth)`}
            />

            {/* Horizontal club chevron stripe */}
            <path
              d="M 19 72 L 101 52 L 101 66 L 19 86 Z"
              fill="rgba(255,255,255,0.2)"
            />

            {/* Woven fabric grain */}
            <path
              d="M 19 27 L 101 27 L 101 100 L 60 144 L 19 100 Z"
              fill={`url(#${uid}-weave)`}
            />

            {/* Realistic fabric fold shading */}
            <path
              d="M 19 27 L 101 27 L 101 100 L 60 144 L 19 100 Z"
              fill={`url(#${uid}-fold)`}
            />

            {/* Stitched inner line */}
            <path
              d="M 24 32 L 96 32 L 96 98 L 60 136 L 24 98 Z"
              fill="none"
              stroke="rgba(242,239,233,0.45)"
              strokeWidth="0.9"
              strokeDasharray="2.8 2.2"
            />

            {/* Tassel fringe at bottom tip */}
            <line x1="60" y1="149" x2="60" y2="155" stroke={isLegendary ? '#fde047' : trimColor} strokeWidth="2.4" />
            <path
              d="M 55 154 L 65 154 L 67 163 L 53 163 Z"
              fill={isLegendary ? '#eab308' : trimColor}
            />

            {/* Embroidered emblem backing patch */}
            <circle
              cx="60"
              cy="72"
              r="20"
              fill="rgba(13,17,15,0.48)"
              stroke={isLegendary ? '#fde047' : 'rgba(242,239,233,0.68)'}
              strokeWidth="1.6"
            />

            {/* Classic pennant lettering */}
            {size !== 'sm' && (
              <text
                x="60"
                y="112"
                textAnchor="middle"
                fill="#f2efe9"
                fontSize={dims.titleSize}
                fontWeight="800"
                letterSpacing="1.2"
                style={{ fontFamily: 'Barlow Condensed, sans-serif' }}
              >
                {definition.title.toUpperCase().slice(0, 14)}
              </text>
            )}
          </g>
        )}
      </svg>

      {/* Center crisp icon */}
      {unlocked && (
        <div
          className="pointer-events-none absolute flex items-center justify-center"
          style={{
            top: `${(72 / 164) * 100}%`,
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Icon
            style={{ width: dims.icon, height: dims.icon }}
            className="text-[#f2efe9] drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]"
            strokeWidth={2.2}
          />
        </div>
      )}
    </div>
  );
}
