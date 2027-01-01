// Dépose les bouffées de l'explosion dans une petite grille 3D qui les suit, puis y calcule leurs ombres. Repris de la simulation
// fournie par l'utilisateur (ADR 0015) : le shader lit cette grille par lancer de rayons.
import type { Puff } from './blastSimulation';
import type { Hole } from './blastWake';

export const GRID = 48;
/** Direction de la lumière : en haut à droite, presque de profil. */
export const LIGHT = [0.66, 0.7, 0.27] as const;

type Triple = [number, number, number];

export interface BlastGrid {
  /** Densité, température, lumière reçue, vieillissement. */
  matter: Float32Array;
  /** Déplacement de la texture (xyz). */
  drift: Float32Array;
  /** Boîte couverte, dans le repère de l'explosion. */
  min: Triple;
  max: Triple;
  /** `holes` : passages creusés dans la fumée. */
  fill: (puffs: readonly Puff[], holes?: readonly Hole[]) => void;
}

const triple = (of: (axis: 0 | 1 | 2) => number): Triple => [of(0), of(1), of(2)];
const centerOf = (b: Puff): Triple => [b.x, b.y, b.z];

/** La boîte ne change que par crans : sinon la fumée posée au sol, relue à chaque image sur d'autres points, scintillerait. */
const NOTCH = 0.06;

function boxOf(puffs: readonly Puff[]): { min: Triple; max: Triple } {
  if (puffs.length === 0) return { min: [0, 0, 0], max: [1, 1, 1] };
  const centers = puffs.map((b) => ({ c: centerOf(b), r: b.radius * 1.55 }));
  return {
    min: triple((a) => NOTCH * Math.floor(Math.min(...centers.map(({ c, r }) => c[a] - r)) / NOTCH)),
    max: triple((a) => NOTCH * Math.ceil(Math.max(...centers.map(({ c, r }) => c[a] + r)) / NOTCH)),
  };
}

/** Une bouffée à déposer : ses cases, et ce qu'elle y apporte. */
interface Brush {
  puff: Puff;
  reach: number;
  force: number;
  from: Triple;
  to: Triple;
  drift: Triple;
}

function brushOf(puff: Puff, min: Triple, cell: Triple): Brush {
  const reach = puff.radius * 1.5;
  const c = centerOf(puff);
  return {
    puff,
    reach,
    force: Math.pow(puff.density, 0.55),
    from: triple((a) => Math.max(0, Math.floor((c[a] - reach - min[a]) / cell[a]))),
    to: triple((a) => Math.min(GRID - 1, Math.ceil((c[a] + reach - min[a]) / cell[a]))),
    drift: [0.35 * (puff.x - puff.x0), 0.35 * (puff.y - puff.y0), 0.35 * (puff.z - puff.z0)],
  };
}

const NEIGHBORS = [4, -4, 4 * GRID, -4 * GRID, 4 * GRID * GRID, -4 * GRID * GRID];

/** Écart vers une case voisine occupée, 0 s'il n'y en a pas. */
function knownBeside(o: Float32Array, g: number): number {
  for (const n of NEIGHBORS) if ((o[g + n + 3] ?? 0) > 0) return n;
  return 0;
}

/** Prolonge température et déplacement d'une case hors de la fumée, pour une interpolation propre au bord. */
function spread(m: Float32Array, o: Float32Array) {
  for (let g = 0; g < m.length; g += 4) {
    if (o[g + 3] !== 0) continue;
    const h = g + knownBeside(o, g);
    if (h === g) continue;
    m[g + 1] = m[h + 1] ?? 0;
    m[g + 3] = m[h + 3] ?? 0;
    o[g] = o[h] ?? 0;
    o[g + 1] = o[h + 1] ?? 0;
    o[g + 2] = o[h + 2] ?? 0;
  }
}

/** Ramène les sommes pondérées à des moyennes. */
function average(m: Float32Array, o: Float32Array) {
  for (let g = 0; g < m.length; g += 4) {
    const w = o[g + 3] ?? 0;
    if (w <= 0) continue;
    m[g + 1] = (m[g + 1] ?? 0) / w;
    m[g + 3] = (m[g + 3] ?? 0) / w;
    o[g] = (o[g] ?? 0) / w;
    o[g + 1] = (o[g + 1] ?? 0) / w;
    o[g + 2] = (o[g + 2] ?? 0) / w;
  }
}

/** Un passage est plus profond que large : la fumée s'ouvre devant celui qui la traverse. */
const HOLE_DEPTH = 2.4;

