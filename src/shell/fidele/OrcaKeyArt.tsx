import React from 'react';
import { orcaIconSrc } from '@/lib/icons/orca/orcaIcons';
import { useToolColour } from '@/utils/toolColourPrefs';

/** Icône d'Orca dessinée sur une touche du plateau (dans son SVG, donc en `image`), sur un carré de 24. */
export const OrcaKeyArt: React.FC<{ id: string; on?: boolean }> = ({ id, on }) => {
  const src = orcaIconSrc(id, useToolColour(), on);
  return src ? <image href={src} x={-3} y={-3} width={30} height={30} /> : null;
};
