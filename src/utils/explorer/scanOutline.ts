/**
 * Contour d'un modèle, tranche par tranche, pour que le rayon de l'Assistant s'arrête sur sa matière et non sur un cadre : à chaque
 * hauteur, le point le plus avancé dans chaque direction. Fonctions pures, repère de la scène (Y vers le haut).
 */
interface Shape {
  positions: ArrayLike<number>;
  indices: ArrayLike<number>;
}

export interface Outline {
  /** Pour chaque hauteur puis chaque direction : X et Z. */
  points: Float32Array;
}

const LEVELS = 48;
export const DIRECTIONS = 28;
/** Au-delà, un triangle sur plusieurs suffit : ils sont alors minuscules. */
const MOST_TRIANGLES = 60000;

const TURN = (2 * Math.PI) / DIRECTIONS;
const COS = Float32Array.from({ length: DIRECTIONS }, (_, i) => Math.cos(i * TURN));
const SIN = Float32Array.from({ length: DIRECTIONS }, (_, i) => Math.sin(i * TURN));

/** Garde (x, z) dans la tranche `level` pour chaque direction où il est le plus avancé. */
function push(points: Float32Array, reach: Float32Array, level: number, x: number, z: number) {
  for (let d = 0; d < DIRECTIONS; d++) {
    const at = level * DIRECTIONS + d;
    const far = x * (COS[d] ?? 0) + z * (SIN[d] ?? 0);
    if (far <= (reach[at] ?? 0)) continue;
    reach[at] = far;
    points[2 * at] = x;
    points[2 * at + 1] = z;
  }
}

/** Une tranche que rien n'a touchée reprend la plus proche déjà remplie. */
function fillGaps(points: Float32Array, reach: Float32Array) {
  const isFilled = (level: number) => (reach[level * DIRECTIONS] ?? -Infinity) > -Infinity;
  const filled = Array.from({ length: LEVELS }, (_, i) => i).filter(isFilled);
  for (let level = 0; level < LEVELS; level++) {
    if (filled.includes(level)) continue;
    const near = filled.reduce((a, b) => (Math.abs(b - level) < Math.abs(a - level) ? b : a), filled[0] ?? 0);
    points.copyWithin(level * DIRECTIONS * 2, near * DIRECTIONS * 2, (near + 1) * DIRECTIONS * 2);
  }
}

/** Relève le contour entre les hauteurs `low` et `high` ; `null` pour un modèle vide ou sans épaisseur. */
export function outlineOf({ positions, indices }: Shape, low: number, high: number): Outline | null {
  const step = (high - low) / LEVELS;
  if (!(step > 0) || indices.length < 3) return null;
  const points = new Float32Array(LEVELS * DIRECTIONS * 2);
  const reach = new Float32Array(LEVELS * DIRECTIONS).fill(-Infinity);
  /** Toutes les tranches (prises à mi-hauteur) que coupe l'arête de `a` à `b`. */
  const cut = (a: number, b: number) => {
    const [ax, ay, az] = [positions[3 * a] ?? 0, positions[3 * a + 1] ?? 0, positions[3 * a + 2] ?? 0];
    const [bx, by, bz] = [positions[3 * b] ?? 0, positions[3 * b + 1] ?? 0, positions[3 * b + 2] ?? 0];
    const from = Math.max(0, Math.ceil((Math.min(ay, by) - low) / step - 0.5));
    const to = Math.min(LEVELS - 1, Math.floor((Math.max(ay, by) - low) / step - 0.5));
    for (let level = from; level <= to; level++) {
      const k = ay === by ? 0 : (low + (level + 0.5) * step - ay) / (by - ay);
      push(points, reach, level, ax + (bx - ax) * k, az + (bz - az) * k);
    }
  };
  const skip = 3 * Math.max(1, Math.ceil(indices.length / 3 / MOST_TRIANGLES));
  for (let i = 0; i + 2 < indices.length; i += skip) {
    const [a, b, c] = [indices[i] ?? 0, indices[i + 1] ?? 0, indices[i + 2] ?? 0];
    cut(a, b);
    cut(b, c);
    cut(c, a);
  }
  fillGaps(points, reach);
  return { points };
}

/** Contour à la hauteur `k` (0 en bas, 1 en haut), fondu entre deux tranches ; et, pour chaque point, la direction où il regarde. */
export function sliceAt({ points }: Outline, k: number): { x: number; z: number; outX: number; outZ: number }[] {
  const level = Math.min(LEVELS - 1, Math.max(0, k * LEVELS - 0.5));
  const [under, over] = [Math.floor(level), Math.min(LEVELS - 1, Math.floor(level) + 1)];
  const blend = (slot: number) => {
    const [a, b] = [points[2 * under * DIRECTIONS + slot] ?? 0, points[2 * over * DIRECTIONS + slot] ?? 0];
    return a + (b - a) * (level - under);
  };
  return Array.from({ length: DIRECTIONS }, (_, d) => ({ x: blend(2 * d), z: blend(2 * d + 1), outX: COS[d] ?? 0, outZ: SIN[d] ?? 0 }));
}

/** Partie du contour tournée vers l'observateur, d'un bord à l'autre : celle où se voit le trait de lumière. Vu d'aplomb, tout le tour. */
export function facing<T extends { x: number; z: number; outX: number; outZ: number }>(
  slice: readonly T[],
  eye: { x: number; z: number },
): T[] {
  const seen = slice.map((p) => (eye.x - p.x) * p.outX + (eye.z - p.z) * p.outZ > 0);
  const start = seen.findIndex((s, i) => s && !seen[(i + seen.length - 1) % seen.length]);
  if (start < 0) return [...slice]; // vu d'aplomb : tout le tour
  const turned = [...slice.slice(start), ...slice.slice(0, start)];
  return turned.filter((_, i) => seen[(i + start) % seen.length]);
}
