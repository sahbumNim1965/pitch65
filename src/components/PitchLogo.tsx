interface PitchLogoProps {
  size?: number;
  className?: string;
}

/**
 * Pure minimalist black-and-white Pitch65 emblem: two angled floodlight masts.
 */
export function PitchLogo({ size = 28, className = '' }: PitchLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-label="Pitch65"
    >
      <line x1="38" y1="100" x2="43" y2="33" stroke="#ffffff" strokeWidth="6" strokeLinecap="square" />
      <rect x="27" y="23" width="28" height="12" transform="rotate(-14 41 29)" fill="#ffffff" />
      <line x1="82" y1="100" x2="77" y2="33" stroke="#ffffff" strokeWidth="6" strokeLinecap="square" />
      <rect x="65" y="23" width="28" height="12" transform="rotate(14 79 29)" fill="#ffffff" />
    </svg>
  );
}
