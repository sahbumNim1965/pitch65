interface PitchLogoProps {
  size?: number;
  className?: string;
}

/**
 * Minimalist pure white isometric stadium emblem on black (matching the map markers).
 */
export function PitchLogo({ size = 28, className = '' }: PitchLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 40"
      fill="none"
      className={className}
      aria-label="Pitch65"
    >
      <polygon points="4,25 22,35 22,26 4,16" fill="#d4d4d4" />
      <polygon points="22,35 40,25 40,16 22,26" fill="#8f8f8f" />
      <polygon points="2,16 22,5 42,16 22,27" fill="#ffffff" />
      <polygon points="10.5,16 22,9.5 33.5,16 22,22.5" fill="#000000" />
      <line x1="17.5" y1="13.5" x2="26.5" y2="18.5" stroke="#ffffff" strokeWidth="1" />
    </svg>
  );
}
