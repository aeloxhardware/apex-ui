// Orientation automatique d'un modèle : portage de `AutoOrienter` d'OrcaSlicer (src/libslic3r/Orient.cpp et Orient.hpp, AGPL-3.0, d'après
// PrusaSlicer et Slic3r ; crédit : utils/credits.ts). Repris : directions candidates (faces cumulées par normale, faces de
// l'enveloppe convexe, 18 directions fixes), mesures (surplomb, appui, faces presque verticales), fonction de coût et ses constantes, préférence
// pour la pose actuelle à coût égal. Écarts : enveloppe convexe approchée (convexHull.ts) ; ni faces d'apparence, ni direction du
// refroidissement. Repère de la scène : Y vers le haut.
import { convexHull, cross, dot, sub, type V3 } from './convexHull';

const RELATIVE_F = 6.610621027964314;
const CONTOUR_F = 0.23228623269775997;
const BOTTOM_F = 1.167152017941474;
const BOTTOM_HULL_F = 0.1;
const TAR_A = 0.01;
const TAR_B = 0.177;
const TAR_C = 0.24308070476924726;
const TAR_D = 0.6284515508160871;
const TAR_LAF = 0.01;
const FIRST_LAYER = 0.2;
const LAF_MAX = 0.999;
const LAF_MIN = 0.9703;
const BOTTOM_MIN = 0.1;
const EPSILON = 1e-4;
/** Angle de seuil des supports d'Orca (30°) : au-delà, une face vers le bas compte comme surplomb. */
const ASCENT = Math.cos(Math.PI - Math.PI / 6);

const S = Math.SQRT1_2;
/** `add_supplements` d'Orca, dans le repère de la scène. */
const SUPPLEMENTS: readonly V3[] = [
  [0, -1, 0],
  [S, -S, 0],
  [0, -S, S],
  [-S, -S, 0],
  [0, -S, -S],
  [1, 0, 0],
  [S, 0, S],
  [0, 0, 1],
  [-S, 0, S],
  [-1, 0, 0],
  [-S, 0, -S],
  [0, 0, -1],
  [S, 0, -S],
  [S, S, 0],
  [0, S, S],
  [-S, S, 0],
  [0, S, -S],
  [0, 1, 0],
];

interface Faces {
  corners: ArrayLike<number>;
  normals: Float64Array;
  areas: Float64Array;
}

const corner = (tris: ArrayLike<number>, i: number): V3 => [tris[i] as number, tris[i + 1] as number, tris[i + 2] as number];

function facesOf(tris: ArrayLike<number>): Faces {
  const count = Math.floor(tris.length / 9);
  const normals = new Float64Array(count * 3);
  const areas = new Float64Array(count);
  for (let f = 0; f < count; f++) {
    const a = corner(tris, 9 * f);
    const n = cross(sub(corner(tris, 9 * f + 3), a), sub(corner(tris, 9 * f + 6), a));
    const length = Math.hypot(...n);
    areas[f] = length / 2;
    if (length > 0) normals.set([n[0] / length, n[1] / length, n[2] / length], 3 * f);
  }
  return { corners: tris, normals, areas };
}

/** Normales qui portent le plus de surface ; pour chacune, celle de sa plus grande face (exacte, non arrondie). */
function mainNormals({ normals, areas }: Faces, count: number): V3[] {
  const groups = new Map<string, { total: number; largest: number; normal: V3 }>();
  for (let f = 0; f < areas.length; f++) {
    const normal = corner(normals, 3 * f);
    const area = areas[f] as number;
    const key = normal.map((v) => Math.floor(v * 1000)).join();
    const group = groups.get(key) ?? { total: 0, largest: 0, normal };
    group.total += area;
    if (area > group.largest) Object.assign(group, { largest: area, normal });
    groups.set(key, group);
  }
  return [...groups.values()]
    .sort((a, b) => b.total - a.total)
    .slice(0, count)
    .map((group) => group.normal);
}

