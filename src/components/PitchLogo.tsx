interface PitchLogoProps {
  size?: number;
  className?: string;
}

/**
 * Minimalist pure white isometric stadium emblem on black:
 * clean floating roof gap, zero center line.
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
      <polygon points="4,27 22,37 22,28.5 4,18.5" fill="#d4d4d4" />
      <polygon points="22,37 40,27 40,18.5 22,28.5" fill="#8f8f8f" />
      <polygon points="2,15 22,4 42,15 22,26" fill="#ffffff" />
      <polygon points="10.5,15 22,8.5 33.5,15 22,21.5" fill="#000000" />
    </svg>
  );
}
