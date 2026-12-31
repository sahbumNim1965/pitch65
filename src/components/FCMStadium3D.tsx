import { STADIUM_BY_ID } from '../data/stadiums';
import { Stadium3DModel } from './Stadium3DModel';

interface FCMStadium3DProps {
  className?: string;
  size?: number;
  autoRotate?: boolean;
  interactive?: boolean;
  glow?: boolean;
}

export function FCMStadium3D({
  className = '',
  size = 220,
  autoRotate = true,
  interactive = true,
}: FCMStadium3DProps) {
  const fcm = STADIUM_BY_ID['fcm'];
  if (!fcm) return null;
  return (
    <div className={className}>
      <Stadium3DModel
        stadium={fcm}
        size={size}
        autoRotate={autoRotate}
        interactive={interactive}
      />
    </div>
  );
}
