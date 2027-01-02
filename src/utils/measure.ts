// Outil Mesurer : ce que disent deux points relevés sur des modèles (position et normale de la face), en mm et en degrés. Logique pure.
import { cross, dot, sub, type V3 } from './convexHull';

export interface SurfacePoint {
  at: V3;
  normal: V3;
}

export interface Measure {
  distance: number;
  /** Écarts le long des axes de la machine : X, Y (profondeur), Z (hauteur). */
  along: { x: number; y: number; z: number };
  /** Angle entre les deux faces : 180° pour des faces dans le même plan, 90° pour une équerre. */
  faceAngle: number;
  /** Distance entre les plans des deux faces, si elles sont parallèles. */
  gap: number | null;
}

const PARALLEL_DEG = 0.5;
/** Écart au plan sous lequel un sommet est sur la face (mm). */
const PLANE_MM = 0.01;

export function measureBetween(a: SurfacePoint, b: SurfacePoint): Measure {
  const d = sub(b.at, a.at);
  const turn = (Math.atan2(Math.hypot(...cross(a.normal, b.normal)), dot(a.normal, b.normal)) * 180) / Math.PI;
  const parallel = turn < PARALLEL_DEG || turn > 180 - PARALLEL_DEG;
  return {
    distance: Math.hypot(...d),
    along: { x: Math.abs(d[0]), y: Math.abs(d[2]), z: Math.abs(d[1]) },
    faceAngle: 180 - turn,
    gap: parallel ? Math.abs(dot(d, a.normal)) : null,
  };
}

/** Sommet du triangle touché s'il est à moins de `reach` mm du point visé, sinon le point lui-même. */
export function snapToCorner(at: V3, corners: readonly V3[], reach: number): V3 {
  let best = at;
  let nearest = reach;
  for (const corner of corners) {
    const gap = Math.hypot(...sub(corner, at));
    if (gap < nearest) [best, nearest] = [corner, gap];
  }
  return best;
}

type Triangle = readonly [V3, V3, V3];

function triangleAt(tris: ArrayLike<number>, t: number): Triangle {
  const corner = (i: number): V3 => [tris[i] as number, tris[i + 1] as number, tris[i + 2] as number];
  return [corner(t), corner(t + 3), corner(t + 6)];
}

/** Centre de la face plane qui contient `at` : moyenne, pondérée par l'aire, des triangles du modèle situés dans son plan. */
export function faceCenter(tris: ArrayLike<number>, at: V3, normal: V3): V3 {
  const inPlane = (p: V3) => Math.abs(dot(sub(p, at), normal)) < PLANE_MM;
  let [x, y, z, total] = [0, 0, 0, 0];
  for (let t = 0; t + 8 < tris.length; t += 9) {
    const triangle = triangleAt(tris, t);
    if (!triangle.every(inPlane)) continue;
    const [a, b, c] = triangle;
    const area = Math.hypot(...cross(sub(b, a), sub(c, a)));
    total += area;
    x += (area * (a[0] + b[0] + c[0])) / 3;
    y += (area * (a[1] + b[1] + c[1])) / 3;
    z += (area * (a[2] + b[2] + c[2])) / 3;
  }
  return total > 0 ? [x / total, y / total, z / total] : at;
}
