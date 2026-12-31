import { Lock, Sparkles, Star } from 'lucide-react';
import type { CardTier, Stadium } from '../types';
import { formatDateShort, formatNumber, getCardTierLabel } from '../utils/format';

interface TradingCardProps {
  stadium: Stadium;
  tier: CardTier;
  visitCount: number;
  firstVisitDate?: string;
  compact?: boolean;
  /** Optional dynamic light angle (-1..1) from touch drag or gyroscope */
  tiltX?: number;
  tiltY?: number;
}

/**
 * Match-Attax-inspired stadium trading card:
 * - locked:      sleek dark frosted mystery silhouette
 * - club:        bold club colors directly on visit #1 (no boring bronze!)
 * - foil-single: primary club color animated glitter sweep (2+ visits)
 * - foil-dual:   both club colors shimmering dynamically (3-4 visits)
 * - prism:       full holographic refraction + glow border (5+ visits)
 * - fcm-legend:  EXCLUSIVE 1. FC Magdeburg Blue-White Signature Diamond Foil card
 *                (only unlocked after first real visit to the Avnet Arena!)
 */
export function TradingCard({
  stadium,
  tier,
  visitCount,
  firstVisitDate,
  compact = false,
  tiltX = 0,
  tiltY = 0,
}: TradingCardProps) {
  const [primary, secondary] = stadium.colors;
  const isLocked = tier === 'locked';
  const isFCM = tier === 'fcm-legend';
  const isPrism = tier === 'prism';
  const isDual = tier === 'foil-dual';
  const isSingle = tier === 'foil-single';

  const sheenX = 50 + tiltX * 42;
  const sheenY = 50 + tiltY * 42;

  // Border / frame gradient depending on tier
  const frameStyle = isLocked
    ? 'linear-gradient(155deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))'
    : isFCM
    ? 'linear-gradient(135deg, #ffffff 0%, #38bdf8 24%, #0052a5 50%, #e0f2fe 74%, #0070d1 100%)'
    : isPrism
    ? `linear-gradient(135deg, ${primary} 0%, #6ee7b7 25%, #38bdf8 50%, #e879f9 75%, ${secondary} 100%)`
    : isDual
    ? `linear-gradient(135deg, ${primary} 0%, ${secondary} 50%, ${primary} 100%)`
    : `linear-gradient(155deg, ${primary}cc, ${secondary}88)`;

  return (
    <div
      className={`relative overflow-hidden select-none transition-transform ${
        compact ? 'rounded-[18px] p-[1.5px]' : 'rounded-[26px] p-[2.5px]'
      } ${isFCM ? 'shadow-[0_18px_50px_-10px_rgba(0,112,209,0.75)]' : ''} ${
        isPrism ? 'card-prism-shift shadow-[0_14px_40px_-12px_rgba(56,189,248,0.45)]' : ''
      }`}
      style={{
        background: frameStyle,
        aspectRatio: '3 / 4.25',
      }}
    >
      {/* Inner card surface */}
      <div
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden ${
          compact ? 'rounded-[16.5px] p-2.5' : 'rounded-[23.5px] p-4'
        }`}
        style={{
          background: isLocked
            ? 'linear-gradient(160deg, #101520 0%, #090c13 100%)'
            : isFCM
            ? 'radial-gradient(circle at 50% 24%, #0b66c3 0%, #042b61 48%, #02112a 100%)'
            : `radial-gradient(circle at 50% 18%, ${primary}52 0%, #0c1320 56%, #070a11 100%)`,
        }}
      >
        {/* Subtle pitch-line geometric backdrop for unlocked cards */}
        {!isLocked && (
          <svg
            viewBox="0 0 300 420"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
            preserveAspectRatio="xMidYMid slice"
          >
            <rect
              x="22"
              y="22"
              width="256"
              height="376"
              rx="18"
              fill="none"
              stroke={isFCM ? '#e0f2fe' : '#ffffff'}
              strokeWidth="1.5"
            />
            <line
              x1="22"
              y1="210"
              x2="278"
              y2="210"
              stroke={isFCM ? '#7dd3fc' : '#ffffff'}
              strokeWidth="1.2"
            />
            <circle
              cx="150"
              cy="210"
              r="46"
              fill="none"
              stroke={isFCM ? '#e0f2fe' : '#ffffff'}
              strokeWidth="1.5"
            />
          </svg>
        )}

        {/* Foil overlays per tier */}
        {isSingle && (
          <div
            className="card-foil-sweep pointer-events-none absolute inset-0 opacity-45 mix-blend-screen"
            style={{
              backgroundImage: `linear-gradient(115deg, transparent 22%, ${primary}aa 48%, rgba(255,255,255,0.5) 52%, transparent 74%)`,
            }}
          />
        )}
        {isDual && (
          <div
            className="card-foil-sweep pointer-events-none absolute inset-0 opacity-55 mix-blend-screen"
            style={{
              backgroundImage: `linear-gradient(115deg, transparent 16%, ${primary}bb 38%, rgba(255,255,255,0.7) 50%, ${secondary}cc 62%, transparent 84%)`,
            }}
          />
        )}
        {isPrism && (
          <div
            className="card-foil-sweep pointer-events-none absolute inset-0 opacity-60 mix-blend-screen"
            style={{
              backgroundImage:
                'linear-gradient(125deg, transparent 10%, rgba(52,211,153,0.65) 30%, rgba(56,189,248,0.8) 50%, rgba(232,121,249,0.75) 70%, transparent 90%)',
            }}
          />
        )}

        {/* EXCLUSIVE 1. FC Magdeburg Signature Diamond Hologram */}
        {isFCM && (
          <>
            <div
              className="pointer-events-none absolute inset-0 opacity-65 mix-blend-screen"
              style={{
                background: `repeating-linear-gradient(45deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 14px),
                  repeating-linear-gradient(-45deg, rgba(125,211,252,0.08) 0px, rgba(125,211,252,0.08) 2px, transparent 2px, transparent 14px)`,
              }}
            />
            <div
              className="card-foil-sweep pointer-events-none absolute inset-0 opacity-70 mix-blend-screen"
              style={{
                backgroundImage:
                  'linear-gradient(118deg, transparent 14%, rgba(255,255,255,0.22) 32%, rgba(56,189,248,0.78) 46%, rgba(255,255,255,0.95) 52%, rgba(0,112,209,0.75) 60%, transparent 82%)',
              }}
            />
            {/* Twinkling stars unique to FCM */}
            <span className="fcm-sparkle pointer-events-none absolute top-[14%] right-[16%] h-2 w-2 rounded-full bg-white shadow-[0_0_14px_rgba(255,255,255,1)]" />
            <span
              className="fcm-sparkle pointer-events-none absolute top-[32%] left-[14%] h-1.5 w-1.5 rounded-full bg-sky-200 shadow-[0_0_10px_rgba(125,211,252,1)]"
              style={{ animationDelay: '0.8s' }}
            />
            <span
              className="fcm-sparkle pointer-events-none absolute bottom-[26%] right-[14%] h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)]"
              style={{ animationDelay: '1.5s' }}
            />
          </>
        )}

        {/* Dynamic interactive specular spotlight */}
        {!isLocked && (
          <div
            className="pointer-events-none absolute inset-0 opacity-45 mix-blend-overlay"
            style={{
              background: `radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.85), transparent 58%)`,
            }}
          />
        )}

        {/* TOP HEADER */}
        <div className="relative z-10 flex items-center justify-between gap-1">
          <span
            className={`inline-flex items-center rounded-full font-bold tracking-wider uppercase ${
              compact ? 'px-1.5 py-0.5 text-[8px]' : 'px-2.5 py-1 text-[10px]'
            } ${
              isLocked
                ? 'bg-white/[0.06] text-slate-500'
                : isFCM
                ? 'bg-white/95 text-[#004691] shadow-[0_0_16px_rgba(255,255,255,0.45)]'
                : 'bg-black/45 text-white/90 ring-1 ring-white/15'
            }`}
          >
            {isLocked ? `${stadium.league}. Liga` : isFCM ? '★ FCM Signature' : getCardTierLabel(tier)}
          </span>

          {!isLocked && (
            <span
              className={`tabular font-extrabold ${
                compact ? 'text-[10px]' : 'text-[13px]'
              } ${isFCM ? 'text-sky-100' : 'text-white/90'}`}
            >
              {visitCount}×
            </span>
          )}
        </div>

        {/* CENTER STADIUM EMBLEM / SILHOUETTE */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
          {isLocked ? (
            <div className="flex flex-col items-center gap-2">
              <div
                className={`flex items-center justify-center rounded-full bg-white/[0.04] ring-1 ring-white/[0.07] ${
                  compact ? 'h-12 w-12' : 'h-24 w-24'
                }`}
              >
                <Lock className={compact ? 'h-5 w-5 text-slate-600' : 'h-9 w-9 text-slate-600'} />
              </div>
              <p
                className={`text-center font-semibold tracking-wide text-slate-600 ${
                  compact ? 'text-[9px]' : 'text-[12px]'
                }`}
              >
                {stadium.clubShort}
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              {/* Stylized geometric stadium silhouette crest (copyright-clean!) */}
              <div
                className={`relative flex items-center justify-center ${
                  compact ? 'h-[60px] w-[84px]' : 'h-[126px] w-[180px]'
                }`}
              >
                {isFCM && (
                  <div className="absolute inset-0 rounded-full bg-sky-300/25 blur-2xl" />
                )}
                <svg
                  viewBox="0 0 180 120"
                  className="relative h-full w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]"
                >
                  <defs>
                    <linearGradient id={`st-${stadium.id}-${compact ? 's' : 'l'}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={isFCM ? '#ffffff' : primary} />
                      <stop offset="100%" stopColor={isFCM ? '#0066cc' : secondary} />
                    </linearGradient>
                  </defs>
                  {/* Stadium outer roof ring */}
                  <ellipse
                    cx="90"
                    cy="62"
                    rx="72"
                    ry="38"
                    fill={`url(#st-${stadium.id}-${compact ? 's' : 'l'})`}
                    opacity="0.95"
                  />
                  {/* Stadium bowl inner recess */}
                  <ellipse cx="90" cy="60" rx="52" ry="24" fill="#091522" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
                  {/* Lush pitch */}
                  <rect
                    x="56"
                    y="47"
                    width="68"
                    height="26"
                    rx="4"
                    fill="#1d7c3e"
                    stroke="rgba(255,255,255,0.8)"
                    strokeWidth="1.2"
                  />
                  <line x1="90" y1="47" x2="90" y2="73" stroke="rgba(255,255,255,0.8)" strokeWidth="1" />
                  <circle cx="90" cy="60" r="6" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1" />
                  {/* Subtle roof arch shine */}
                  <path
                    d="M 26 50 Q 90 12 154 50"
                    fill="none"
                    stroke={isFCM ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.5)'}
                    strokeWidth={isFCM ? '3' : '2'}
                    strokeLinecap="round"
                  />
                  {/* Corner floodlight sparks for FCM */}
                  {isFCM && (
                    <>
                      <circle cx="32" cy="36" r="3" fill="#ffffff" />
                      <circle cx="148" cy="36" r="3" fill="#ffffff" />
                      <circle cx="90" cy="18" r="2.6" fill="#7dd3fc" />
                    </>
                  )}
                </svg>
              </div>

              {isFCM && !compact && (
                <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-white uppercase ring-1 ring-white/30">
                  <Sparkles className="h-3 w-3 text-sky-200" />
                  Größte der Welt
                </div>
              )}

              {!compact && (
                <div
                  className="mt-2 rounded-full px-3 py-0.5 text-[11px] font-black tracking-[0.2em] uppercase"
                  style={{
                    backgroundColor: isFCM ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.42)',
                    color: '#ffffff',
                    border: `1px solid ${isFCM ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.14)'}`,
                  }}
                >
                  {stadium.clubShort} · {stadium.league}. Liga
                </div>
              )}
            </div>
          )}
        </div>

        {/* BOTTOM INFO PANEL */}
        <div
          className={`relative z-10 rounded-2xl ${
            compact ? 'bg-black/35 p-1.5' : 'bg-black/45 p-3 ring-1 ring-white/10 backdrop-blur-md'
          }`}
        >
          <p
            className={`truncate font-extrabold tracking-tight ${
              compact ? 'text-[10.5px] leading-tight' : 'text-[17px] leading-snug'
            } ${isLocked ? 'text-slate-500' : 'text-white'}`}
          >
            {isLocked ? 'Noch gesperrt' : stadium.name}
          </p>
          <p
            className={`truncate font-medium ${
              compact ? 'mt-0.5 text-[8.5px]' : 'mt-0.5 text-[12px]'
            } ${isLocked ? 'text-slate-600' : isFCM ? 'text-sky-100/90' : 'text-slate-300'}`}
          >
            {isLocked ? stadium.city : stadium.club}
          </p>

          {!compact && !isLocked && (
            <>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5 border-t border-white/10 pt-2.5 text-center">
                <div>
                  <p className="text-[9px] font-semibold tracking-wider text-slate-400 uppercase">
                    Plätze
                  </p>
                  <p className="tabular mt-0.5 text-[12px] font-bold text-white">
                    {formatNumber(stadium.capacity)}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-semibold tracking-wider text-slate-400 uppercase">
                    Baujahr
                  </p>
                  <p className="tabular mt-0.5 text-[12px] font-bold text-white">
                    {stadium.builtYear}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-semibold tracking-wider text-slate-400 uppercase">
                    Seit
                  </p>
                  <p className="tabular mt-0.5 text-[11px] font-bold text-white">
                    {firstVisitDate ? formatDateShort(firstVisitDate) : '–'}
                  </p>
                </div>
              </div>
              <p className="mt-2 line-clamp-2 text-[10.5px] leading-relaxed text-slate-300/90">
                {stadium.fact}
              </p>
              <div className="mt-2 flex items-center justify-between text-[9px] font-bold tracking-[0.18em] text-white/45 uppercase">
                <span>Pitch65</span>
                {isFCM && (
                  <span className="inline-flex items-center gap-0.5 text-sky-200/80">
                    <Star className="h-2.5 w-2.5 fill-current" /> 1965
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
