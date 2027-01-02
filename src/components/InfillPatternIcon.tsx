import React from 'react';
import { patternIconSrc } from '@/lib/icons/creality/patternIcons';

/** Icône d'un motif de remplissage, d'après Creality Print. */
export const InfillPatternIcon: React.FC<{ pattern: string; size?: number }> = ({ pattern, size = 24 }) => {
  const src = patternIconSrc(pattern);
  return src ? <img src={src} alt="" width={size} height={size} draggable={false} className="shrink-0" /> : null;
};
