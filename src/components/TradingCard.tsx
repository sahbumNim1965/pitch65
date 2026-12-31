import { Lock } from 'lucide-react';
import type { CardTier, Stadium } from '../types';
import { getCardTierLabel } from '../utils/format';

interface TradingCardProps {
  stadium: Stadium;
  tier: CardTier;
  visitCount: number;
  firstVisitDate?: string;
  compact?: boolean;
  tiltX?: number;
  tiltY?: number;
}

function formatCapShort(cap: number): string {
  if (cap >= 1000) return `${Math.round(cap / 1000)}K`;
  return String(cap);
}

/**
 * Authentic Topps Match Attax Limited Edition style Stadium Trading Card.
 * Built directly on photorealistic scanned holographic foil textures:
 * - public/art/fcm-card-art.jpg  (exclusive blue/white diamond foil for 1. FC Magdeburg)
 * - public/art/base-foil-tex.jpg (neutral metallic foil tinted in each club's real colors)
 */
export function TradingCard({
  stadium,
  tier,
  visitCount,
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

  const editionText = isFCM
    ? 'DIE GRÖẞTEN DER WELT'
    : isPrism
    ? 'PRISM EDITION'
    : isDual
    ? 'DUAL FOIL'
    : isSingle
    ? 'LIMITED FOIL'
    : 'MATCH EDITION';

  const bgWord = isFCM
    ? 'MAGDEBURG'
    : isPrism
    ? 'LIMITED EDITION'
    : `${stadium.league}. BUNDESLIGA`;

  const outerFrame = isLocked
    ? '#1f1f1f'
    : isFCM
    ? '#dbeafe'
    : isPrism
    ? '#e5e5e5'
    : '#d4d4d4';

  const cardNum = `P65-${stadium.league}${String(stadium.builtYear).slice(-2)}`;

  return (
    <div
      className={`card-print-edge relative overflow-hidden select-none ${
        compact ? 'rounded-[3px] p-[2px]' : 'rounded-[5px] p-[5px]'
      } ${isPrism ? 'card-prism-shift' : ''}`}
      style={{
        backgroundColor: outerFrame,
        aspectRatio: '3 / 4.25',
      }}
    >
      {/* Inner full-bleed printed foil card canvas */}
      <div
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden ${
          compact ? 'rounded-[1px]' : 'rounded-[2px]'
        }`}
        style={{ backgroundColor: isLocked ? '#111111' : primary }}
      >
        {/* Real scanned holographic cardstock texture */}
        {!isLocked && (
          <>
            <img
              src={isFCM ? './art/fcm-card-art.jpg' : './art/base-foil-tex.jpg'}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={
                isFCM
                  ? { opacity: 1 }
                  : { mixBlendMode: 'hard-light', opacity: 0.88 }
              }
            />

            {/* Secondary club color diagonal wash (for non-FCM cards) */}
            {!isFCM && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `linear-gradient(128deg, ${primary}aa 0%, transparent 46%, ${secondary}cc 100%)`,
                  mixBlendMode: 'multiply',
                }}
              />
            )}

            {/* Giant angled metallic background text (iconic Match Attax detail!) */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
              <span
                className={`font-display -rotate-[24deg] leading-[0.82] font-black tracking-[0.04em] whitespace-nowrap uppercase ${
                  compact ? 'text-[26px]' : 'text-[70px]'
                }`}
                style={{
                  color: isFCM ? 'rgba(255,255,255,0.2)' : 'rgba(255,215,90,0.34)',
                  textShadow: isFCM
                    ? '0 2px 14px rgba(0,82,165,0.75)'
                    : '0 2px 10px rgba(0,0,0,0.45)',
                }}
              >
                {bgWord}
                <br />
                {isFCM ? 'LIMITED EDITION' : stadium.clubShort}
              </span>
            </div>

            {/* Bottom ink fade so crisp white typography pops */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%]"
              style={{
                background: isFCM
                  ? 'linear-gradient(180deg, transparent 0%, rgba(0,22,52,0.78) 54%, rgba(0,12,30,0.96) 100%)'
                  : 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.72) 52%, rgba(0,0,0,0.95) 100%)',
              }}
            />
          </>
        )}

        {/* Foil shimmer layers for upgrade tiers */}
        {!isLocked && (isSingle || isDual || isPrism || isFCM) && (
          <div
            className="card-foil-sweep pointer-events-none absolute inset-0 z-10 mix-blend-screen"
            style={{
              opacity: isFCM ? 0.45 : isPrism ? 0.48 : isDual ? 0.36 : 0.25,
              backgroundImage: isFCM
                ? 'linear-gradient(118deg, transparent 18%, rgba(255,255,255,0.3) 40%, rgba(125,211,252,0.78) 48%, rgba(255,255,255,0.92) 52%, transparent 74%)'
                : isPrism
                ? 'linear-gradient(122deg, transparent 12%, rgba(253,224,71,0.58) 34%, rgba(255,255,255,0.8) 50%, rgba(56,189,248,0.68) 68%, transparent 88%)'
                : isDual
                ? `linear-gradient(118deg, transparent 18%, ${primary}cc 40%, rgba(255,255,255,0.7) 50%, ${secondary}cc 62%, transparent 84%)`
                : `linear-gradient(118deg, transparent 22%, ${primary}aa 48%, rgba(255,255,255,0.65) 52%, transparent 74%)`,
            }}
          />
        )}

        {/* FCM signature sparkle glints */}
        {isFCM && (
          <>
            <span className="fcm-sparkle pointer-events-none absolute top-[18%] right-[16%] z-10 h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_12px_#fff]" />
            <span
              className="fcm-sparkle pointer-events-none absolute top-[44%] left-[12%] z-10 h-1.5 w-1.5 rounded-full bg-sky-200 shadow-[0_0_10px_#bae6fd]"
              style={{ animationDelay: '0.9s' }}
            />
          </>
        )}

        {/* Specular pointer/gyro reflection */}
        {!isLocked && (
          <div
            className="pointer-events-none absolute inset-0 z-10 opacity-32 mix-blend-overlay"
            style={{
              background: `radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.92), transparent 55%)`,
            }}
          />
        )}

        {/* Rough dark inner printed ink edge */}
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            boxShadow: isLocked
              ? 'inset 0 0 0 1px rgba(255,255,255,0.08)'
              : 'inset 0 0 0 2px rgba(0,0,0,0.45), inset 0 0 18px rgba(0,0,0,0.35)',
          }}
        />

        {/* TOP ROW (left: circular league+club badges · right: PITCH65 logo mark like TOPPS) */}
        <div className={`relative z-20 flex items-start justify-between ${compact ? 'p-1.5' : 'p-3'}`}>
          <div className="flex flex-col items-center gap-1">
            {!isLocked && (
              <>
                <span
                  className={`font-display flex items-center justify-center rounded-full border border-white/60 bg-black/80 font-black text-white ${
                    compact ? 'h-4.5 w-4.5 text-[7px]' : 'h-9 w-9 text-[12px]'
                  }`}
                >
                  {stadium.league}L
                </span>
                <span
                  className={`font-display flex items-center justify-center rounded-full border border-white/75 font-black ${
                    compact ? 'h-4.5 w-4.5 text-[6px]' : 'h-9 w-9 text-[10px]'
                  }`}
                  style={{
                    backgroundColor: primary,
                    color: stadium.accentText ?? '#ffffff',
                  }}
                >
                  {stadium.clubShort}
                </span>
              </>
            )}
            {isLocked && (
              <span
                className={`font-display font-bold tracking-[0.12em] text-[#5c5c5c] uppercase ${
                  compact ? 'text-[7px]' : 'text-[10px]'
                }`}
              >
                {stadium.league}. LIGA
              </span>
            )}
          </div>

          <span
            className={`font-display leading-none font-black tracking-[0.06em] italic ${
              compact ? 'text-[7.5px]' : 'text-[15px]'
            } ${isLocked ? 'text-[#444]' : 'text-white'}`}
            style={
              isLocked
                ? undefined
                : { textShadow: '0 2px 6px rgba(0,0,0,0.8)' }
            }
          >
            PITCH65
          </span>
        </div>

        {/* CENTER HERO INITIALS (or Locked silhouette) */}
        <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-1">
          {isLocked ? (
            <div className="flex flex-col items-center gap-1">
              <Lock className={compact ? 'h-4 w-4 text-[#3e3e3e]' : 'h-9 w-9 text-[#3e3e3e]'} />
              <span
                className={`font-display font-black tracking-[0.14em] text-[#3e3e3e] ${
                  compact ? 'text-[11px]' : 'text-[26px]'
                }`}
              >
                {stadium.clubShort}
              </span>
            </div>
          ) : (
            <span
              className={`font-display leading-none font-black tracking-[-0.02em] italic ${
                compact ? 'text-[31px]' : 'text-[86px]'
              }`}
              style={{
                color: '#ffffff',
                textShadow: isFCM
                  ? '0 4px 0 #003570, 0 10px 26px rgba(0,0,0,0.85)'
                  : '0 4px 0 rgba(0,0,0,0.8), 0 12px 26px rgba(0,0,0,0.85)',
              }}
            >
              {stadium.clubShort}
            </span>
          )}
        </div>

        {/* BOTTOM MATCH-ATTAX SIGNATURE LAYOUT (Name+Edition left · Mini-Pitch + Two giant stats right!) */}
        <div className={`relative z-20 flex items-end justify-between gap-1 ${compact ? 'p-1.5 pt-0' : 'p-3 pt-0'}`}>
          <div className="min-w-0 flex-1">
            <p
              className={`font-display truncate leading-none font-black tracking-tight uppercase ${
                compact ? 'text-[9px]' : 'text-[22px]'
              } ${isLocked ? 'text-[#555]' : 'text-white'}`}
            >
              {isLocked ? stadium.city : stadium.name}
            </p>
            <div
              className={`my-0.5 h-[1px] w-full ${
                isLocked ? 'bg-[#2a2a2a]' : 'bg-white/40'
              }`}
            />
            <div className="flex items-center justify-between gap-1">
              <p
                className={`font-display truncate leading-none font-extrabold tracking-[0.1em] uppercase ${
                  compact ? 'text-[5.5px]' : 'text-[11px]'
                } ${
                  isLocked
                    ? 'text-[#444]'
                    : isFCM
                    ? 'text-sky-200'
                    : 'text-[#e5e5e5]'
                }`}
              >
                {isLocked ? 'GESPERRT' : editionText}
              </p>
              {!compact && !isLocked && (
                <span className="font-display shrink-0 text-[9.5px] font-bold tracking-wider text-white/60">
                  {cardNum}
                </span>
              )}
            </div>
            {!compact && !isLocked && !isFCM && (
              <p className="font-display mt-0.5 truncate text-[9px] font-bold tracking-[0.1em] text-white/65 uppercase">
                {stadium.club} · {getCardTierLabel(tier)}
              </p>
            )}
          </div>

          {/* Right side: iconic mini pitch diagram + 2 tall condensed stat numbers! */}
          {!isLocked && (
            <div className={`flex shrink-0 items-end ${compact ? 'gap-1' : 'gap-2'}`}>
              {!compact && (
                <svg
                  width="22"
                  height="30"
                  viewBox="0 0 22 30"
                  className="mb-0.5 opacity-85"
                >
                  <rect x="1" y="1" width="20" height="28" fill="rgba(0,0,0,0.45)" stroke="#ffffff" strokeWidth="1.2" />
                  <line x1="1" y1="15" x2="21" y2="15" stroke="#ffffff" strokeWidth="1" />
                  <circle cx="11" cy="15" r="3.5" fill="none" stroke="#ffffff" strokeWidth="1" />
                  <rect x="6" y="1" width="10" height="5" fill="none" stroke="#ffffff" strokeWidth="1" />
                  <rect x="6" y="24" width="10" height="5" fill="none" stroke="#ffffff" strokeWidth="1" />
                </svg>
              )}

              <div className="flex flex-col items-center leading-none">
                <span
                  className={`font-display tabular font-black text-white ${
                    compact ? 'text-[10px]' : 'text-[27px]'
                  }`}
                >
                  {visitCount}×
                </span>
                <span
                  className={`font-display font-bold tracking-[0.08em] text-white/70 uppercase ${
                    compact ? 'text-[4.5px]' : 'text-[8.5px]'
                  }`}
                >
                  BES
                </span>
              </div>

              <div className="flex flex-col items-center leading-none">
                <span
                  className={`font-display tabular font-black text-white ${
                    compact ? 'text-[10px]' : 'text-[27px]'
                  }`}
                >
                  {formatCapShort(stadium.capacity)}
                </span>
                <span
                  className={`font-display font-bold tracking-[0.08em] text-white/70 uppercase ${
                    compact ? 'text-[4.5px]' : 'text-[8.5px]'
                  }`}
                >
                  KAP
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
