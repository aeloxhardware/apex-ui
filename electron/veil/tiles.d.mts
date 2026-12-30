import type { VeilClock } from '../../src/utils/veilTimeline';

export const TILE_COLS: number;
export const TILE_ROWS: number;
export const TILE_STEP_MS: number;
export const TILE_ANIM_MS: number;
export const BLUR_MS: number;
export const veilNow: () => number;
/** Dessine les tuiles à l'instant `now` (pixels CSS) ; vrai quand l'animation est terminée. */
export function drawVeilTiles(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  W: number,
  H: number,
  dpr: number,
  clock: VeilClock,
  now: number,
): boolean;
