/**
 * Le canon à rails qui germe de l'Assistant quand une bobine lui fonce dessus (forme demandée par l'utilisateur, image à l'appui) :
 * deux rails striés face à face, un noyau incandescent, une crosse, un viseur. Démesuré exprès, et fait de points comme lui.
 * Repère : la bouche est vers -Y, comme la tuyère des propulseurs, et le dessus vers +X. Longueurs en rayons de sphère.
 */
import { EYE, ORB_RADIUS } from './explorerShape';

type Vec = readonly [number, number, number];

/** Le canon pointe un peu vers l'observateur, et montre un peu son dessus. */
export const CANNON_TILT = 0.13;
export const CANNON_LEAN = 0.3;
const LENGTH = 6.5;
const GAP = 0.115;

/** Sorte de point : métal, noyau incandescent (il tourne), laiton des dents. */
const METAL = 0;
const CORE = 1;
const BRASS = 2;

const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mix = (a: Vec, b: Vec, k: number): Vec => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec): Vec => {
  const length = Math.hypot(...a) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
};
const centreOf = (points: readonly Vec[]): Vec => points.reduce<Vec>((sum, p) => add(sum, p, 1 / points.length), [0, 0, 0]);

type Put = (at: Vec, normal: Vec, kind: number) => void;

/** Rangées de points sur le côté a-b-c-d (a vers b en travers, a vers d en long), normale tournée vers l'extérieur de `centre`. */
function side(put: Put, [a, b, c, d]: readonly [Vec, Vec, Vec, Vec], centre: Vec, kind: number) {
  const flat = unit(cross(add(b, a, -1), add(d, a, -1)));
  const normal = dot(flat, add(a, centre, -1)) < 0 ? unit([-flat[0], -flat[1], -flat[2]]) : flat;
  const across = Math.max(1, Math.round(Math.hypot(...add(b, a, -1)) / GAP));
  const along = Math.max(1, Math.round(Math.hypot(...add(d, a, -1)) / GAP));
  for (let i = 0; i <= along; i++) {
    const [from, to] = [mix(a, d, i / along), mix(b, c, i / along)];
    for (let j = 0; j < across; j++) put(mix(from, to, j / across), normal, kind);
  }
}

/** Volume convexe tendu entre deux contours de même nombre de points, avec ses deux bouts. */
function solid(put: Put, from: readonly Vec[], to: readonly Vec[], kind = METAL) {
  const centre = centreOf([...from, ...to]);
  from.forEach((a, i) => {
    const next = (i + 1) % from.length;
    const [b, c, d] = [from[next], to[next], to[i]];
    if (b && c && d) side(put, [a, b, c, d], centre, kind);
  });
  for (const face of [from, to]) {
    const middle = centreOf(face);
    const normal = unit(add(middle, centre, -1));
    for (const scale of [0.78, 0.56, 0.34, 0.12]) {
      const ring = face.map((p) => mix(middle, p, scale));
      ring.forEach((p, i) => {
        const q = ring[(i + 1) % ring.length] ?? p;
        const count = Math.max(1, Math.round(Math.hypot(...add(q, p, -1)) / GAP));
        for (let j = 0; j < count; j++) put(mix(p, q, j / count), normal, kind);
      });
    }
  }
}

/** Contour (hauteur, travers) placé à la distance `d` devant la sphère. */
const at = (outline: readonly (readonly [number, number])[], d: number): Vec[] => outline.map(([x, z]) => [x, -d, z]);
const box = (low: number, high: number, z: number) =>
  [
    [low, -z],
    [low, z],
    [high, z],
    [high, -z],
  ] as const;

function tube(put: Put, [x, radius]: readonly [number, number], [from, to]: readonly [number, number], kind: number, gap = GAP) {
  const rows = Math.max(1, Math.round((to - from) / gap));
  const count = Math.round((2 * Math.PI * radius) / GAP);
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j < count; j++) {
      const angle = ((j + (i % 2) / 2) / count) * 2 * Math.PI;
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      put([x + radius * c, -from - ((to - from) * i) / rows, radius * s], [c, 0, s], kind);
    }
}

/** Un rail : carénage à pans coupés, et ses dents de laiton vers l'entrefer. `up` : 1 en haut, -1 en bas. */
function rail(put: Put, up: number, end: number) {
  const outline = [
    [1.95, -0.42],
    [1.95, 0.42],
    [1.62, 0.82],
    [1, 0.82],
    [0.86, 0.5],
    [0.86, -0.5],
    [1, -0.82],
    [1.62, -0.82],
  ].map(([x = 0, z = 0]) => [up * x, z] as const);
  solid(put, at(outline, 3.3), at(outline, end));
  for (let d = 4; d < end - 0.35; d += 0.3)
    solid(put, at(box(up * 0.5, up * 0.8, 0.42), d), at(box(up * 0.5, up * 0.8, 0.42), d + 0.1), BRASS);
}

/** Points du canon. Par point : position (3), normale (3), sorte (1). */
export function cannonDots(): Float32Array {
  const dots: number[] = [];
  const put: Put = (p, n, kind) => dots.push(...p, ...n, kind);
  tube(put, [0, 0.45], [0.75, 1.4], METAL); // la tige qui sort de la sphère
  solid(put, at(box(-0.95, 1.2, 0.6), 1.35), at(box(-1.15, 1.45, 0.78), 2.5)); // boîtier
  const [grip, heel] = [box(1.5, 2.15, 0.35), box(1.05, 1.6, 0.35)];
  solid(
    put,
    grip.map(([d, z]): Vec => [-1.1, -d, z]),
    heel.map(([d, z]): Vec => [-2.6, -d, z]),
  ); // poignée, inclinée vers l'arrière
  solid(put, at(box(1.45, 2.05, 0.34), 1.7), at(box(1.4, 1.95, 0.34), 2.35)); // viseur
  for (const d of [2.6, 3]) solid(put, at(box(-1.75, 1.75, 0.92), d), at(box(-1.75, 1.75, 0.92), d + 0.22)); // colliers
  tube(put, [0, 0.62], [2.5, 3.9], CORE); // noyau
  tube(put, [0, 0.4], [3.9, 4.05], CORE);
  rail(put, 1, LENGTH);
  rail(put, -1, LENGTH - 0.25);
  tube(put, [-2.2, 0.2], [4.9, 5.8], BRASS); // lampe sous le rail du bas
  return new Float32Array(dots);
}

/** Distance à l'écran entre le centre de la sphère et la bouche (px), pour un canon de taille `size`. */
export function muzzleReach(size: number): number {
  const long = LENGTH * size;
  return (ORB_RADIUS * long * Math.cos(CANNON_TILT) * EYE) / (EYE - long * Math.sin(CANNON_TILT));
}

/** Taille du canon pour une cible à `far` px : ridiculement grand, un peu moins si la bobine est déjà trop près. */
export const cannonSize = (far: number): number => Math.min(1.35, Math.max(0.75, (far - 70) / muzzleReach(1)));

const spring = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2);

/** Il germe : la tige s'allonge d'abord, puis le tout enfle et dépasse un peu sa taille. `k` de 0 à 1. */
export const sprout = (k: number): { wide: number; long: number } => ({ wide: spring((k - 0.3) / 0.7), long: spring(k / 0.75) });
