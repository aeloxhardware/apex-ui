// Miniature d'un projet 3MF : l'image du fichier s'il en porte une (Orca, Bambu), sinon un rendu à plat du plateau
// (triangles triés du fond vers l'avant, ombrage par la normale), sans WebGL : une vingtaine de miniatures se
// dessinent sur la page d'accueil sans second contexte GPU.
import JSZip from 'jszip';
import { readThreeMf, type ThreeMfMesh } from './threeMfRead';
import { createRaster, fillTriangle } from './thumbnailRaster';

export interface FlatTriangle {
  /** x1 y1 x2 y2 x3 y3, en pixels. */
  points: [number, number, number, number, number, number];
  /** 0 (sombre) … 1 (clair). */
  shade: number;
  depth: number;
  /** Profondeur de chaque sommet (vers le fond), pour le tampon de profondeur. */
  z: [number, number, number];
}

const EMBEDDED = ['Metadata/plate_1.png', 'Metadata/thumbnail.png', 'Metadata/top_1.png', 'Metadata/pick_1.png'];
/** Point de vue : lacet autour de l'axe vertical et élévation au-dessus du plateau, en radians. */
export interface Orbit {
  yaw: number;
  elevation: number;
}
export const DEFAULT_ORBIT: Orbit = { yaw: (-35 * Math.PI) / 180, elevation: (35 * Math.PI) / 180 };
const MAX_TRIANGLES = 120_000;
const LIGHT = normalize([-0.4, -0.55, 0.75]);

function normalize(v: number[]): [number, number, number] {
  const n = Math.hypot(v[0] ?? 0, v[1] ?? 0, v[2] ?? 0) || 1;
  return [(v[0] ?? 0) / n, (v[1] ?? 0) / n, (v[2] ?? 0) / n];
}

let trigOrbit: Orbit | null = null;
let trigValue = { cy: 1, sy: 0, ce: 1, se: 0 };
/** Sinus et cosinus de l'orbite, calculés une fois par point de vue (et non par sommet). */
function trigOf(orbit: Orbit) {
  if (trigOrbit !== orbit) {
    trigOrbit = orbit;
    trigValue = { cy: Math.cos(orbit.yaw), sy: Math.sin(orbit.yaw), ce: Math.cos(orbit.elevation), se: Math.sin(orbit.elevation) };
  }
  return trigValue;
}

/** Sommet imprimante (x, y, z) → repère de vue : x à droite, `up` vers le haut de l'image, `depth` vers le fond. */
function toView(x: number, y: number, z: number, orbit: Orbit) {
  const { cy, sy, ce, se } = trigOf(orbit);
  const rx = x * cy - y * sy;
  const ry = x * sy + y * cy;
  return {
    x: rx,
    up: z * ce - ry * se,
    depth: ry * ce + z * se,
    ry,
    z,
  };
}

type View = ReturnType<typeof toView>;

