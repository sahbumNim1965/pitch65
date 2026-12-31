import { Lock, Star } from 'lucide-react';
import type { CardTier, Stadium } from '../types';
import { formatDateShort, formatNumber, getCardTierLabel, getContrastText } from '../utils/format';

interface TradingCardProps {
  stadium: Stadium;
  tier: CardTier;
  visitCount: number;
  firstVisitDate?: string;
  compact?: boolean;
  tiltX?: number;
  tiltY?: number;
}

/**
 * Picks a deterministic geometric kit/card pattern per club ID so every club
 * looks genuinely unique inside the Match-Attax-inspired card frame!
 */
function getPatternIndex(id: string): number {
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i) * (i + 3);
  return sum % 5;
}

function ClubArtworkPattern({
  stadium,
  isFCM,
}: {
  stadium: Stadium;
  isFCM: boolean;
}) {
  const [primary, secondary] = stadium.colors;
  const mode = getPatternIndex(stadium.id);

  if (isFCM) {
    // Exclusive diagonal royal-blue-and-white starburst pattern for 1. FC Magdeburg
    return (
      <svg viewBox="0 0 240 160" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="fcm-bg-pat" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0052a5" />
            <stop offset="50%" stopColor="#003570" />
            <stop offset="100%" stopColor="#001b3d" />
          </linearGradient>
        </defs>
        <rect width="240" height="160" fill="url(#fcm-bg-pat)" />
        {/* Sharp iconic blue/white diagonal chevrons */}
        <polygon points="0,120 120,24 240,120 240,148 120,52 0,148" fill="#ffffff" opacity="0.2" />
        <polygon points="0,92 120,-4 240,92 240,104 120,8 0,104" fill="#7dd3fc" opacity="0.28" />
        <polygon points="150,0 198,0 100,160 52,160" fill="#ffffff" opacity="0.09" />
        {/* Diamond holo grid */}
        <path
          d="M0 40L40 0M0 80L80 0M0 120L120 0M0 160L160 0M40 160L200 0M80 160L240 0M120 160L240 40M160 160L240 80M200 160L240 120"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 240 160" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
      <rect width="240" height="160" fill="#101512" />
      <rect width="240" height="160" fill={primary} opacity="0.72" />

      {mode === 0 && (
        // Classic vertical stripes (kit style)
        <>
          <rect x="28" y="0" width="26" height="160" fill={secondary} opacity="0.4" />
          <rect x="86" y="0" width="26" height="160" fill={secondary} opacity="0.4" />
          <rect x="144" y="0" width="26" height="160" fill={secondary} opacity="0.4" />
          <rect x="202" y="0" width="26" height="160" fill={secondary} opacity="0.4" />
        </>
      )}
      {mode === 1 && (
        // Bold diagonal sash
        <>
          <polygon points="135,0 210,0 105,160 30,160" fill={secondary} opacity="0.46" />
          <polygon points="222,0 240,0 135,160 117,160" fill="#ffffff" opacity="0.14" />
        </>
      )}
      {mode === 2 && (
        // Diagonal half-split
        <>
          <polygon points="0,160 240,22 240,160" fill={secondary} opacity="0.48" />
          <line x1="0" y1="160" x2="240" y2="22" stroke="#f2efe9" strokeWidth="2.5" opacity="0.28" />
        </>
      )}
      {mode === 3 && (
        // Athletic hoops (horizontal bands)
        <>
          <rect x="0" y="20" width="240" height="22" fill={secondary} opacity="0.38" />
          <rect x="0" y="68" width="240" height="22" fill={secondary} opacity="0.38" />
          <rect x="0" y="116" width="240" height="22" fill={secondary} opacity="0.38" />
        </>
      )}
      {mode === 4 && (
        // Classic chevron / V-shape
        <>
          <polygon points="0,24 120,126 240,24 240,66 120,160 0,66" fill={secondary} opacity="0.46" />
          <polygon points="0,0 120,102 240,0 240,14 120,116 0,14" fill="#ffffff" opacity="0.16" />
        </>
      )}

      {/* Subtle stadium vignette so the club code always pops */}
      <rect width="240" height="160" fill="url(#card-vignette)" />
      <defs>
        <radialGradient id="card-vignette" cx="50%" cy="50%" r="72%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.48" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/**
 * Authentic Match-Attax / Topps Chrome inspired Stadium Trading Card.
 * - No generic identical stadium icons!
 * - Unique geometric club-color jersey artwork + bold Barlow Condensed initials.
 * - Exclusive 1. FC Magdeburg card with "DIE GRÖẞTEN DER WELT".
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

  // Classic double-stamped metallic trading card frame
  const outerBorder = isLocked
    ? 'linear-gradient(155deg, #2d3430, #191e1b)'
    : isFCM
    ? 'linear-gradient(135deg, #ffffff 0%, #7dd3fc 22%, #0052a5 48%, #f8fafc 74%, #0070d1 100%)'
    : isPrism
    ? `linear-gradient(135deg, ${primary} 0%, #eab308 28%, #f2efe9 50%, #38bdf8 74%, ${secondary} 100%)`
    : isDual
    ? `linear-gradient(135deg, ${primary} 0%, ${secondary} 50%, ${primary} 100%)`
    : `linear-gradient(160deg, ${primary} 0%, #e5e0d5 48%, ${secondary} 100%)`;

  const initialsColor = isFCM ? '#ffffff' : getContrastText(primary);

  return (
    <div
      className={`relative overflow-hidden select-none transition-transform ${
        compact ? 'rounded-[12px] p-[2.5px]' : 'rounded-[18px] p-[4px]'
      } ${isFCM ? 'shadow-[0_14px_38px_-8px_rgba(0,112,209,0.78)]' : 'shadow-[0_10px_24px_-10px_rgba(0,0,0,0.85)]'} ${
        isPrism ? 'card-prism-shift' : ''
      }`}
      style={{
        background: outerBorder,
        aspectRatio: '3 / 4.3',
      }}
    >
      {/* Inner card cardboard */}
      <div
        className={`relative flex h-full w-full flex-col overflow-hidden ${
          compact ? 'rounded-[9.5px]' : 'rounded-[14px]'
        }`}
        style={{
          background: isLocked
            ? 'linear-gradient(165deg, #1b211d 0%, #121614 100%)'
            : isFCM
            ? 'linear-gradient(165deg, #003b7a 0%, #001f44 58%, #001229 100%)'
            : '#141916',
        }}
      >
        {/* Foil sweep layers per tier */}
        {isSingle && (
          <div
            className="card-foil-sweep pointer-events-none absolute inset-0 z-20 opacity-38 mix-blend-screen"
            style={{
              backgroundImage: `linear-gradient(115deg, transparent 22%, ${primary}aa 47%, rgba(255,255,255,0.6) 51%, transparent 72%)`,
            }}
          />
        )}
        {isDual && (
          <div
            className="card-foil-sweep pointer-events-none absolute inset-0 z-20 opacity-48 mix-blend-screen"
            style={{
              backgroundImage: `linear-gradient(115deg, transparent 16%, ${primary}bb 38%, rgba(255,255,255,0.75) 50%, ${secondary}cc 62%, transparent 84%)`,
            }}
          />
        )}
        {isPrism && (
          <div
            className="card-foil-sweep pointer-events-none absolute inset-0 z-20 opacity-55 mix-blend-screen"
            style={{
              backgroundImage:
                'linear-gradient(125deg, transparent 10%, rgba(234,179,8,0.65) 30%, rgba(255,255,255,0.8) 50%, rgba(56,189,248,0.7) 70%, transparent 90%)',
            }}
          />
        )}

        {/* EXCLUSIVE FCM Diamond Chrome Glitzer */}
        {isFCM && (
          <>
            <div
              className="card-foil-sweep pointer-events-none absolute inset-0 z-20 opacity-60 mix-blend-screen"
              style={{
                backgroundImage:
                  'linear-gradient(118deg, transparent 14%, rgba(255,255,255,0.3) 34%, rgba(125,211,252,0.78) 46%, rgba(255,255,255,0.96) 52%, rgba(0,112,209,0.78) 60%, transparent 80%)',
              }}
            />
            <span className="fcm-sparkle pointer-events-none absolute top-[18%] right-[14%] z-20 h-2 w-2 rounded-full bg-white shadow-[0_0_12px_#fff]" />
            <span
              className="fcm-sparkle pointer-events-none absolute top-[38%] left-[12%] z-20 h-1.5 w-1.5 rounded-full bg-sky-200 shadow-[0_0_10px_#bae6fd]"
              style={{ animationDelay: '0.8s' }}
            />
            <span
              className="fcm-sparkle pointer-events-none absolute bottom-[30%] right-[12%] z-20 h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_10px_#fff]"
              style={{ animationDelay: '1.5s' }}
            />
          </>
        )}

        {/* Interactive specular spotlight */}
        {!isLocked && (
          <div
            className="pointer-events-none absolute inset-0 z-20 opacity-35 mix-blend-overlay"
            style={{
              background: `radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.88), transparent 56%)`,
            }}
          />
        )}

        {/* TOP HEADER STRIP (authentic Match Attax top corner badge!) */}
        <div
          className={`relative z-10 flex items-center justify-between ${
            compact ? 'px-1.5 py-1' : 'px-3 py-2'
          }`}
          style={{
            background: isLocked
              ? '#181d1a'
              : isFCM
              ? 'linear-gradient(90deg, #002a59, #0052a5)'
              : '#0e1310',
            borderBottom: isLocked ? '1px solid rgba(255,255,255,0.06)' : `2px solid ${isFCM ? '#7dd3fc' : primary}`,
          }}
        >
          <span
            className={`font-display font-black tracking-[0.12em] uppercase ${
              compact ? 'text-[8px]' : 'text-[12px]'
            } ${isLocked ? 'text-[#6c756f]' : isFCM ? 'text-white' : 'text-[#f2efe9]'}`}
          >
            {isLocked ? `${stadium.league}. LIGA` : isFCM ? 'SIGNATURE' : getCardTierLabel(tier)}
          </span>
          {!isLocked && (
            <span
              className={`font-display tabular flex items-center justify-center rounded font-black leading-none ${
                compact ? 'px-1 py-0.5 text-[9px]' : 'px-2 py-0.5 text-[14px]'
              }`}
              style={{
                background: isFCM ? '#ffffff' : '#eab308',
                color: isFCM ? '#003b7a' : '#111412',
              }}
            >
              {visitCount}×
            </span>
          )}
        </div>

        {/* CENTER ARTWORK BOX (unique club kit pattern + giant club initials!) */}
        <div
          className={`relative flex flex-1 items-center justify-center overflow-hidden ${
            compact ? 'm-1.5 rounded-[6px]' : 'm-2.5 rounded-[10px]'
          } ${isLocked ? 'border border-white/[0.06]' : 'border border-white/25'}`}
        >
          {isLocked ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#121614]">
              <Lock className={compact ? 'h-4.5 w-4.5 text-[#4d5650]' : 'h-8 w-8 text-[#4d5650]'} />
              <span
                className={`font-display font-black tracking-[0.18em] text-[#4d5650] ${
                  compact ? 'text-[11px]' : 'text-[22px]'
                }`}
              >
                {stadium.clubShort}
              </span>
            </div>
          ) : (
            <>
              <ClubArtworkPattern stadium={stadium} isFCM={isFCM} />
              {/* Center crest plaque */}
              <div className="relative z-10 flex flex-col items-center">
                <span
                  className={`font-display leading-none font-black tracking-[0.04em] italic ${
                    compact ? 'text-[28px]' : 'text-[66px]'
                  }`}
                  style={{
                    color: initialsColor,
                    textShadow:
                      initialsColor === '#0a0f18'
                        ? '0 2px 0 rgba(255,255,255,0.45), 0 6px 14px rgba(0,0,0,0.28)'
                        : '0 3px 0 rgba(0,0,0,0.55), 0 10px 24px rgba(0,0,0,0.6)',
                  }}
                >
                  {stadium.clubShort}
                </span>
                {!compact && (
                  <span className="font-display mt-1.5 rounded-sm bg-black/60 px-2.5 py-0.5 text-[10px] font-extrabold tracking-[0.2em] text-[#f2efe9] uppercase ring-1 ring-white/20">
                    {stadium.league}. BUNDESLIGA · {stadium.city}
                  </span>
                )}
                {isFCM && (
                  <span
                    className={`font-display mt-1 font-black tracking-[0.14em] text-white uppercase ${
                      compact ? 'text-[6.2px] leading-tight' : 'text-[11.5px]'
                    }`}
                    style={{ textShadow: '0 1px 6px rgba(0,0,0,0.75)' }}
                  >
                    DIE GRÖẞTEN DER WELT
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* BOTTOM MATCH-ATTAX NAMEPLATE & STATS */}
        <div
          className={`relative z-10 ${compact ? 'px-1.5 pb-1.5' : 'px-2.5 pb-2.5'}`}
        >
          {/* Slanted banner nameplate */}
          <div
            className={`rounded-[6px] ${compact ? 'px-1.5 py-1' : 'px-2.5 py-1.5'}`}
            style={{
              background: isLocked
                ? '#1a201c'
                : isFCM
                ? 'linear-gradient(90deg, #004791, #0066cc)'
                : '#f2efe9',
            }}
          >
            <p
              className={`font-display truncate leading-tight font-black tracking-wide uppercase ${
                compact ? 'text-[9.5px]' : 'text-[16px]'
              } ${isLocked ? 'text-[#6a736d]' : isFCM ? 'text-white' : 'text-[#111512]'}`}
            >
              {isLocked ? 'NOCH GESPERRT' : stadium.name}
            </p>
            <p
              className={`truncate font-semibold ${
                compact ? 'text-[7.5px]' : 'text-[11px]'
              } ${isLocked ? 'text-[#4e5751]' : isFCM ? 'text-sky-100' : 'text-[#404943]'}`}
            >
              {isLocked ? stadium.city : stadium.club}
            </p>
          </div>

          {/* Crisp classic stat boxes (full card only) */}
          {!compact && !isLocked && (
            <>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                <div className="rounded-md bg-black/45 px-1.5 py-1.5 text-center ring-1 ring-white/10">
                  <p className="font-display text-[9px] font-bold tracking-[0.14em] text-[#9aa39d] uppercase">
                    Plätze
                  </p>
                  <p className="font-display tabular text-[14px] font-black text-white">
                    {formatNumber(stadium.capacity)}
                  </p>
                </div>
                <div className="rounded-md bg-black/45 px-1.5 py-1.5 text-center ring-1 ring-white/10">
                  <p className="font-display text-[9px] font-bold tracking-[0.14em] text-[#9aa39d] uppercase">
                    Jahr
                  </p>
                  <p className="font-display tabular text-[14px] font-black text-white">
                    {stadium.builtYear}
                  </p>
                </div>
                <div className="rounded-md bg-black/45 px-1.5 py-1.5 text-center ring-1 ring-white/10">
                  <p className="font-display text-[9px] font-bold tracking-[0.14em] text-[#9aa39d] uppercase">
                    Seit
                  </p>
                  <p className="font-display tabular text-[13px] font-black text-white">
                    {firstVisitDate ? formatDateShort(firstVisitDate) : '–'}
                  </p>
                </div>
              </div>

              <div className="mt-1.5 flex items-center justify-between px-0.5 text-[9px] font-bold tracking-[0.18em] text-[#8c968f] uppercase">
                <span>Pitch65 Official</span>
                {isFCM && (
                  <span className="inline-flex items-center gap-0.5 text-sky-200">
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
