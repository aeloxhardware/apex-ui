// Enveloppe convexe 3D par ajouts successifs. Logique pure. Les points sont d'abord réduits aux plus éloignés dans un éventail de
// directions : l'enveloppe est exacte pour une pièce à faces planes, approchée (par l'intérieur) pour une forme ronde.

export type V3 = readonly [number, number, number];
type Face = readonly [V3, V3, V3];

export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const DIRECTIONS = 400;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** Directions réparties sur la sphère, axes compris. */
function spreadDirections(): V3[] {
  const out: V3[] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
  for (let i = 0; i < DIRECTIONS; i++) {
    const y = 1 - (2 * (i + 0.5)) / DIRECTIONS;
    const r = Math.sqrt(1 - y * y);
    out.push([r * Math.cos(i * GOLDEN_ANGLE), y, r * Math.sin(i * GOLDEN_ANGLE)]);
  }
  return out;
}

function farthest(tris: ArrayLike<number>, d: V3): V3 {
  let best = 0;
  let reach = -Infinity;
  for (let i = 0; i + 2 < tris.length; i += 3) {
    const s = (tris[i] as number) * d[0] + (tris[i + 1] as number) * d[1] + (tris[i + 2] as number) * d[2];
    if (s > reach) [reach, best] = [s, i];
  }
  return [tris[best] as number, tris[best + 1] as number, tris[best + 2] as number];
}

function extremePoints(tris: ArrayLike<number>): V3[] {
  const points = new Map<string, V3>();
  for (const d of spreadDirections()) {
    const p = farthest(tris, d);
    points.set(p.map((v) => Math.round(v * 1e4)).join(), p);
  }
  return [...points.values()];
}

const normalOf = ([a, b, c]: Face): V3 => cross(sub(b, a), sub(c, a));
/** Hauteur du point au-dessus de la face, en mm. */
const above = (face: Face, p: V3): number => {
  const n = normalOf(face);
  return dot(n, sub(p, face[0])) / (Math.hypot(...n) || 1);
};

const farthestBy = (points: readonly V3[], score: (p: V3) => number): V3 | undefined =>
  points.reduce<V3 | undefined>((best, p) => (best === undefined || score(p) > score(best) ? p : best), undefined);

/** Tétraèdre de départ, faces vers l'extérieur ; `null` si les points sont dans un plan. */
function firstTetrahedron(points: readonly V3[], eps: number): Face[] | null {
  const [a] = points;
  if (!a) return null;
  // `points` n'est pas vide : `farthestBy` rend toujours un point.
  const b = farthestBy(points, (p) => Math.hypot(...sub(p, a))) ?? a;
  const c = farthestBy(points, (p) => Math.hypot(...cross(sub(b, a), sub(p, a)))) ?? a;
  const d = farthestBy(points, (p) => Math.abs(above([a, b, c], p))) ?? a;
  if (Math.abs(above([a, b, c], d)) <= eps) return null;
  const [p, q] = above([a, b, c], d) > 0 ? [c, b] : [b, c];
  return [
    [a, p, q],
    [a, q, d],
    [q, p, d],
    [p, a, d],
  ];
}

const edgeKey = (a: V3, b: V3) => `${a.join()}|${b.join()}`;

/** Faces de l'horizon vu de `p`, à relier à lui. */
function addPoint(faces: Face[], p: V3, eps: number): Face[] {
  const seen = faces.filter((face) => above(face, p) > eps);
  if (seen.length === 0) return faces;
  const edges = new Map<string, [V3, V3]>();
  for (const [a, b, c] of seen)
    for (const [u, v] of [
      [a, b],
      [b, c],
      [c, a],
    ] as [V3, V3][])
      edges.set(edgeKey(u, v), [u, v]);
  const rim = [...edges.values()].filter(([u, v]) => !edges.has(edgeKey(v, u)));
  const hidden = new Set(seen);
  return [...faces.filter((face) => !hidden.has(face)), ...rim.map(([u, v]): Face => [u, v, p])];
}

/** Triangles à plat de l'enveloppe convexe, normales vers l'extérieur ; vide pour des points dans un plan. */
export function convexHull(tris: ArrayLike<number>): number[] {
  const points = extremePoints(tris);
  const reach = points.reduce((m, p) => Math.max(m, Math.hypot(...sub(p, points[0] ?? p))), 0);
  const eps = reach * 1e-5;
  const start = firstTetrahedron(points, eps);
  return start ? points.reduce((faces, p) => addPoint(faces, p, eps), start).flat(2) : [];
}
