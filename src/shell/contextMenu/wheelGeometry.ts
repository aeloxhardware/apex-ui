/** Géométrie de la Roue (logique pure). Le premier secteur est en haut, les suivants dans le sens des aiguilles d'une montre. */
import type { Size } from '../fidele/menuPlace';

export interface Point {
  x: number;
  y: number;
}

/** Rayons (px) : bord du bouton central, bord de la roue, milieu des noms. */
export const WHEEL = { inner: 46, outer: 174, label: 114 };
const EDGE = 8;
/** Jour entre deux secteurs, à leur bord extérieur (rad). */
const GAP = 0.018;

const stepOf = (count: number) => (2 * Math.PI) / count;
const angleOf = (index: number, count: number) => -Math.PI / 2 + stepOf(count) * index;
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));
const on = (radius: number, angle: number): Point => ({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) });
const text = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Secteur sous un point donné par rapport au centre ; « center » et « outside » : en deçà et au-delà de l'anneau. */
export function sectorAt({ x, y }: Point, count: number): number | 'center' | 'outside' {
  const radius = Math.hypot(x, y);
  if (radius < WHEEL.inner) return 'center';
  if (radius > WHEEL.outer) return 'outside';
  const turns = (Math.atan2(y, x) + Math.PI / 2) / stepOf(count);
  return ((Math.round(turns) % count) + count) % count;
}

/** Tracé SVG d'un secteur, autour de l'origine. */
export function sectorPath(index: number, count: number): string {
  const { inner, outer } = WHEEL;
  const from = angleOf(index, count) - stepOf(count) / 2;
  const to = from + stepOf(count);
  // Le même jour en pixels au bord intérieur, plus court.
  const near = (GAP * outer) / inner;
  const large = to - from > Math.PI ? 1 : 0;
  return [
    `M${text(on(inner, from + near))}L${text(on(outer, from + GAP))}`,
    `A${outer} ${outer} 0 ${large} 1 ${text(on(outer, to - GAP))}L${text(on(inner, to - near))}`,
    `A${inner} ${inner} 0 ${large} 0 ${text(on(inner, from + near))}Z`,
  ].join('');
}

/** Milieu du nom d'un secteur, par rapport au centre. */
export const labelAt = (index: number, count: number): Point => on(WHEEL.label, angleOf(index, count));

/** Centre de la roue : sous le pointeur, ou au plus près quand elle sortirait de la fenêtre. */
export function wheelCentre(at: Point, view: Size): Point {
  const room = WHEEL.outer + EDGE;
  return { x: clamp(at.x, room, view.width - room), y: clamp(at.y, room, view.height - room) };
}

/** Coin de la liste des commandes : contre la roue, du côté du secteur ouvert, sinon de l'autre, sinon au bord de la fenêtre. */
export function panelPlace(centre: Point, index: number, count: number, size: Size, view: Size): Point {
  const towards = on(1, angleOf(index, count));
  const right = centre.x + WHEEL.outer + EDGE;
  const left = centre.x - WHEEL.outer - EDGE - size.width;
  const fits = (x: number) => x >= EDGE && x + size.width + EDGE <= view.width;
  const sides = towards.x < -0.01 ? [left, right] : [right, left];
  const x = sides.find(fits) ?? clamp(sides[0] ?? right, EDGE, view.width - size.width - EDGE);
  const y = clamp(centre.y + towards.y * WHEEL.label - size.height / 2, EDGE, view.height - size.height - EDGE);
  return { x, y };
}
