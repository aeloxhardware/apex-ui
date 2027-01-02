// Faces sur lesquelles un objet peut reposer (« Poser sur une face ») : portage de `lay_on_face_planes` (OrcaSlicer,
// src/libslic3r/LayOnFace.cpp) et de l'habillage des faces de `GLGizmoFlatten::update_planes` (src/slic3r/GUI/Gizmos/GLGizmoFlatten.cpp),
// AGPL-3.0, https://github.com/OrcaSlicer/OrcaSlicer, révision 1cfdc69 ; d'après PrusaSlicer et Slic3r (crédit : utils/credits.ts).
// Repris : faces de l'enveloppe convexe regroupées par voisinage et normale, seuils (5 mm², côté de 1 mm, angle de 1°), tri par aire,
// 254 faces au plus, retrait de 10 %, coins arrondis, décollement de 0,1 mm. Écart : les triangles arrivent déjà posés dans la scène
// (rotation et échelle comprises), il n'y a donc pas de matrice d'instance à appliquer. Logique pure.
import { cross, dot, sub, type V3 } from './convexHull';
import { weldTriangles } from './meshSoup';
import { convexHull as hull2d, polygonArea, type Pt } from './orcaArrangeGeometry';

export interface LayFace {
  /** Vers l'extérieur, unitaire. */
  normal: V3;
  /** mm² */
  area: number;
  /** Contour convexe à dessiner : réduit, aux coins arrondis et décollé de la pièce. */
  outline: V3[];
}

const MIN_AREA = 5;
const MIN_SIDE = 1;
const COS_MIN_ANGLE = Math.cos(Math.PI / 180);
const SAME_NORMAL = 0.001;
const MAX_FACES = 254;
const SHRINK = 0.9;
const ROUNDING_STEPS = 10;
const ROUNDING_STRENGTH = 0.2;
const LIFT = 0.1;

const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const unit = (a: V3): V3 => scale(a, 1 / (Math.hypot(...a) || 1));

const corner = (tris: ArrayLike<number>, i: number): V3 => [tris[3 * i] as number, tris[3 * i + 1] as number, tris[3 * i + 2] as number];

/** Triangles voisins de chaque triangle (ceux qui partagent une arête). */
function neighboursOf(tris: ArrayLike<number>): number[][] {
  const ids = weldTriangles(tris);
  const byEdge = new Map<string, number[]>();
  const out: number[][] = Array.from({ length: ids.length / 3 }, () => []);
  for (let i = 0; i < ids.length; i++) {
    const t = Math.floor(i / 3);
    const a = ids[i] as number;
    const b = ids[3 * t + ((i + 1) % 3)] as number;
    const key = a < b ? `${a},${b}` : `${b},${a}`;
    const others = byEdge.get(key) ?? [];
    for (const other of others) {
      out[t]?.push(other);
      out[other]?.push(t);
    }
    byEdge.set(key, [...others, t]);
  }
  return out;
}

const sameNormal = (a: V3, b: V3) => a.every((v, k) => Math.abs(v - (b[k] as number)) < SAME_NORMAL);

/** Groupes de triangles voisins qui ont la même normale que le premier du groupe. */
function coplanarGroups(tris: ArrayLike<number>, normals: V3[]): number[][] {
  const neighbours = neighboursOf(tris);
  const taken = new Set<number>();
  const groups: number[][] = [];
  normals.forEach((seed, first) => {
    if (taken.has(first)) return;
    const group: number[] = [];
    const queue = [first];
    taken.add(first);
    for (let t = queue.pop(); t !== undefined; t = queue.pop()) {
      if (!sameNormal(normals[t] as V3, seed)) {
        taken.delete(t);
        continue;
      }
      group.push(t);
      for (const next of neighbours[t] ?? []) {
        if (taken.has(next)) continue;
        taken.add(next);
        queue.push(next);
      }
    }
    groups.push(group);
  });
  return groups;
}