/** Retire la matière des passages ; ils se referment avec leur `depth`. */
function carve(m: Float32Array, { x, y, radius, depth }: Hole, min: Triple, cell: Triple) {
  const size: Triple = [radius, radius, radius * HOLE_DEPTH];
  const at: Triple = [x, y, 0];
  const from = triple((a) => Math.max(0, Math.floor((at[a] - size[a] - min[a]) / cell[a])));
  const to = triple((a) => Math.min(GRID - 1, Math.ceil((at[a] + size[a] - min[a]) / cell[a])));
  const off = (a: 0 | 1 | 2, i: number) => ((min[a] + (i + 0.5) * cell[a] - at[a]) / size[a]) ** 2;
  const row = (j: number, k: number) => {
    const yz = off(1, j) + off(2, k);
    for (let i = from[0]; i <= to[0]; i++) {
      const u = Math.max(0, 1 - yz - off(0, i));
      const g = ((k * GRID + j) * GRID + i) * 4;
      m[g] = (m[g] ?? 0) * (1 - Math.min(1, 1.6 * u) * depth);
    }
  };
  for (let k = from[2]; k <= to[2]; k++) for (let j = from[1]; j <= to[1]; j++) row(j, k);
}

/** Balaye la grille depuis la lumière : chaque couche reçoit ce que la précédente a laissé passer. */
function shade(m: Float32Array, passed: Float32Array, cell: Triple) {
  const [lx, ly, lz] = LIGHT;
  const [sx, sz] = [(lx / ly) * (cell[1] / cell[0]), (lz / ly) * (cell[1] / cell[2])];
  const [i0, k0] = [Math.floor(sx), Math.floor(sz)];
  const [fx, fz] = [sx - i0, sz - k0];
  const opacity = (-34 * cell[1]) / ly;
  const above = (i: number, j: number, k: number) => (j >= GRID || i >= GRID || k >= GRID ? 1 : (passed[(k * GRID + j) * GRID + i] ?? 1));
  const cast = (i: number, j: number, k: number) => {
    const a = i + i0;
    const c = k + k0;
    const near = (1 - fx) * above(a, j + 1, c) + fx * above(a + 1, j + 1, c);
    const far = (1 - fx) * above(a, j + 1, c + 1) + fx * above(a + 1, j + 1, c + 1);
    const light = (1 - fz) * near + fz * far;
    const h = (k * GRID + j) * GRID + i;
    m[h * 4 + 2] = light;
    const d = (m[h * 4] ?? 0) - 0.12;
    passed[h] = d > 0 ? light * Math.exp(opacity * d) : light;
  };
  for (let j = GRID - 1; j >= 0; j--) {
    for (let k = 0; k < GRID; k++) for (let i = 0; i < GRID; i++) cast(i, j, k);
  }
}

export function createBlastGrid(): BlastGrid {
  const [m, o] = [new Float32Array(GRID ** 3 * 4), new Float32Array(GRID ** 3 * 4)];
  const passed = new Float32Array(GRID ** 3);
  let cell: Triple = [1, 1, 1];

  /** Une ligne de cases ; `yz` : carré de la distance déjà parcourue sur les deux autres axes. */
  const layRow = ({ puff, reach, force, from, to, drift }: Brush, row: number, yz: number) => {
    for (let q = from[0]; q <= to[0]; q++) {
      const x = (grid.min[0] + (q + 0.5) * cell[0] - puff.x) / reach;
      const u = 1 - yz - x * x;
      if (u <= 0) continue;
      const w = u * u * force;
      const g = (row + q) * 4;
      m[g] = Math.max(w, m[g] ?? 0); // la plus forte l'emporte : les lobes restent distincts
      const w2 = w * w + 1e-6;
      m[g + 1] = (m[g + 1] ?? 0) + w2 * puff.heat;
      m[g + 3] = (m[g + 3] ?? 0) + w2 * (1 - puff.density);
      o[g] = (o[g] ?? 0) + w2 * drift[0];
      o[g + 1] = (o[g + 1] ?? 0) + w2 * drift[1];
      o[g + 2] = (o[g + 2] ?? 0) + w2 * drift[2];
      o[g + 3] = (o[g + 3] ?? 0) + w2;
    }
  };

  const lay = (brush: Brush) => {
    const { puff, reach, from, to } = brush;
    for (let k = from[2]; k <= to[2]; k++) {
      const z = (grid.min[2] + (k + 0.5) * cell[2] - puff.z) / reach;
      for (let j = from[1]; j <= to[1]; j++) {
        const y = (grid.min[1] + (j + 0.5) * cell[1] - puff.y) / reach;
        const yz = z * z + y * y;
        if (yz < 1) layRow(brush, (k * GRID + j) * GRID, yz);
      }
    }
  };

  const grid: BlastGrid = {
    matter: m,
    drift: o,
    min: [0, 0, 0],
    max: [1, 1, 1],
    fill: (puffs, holes = []) => {
      const alive = puffs.filter((b) => b.density > 0);
      Object.assign(grid, boxOf(alive));
      cell = triple((a) => (grid.max[a] - grid.min[a]) / GRID);
      m.fill(0);
      o.fill(0);
      for (const puff of alive) lay(brushOf(puff, grid.min, cell));
      for (const hole of holes) carve(m, hole, grid.min, cell);
      average(m, o);
      spread(m, o);
      shade(m, passed, cell);
    },
  };
  return grid;
}
