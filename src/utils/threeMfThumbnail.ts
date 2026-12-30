// Image d'un projet 3MF : un rendu logiciel de ses maillages (tampon de profondeur, sans WebGL), sinon l'image du fichier.
// Calculs purs, sans DOM : ils tournent dans un worker (workers/projectImages.worker.ts).
import JSZip from 'jszip';
import type { ThreeMfMesh } from './threeMfRead';
import { createRaster, fillTriangle, type FlatTriangle, type Target } from './thumbnailRaster';

const EMBEDDED = ['Metadata/plate_1.png', 'Metadata/thumbnail.png', 'Metadata/top_1.png', 'Metadata/pick_1.png'];

/** Point de vue : lacet autour de l'axe vertical et élévation au-dessus du plateau, en radians. */
export interface Orbit {
  yaw: number;
  elevation: number;
}
export const DEFAULT_ORBIT: Orbit = { yaw: (-35 * Math.PI) / 180, elevation: (35 * Math.PI) / 180 };

/** Lumière fixe par rapport à la vue. */
const LIGHT = (([x, y, z]) => {
  const n = Math.hypot(x, y, z);
  return { x: x / n, y: y / n, z: z / n };
})([-0.4, -0.55, 0.75] as const);

/** Marge du rendu, en part de la hauteur de l'image : la même à toute taille, donc le même cadrage. */
const MARGIN_SHARE = 14 / 240;

interface Part {
  positions: Float32Array;
  indices: Uint32Array;
  /** Normale unitaire de chaque triangle, repère imprimante. */
  normals: Float32Array;
}

/** Maillages prêts à dessiner : tableaux compacts, normales et boîte englobante calculées une fois pour toutes les vues. */
export interface RenderModel {
  parts: Part[];
  center: [number, number, number];
  radius: number;
}

/** Normale du triangle `t`, rangée à sa place dans `part.normals`. */
function storeNormal({ positions: p, indices, normals }: Part, t: number) {
  const [a, b, c] = [0, 1, 2].map((k) => (indices[t * 3 + k] ?? 0) * 3) as [number, number, number];
  const at = (i: number) => p[i] ?? 0;
  const [ux, uy, uz] = [at(b) - at(a), at(b + 1) - at(a + 1), at(b + 2) - at(a + 2)];
  const [wx, wy, wz] = [at(c) - at(a), at(c + 1) - at(a + 1), at(c + 2) - at(a + 2)];
  const [nx, ny, nz] = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx];
  const length = Math.hypot(nx, ny, nz) || 1;
  normals.set([nx / length, ny / length, nz / length], t * 3);
}

function partOf(mesh: ThreeMfMesh): Part {
  const triangles = Math.floor(mesh.indices.length / 3);
  const part = {
    positions: Float32Array.from(mesh.positions),
    indices: Uint32Array.from(mesh.indices),
    normals: new Float32Array(triangles * 3),
  };
  for (let t = 0; t < triangles; t++) storeNormal(part, t);
  return part;
}

/** Étendue de tous les sommets selon l'axe `axis`. */
function extent(parts: Part[], axis: number): { mid: number; half: number } {
  let lo = Infinity;
  let hi = -Infinity;
  for (const { positions } of parts) {
    for (let i = axis; i < positions.length; i += 3) {
      const value = positions[i] ?? 0;
      if (value < lo) lo = value;
      if (value > hi) hi = value;
    }
  }
  return { mid: (lo + hi) / 2, half: (hi - lo) / 2 };
}

/** Prépare des maillages lus ; `null` s'il n'y a rien à dessiner. */
export function renderModel(meshes: ThreeMfMesh[]): RenderModel | null {
  const parts = meshes.map(partOf);
  const [x, y, z] = [extent(parts, 0), extent(parts, 1), extent(parts, 2)];
  const radius = Math.hypot(x.half, y.half, z.half);
  if (!Number.isFinite(radius) || radius <= 0) return null;
  return { parts, center: [x.mid, y.mid, z.mid], radius };
}

type View = (x: number, y: number, z: number, out: Float32Array, at: number) => void;

/**
 * Sommet imprimante → x et y dans l'image, puis profondeur (vers le fond). Le centre et le rayon de la boîte englobante ne
 * dépendent pas de l'angle : le modèle tourne sans grossir ni rétrécir.
 */
function viewOf({ center, radius }: RenderModel, width: number, height: number, orbit: Orbit): View {
  const [cy, sy] = [Math.cos(orbit.yaw), Math.sin(orbit.yaw)];
  const [ce, se] = [Math.cos(orbit.elevation), Math.sin(orbit.elevation)];
  const side = Math.min(width, height);
  const scale = (side * (1 - 2 * MARGIN_SHARE)) / (2 * radius);
  const [mx, my, mz] = center;
  return (x, y, z, out, at) => {
    const [dx, dy, dz] = [x - mx, y - my, z - mz];
    const back = dx * sy + dy * cy;
    out[at] = width / 2 + (dx * cy - dy * sy) * scale;
    out[at + 1] = height / 2 - (dz * ce - back * se) * scale;
    out[at + 2] = back * ce + dz * se;
  };
}