/** Repère du plan de la face : deux axes tels que `u × v = normal`. */
function planeAxes(normal: V3): [V3, V3] {
  const helper: V3 = Math.abs(normal[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = unit(cross(helper, normal));
  return [u, cross(normal, u)];
}

/** Un angle intérieur de moins de 1° : la face est une aiguille. */
function hasSharpCorner(polygon: Pt[]): boolean {
  const n = polygon.length;
  return polygon.some((p, i) => {
    const prev = polygon[(i + n - 1) % n] as Pt;
    const next = polygon[(i + 1) % n] as Pt;
    const [ux, uy, vx, vy] = [prev.x - p.x, prev.z - p.z, next.x - p.x, next.z - p.z];
    return (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy)) > COS_MIN_ANGLE;
  });
}

const isSliver = (points: V3[]) =>
  points.length === 3 && points.some((p, i) => Math.hypot(...sub(p, points[(i + 1) % 3] as V3)) < MIN_SIDE);

const blend = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x * t + b.x * (1 - t), z: a.z * t + b.z * (1 - t) });

/**
 * Arrondit les coins d'un polygone convexe, comme `GLGizmoFlatten` : chaque sommet d'origine est tiré vers la moyenne de deux
 * voisins pris sur ses côtés, et ces voisins s'en rapprochent à chaque tour.
 */
export function roundOutline(polygon: Pt[]): Pt[] {
  const n = polygon.length;
  const k = ROUNDING_STEPS;
  const size = 2 * k * n;
  const out: Pt[] = Array.from({ length: size }, () => ({ x: 0, z: 0 }));
  const get = (i: number) => out[(i + size) % size] as Pt;
  polygon.forEach((p, j) => (out[j * 2 * k] = p));
  for (let step = 0; step < k; step++) {
    const ratio = 0.2 + (0.3 / (k - 1)) * step;
    for (let j = 0; j < n; j++) {
      const at = j * 2 * k;
      if (step === 0) out[at + k] = blend(get(at), get(at + 2 * k), 0.5);
      else {
        const [before, after] = [at - k + step, at + k - step];
        out[(before + size) % size] = blend(get(at), get(before - 1), ratio);
        out[(after + size) % size] = blend(get(at), get(after + 1), ratio);
      }
    }
    for (let j = 0; j < n; j++) {
      const at = j * 2 * k;
      const middle = blend(get(at - k + step), get(at + k - step), 0.5);
      out[at] = blend(middle, get(at), ROUNDING_STRENGTH);
    }
  }
  return out;
}

/** La face faite d'un groupe de triangles, ou `null` si elle est trop petite pour qu'on y pose l'objet. */
function faceOf(points: V3[], normal: V3): LayFace | null {
  if (isSliver(points)) return null;
  const [u, v] = planeAxes(normal);
  const polygon = hull2d(points.map((p) => ({ x: dot(p, u), z: dot(p, v) })));
  const area = polygonArea(polygon);
  if (area < MIN_AREA || hasSharpCorner(polygon)) return null;
  const height = points.reduce((sum, p) => sum + dot(p, normal), 0) / points.length + LIFT;
  const n = polygon.length;
  const cx = polygon.reduce((sum, p) => sum + p.x / n, 0);
  const cz = polygon.reduce((sum, p) => sum + p.z / n, 0);
  const shrunk = polygon.map(({ x, z }) => ({ x: cx + (x - cx) * SHRINK, z: cz + (z - cz) * SHRINK }));
  const outline = roundOutline(shrunk).map(({ x, z }) => add(add(scale(u, x), scale(v, z)), scale(normal, height)));
  return { normal, area, outline };
}

/** Les faces d'appui d'une enveloppe convexe (9 nombres par triangle, sommets dans le sens direct vu de dehors), la plus grande d'abord. */
export function layFaces(hull: ArrayLike<number>): LayFace[] {
  const count = Math.floor(hull.length / 9);
  const normals = Array.from({ length: count }, (_, t) => {
    const a = corner(hull, 3 * t);
    return unit(cross(sub(corner(hull, 3 * t + 1), a), sub(corner(hull, 3 * t + 2), a)));
  });
  const faces = coplanarGroups(hull, normals).flatMap((group) => {
    const points = group.flatMap((t) => [0, 1, 2].map((k) => corner(hull, 3 * t + k)));
    const face = faceOf(points, normals[group[0] as number] as V3);
    return face ? [face] : [];
  });
  return faces.sort((a, b) => b.area - a.area).slice(0, MAX_FACES);
}
