// Copie de la bobine, avalée par le trou de ver : le dessin d'AmsSpool.tsx (viewBox 55 × 100) et de son ombre, refait dans un canevas
// pour que le moteur puisse la tordre.
import type { FilamentFinish } from '@/utils/filamentCatalog';
import { labelColor } from '../amsLabelColor';
import { BANDS, FLANGE_COLOR, GLINTS, SHADE_LIGHT, STRANDS } from '../spoolArt';

export interface SpoolLook {
  color: string;
  finish?: FilamentFinish | null;
  label?: string;
  width: number;
  height: number;
}

type Ctx = CanvasRenderingContext2D;

const LABEL_PX = 12;
/** Place laissée à l'ombre portée autour de la bobine (px). */
export const SPRITE_MARGIN = 52;

const REEL = [7, 9, 41, 82, 3] as const;

function fillBox(ctx: Ctx, [x, y, w, h, r]: readonly [number, number, number, number, number], fill: string | CanvasGradient) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function gradient(ctx: Ctx, from: number, to: number, stops: readonly (readonly [number, string])[]) {
  const shade = ctx.createLinearGradient(0, from, 0, to);
  for (const [at, color] of stops) shade.addColorStop(at, color);
  return shade;
}

function paintFinish(ctx: Ctx, finish: FilamentFinish | 'standard') {
  for (const { y, h, a, dark } of BANDS[finish]) {
    const ink = dark ? '0,0,0' : '255,255,255';
    const band = gradient(ctx, y, y + h, [
      [0, `rgba(${ink},0)`],
      [0.5, `rgba(${ink},${a})`],
      [1, `rgba(${ink},0)`],
    ]);
    fillBox(ctx, [7, y, 41, h, 0], band);
  }
  if (finish === 'matte') fillBox(ctx, REEL, 'rgba(128,128,128,0.12)');
  if (finish === 'sparkle') for (const [x, y] of GLINTS) fillBox(ctx, [x - 0.9, y - 0.9, 1.8, 1.8, 0.9], 'rgba(255,255,255,0.9)');
}

function paintReel(ctx: Ctx, { color, finish }: SpoolLook) {
  const key = finish ?? 'standard';
  fillBox(ctx, REEL, color);
  for (const x of STRANDS) fillBox(ctx, [x - 0.35, 9, 0.7, 82, 0], 'rgba(0,0,0,0.16)');
  const shade = gradient(ctx, 9, 91, [
    [0, 'rgba(0,0,0,0.5)'],
    [0.3, `rgba(255,255,255,${SHADE_LIGHT[key]})`],
    [0.55, 'rgba(0,0,0,0)'],
    [1, 'rgba(0,0,0,0.55)'],
  ]);
  fillBox(ctx, REEL, shade);
  paintFinish(ctx, key);
  fillBox(ctx, [0.1, 0.1, 8, 99.8, 3], FLANGE_COLOR);
  fillBox(ctx, [46.9, 0.1, 8, 99.8, 3], FLANGE_COLOR);
}

function paintLabel(ctx: Ctx, { color, label }: SpoolLook, family: string) {
  if (!label) return;
  ctx.rotate(-Math.PI / 2);
  ctx.font = `700 ${LABEL_PX}px ${family}`;
  ctx.letterSpacing = '0.06em';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = labelColor(color);
  ctx.fillText(label, 0, 0);
}

/** Dessin de la bobine et de son ombre, au centre d'un canevas plus grand de `SPRITE_MARGIN` de chaque côté. */
export function paintSpool(look: SpoolLook, density: number): HTMLCanvasElement | null {
  const reel = document.createElement('canvas');
  const canvas = document.createElement('canvas');
  const [w, h] = [look.width + 2 * SPRITE_MARGIN, look.height + 2 * SPRITE_MARGIN];
  reel.width = canvas.width = Math.ceil(w * density);
  reel.height = canvas.height = Math.ceil(h * density);
  const [ctx, out] = [reel.getContext('2d'), canvas.getContext('2d')];
  if (!ctx || !out) return null;
  const scale = [reel.width / w, reel.height / h] as const;
  ctx.setTransform((scale[0] * look.width) / 55, 0, 0, (scale[1] * look.height) / 100, scale[0] * SPRITE_MARGIN, scale[1] * SPRITE_MARGIN);
  paintReel(ctx, look);
  ctx.setTransform(scale[0], 0, 0, scale[1], reel.width / 2, reel.height / 2);
  paintLabel(ctx, look, getComputedStyle(document.body).fontFamily);
  out.shadowColor = 'rgba(0,0,0,0.45)';
  out.shadowBlur = 32 * density;
  out.shadowOffsetY = 14 * density;
  out.drawImage(reel, 0, 0);
  return canvas;
}
