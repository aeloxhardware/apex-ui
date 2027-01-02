// Schémas de principe des motifs de remplissage, dans un carré de côté SIZE. Ce ne sont pas les trajectoires du moteur.

export type Point = readonly [number, number];
export type Polyline = Point[];

export const SIZE = 100;

/** Couche demandée : `layer` = rang (0, 1, 2…), `spacing` = écart des cordons. */
interface Slice {
  layer: number;
  spacing: number;
}

export type Pattern = (slice: Slice) => Polyline[];

export const range = (count: number): number[] => Array.from({ length: Math.max(0, count) }, (_, i) => i);

/** Partie du segment comprise dans le rectangle [min, max]² (Liang-Barsky) ; `null` s'il n'en reste rien. */
export function clipSegment([ax, ay]: Point, [bx, by]: Point, min = 0, max = SIZE): [Point, Point] | null {
  const dx = bx - ax;
  const dy = by - ay;
  let t0 = 0;
  let t1 = 1;
  const edges: Point[] = [
    [-dx, ax - min],
    [dx, max - ax],
    [-dy, ay - min],
    [dy, max - ay],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return null;
    } else if (p < 0) t0 = Math.max(t0, q / p);
    else t1 = Math.min(t1, q / p);
  }
  if (t0 >= t1) return null;
  return [
    [ax + t0 * dx, ay + t0 * dy],
    [ax + t1 * dx, ay + t1 * dy],
  ];
}

/** Courbe découpée au carré : chaque sortie du carré la coupe en morceaux. */
export function clipPath(path: Polyline): Polyline[] {
  const pieces: Polyline[] = [];
  let current: Polyline = [];
  let previous: Point | undefined;
  for (const point of path) {
    const cut = previous ? clipSegment(previous, point) : null;
    previous = point;
    if (!cut) continue;
    const [from, to] = cut;
    const last = current[current.length - 1];
    if (!last || Math.hypot(last[0] - from[0], last[1] - from[1]) > 0.01) {
      if (current.length > 1) pieces.push(current);
      current = [from];
    }
    current.push(to);
  }
  if (current.length > 1) pieces.push(current);
  return pieces;
}
