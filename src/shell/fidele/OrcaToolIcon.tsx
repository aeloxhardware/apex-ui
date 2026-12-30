import React from 'react';
import { orcaIconSrc } from '@/lib/icons/orca/orcaIcons';
import { useToolColour } from '@/utils/toolColourPrefs';

/** Icône d'Orca d'un outil de la barre ; rien si Orca n'en a pas (l'appelant garde alors celle d'Apex). */
export const OrcaToolIcon: React.FC<{ id: string; size?: number }> = ({ id, size = 32 }) => {
  const src = orcaIconSrc(id, useToolColour());
  return src ? <img src={src} alt="" width={size} height={size} draggable={false} /> : null;
};
