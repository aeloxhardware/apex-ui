import React, { useMemo } from 'react';
import { USING_DOT_COUNT, micOffDots } from './micOffDots';
import styles from './MicOffOrb.module.scss';

/** Rouge d'alerte d'Apex (le même que le verrou et les collisions). */
const ALERT_RED = '#ff2d55';

interface MicOffOrbProps {
  /** Côté de la sphère, en px (même repère que `Orb`). */
  size: number;
}

/**
 * Animation « micro en panne » de la sphère : un microphone barré d'un trait rouge, en points. La densité et la taille des
 * points reprennent celles de l'état « using » (flèche) de `thinking-orbs`, dont les formules sont reprises ici : environ
 * 1 000 points, plus fins quand la sphère est petite. Seul le trait rouge respire (lentement, sans flash).
 */
export const MicOffOrb: React.FC<MicOffOrbProps> = ({ size }) => {
  const dots = useMemo(() => micOffDots(USING_DOT_COUNT), []);
  const density = Math.max(4, USING_DOT_COUNT / size);
  const dotRadius = (size / 64) ** 0.6 * (0.72 * Math.sqrt(4 / density));
  const half = size / 2;
  const reach = half * 0.8;
  return (
    <svg className={styles.orb} width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Micro en panne">
      {dots.map((d, i) => (
        <circle
          key={i}
          className={d.slash ? styles.slash : undefined}
          cx={half + d.x * reach}
          cy={half + d.y * reach}
          r={dotRadius}
          fill={d.slash ? ALERT_RED : 'currentColor'}
          fillOpacity={d.slash ? 1 : 0.8}
        />
      ))}
    </svg>
  );
};
