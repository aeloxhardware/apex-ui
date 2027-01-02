// Opérations sur les volumes (réunir, soustraire, croiser, extruder un dessin), avec la bibliothèque Manifold (Apache-2.0 ; crédit :
// utils/credits.ts). Les maillages entrent et sortent en triangles à plat (9 nombres chacun), tournés vers l'extérieur.
import type { ManifoldToplevel, Manifold } from 'manifold-3d';
import { facingOutward } from './meshSoup';

export type BooleanOp = 'union' | 'subtract' | 'intersect';
export type Contour = [number, number][];

let library: Promise<ManifoldToplevel> | null = null;

/** Chargée à la première utilisation. Le WebAssembly est dans le programme : l'application de bureau, ouverte par file://, ne peut pas le demander. */
function loadLibrary(): Promise<ManifoldToplevel> {
  library ??= (async () => {
    const [{ default: init }, { default: dataUrl }] = await Promise.all([
      import('manifold-3d'),
      import('manifold-3d/manifold.wasm?url&inline'),
    ]);
    const bytes = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
    const wasmBinary = Uint8Array.from(bytes, (c) => c.charCodeAt(0));
    const top = await init({ wasmBinary } as unknown as Parameters<typeof init>[0]);
    top.setup();
    return top;
  })();
  return library;
}

function toManifold(top: ManifoldToplevel, tris: number[]): Manifold {
  const outward = facingOutward(tris);
  const vertProperties = new Float32Array(outward);
  const triVerts = new Uint32Array(outward.length / 3).map((_, i) => i);
  const mesh = new top.Mesh({ numProp: 3, vertProperties, triVerts }).merge();
  try {
    const solid = new top.Manifold(mesh);
    if (solid.status() === 'NoError') return solid;
    solid.delete();
  } catch (error) {
    console.warn('Manifold :', error);
  }
  throw new Error('Maillage non étanche (trous ou faces qui se croisent) : réparez-le avant cette opération.');
}

function toTriangles(solid: Manifold): number[] {
  const { numProp, vertProperties, triVerts } = solid.getMesh();
  const out: number[] = [];
  for (const v of triVerts) for (let k = 0; k < 3; k++) out.push(vertProperties[v * numProp + k] as number);
  return out;
}

const OPERATIONS: Record<BooleanOp, (top: ManifoldToplevel, solids: Manifold[]) => Manifold> = {
  union: (top, solids) => top.Manifold.union(solids),
  subtract: (top, solids) => top.Manifold.difference(solids),
  intersect: (top, solids) => top.Manifold.intersection(solids),
};

/** Enveloppe convexe exacte de tous les sommets, normales vers l'extérieur. */
export async function hullTriangles(tris: ArrayLike<number>): Promise<number[]> {
  const top = await loadLibrary();
  const points: [number, number, number][] = [];
  for (let i = 0; i + 2 < tris.length; i += 3) points.push([tris[i] as number, tris[i + 1] as number, tris[i + 2] as number]);
  const hull = top.Manifold.hull(points);
  try {
    return toTriangles(hull);
  } finally {
    hull.delete();
  }
}

/** `subtract` : le premier moins tous les autres. Rend une liste vide si le résultat n'a pas de matière. */
export async function combineSolids(op: BooleanOp, parts: number[][]): Promise<number[]> {
  const top = await loadLibrary();
  const solids: Manifold[] = [];
  try {
    for (const tris of parts) solids.push(toManifold(top, tris));
    const result = OPERATIONS[op](top, solids);
    solids.push(result);
    return toTriangles(result);
  } finally {
    solids.forEach((solid) => solid.delete());
  }
}

function isInside([x, y]: [number, number], loop: Contour): boolean {
  let inside = false;
  loop.forEach(([ax, ay], i) => {
    const [bx, by] = loop[(i + 1) % loop.length] ?? [ax, ay];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  });
  return inside;
}

const signedArea = (loop: Contour) =>
  loop.reduce((sum, [ax, ay], i) => {
    const [bx, by] = loop[(i + 1) % loop.length] ?? [ax, ay];
    return sum + ax * by - bx * ay;
  }, 0);

/** Contours extérieurs dans le sens direct, trous dans l'autre, selon le nombre de contours qui entourent chacun : ce que Manifold attend. */
function orientContours(contours: Contour[]): Contour[] {
  return contours.map((loop) => {
    const first = loop[0];
    const depth = first ? contours.filter((other) => other !== loop && isInside(first, other)).length : 0;
    return signedArea(loop) > 0 === (depth % 2 === 0) ? loop : loop.slice().reverse();
  });
}

/** Dessin fermé (contours extérieurs et trous, dans n'importe quel sens) étiré de z = 0 à `height`. */
export async function extrudeContours(contours: Contour[], height: number): Promise<number[]> {
  const top = await loadLibrary();
  const section = new top.CrossSection(orientContours(contours));
  const solid = section.extrude(height);
  const tris = toTriangles(solid);
  section.delete();
  solid.delete();
  return tris;
}
