// Champ de chaleur (Element Ardor, étape « field ») reporté sur la surface des modèles (viewport/viewportHeatField.ts) :
// en un point, l'ordre d'impression (valeur du champ normalisée) et la direction de diffusion (gradient), interpolés
// depuis l'échantillon du moteur. heatArrows.ts en tire les flèches du shader de surface. Logique pure, testée sans
// Babylon. Repère : (x, y, z)_moteur → (x, z + dy, y)_scène, comme les tétraèdres.

type Vec3 = [number, number, number];

/** Floats par échantillon du moteur : centre (3), valeur, gradient (3). */
const FIELD_STRIDE = 7;

const toScene = (x: number, y: number, z: number, dy: number): Vec3 => [x, z + dy, y];

/** Point de départ de la chaleur (repère moteur) en scène. */
export const heatStartScene = (start: Vec3, dy: number): Vec3 => toScene(start[0], start[1], start[2], dy);

/** Échantillons valides en scène : positions (3 par point), valeurs, gradients (3 par point). */
function readField(
  samples: Float32Array,
  dy: number,
  shift: { x: number; z: number },
): { pos: Float32Array; value: Float32Array; grad: Float32Array } {
  const keep: number[] = [];
  for (let i = 0; i + FIELD_STRIDE <= samples.length; i += FIELD_STRIDE) {
    if (samples.subarray(i, i + FIELD_STRIDE).every(Number.isFinite)) keep.push(i);
  }
  const pos = new Float32Array(keep.length * 3);
  const value = new Float32Array(keep.length);
  const grad = new Float32Array(keep.length * 3);
  keep.forEach((i, k) => {
    const read = (o: number) => samples[i + o] ?? 0;
    const [x, y, z] = toScene(read(0), read(1), read(2), dy);
    pos.set([x + shift.x, y, z + shift.z], k * 3);
    value[k] = read(3);
    grad.set(toScene(read(4), read(5), read(6), 0), k * 3);
  });
  return { pos, value, grad };
}

/** Lecture d'un tableau typé (0 hors bornes). */
const at = (a: ArrayLike<number>, i: number): number => a[i] ?? 0;

interface GridShape {
  cell: number;
  origin: Vec3;
  dims: Vec3;
}

/** Cellules par échantillon, au plus : un échantillon plat (volume nul) donnait des cellules minuscules et 6 Go. */
const MAX_CELLS_PER_SAMPLE = 8;

/** Grille couvrant les points : cellule de ~1,5 fois l'espacement moyen des échantillons. */
function gridShape(pos: Float32Array): GridShape {
  const count = pos.length / 3;
  if (count === 0) return { cell: 1, origin: [0, 0, 0], dims: [1, 1, 1] };
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i++) {
    min[i % 3] = Math.min(min[i % 3] ?? 0, at(pos, i));
    max[i % 3] = Math.max(max[i % 3] ?? 0, at(pos, i));
  }
  const volume = Math.max(1e-9, (max[0] - min[0]) * (max[1] - min[1]) * (max[2] - min[2]));
  let cell = Math.max(1e-3, Math.cbrt(volume / count) * 1.5);
  const dimsFor = (size: number) => [0, 1, 2].map((a) => Math.floor(((max[a] ?? 0) - (min[a] ?? 0)) / size) + 1) as Vec3;
  let dims = dimsFor(cell);
  while (dims[0] * dims[1] * dims[2] > Math.max(MAX_CELLS_PER_SAMPLE * count, MAX_CELLS_PER_SAMPLE)) dims = dimsFor((cell *= 1.5));
  return { cell, origin: min, dims };
}

const cellCoord = (g: GridShape, v: number, axis: 0 | 1 | 2) => Math.floor((v - g.origin[axis]) / g.cell);
const cellIndex = (g: GridShape, x: number, y: number, z: number) => (z * g.dims[1] + y) * g.dims[0] + x;

/** Rangement des points par cellule (tri par comptage) : `offsets` (début de chaque cellule) et `members`. */
function bucket(pos: Float32Array, g: GridShape): { offsets: Uint32Array; members: Uint32Array } {
  const count = pos.length / 3;
  const cellOf = new Uint32Array(count);
  const offsets = new Uint32Array(g.dims[0] * g.dims[1] * g.dims[2] + 1);
  for (let k = 0; k < count; k++) {
    const c = cellIndex(g, cellCoord(g, at(pos, k * 3), 0), cellCoord(g, at(pos, k * 3 + 1), 1), cellCoord(g, at(pos, k * 3 + 2), 2));
    cellOf[k] = c;
    offsets[c + 1] = at(offsets, c + 1) + 1;
  }
  for (let c = 1; c < offsets.length; c++) offsets[c] = at(offsets, c) + at(offsets, c - 1);
  const members = new Uint32Array(count);
  const fill = offsets.slice();
  cellOf.forEach((c, k) => {
    members[at(fill, c)] = k;
    fill[c] = at(fill, c) + 1;
  });
  return { offsets, members };
}

