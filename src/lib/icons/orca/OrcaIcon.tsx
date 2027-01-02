import React from 'react';
import { orcaFileSrc } from './orcaIcons';

/** Icône d'Orca Slicer par nom de fichier, trait clair et accent orange ; rien si le fichier n'est pas dans ce dossier. */
export const OrcaIcon: React.FC<{ file: string; size?: number }> = ({ file, size = 16 }) => {
  const src = orcaFileSrc(file);
  return src ? <img src={src} alt="" width={size} height={size} draggable={false} data-apex-orca="" /> : null;
};
