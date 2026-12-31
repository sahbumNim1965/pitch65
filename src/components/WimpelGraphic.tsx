import {
  Award,
  Bus,
  Camera,
  CloudRain,
  Compass,
  Crown,
  Flag,
  Flame,
  Lock,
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
      ? { w: 184, h: 242, icon: 38, rod: 176 }
      : size === 'sm'
      ? { w: 72, h: 98, icon: 16, rod: 68 }
      : { w: 108, h: 146, icon: 22, rod: 102 };

  const uid = `wimpel-${definition.id}-${size}`;
  const isLegendary = definition.rarity === 'legendary';

  return (
    <div
      className={`relative flex flex-col items-center select-none ${
        unlocked && animate ? 'wimpel-sway' : ''
      }`}
      style={{
        width: dims.w,
        animationDelay: unlocked ? `${(definition.id.length % 5) * 0.4}s` : undefined,
      }}
    >
      {/* Hanging string + pin */}
      <svg
        width={dims.w}
        height={dims.h}
        viewBox="0 0 120 164"
        className="overflow-visible drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]"
      >
        <defs>
          <linearGradient id={`${uid}-grad`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={unlocked ? bodyColor : '#151b26'} />
            <stop offset="55%" stopColor={unlocked ? accentColor : '#1e2636'} />
            <stop offset="100%" stopColor={unlocked ? bodyColor : '#11161f'} />
          </linearGradient>
          <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0.04)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.28)" />
          </linearGradient>
          <linearGradient id={`${uid}-rod`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
        </defs>

        {/* Cord */}
        <path
          d="M 22 22 L 60 4 L 98 22"
          fill="none"
          stroke={unlocked ? trimColor : '#334155'}
          strokeWidth="1.8"
          strokeOpacity={unlocked ? 0.75 : 0.45}
        />
        <circle cx="60" cy="4" r="3" fill={unlocked ? (isLegendary ? '#fde047' : '#e2e8f0') : '#475569'} />

        {/* Wooden/metallic crossbar */}
        <rect
          x="10"
          y="20"
          width="100"
          height="5"
          rx="2.5"
          fill={unlocked ? `url(#${uid}-rod)` : '#263042'}
        />
        <circle cx="10" cy="22.5" r="3.5" fill={unlocked ? '#cbd5e1' : '#334155'} />
        <circle cx="110" cy="22.5" r="3.5" fill={unlocked ? '#cbd5e1' : '#334155'} />

        {/* Pennant cloth body */}
        <path
          d="M 18 25 L 102 25 L 102 104 L 60 148 L 18 104 Z"
          fill={`url(#${uid}-grad)`}
          stroke={unlocked ? trimColor : 'rgba(255,255,255,0.1)'}
          strokeWidth={unlocked ? (isLegendary ? 2.6 : 1.9) : 1.2}
          strokeOpacity={unlocked ? 0.85 : 0.45}
        />

        {/* Inner diagonal stripe */}
        {unlocked && (
          <path
            d="M 22 72 L 98 46 L 98 62 L 22 88 Z"
            fill="rgba(255,255,255,0.13)"
          />
        )}

        {/* Inner border stitch */}
        <path
          d="M 24 31 L 96 31 L 96 101 L 60 139 L 24 101 Z"
          fill="none"
          stroke={unlocked ? 'rgba(255,255,255,0.38)' : 'rgba(255,255,255,0.06)'}
          strokeWidth="1"
          strokeDasharray="3 2.5"
        />

        {/* Subtle cloth lighting */}
        <path
          d="M 18 25 L 102 25 L 102 104 L 60 148 L 18 104 Z"
          fill={`url(#${uid}-sheen)`}
        />

        {/* Bottom tassel */}
        <line
          x1="60"
          y1="148"
          x2="60"
          y2="156"
          stroke={unlocked ? trimColor : '#334155'}
          strokeWidth="2.2"
        />
        <path
          d="M 55 154 L 65 154 L 67 162 L 53 162 Z"
          fill={unlocked ? (isLegendary ? '#fde047' : trimColor) : '#263042'}
          opacity={unlocked ? 0.92 : 0.5}
        />

        {/* Center medallion */}
        <circle
          cx="60"
          cy="74"
          r="21"
          fill={unlocked ? 'rgba(7,9,14,0.42)' : 'rgba(7,9,14,0.55)'}
          stroke={unlocked ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.1)'}
          strokeWidth="1.5"
        />
      </svg>

      {/* Crisp Lucide icon centered on medallion */}
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{
          top: `${(74 / 164) * 100}%`,
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        {unlocked ? (
          <Icon
            style={{ width: dims.icon, height: dims.icon }}
            className="text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
            strokeWidth={2.1}
          />
        ) : (
          <Lock
            style={{ width: Math.max(12, dims.icon * 0.78), height: Math.max(12, dims.icon * 0.78) }}
            className="text-slate-500"
          />
        )}
      </div>

      {/* Subtle legendary top glint */}
      {unlocked && isLegendary && (
        <span className="fcm-sparkle pointer-events-none absolute top-[26%] right-[16%] h-2 w-2 rounded-full bg-yellow-200 shadow-[0_0_12px_rgba(254,240,138,0.95)]" />
      )}
    </div>
  );
}