interface Accumulator {
  weight: number;
  value: number;
  grad: Vec3;
}

/**
 * Index spatial de l'échantillon : grille dense (indices rangés à plat par cellule), interpolation par inverse de la
 * distance à la puissance 4 sur les cellules voisines (au carré, trop étalée, les flèches s'écartaient deux fois plus du
 * champ du moteur). Tableaux typés seulement : des centaines de milliers de sommets en environ
 * une seconde (Benchy, 677 000 sommets : 1,4 s).
 */
export class HeatFieldIndex {
  private readonly pos: Float32Array;
  private readonly value: Float32Array;
  private readonly grad: Float32Array;
  private readonly grid: GridShape;
  private readonly offsets: Uint32Array;
  private readonly members: Uint32Array;
  private readonly low: number;
  private readonly span: number;

  constructor(samples: Float32Array, dy: number, shift = { x: 0, z: 0 }) {
    ({ pos: this.pos, value: this.value, grad: this.grad } = readField(samples, dy, shift));
    this.grid = gridShape(this.pos);
    ({ offsets: this.offsets, members: this.members } = bucket(this.pos, this.grid));
    let low = Infinity;
    let high = -Infinity;
    for (const v of this.value) {
      low = Math.min(low, v);
      high = Math.max(high, v);
    }
    this.low = this.value.length ? low : 0;
    this.span = this.value.length ? Math.max(1e-9, high - low) : 1;
  }

  /** Accumule les échantillons des cellules à `ring` cellules au plus de `p`. */
  private gather(p: Vec3, ring: number, acc: Accumulator): void {
    const g = this.grid;
    const c = [cellCoord(g, p[0], 0), cellCoord(g, p[1], 1), cellCoord(g, p[2], 2)] as Vec3;
    const lo = c.map((v) => Math.max(0, v - ring)) as Vec3;
    const hi = c.map((v, a) => Math.min(at(g.dims, a) - 1, v + ring)) as Vec3;
    for (let z = lo[2]; z <= hi[2]; z++) {
      for (let y = lo[1]; y <= hi[1]; y++) {
        for (let x = lo[0]; x <= hi[0]; x++) this.gatherCell(cellIndex(g, x, y, z), p, acc);
      }
    }
  }

  private gatherCell(cell: number, p: Vec3, acc: Accumulator): void {
    const end = at(this.offsets, cell + 1);
    for (let m = at(this.offsets, cell); m < end; m++) {
      const k = at(this.members, m) * 3;
      const dx = at(this.pos, k) - p[0];
      const dy = at(this.pos, k + 1) - p[1];
      const dz = at(this.pos, k + 2) - p[2];
      const weight = 1 / ((dx * dx + dy * dy + dz * dz) ** 2 + 1e-6);
      acc.weight += weight;
      acc.value += at(this.value, k / 3) * weight;
      acc.grad[0] += at(this.grad, k) * weight;
      acc.grad[1] += at(this.grad, k + 1) * weight;
      acc.grad[2] += at(this.grad, k + 2) * weight;
    }
  }

  /** Ordre d'impression (0 à 1) et gradient unitaire interpolés en `p` (scène) ; null loin de tout échantillon. */
  at(p: Vec3): { order: number; grad: Vec3 } | null {
    const acc: Accumulator = { weight: 0, value: 0, grad: [0, 0, 0] };
    for (let ring = 1; ring <= 3 && acc.weight === 0; ring++) this.gather(p, ring, acc);
    if (acc.weight === 0) return null;
    const len = Math.hypot(...acc.grad) || 1;
    return { order: (acc.value / acc.weight - this.low) / this.span, grad: [acc.grad[0] / len, acc.grad[1] / len, acc.grad[2] / len] };
  }

  /** Ordre d'impression (0 à 1) de chaque point (positions scène, xyz) ; hors champ : imprimé en dernier. */
  orders(positions: Float32Array): Float32Array {
    const out = new Float32Array(Math.floor(positions.length / 3));
    for (let i = 0; i < out.length; i++) {
      const hit = this.at([at(positions, i * 3), at(positions, i * 3 + 1), at(positions, i * 3 + 2)]);
      out[i] = hit ? Math.min(1, Math.max(0, hit.order)) : 1;
    }
    return out;
  }
}
