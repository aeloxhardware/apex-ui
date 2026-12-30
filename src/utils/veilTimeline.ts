/**
 * Voile de changement d'espace : état partagé entre le Worker qui le peint (veil.worker.ts, hors du thread de
 * l'interface) et le verre des panneaux (GlassPanelBackdrop.tsx), qui redessine le même voile par-dessus la scène 3D
 * qu'il réfracte. La chronologie et le dessin sont dans electron/veil/tiles.mjs, que le rideau à part utilise aussi.
 */
export { BLUR_MS, TILE_ANIM_MS, TILE_COLS, TILE_ROWS, TILE_STEP_MS, drawVeilTiles, veilNow } from '../../electron/veil/tiles.mjs';

type VeilDirection = 'in' | 'out';
/** `start` : instant de départ en temps époque (`veilNow()`), commun au Worker et au thread principal. */
export interface VeilClock {
  dir: VeilDirection;
  start: number;
}

/** Voile en cours côté thread principal (lu par le verre) ; null = aucun. */
export const veilState: { clock: VeilClock | null } = { clock: null };
