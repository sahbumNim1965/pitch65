interface PitchLogoProps {
  size?: number;
  className?: string;
}

/**
 * Minimalist architectural stadium & floodlight logo for Pitch65.
 */
export function PitchLogo({ size = 28, className = '' }: PitchLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-label="Pitch65 Logo"
    >
      {/* Floodlight masts */}
      <line x1="25" y1="26" x2="31" y2="66" stroke="#f2efe9" strokeWidth="5.5" strokeLinecap="round" />
      <rect x="16" y="20" width="18" height="8" rx="2.5" transform="rotate(-10 25 24)" fill="#eab308" />

      <line x1="95" y1="26" x2="89" y2="66" stroke="#f2efe9" strokeWidth="5.5" strokeLinecap="round" />
      <rect x="86" y="20" width="18" height="8" rx="2.5" transform="rotate(10 95 24)" fill="#eab308" />

      {/* Subtle light beams */}
      <line x1="29" y1="30" x2="43" y2="48" stroke="#eab308" strokeOpacity="0.38" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="91" y1="30" x2="77" y2="48" stroke="#eab308" strokeOpacity="0.38" strokeWidth="2.5" strokeLinecap="round" />

      {/* Stadium roof arch */}
      <path d="M 18 68 Q 60 44 102 68" stroke="#f2efe9" strokeWidth="6" strokeLinecap="round" />
      {/* Stadium bowl */}
      <path
        d="M 24 69 L 32 89 Q 60 95 88 89 L 96 69"
        fill="rgba(34,160,85,0.28)"
        stroke="#f2efe9"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {/* Pitch horizon line */}
      <line x1="16" y1="98" x2="104" y2="98" stroke="#22a055" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}
