/** Schéma de l'Assistant vu de face, pour le panneau de développeur : tiré des formes du vrai (`explorerShape.ts`), en unités SVG. */
import {
  ASIDE,
  flameProfile,
  NOZZLE_R,
  NOZZLE_Y,
  SAG,
  SPLAY,
  spherePoints,
  THRUSTER,
  thrusterDots,
} from '../assistant/explorer/explorerShape';

export type Dead = readonly [left: boolean, right: boolean];
type Side = -1 | 1;

export const VIEW = { width: 440, height: 190 };
/** Centre et rayon de la sphère. */
export const ORB = { x: 220, y: 78, r: 46 };
const SCALE = ORB.r * THRUSTER;
/** Longueur de la flamme, en rayons de propulseur. */
const FLAME = 2.1;

const at = (v: number) => v.toFixed(1);
/** Un trait de longueur nulle au bout rond : un point. */
const dot = (x: number, y: number) => `M${at(x)} ${at(y)}h0`;

/** Les points de la sphère tournés vers nous. */
export function orbPath(count = 420): string {
  const points = spherePoints(count);
  const seen: string[] = [];
  for (let i = 0; i < points.length; i += 3) {
    const [x = 0, y = 0, z = 0] = points.subarray(i, i + 3);
    if (z > 0) seen.push(dot(ORB.x + ORB.r * x, ORB.y - ORB.r * y));
  }
  return seen.join('');
}

/** Un propulseur de face, autour de son propre centre. */
export function thrusterPath(gap = 0.24): string {
  const dots = thrusterDots(gap);
  const seen: string[] = [];
  for (let i = 0; i < dots.length; i += 7) {
    const [x = 0, y = 0, , , , nz = 0] = dots.subarray(i, i + 7);
    if (nz > 0) seen.push(dot(SCALE * x, -SCALE * y));
  }
  return seen.join('');
}

/** Sa flamme, sous la tuyère. */
export function flamePath(): string {
  const edge = flameProfile().map(([radius, y]) => [SCALE * NOZZLE_R * radius, -SCALE * (NOZZLE_Y + FLAME * y)] as const);
  const points = [...edge, ...edge.map(([x, y]) => [-x, y] as const).reverse()];
  return `M${points.map(([x, y]) => `${at(x)} ${at(y)}`).join('L')}Z`;
}

export const thrusterAt = (side: Side) => ({ x: ORB.x + side * ASIDE * ORB.r, y: ORB.y - SAG * ORB.r });

/** Place et écartement d'un propulseur ; `side` : -1 à gauche de l'écran, 1 à droite. */
export function thrusterPlace(side: Side): string {
  const { x, y } = thrusterAt(side);
  return `translate(${at(x)} ${at(y)}) rotate(${at((-side * SPLAY * 180) / Math.PI)})`;
}

/** Trait d'un bouton, posé sous le schéma à l'abscisse `from`, jusqu'au flanc de son propulseur. */
export function leadTo(side: Side, from: number): { path: string; ends: { x: number; y: number }[] } {
  const { x, y } = thrusterAt(side);
  const end = { x: x + side * SCALE * 1.7, y };
  return { path: `M${from} ${VIEW.height}V${at(y)}H${at(end.x)}`, ends: [end] };
}

/** Trait du bouton du milieu : il se partage et monte sous chaque flamme. */
export function leadToBoth(): { path: string; ends: { x: number; y: number }[] } {
  const fork = VIEW.height - 20;
  const ends = ([-1, 1] as const).map((side) => ({
    x: thrusterAt(side).x + side * 5,
    y: thrusterAt(side).y + SCALE * (FLAME - NOZZLE_Y + 0.6),
  }));
  const arms = ends.map(({ x, y }) => `M${ORB.x} ${fork}H${at(x)}V${at(y)}`).join('');
  return { path: `M${ORB.x} ${VIEW.height}V${fork}${arms}`, ends };
}
