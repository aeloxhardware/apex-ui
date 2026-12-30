// Traits communs du dessin de la bobine (AmsSpool.tsx), de son volume dans la vue 3D (viewport/spoolMesh.ts) et de sa copie avalée par
// l'explosion (explosion/spoolSprite.ts).
import type { FilamentFinish } from '@/utils/filamentCatalog';

/** Joues : gris 474951 en toute position (dans l'AMS, en vol, sur la fiche), quel que soit le profil (user, 2026-11-25). */
export const FLANGE_COLOR = '#474951';

/** Spires du filament, en abscisses du viewBox 55 × 100. */
export const STRANDS = [14, 19, 24, 29, 34, 39, 44];

/** Reflet = bande horizontale sur le cylindre (axe horizontal) : position et hauteur en unités du viewBox, opacité. */
interface Band {
  y: number;
  h: number;
  a: number;
  dark?: true;
}
export type FinishKey = FilamentFinish | 'standard';

// Éclat de chaque aspect. `standard` = aspect non renseigné dans le profil : reflet discret, sans rien promettre.
export const BANDS: Record<FinishKey, Band[]> = {
  matte: [],
  standard: [{ y: 18, h: 22, a: 0.14 }],
  satin: [{ y: 16, h: 28, a: 0.24 }],
  glossy: [
    { y: 19, h: 9, a: 0.8 },
    { y: 72, h: 5, a: 0.28 },
  ],
  silk: [
    { y: 12, h: 42, a: 0.42 },
    { y: 60, h: 24, a: 0.2 },
  ],
  metallic: [
    { y: 12, h: 10, a: 0.6 },
    { y: 38, h: 16, a: 0.32, dark: true },
    { y: 60, h: 9, a: 0.45 },
    { y: 76, h: 10, a: 0.3, dark: true },
  ],
  sparkle: [{ y: 18, h: 22, a: 0.14 }],
};
// Éclat du haut du cylindre (dégradé d'ombrage) : nul pour un filament mat.
export const SHADE_LIGHT: Record<FinishKey, number> = {
  matte: 0,
  standard: 0.2,
  satin: 0.22,
  glossy: 0.24,
  silk: 0.3,
  metallic: 0.28,
  sparkle: 0.2,
};
export const GLINTS = [
  [14, 20],
  [30, 33],
  [41, 14],
  [22, 52],
  [37, 66],
  [12, 78],
  [44, 44],
  [27, 84],
  [34, 24],
] as const;