/** Directions à mettre vers le plateau, sans doublon ; la première est la pose actuelle. */
function candidates(faces: Faces, hull: Faces): V3[] {
  const kept: V3[] = [];
  for (const d of [[0, -1, 0] as V3, ...mainNormals(faces, 10), ...mainNormals(hull, 14), ...SUPPLEMENTS]) {
    const known = kept.some((k) => Math.hypot(...sub(k, d)) < 1e-6);
    if (!known && Math.hypot(...d) > 0.5) kept.push(d);
  }
  return kept;
}

/** Hauteur la plus haute et moyenne de chaque face le long de `up`, et le point le plus bas. */
function project({ corners, areas }: Faces, up: V3) {
  const highest = new Float64Array(areas.length);
  const mean = new Float64Array(areas.length);
  let lowest = Infinity;
  for (let f = 0; f < areas.length; f++) {
    const a = dot(corner(corners, 9 * f), up);
    const b = dot(corner(corners, 9 * f + 3), up);
    const c = dot(corner(corners, 9 * f + 6), up);
    highest[f] = Math.max(a, b, c);
    mean[f] = (a + b + c) / 3;
    lowest = Math.min(lowest, a, b, c);
  }
  return { highest, mean, lowest };
}

function features(faces: Faces, up: V3) {
  const { highest, mean, lowest } = project(faces, up);
  const sums = { overhang: 0, bottom: 0, lowAngle: 0, lowest };
  for (let f = 0; f < faces.areas.length; f++) {
    const area = faces.areas[f] as number;
    const slope = dot(corner(faces.normals, 3 * f), up);
    const top = (highest[f] as number) - lowest;
    const inHalfLayer = top < FIRST_LAYER / 2 - EPSILON;
    if (top < FIRST_LAYER - EPSILON) sums.bottom += area * 0.5;
    if (inHalfLayer) sums.bottom += area;
    else if (slope < ASCENT) sums.overhang += ((mean[f] as number) - lowest) * area * (ASCENT - slope);
    const flat = Math.abs(slope);
    if (flat < LAF_MAX && flat > LAF_MIN && top > FIRST_LAYER) sums.lowAngle += area;
  }
  return sums;
}

/** Aire de l'enveloppe convexe posée sur le plateau : l'assise réelle de la pièce. */
function hullBottom(hull: Faces, up: V3, lowest: number): number {
  const { highest } = project(hull, up);
  return hull.areas.reduce((sum, area, f) => ((highest[f] as number) < lowest + FIRST_LAYER - EPSILON ? sum + area : sum), 0);
}

/** `target_function` d'Orca, option « volume de support minimal » (son défaut) : plus c'est bas, mieux ça s'imprime. */
function unprintability(faces: Faces, hull: Faces, up: V3): number {
  const { overhang: volume, bottom, lowAngle, lowest } = features(faces, up);
  const overhang = volume / 25;
  const support = CONTOUR_F * 4 * Math.sqrt(bottom) + BOTTOM_F * bottom + BOTTOM_HULL_F * hullBottom(hull, up, lowest);
  const cost = TAR_A * (overhang + TAR_B) + (RELATIVE_F * (overhang * TAR_C + TAR_D + TAR_LAF * lowAngle)) / (TAR_D + support);
  return bottom < BOTTOM_MIN ? cost + 100 : cost;
}

/** Direction du modèle (repère de la scène) à tourner vers le haut ; [0, 1, 0] : la pose actuelle est la meilleure. */
export function bestUpDirection(tris: ArrayLike<number>): V3 {
  const faces = facesOf(tris);
  const hull = facesOf(convexHull(tris));
  let best: V3 = [0, 1, 0];
  let lowest = Infinity;
  for (const down of candidates(faces, hull)) {
    const up: V3 = [0 - down[0], 0 - down[1], 0 - down[2]];
    const cost = unprintability(faces, hull, up);
    // La pose actuelle est essayée la première : à coût égal, elle reste.
    if (cost < lowest - EPSILON) [best, lowest] = [up, cost];
  }
  return best;
}
