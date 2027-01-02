// Aperçu du maillage tétraédrique (Element Ardor) : coordonnées du moteur → tampons de sommets pour l'animation
// (viewport/viewportTetPreview.ts, tetPreviewShaders.ts). Logique pure, testée sans Babylon.
//
// Repère : le moteur a Z vers le haut, la scène Y vers le haut ; le plateau est exporté par (x, y, z)_scène →
// (x, z, y)_imprimante (utils/plateStl.ts), donc (x, y, z)_moteur → (x, z + dy, y)_scène. Le moteur peut avoir posé le
// modèle sur le plateau (translation en Z seule) : `dy` recale le bas du maillage sur le bas des modèles de la scène.

type Vec3 = [number, number, number];

/** Faces d'un tétraèdre : indices de ses 3 sommets, puis celui du sommet opposé (sert à orienter la normale). */
const BARY: readonly Vec3[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

const FACES: readonly (readonly [number, number, number, number])[] = [
  [0, 1, 2, 3],
  [0, 1, 3, 2],
  [0, 2, 3, 1],
  [1, 2, 3, 0],
];

export interface TetPreviewBuffers {
  /** 12 sommets par tétraèdre (4 faces x 3), en repère scène. */
  positions: Float32Array;
  /** Normale de face, tournée vers l'extérieur du tétraèdre. */
  normals: Float32Array;
  /** Centre du tétraèdre, répété sur ses 12 sommets (le shader le rétrécit autour de ce point). */
  centroids: Float32Array;
  /** Coordonnées barycentriques du sommet dans sa face ((1,0,0), (0,1,0), (0,0,1)) : le shader en tire les arêtes. */
  barys: Float32Array;
  /** Valeur pseudo-aléatoire stable du tétraèdre (0 à 1), répétée sur ses 12 sommets : décalages et couleur. */
  seeds: Float32Array;
  /** Boîte englobante en repère scène. */
  min: Vec3;
  max: Vec3;
}

/** Plus bas Z du moteur, pour calculer `dy` (Infinity si vide). */
export function engineMinZ(coords: Float32Array): number {
  let min = Infinity;
  for (let i = 2; i < coords.length; i += 3) min = Math.min(min, coords[i] ?? Infinity);
  return min;
}

/** Pseudo-aléatoire stable par indice (même maillage, même animation). */
function jitter(index: number): number {
  const s = Math.sin(index * 12.9898) * 43758.5453;
  return s - Math.floor(s);
}

function sceneVertex(coords: Float32Array, base: number, dy: number): Vec3 {
  return [coords[base] ?? 0, (coords[base + 2] ?? 0) + dy, coords[base + 1] ?? 0];
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Normale unitaire du triangle (a, b, c), tournée à l'opposé de `opposite`. */
function faceNormal(a: Vec3, b: Vec3, c: Vec3, opposite: Vec3): Vec3 {
  const u = sub(b, a);
  const v = sub(c, a);
  const n: Vec3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const len = Math.hypot(n[0], n[1], n[2]) || 1;
  const sign = dot(sub(opposite, a), n) > 0 ? -1 / len : 1 / len;
  return [n[0] * sign, n[1] * sign, n[2] * sign];
}

function put(target: Float32Array, offset: number, v: Vec3): void {
  target[offset] = v[0];
  target[offset + 1] = v[1];
  target[offset + 2] = v[2];
}

/** Écrit les 12 sommets du tétraèdre `t`. */
function writeTet(out: TetPreviewBuffers, t: number, v: [Vec3, Vec3, Vec3, Vec3]): void {
  const c: Vec3 = [0, 1, 2].map((axis) => (v[0][axis] + v[1][axis] + v[2][axis] + v[3][axis]) / 4) as Vec3;
  FACES.forEach(([i, j, k, opposite], f) => {
    const n = faceNormal(v[i], v[j], v[k], v[opposite]);
    [v[i], v[j], v[k]].forEach((p, corner) => {
      const o = t * 36 + f * 9 + corner * 3;
      put(out.positions, o, p);
      put(out.normals, o, n);
      put(out.centroids, o, c);
      put(out.barys, o, BARY[corner] ?? [0, 0, 0]);
    });
  });
  for (const p of v) {
    for (let axis = 0; axis < 3; axis++) {
      out.min[axis] = Math.min(out.min[axis], p[axis]);
      out.max[axis] = Math.max(out.max[axis], p[axis]);
    }
  }
}

/** Tampons de l'aperçu. `coords` : n x 4 x 3 float32 du moteur ; `dy` : décalage vertical scène. */
export function buildTetPreviewBuffers(coords: Float32Array, dy: number): TetPreviewBuffers {
  const count = Math.floor(coords.length / 12);
  const out: TetPreviewBuffers = {
    positions: new Float32Array(count * 36),
    normals: new Float32Array(count * 36),
    centroids: new Float32Array(count * 36),
    barys: new Float32Array(count * 36),
    seeds: new Float32Array(count * 12),
    min: [Infinity, Infinity, Infinity],
    max: [-Infinity, -Infinity, -Infinity],
  };
  for (let t = 0; t < count; t++) {
    const base = t * 12;
    const v: [Vec3, Vec3, Vec3, Vec3] = [
      sceneVertex(coords, base, dy),
      sceneVertex(coords, base + 3, dy),
      sceneVertex(coords, base + 6, dy),
      sceneVertex(coords, base + 9, dy),
    ];
    writeTet(out, t, v);
    out.seeds.fill(jitter(t), t * 12, t * 12 + 12);
  }
  return out;
}
