import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ORB_DROPS } from '@/utils/orbFluid';

/** Durée du rassemblement, s : lent, c'est un geste d'apaisement. */
const GATHER = { duration: 1.1, ease: [0.16, 1, 0.3, 1] } as const;
const INK = '#5a3418';

/** Les couleurs de la sphère, en rond, qui convergent vers le centre et s'y fondent. */
const Gathering: React.FC = () => (
  <>
    {ORB_DROPS.map((drop, i) => {
      const angle = (i / ORB_DROPS.length) * 2 * Math.PI;
      return (
        <motion.circle
          key={drop.color}
          r={13}
          fill={drop.color}
          initial={{ cx: 50 + 36 * Math.cos(angle), cy: 50 + 36 * Math.sin(angle), opacity: 1 }}
          animate={{ cx: 50, cy: 50, opacity: 0 }}
          transition={GATHER}
        />
      );
    })}
  </>
);

/**
 * Visage bienveillant de l'Assistant (dessin d'Apex) : yeux fermés et souriants, joues roses, sourire doux. Il apparaît quand les
 * couleurs de la sphère se rassemblent ; `still` (miniature, mouvement réduit) le montre tout de suite.
 */
export const KindFace: React.FC<{ size: number; still?: boolean }> = ({ size, still = false }) => {
  const reduced = useReducedMotion();
  const animated = !still && !reduced;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {animated && <Gathering />}
      <motion.g
        initial={animated ? { opacity: 0, scale: 0.4 } : false}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ ...GATHER, delay: 0.35 }}
      >
        <circle cx="50" cy="50" r="40" fill="#ffd66b" />
        <circle cx="27" cy="60" r="8" fill="#ff8fa3" opacity="0.6" />
        <circle cx="73" cy="60" r="8" fill="#ff8fa3" opacity="0.6" />
        <g fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round">
          <path d="M29 45 q7 -8 14 0" />
          <path d="M57 45 q7 -8 14 0" />
          <path d="M34 63 q16 15 32 0" />
        </g>
      </motion.g>
    </svg>
  );
};
