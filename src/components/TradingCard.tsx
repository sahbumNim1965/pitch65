import { Lock } from 'lucide-react';
import type { CardTier, Stadium } from '../types';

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

function getLeagueFullName(league: 1 | 2 | 3): string {
  if (league === 1) return '1. BUNDESLIGA';
  if (league === 2) return '2. BUNDESLIGA';
  return '3. LIGA';
}

/**
 * Match-Attax-inspired Stadium Trading Card:
 * - Zero fake/invented club logos! Clean bold club initials centerpiece + full written club & league names!
 * - Real scanned metallic foil cardstock textures (fcm-card-art.jpg & base-foil-tex.jpg).
 * - Exclusive 1. FC Magdeburg card with "DIE GRÖẞTEN DER WELT".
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
  const leagueFull = getLeagueFullName(stadium.league);

  const editionText = isFCM
    ? 'DIE GRÖẞTEN DER WELT'
    : isPrism
    ? 'PRISM EDITION'
    : isDual
    ? 'DUAL FOIL'
    : isSingle
    ? 'LIMITED FOIL'
    : 'BASE CARD';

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
      <div
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden ${
          compact ? 'rounded-[1px]' : 'rounded-[2px]'
        }`}
        style={{ backgroundColor: isLocked ? '#111111' : primary }}
      >
        {/* Real scanned holographic cardstock texture tinted in club colors */}
        {!isLocked && (
          <>
            <img
              src={isFCM ? './art/fcm-card-art.jpg' : './art/base-foil-tex.jpg'}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={isFCM ? { opacity: 1 } : { mixBlendMode: 'hard-light', opacity: 0.85 }}
            />

            {!isFCM && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `linear-gradient(128deg, ${primary}aa 0%, transparent 46%, ${secondary}cc 100%)`,
                  mixBlendMode: 'multiply',
                }}
              />
            )}

            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%]"
              style={{
                background: isFCM
                  ? 'linear-gradient(180deg, transparent 0%, rgba(0,22,52,0.8) 52%, rgba(0,12,30,0.97) 100%)'
                  : 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.74) 50%, rgba(0,0,0,0.96) 100%)',
              }}
            />
          </>
        )}

        {/* Foil shimmer sweep */}
        {!isLocked && (isSingle || isDual || isPrism || isFCM) && (
          <div
            className="card-foil-sweep pointer-events-none absolute inset-0 z-10 mix-blend-screen"
            style={{
              opacity: isFCM ? 0.44 : isPrism ? 0.46 : isDual ? 0.34 : 0.24,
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

        {isFCM && (
          <>
            <span className="fcm-sparkle pointer-events-none absolute top-[18%] right-[16%] z-10 h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_12px_#fff]" />
            <span
              className="fcm-sparkle pointer-events-none absolute top-[44%] left-[12%] z-10 h-1.5 w-1.5 rounded-full bg-sky-200 shadow-[0_0_10px_#bae6fd]"
              style={{ animationDelay: '0.9s' }}
            />
          </>
        )}

        {!isLocked && (
          <div
            className="pointer-events-none absolute inset-0 z-10 opacity-30 mix-blend-overlay"
            style={{
              background: `radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.92), transparent 55%)`,
            }}
          />
        )}

        {/* Inner printed ink frame */}
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            boxShadow: isLocked
              ? 'inset 0 0 0 1px rgba(255,255,255,0.08)'
              : 'inset 0 0 0 2px rgba(0,0,0,0.45), inset 0 0 18px rgba(0,0,0,0.35)',
          }}
        />

        {/* TOP HEADER: Full written league name left · PITCH65 wordmark right (no fake logos!) */}
        <div className={`relative z-20 flex items-center justify-between gap-1 ${compact ? 'p-1.5' : 'p-3'}`}>
          <span
            className={`font-display leading-none font-black tracking-[0.08em] uppercase ${
              compact ? 'text-[6px]' : 'text-[11.5px]'
            } ${isLocked ? 'text-[#5a5a5a]' : 'text-white'}`}
            style={isLocked ? undefined : { textShadow: '0 1px 6px rgba(0,0,0,0.85)' }}
          >
            {leagueFull}
          </span>

          <span
            className={`font-display leading-none font-black tracking-[0.06em] italic ${
              compact ? 'text-[6.8px]' : 'text-[14px]'
            } ${isLocked ? 'text-[#444]' : 'text-white'}`}
            style={isLocked ? undefined : { textShadow: '0 2px 6px rgba(0,0,0,0.8)' }}
          >
            PITCH65
          </span>
        </div>

        {/* CENTER: Clean bold club initials (no invented crest logos!) */}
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
                compact ? 'text-[34px]' : 'text-[92px]'
              }`}
              style={{
                color: '#ffffff',
                textShadow: isFCM
                  ? '0 4px 0 #003570, 0 12px 26px rgba(0,0,0,0.88)'
                  : '0 4px 0 rgba(0,0,0,0.82), 0 12px 26px rgba(0,0,0,0.88)',
              }}
            >
              {stadium.clubShort}
            </span>
          )}
        </div>

        {/* BOTTOM: Full club name + Stadium name + edition left · mini pitch + 2 tall stats right */}
        <div className={`relative z-20 flex items-end justify-between gap-1.5 ${compact ? 'p-1.5 pt-0' : 'p-3 pt-0'}`}>
          <div className="min-w-0 flex-1">
            {!isLocked && (
              <p
                className={`font-display leading-tight font-bold tracking-[0.04em] uppercase ${
                  compact ? 'truncate text-[5.8px]' : 'line-clamp-1 text-[11px]'
                } ${isFCM ? 'text-sky-200' : 'text-white/85'}`}
              >
                {stadium.club}
              </p>
            )}
            <p
              className={`font-display font-black tracking-tight uppercase ${
                compact
                  ? 'truncate text-[8.4px] leading-tight'
                  : stadium.name.length > 22
                  ? 'line-clamp-2 text-[16px] leading-[1.02]'
                  : 'line-clamp-2 text-[20px] leading-[1.02]'
              } ${isLocked ? 'text-[#555]' : 'text-white'}`}
            >
              {isLocked ? stadium.city : stadium.name}
            </p>
            <div className={`my-0.5 h-[1px] w-full ${isLocked ? 'bg-[#2a2a2a]' : 'bg-white/40'}`} />
            <div className="flex items-center justify-between gap-1">
              <p
                className={`font-display truncate leading-none font-extrabold tracking-[0.08em] uppercase ${
                  compact ? 'text-[5px]' : 'text-[10.5px]'
                } ${isLocked ? 'text-[#444]' : isFCM ? 'text-sky-200' : 'text-[#e5e5e5]'}`}
              >
                {isLocked ? 'GESPERRT' : editionText}
              </p>
              {!compact && !isLocked && (
                <span className="font-display shrink-0 text-[9.5px] font-bold tracking-wider text-white/60">
                  {cardNum}
                </span>
              )}
            </div>
          </div>

          {!isLocked && (
            <div className={`flex shrink-0 items-end ${compact ? 'gap-1' : 'gap-2'}`}>
              {!compact && (
                <svg width="20" height="28" viewBox="0 0 22 30" className="mb-0.5 opacity-85">
                  <rect x="1" y="1" width="20" height="28" fill="rgba(0,0,0,0.45)" stroke="#ffffff" strokeWidth="1.2" />
                  <line x1="1" y1="15" x2="21" y2="15" stroke="#ffffff" strokeWidth="1" />
                  <circle cx="11" cy="15" r="3.5" fill="none" stroke="#ffffff" strokeWidth="1" />
                  <rect x="6" y="1" width="10" height="5" fill="none" stroke="#ffffff" strokeWidth="1" />
                  <rect x="6" y="24" width="10" height="5" fill="none" stroke="#ffffff" strokeWidth="1" />
                </svg>
              )}

              <div className="flex flex-col items-center leading-none">
                <span className={`font-display tabular font-black text-white ${compact ? 'text-[10px]' : 'text-[26px]'}`}>
                  {visitCount}×
                </span>
                <span className={`font-display font-bold tracking-[0.08em] text-white/70 uppercase ${compact ? 'text-[4.2px]' : 'text-[8.5px]'}`}>
                  BES
                </span>
              </div>

              <div className="flex flex-col items-center leading-none">
                <span className={`font-display tabular font-black text-white ${compact ? 'text-[10px]' : 'text-[26px]'}`}>
                  {formatCapShort(stadium.capacity)}
                </span>
                <span className={`font-display font-bold tracking-[0.08em] text-white/70 uppercase ${compact ? 'text-[4.2px]' : 'text-[8.5px]'}`}>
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
