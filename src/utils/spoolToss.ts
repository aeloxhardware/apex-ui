// Bobine lâchée ou lancée hors de l'AMS : trajectoire à l'écran, en pixels de la fenêtre (y vers le bas). Logique pure,
// partagée par l'AMS, qui dessine le vol, et par la vue 3D, qui le prolonge sur le plateau.

import type { FilamentFinish } from './filamentCatalog';

interface Point {
  x: number;
  y: number;
}

/** Rectangle à l'écran (px de la fenêtre). */
export interface ScreenBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Centre de la bobine au lâcher (px) et vitesse (px/s). */
export interface Toss extends Point {
  vx: number;
  vy: number;
}

/** Bobine en vol : ce que l'AMS en dit à la vue 3D. */
export interface FlyingSpool extends Toss {
  id: string;
  /** Départ du vol (`performance.now()`) : les deux dessins suivent la même horloge. */
  start: number;
  width: number;
  height: number;
  color: string;
  finish: FilamentFinish | null;
  /** Matériau écrit sur le filament. */
  label: string;
}

/** Pesanteur à l'écran (px/s²) : assez vive pour qu'un lâcher simple traverse une fenêtre en moins d'une seconde. */
export const TOSS_GRAVITY = 2600;

/** Mouvement pris en compte au lâcher ; un pointeur immobile depuis plus longtemps ne lance rien. */
const VELOCITY_WINDOW_MS = 80;
const MAX_SPEED = 3600;
const STEP_S = 1 / 120;

export interface PointerSample extends Point {
  /** Instant (ms). */
  t: number;
}

/** Vitesse du pointeur au lâcher, d'après ses dernières positions. */
export function releaseVelocity(samples: readonly PointerSample[], now: number): { vx: number; vy: number } {
  const recent = samples.filter((s) => now - s.t <= VELOCITY_WINDOW_MS);
  const [first, last] = [recent[0], recent[recent.length - 1]];
  if (!first || !last || last.t <= first.t) return { vx: 0, vy: 0 };
  const seconds = (now - first.t) / 1000;
  const vx = (last.x - first.x) / seconds;
  const vy = (last.y - first.y) / seconds;
  const tooFast = Math.max(1, Math.hypot(vx, vy) / MAX_SPEED);
  return { vx: vx / tooFast, vy: vy / tooFast };
}

export const tossAt = (toss: Toss, t: number): Point => ({
  x: toss.x + toss.vx * t,
  y: toss.y + toss.vy * t + (TOSS_GRAVITY / 2) * t * t,
});

/** Tour de la bobine sur elle-même pendant le vol (rad/s, sens des aiguilles d'une montre) : elle suit son élan. */
export const tossSpin = (toss: Toss): number => Math.max(-9, Math.min(9, toss.vx / 160));

/** Premier instant où le centre franchit le bas ou un côté de la fenêtre. Le haut est ouvert : ce qui monte retombe. */
export function leaveTime(toss: Toss, view: { width: number; height: number }): number {
  if (toss.x <= 0 || toss.x >= view.width || toss.y >= view.height) return 0;
  const bottom = (-toss.vy + Math.sqrt(toss.vy ** 2 + 2 * TOSS_GRAVITY * (view.height - toss.y))) / TOSS_GRAVITY;
  if (toss.vx === 0) return bottom;
  const side = ((toss.vx > 0 ? view.width : 0) - toss.x) / toss.vx;
  return Math.min(bottom, side);
}

/** Point ramené dans la fenêtre, et direction de l'intérieur s'il est sur un bord ((0, 0) en pleine fenêtre). */
export function burstPoint(p: Point, view: { width: number; height: number }): Point & { inX: number; inY: number } {
  const x = Math.min(Math.max(p.x, 0), view.width);
  const y = Math.min(Math.max(p.y, 0), view.height);
  const inX = Number(x <= 1) - Number(x >= view.width - 1);
  const inY = Number(y <= 1) - Number(y >= view.height - 1);
  const length = Math.hypot(inX, inY) || 1;
  return { x, y, inX: inX / length, inY: inY / length };
}

/**
 * Première portion de la descente où la bobine peut se poser (`lands`), entre deux instants ; `null` si elle n'en croise
 * aucune avant `until`. En montant, elle passe devant le plateau sans le toucher.
 */
function landingSpan(toss: Toss, until: number, lands: (p: Point) => boolean): { from: number; to: number } | null {
  let from: number | null = null;
  let t = Math.max(0, -toss.vy / TOSS_GRAVITY);
  for (; t <= until; t += STEP_S) {
    const over = lands(tossAt(toss, t));
    if (over && from === null) from = t;
    if (!over && from !== null) break;
  }
  return from === null ? null : { from, to: t - STEP_S };
}

/** Part de la traversée du plateau avant l'impact, et durée maximale : lâchée au-dessus, elle tombe juste en dessous. */
const LANDING_SHARE = 0.6;
const LANDING_MAX_S = 0.3;

/** Instant de l'impact sur le plateau, ou `null` s'il est hors d'atteinte. */
export function landingTime(toss: Toss, until: number, lands: (p: Point) => boolean): number | null {
  const span = landingSpan(toss, until, lands);
  return span && span.from + Math.min(LANDING_MAX_S, LANDING_SHARE * (span.to - span.from));
}

/** Premier instant avant l'impact où la bobine est entièrement au-dessus de la vue 3D (`clear`) ; `null` si jamais. */
export function takeOverTime(toss: Toss, landing: number, clear: (p: Point) => boolean): number | null {
  for (let t = 0; t <= landing; t += STEP_S) if (clear(tossAt(toss, t))) return t;
  return null;
}