function projected({ positions }: Part, view: View): Float32Array {
  const out = new Float32Array(positions.length);
  for (let i = 0; i + 2 < positions.length; i += 3) view(positions[i] ?? 0, positions[i + 1] ?? 0, positions[i + 2] ?? 0, out, i);
  return out;
}

/** Ombrage 0,3 (à l'ombre) … 1 d'une normale ; `null` : face tournée vers le fond, cachée par le reste du maillage fermé. */
function shader(orbit: Orbit) {
  const [cy, sy] = [Math.cos(orbit.yaw), Math.sin(orbit.yaw)];
  const [ce, se] = [Math.cos(orbit.elevation), Math.sin(orbit.elevation)];
  return (nx: number, ny: number, nz: number): number | null => {
    const back = nx * sy + ny * cy;
    if (back * ce + nz * se > 0) return null;
    return 0.3 + 0.7 * Math.max(0, (nx * cy - ny * sy) * LIGHT.x + back * LIGHT.y + nz * LIGHT.z);
  };
}

/** Place dans `tri` les trois sommets projetés du triangle qui commence à l'indice `first`. */
function placeCorners(tri: FlatTriangle, vertices: Float32Array, indices: Uint32Array, first: number) {
  for (let k = 0; k < 3; k++) {
    const from = (indices[first + k] ?? 0) * 3;
    tri.points[k * 2] = vertices[from] ?? 0;
    tri.points[k * 2 + 1] = vertices[from + 1] ?? 0;
    tri.z[k] = vertices[from + 2] ?? 0;
  }
}

function drawPart(part: Part, view: View, shadeOf: ReturnType<typeof shader>, target: Target) {
  const { indices, normals } = part;
  const vertices = projected(part, view);
  const tri: FlatTriangle = { points: [0, 0, 0, 0, 0, 0], shade: 0, z: [0, 0, 0] };
  for (let i = 0; i < normals.length; i += 3) {
    const shade = shadeOf(normals[i] ?? 0, normals[i + 1] ?? 0, normals[i + 2] ?? 0);
    if (shade === null) continue;
    tri.shade = shade;
    placeCorners(tri, vertices, indices, i);
    fillTriangle(tri, target);
  }
}

/** Moyenne de chaque carré de 2 × 2 pixels : bords lissés. Une couleur ne compte que là où il y a du modèle. */
export function halvePixels(source: Uint8ClampedArray, width: number, height: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(width * height * 4);
  const row = width * 8;
  for (let i = 0; i < width * height; i++) {
    const first = Math.floor(i / width) * 2 * row + (i % width) * 8;
    let covered = 0;
    let [r, g, b] = [0, 0, 0];
    for (const at of [first, first + 4, first + row, first + row + 4]) {
      if (source[at + 3] !== 255) continue;
      covered++;
      r += source[at] ?? 0;
      g += source[at + 1] ?? 0;
      b += source[at + 2] ?? 0;
    }
    if (covered > 0) out.set([r / covered, g / covered, b / covered, (covered * 255) / 4], i * 4);
  }
  return out;
}

/** Au-delà, l'image est assez fine pour se passer de lissage (et le lissage demanderait trop de mémoire). */
const MAX_SMOOTH_PIXELS = 4_000_000;

/**
 * Pixels RGBA (`width × height`, fond transparent) du modèle vu sous `orbit`. Tous les triangles sont dessinés : un triangle
 * sauté laisserait voir l'intérieur. `smooth` : bords lissés, quatre fois plus de pixels à remplir.
 */
export function drawModel(model: RenderModel, width: number, height: number, orbit: Orbit, smooth: boolean): Uint8ClampedArray {
  const factor = smooth && width * height <= MAX_SMOOTH_PIXELS ? 2 : 1;
  const target = createRaster(width * factor, height * factor);
  const view = viewOf(model, target.width, target.height, orbit);
  for (const part of model.parts) drawPart(part, view, shader(orbit), target);
  return factor === 2 ? halvePixels(target.pixels, width, height) : target.pixels;
}

/** Image enregistrée dans le fichier (dernier recours : son point de vue n'est pas celui d'Apex), en PNG. */
export async function embeddedImage(bytes: Uint8Array): Promise<Uint8Array | null> {
  const zip = await JSZip.loadAsync(bytes);
  const file = EMBEDDED.map((name) => zip.file(name)).find((found) => found !== null);
  return file ? file.async('uint8array') : null;
}