function faceShade(a: View, b: View, c: View, elevation: number): number | null {
  const u = [b.x - a.x, b.ry - a.ry, b.z - a.z] as const;
  const w = [c.x - a.x, c.ry - a.ry, c.z - a.z] as const;
  const n = normalize([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
  // Face tournée vers le fond de la vue : cachée (maillage fermé), non dessinée.
  if (n[1] * Math.cos(elevation) + n[2] * Math.sin(elevation) > 0) return null;
  return 0.3 + 0.7 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
}

function viewVertices(meshes: ThreeMfMesh[], orbit: Orbit) {
  return meshes.map((mesh) => {
    const out: View[] = [];
    for (let i = 0; i + 2 < mesh.positions.length; i += 3)
      out.push(toView(mesh.positions[i] ?? 0, mesh.positions[i + 1] ?? 0, mesh.positions[i + 2] ?? 0, orbit));
    return out;
  });
}

interface Fit {
  scale: number;
  ox: number;
  oy: number;
}

/** Cadrage serré de la vue (miniature fixe) : le modèle remplit le cadre, quel que soit l'angle. */
function tightFit(views: View[][], width: number, height: number, margin: number): Fit | null {
  let minX = Infinity,
    maxX = -Infinity,
    minUp = Infinity,
    maxUp = -Infinity;
  for (const vertices of views) {
    for (const v of vertices) {
      minX = Math.min(minX, v.x);
      maxX = Math.max(maxX, v.x);
      minUp = Math.min(minUp, v.up);
      maxUp = Math.max(maxUp, v.up);
    }
  }
  const span = Math.max(maxX - minX, maxUp - minUp);
  if (!Number.isFinite(span) || span <= 0) return null;
  const scale = (Math.min(width, height) - 2 * margin) / span;
  return {
    scale,
    ox: (width - (maxX - minX) * scale) / 2 - minX * scale,
    oy: (height + (maxUp - minUp) * scale) / 2 + minUp * scale,
  };
}

/**
 * Cadrage stable pendant l'orbite : le centre et le rayon de la boîte englobante ne dépendent pas de l'angle, donc
 * le modèle tourne sans grossir ni rétrécir.
 */
function stableFit(meshes: ThreeMfMesh[], orbit: Orbit, width: number, height: number, margin: number): Fit | null {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const mesh of meshes) {
    for (let i = 0; i < mesh.positions.length; i++) {
      const k = i % 3;
      const value = mesh.positions[i] ?? 0;
      lo[k] = Math.min(lo[k] ?? value, value);
      hi[k] = Math.max(hi[k] ?? value, value);
    }
  }
  const half = [0, 1, 2].map((k) => ((hi[k] ?? 0) - (lo[k] ?? 0)) / 2);
  const radius = Math.hypot(half[0] ?? 0, half[1] ?? 0, half[2] ?? 0);
  if (!Number.isFinite(radius) || radius <= 0) return null;
  const mid = [0, 1, 2].map((k) => ((hi[k] ?? 0) + (lo[k] ?? 0)) / 2);
  const c = toView(mid[0] ?? 0, mid[1] ?? 0, mid[2] ?? 0, orbit);
  const scale = (Math.min(width, height) - 2 * margin) / (2 * radius);
  return { scale, ox: width / 2 - c.x * scale, oy: height / 2 + c.up * scale };
}

/**
 * Triangles visibles, mis à l'échelle de `width × height` (marge comprise) et triés du fond vers l'avant.
 * Avec `orbit` : point de vue choisi et cadrage stable (miniature interactive).
 */
export function flatTriangles(meshes: ThreeMfMesh[], width: number, height: number, margin = 8, orbit?: Orbit): FlatTriangle[] {
  const view = orbit ?? DEFAULT_ORBIT;
  const views = viewVertices(meshes, view);
  const fit = orbit ? stableFit(meshes, view, width, height, margin) : tightFit(views, width, height, margin);
  if (!fit) return [];
  const px = (v: View) => [v.x * fit.scale + fit.ox, fit.oy - v.up * fit.scale] as const;
  const out: FlatTriangle[] = [];
  meshes.forEach((mesh, m) => {
    const vertices = views[m] ?? [];
    const step = Math.max(1, Math.ceil(mesh.indices.length / 3 / (MAX_TRIANGLES / meshes.length)));
    for (let t = 0; t * 3 + 2 < mesh.indices.length; t += step) {
      const a = vertices[mesh.indices[t * 3] ?? 0],
        b = vertices[mesh.indices[t * 3 + 1] ?? 0],
        c = vertices[mesh.indices[t * 3 + 2] ?? 0];
      if (!a || !b || !c) continue;
      const shade = faceShade(a, b, c, view.elevation);
      if (shade === null) continue;
      out.push({ points: [...px(a), ...px(b), ...px(c)], shade, depth: (a.depth + b.depth + c.depth) / 3, z: [a.depth, b.depth, c.depth] });
    }
  });
  // Le tampon de profondeur de la miniature interactive n'a pas besoin de tri.
  return orbit ? out : out.sort((p, q) => q.depth - p.depth);
}

/**
 * Pixels RGBA (`width × height`) du modèle vu sous `orbit`, TOUS les triangles dessinés (aucun échantillonnage : un
 * triangle sauté laisse voir l'intérieur), directement dans le tampon de profondeur, sans objet par triangle.
 * Cadrage stable : le modèle tourne sans changer de taille.
 */
export function rasterMeshes(meshes: ThreeMfMesh[], width: number, height: number, margin: number, orbit: Orbit): Uint8ClampedArray {
  const target = createRaster(width, height);
  const fit = stableFit(meshes, orbit, width, height, margin);
  if (!fit) return target.pixels;
  const views = viewVertices(meshes, orbit);
  const px = (v: View, at: number, out: FlatTriangle) => {
    out.points[at] = v.x * fit.scale + fit.ox;
    out.points[at + 1] = fit.oy - v.up * fit.scale;
  };
  const tri: FlatTriangle = { points: [0, 0, 0, 0, 0, 0], shade: 0, depth: 0, z: [0, 0, 0] };
  meshes.forEach((mesh, m) => {
    const vertices = views[m] ?? [];
    for (let t = 0; t * 3 + 2 < mesh.indices.length; t++) {
      const a = vertices[mesh.indices[t * 3] ?? 0];
      const b = vertices[mesh.indices[t * 3 + 1] ?? 0];
      const c = vertices[mesh.indices[t * 3 + 2] ?? 0];
      if (!a || !b || !c) continue;
      const shade = faceShade(a, b, c, orbit.elevation);
      if (shade === null) continue;
      tri.shade = shade;
      px(a, 0, tri);
      px(b, 2, tri);
      px(c, 4, tri);
      tri.z[0] = a.depth;
      tri.z[1] = b.depth;
      tri.z[2] = c.depth;
      fillTriangle(tri, target);
    }
  });
  return target.pixels;
}

/** Affiche des pixels RGBA (`canvas.width × canvas.height`) sur le canvas ; faux si le contexte 2D manque. */
export function paintPixels(canvas: HTMLCanvasElement, pixels: Uint8ClampedArray): boolean {
  const g = canvas.getContext('2d');
  if (!g) return false;
  g.putImageData(new ImageData(pixels, canvas.width, canvas.height), 0, 0);
  return true;
}

/** Définition du rendu : environ le double de l'affichage, l'image est réduite en douceur par le navigateur. */
export const ORBIT_WIDTH = 360;
export const ORBIT_HEIGHT = 240;
export const ORBIT_MARGIN = 14;

/** Rendu du modèle sous la vue par défaut, identique à celui de la miniature interactive (même cadrage, même taille). */
function renderDefault(meshes: ThreeMfMesh[]): string | null {
  const canvas = document.createElement('canvas');
  canvas.width = ORBIT_WIDTH;
  canvas.height = ORBIT_HEIGHT;
  const pixels = rasterMeshes(meshes, ORBIT_WIDTH, ORBIT_HEIGHT, ORBIT_MARGIN, DEFAULT_ORBIT);
  return paintPixels(canvas, pixels) ? canvas.toDataURL('image/png') : null;
}

/** Image enregistrée dans le fichier (Orca, Bambu) : dernier recours, son point de vue n'est pas celui d'Apex. */
async function embeddedImage(zip: JSZip): Promise<string | null> {
  for (const name of EMBEDDED) {
    const file = zip.file(name);
    if (file) return URL.createObjectURL(new Blob([await file.async('uint8array')], { type: 'image/png' }));
  }
  return null;
}

/**
 * Miniature du projet (URL d'image) : le rendu du maillage, de même vue et même cadrage que la miniature interactive ;
 * à défaut de maillage, l'image du fichier. Null s'il n'a ni l'un ni l'autre. Aucune exception : une vignette manquante suffit.
 */
export async function projectThumbnail(bytes: Uint8Array): Promise<string | null> {
  try {
    const meshes = await readThreeMf(bytes).catch((): ThreeMfMesh[] => []);
    const rendered = meshes.length > 0 ? renderDefault(meshes) : null;
    return rendered ?? (await embeddedImage(await JSZip.loadAsync(bytes)));
  } catch {
    return null;
  }
}
