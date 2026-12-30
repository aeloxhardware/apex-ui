/**
 * Examen d'un modèle du plateau par l'Assistant : des mesures, et les défauts qu'elles révèlent. Aucune devinette : chaque
 * remarque vient de la géométrie. Repère de la scène, en mm, Y vers le haut. Fonctions pures.
 */
type Vec = readonly [number, number, number];

export interface PlateRoom {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Surface du plateau, et hauteur d'impression au-dessus d'elle. */
  y: number;
  height: number;
}

export interface ModelShape {
  /** Sommets dans le repère de la scène. */
  positions: Float32Array;
  indices: ArrayLike<number>;
}

export type FixKind = 'arrange' | 'shrink' | 'drop' | 'inches' | 'lay-flat';
export type IssueKind = 'too-big' | 'outside' | 'floating' | 'sunk' | 'tiny' | 'wobbly' | 'overhang';

export interface ModelReport {
  size: Vec;
  issue: IssueKind | null;
  fixes: FixKind[];
  /** Part de la surface en surplomb à plus de 45° (0 à 1). */
  overhang: number;
  /** Face à poser sur le plateau : sa normale vers l'extérieur, si elle vaut mieux que la pose actuelle. */
  flat: Vec | null;
  /** Facteur qui fait tenir le modèle dans le volume (1 : il tient). */
  fit: number;
}

const OVERHANG_COS = Math.SQRT1_2;
/** Écart toléré entre le bas du modèle et le plateau (mm). */
const TOUCH_MM = 0.1;
/** Un triangle « touche » le plan d'appui jusqu'à cette distance (mm). */
const CONTACT_MM = 0.3;
const TINY_MM = 5;
/** Au-delà, un triangle sur n suffit : les surfaces restent justes à quelques pour cent. */
const MAX_TRIANGLES = 150_000;
const CANDIDATES = 14;

interface Faces {
  count: number;
  /** Par face : normale unitaire vers l'extérieur, centre, aire. */
  data: Float32Array;
  area: number;
}

const STRIDE = 7;

function readFaces({ positions, indices }: ModelShape): Faces {
  const triangles = Math.floor(indices.length / 3);
  const step = Math.max(1, Math.ceil(triangles / MAX_TRIANGLES));
  const data = new Float32Array(Math.ceil(triangles / step) * STRIDE);
  const corner = (t: number, k: number): Vec => {
    const at = 3 * (indices[3 * t + k] ?? 0);
    return [positions[at] ?? 0, positions[at + 1] ?? 0, positions[at + 2] ?? 0];
  };
  let [count, area, volume] = [0, 0, 0];
  for (let t = 0; t < triangles; t += step) {
    const [a, b, c] = [corner(t, 0), corner(t, 1), corner(t, 2)];
    const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n: Vec = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const twice = Math.hypot(...n);
    if (twice < 1e-9) continue;
    volume += a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    area += twice / 2;
    const centre = [0, 1, 2].map((k) => ((a[k] ?? 0) + (b[k] ?? 0) + (c[k] ?? 0)) / 3);
    data.set([n[0] / twice, n[1] / twice, n[2] / twice, ...centre, twice / 2], count++ * STRIDE);
  }
  // Le sens des triangles dépend du fichier et des symétries : un volume négatif veut dire « normales vers l'intérieur ».
  if (volume < 0) for (let i = 0; i < count; i++) for (let k = 0; k < 3; k++) data[i * STRIDE + k] *= -1;
  return { count, data, area };
}

function bounds(positions: Float32Array): { min: Vec; max: Vec } {
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i++) {
    const axis = (i % 3) as 0 | 1 | 2;
    const v = positions[i] ?? 0;
    if (v < min[axis]) min[axis] = v;
    if (v > max[axis]) max[axis] = v;
  }
  return { min, max };
}

/** Point le plus loin dans la direction `down`. */
function reach(positions: Float32Array, down: Vec): number {
  let far = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const d = (positions[i] ?? 0) * down[0] + (positions[i + 1] ?? 0) * down[1] + (positions[i + 2] ?? 0) * down[2];
    if (d > far) far = d;
  }
  return far;
}

interface Stance {
  /** Aire en contact avec le plateau (mm²). */
  contact: number;
  overhang: number;
}

/** Ce que donnerait le modèle posé avec `down` vers le bas. */
function stanceOf({ count, data, area }: Faces, positions: Float32Array, down: Vec): Stance {
  const floor = reach(positions, down);
  let [contact, hanging] = [0, 0];
  for (let i = 0; i < count; i++) {
    const at = (k: number) => data[i * STRIDE + k] ?? 0;
    const facing = at(0) * down[0] + at(1) * down[1] + at(2) * down[2];
    if (facing <= OVERHANG_COS) continue;
    const above = floor - (at(3) * down[0] + at(4) * down[1] + at(5) * down[2]);
    if (above > CONTACT_MM) hanging += at(6);
    else if (facing > 0.98) contact += at(6);
  }
  return { contact, overhang: area > 0 ? hanging / area : 0 };
}

/** Orientations des plus grandes surfaces planes. */
function broadFaces({ count, data }: Faces): Vec[] {
  const bins = new Map<string, { area: number; sum: [number, number, number] }>();
  for (let i = 0; i < count; i++) {
    const at = (k: number) => data[i * STRIDE + k] ?? 0;
    const key = [0, 1, 2].map((k) => Math.round(at(k) * 25)).join();
    const bin = bins.get(key) ?? { area: 0, sum: [0, 0, 0] };
    bin.area += at(6);
    ([0, 1, 2] as const).forEach((k) => (bin.sum[k] += at(k) * at(6)));
    bins.set(key, bin);
  }
  return [...bins.values()]
    .sort((a, b) => b.area - a.area)
    .slice(0, CANDIDATES)
    .map(({ sum }) => {
      const length = Math.hypot(...sum) || 1;
      return [sum[0] / length, sum[1] / length, sum[2] / length] as const;
    });
}

interface Footing {
  down: Vec;
  stance: Stance;
}

/** Nettement plus large que la pose actuelle sans plus de surplomb, ou bien moins de surplomb pour un appui comparable. */
function improves(stance: Stance, now: Stance): boolean {
  const steadier = stance.contact > 2 * now.contact && stance.overhang <= now.overhang + 0.02;
  const cleaner = stance.overhang < now.overhang - 0.08 && stance.contact >= 0.6 * now.contact && stance.contact > 0;
  return steadier || cleaner;
}

const beats = (a: Stance, b: Stance) => a.overhang - b.overhang < -0.01 || a.contact > 1.2 * b.contact;

/** Meilleure face d'appui, si elle vaut mieux que la pose actuelle. */
function betterFace(faces: Faces, positions: Float32Array, now: Stance): Vec | null {
  const footings = broadFaces(faces)
    .map((down): Footing => ({ down, stance: stanceOf(faces, positions, down) }))
    .filter(({ stance }) => improves(stance, now));
  const best = footings.reduce<Footing | null>((top, next) => (!top || beats(next.stance, top.stance) ? next : top), null);
  return best?.down ?? null;
}

interface Pose {
  min: Vec;
  max: Vec;
  size: Vec;
  room: PlateRoom;
  now: Stance;
  flat: Vec | null;
  fit: number;
  inches: boolean;
}

const outside = ({ min, max, room }: Pose) =>
  min[0] < room.minX - TOUCH_MM || max[0] > room.maxX + TOUCH_MM || min[2] < room.minZ - TOUCH_MM || max[2] > room.maxZ + TOUCH_MM;

/** Du plus grave au plus bénin ; le premier défaut trouvé est celui dont l'Assistant parle. */
const CHECKS: readonly { issue: IssueKind; found: (p: Pose) => boolean; fixes: (p: Pose) => FixKind[] }[] = [
  { issue: 'too-big', found: (p) => p.fit < 1, fixes: () => ['shrink'] },
  { issue: 'outside', found: outside, fixes: () => ['arrange'] },
  { issue: 'floating', found: (p) => p.min[1] - p.room.y > TOUCH_MM, fixes: () => ['drop'] },
  { issue: 'sunk', found: (p) => p.min[1] - p.room.y < -TOUCH_MM, fixes: () => ['drop'] },
  { issue: 'tiny', found: (p) => Math.max(...p.size) < TINY_MM, fixes: (p) => (p.inches ? [] : ['inches']) },
  {
    issue: 'wobbly',
    found: (p) => p.now.contact < 0.04 * p.size[0] * p.size[2] && p.size[1] > 0.5 * Math.min(p.size[0], p.size[2]),
    fixes: (p) => (p.flat ? ['lay-flat'] : []),
  },
  { issue: 'overhang', found: (p) => p.now.overhang > 0.08, fixes: (p) => (p.flat ? ['lay-flat'] : []) },
];

export function examineModel(shape: ModelShape, room: PlateRoom, inches: boolean): ModelReport {
  const { min, max } = bounds(shape.positions);
  const size: Vec = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  const faces = readFaces(shape);
  const now = stanceOf(faces, shape.positions, [0, -1, 0]);
  const flat = betterFace(faces, shape.positions, now);
  const fit = Math.min(1, (room.maxX - room.minX) / size[0], (room.maxZ - room.minZ) / size[2], room.height / size[1]);
  const pose: Pose = { min, max, size, room, now, flat, fit: fit > 0.999 ? 1 : fit, inches };
  const check = CHECKS.find(({ found }) => found(pose));
  return { size, issue: check?.issue ?? null, fixes: check?.fixes(pose) ?? [], overhang: now.overhang, flat, fit: pose.fit };
}
