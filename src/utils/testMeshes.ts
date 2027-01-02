/** Maillages simples des tests. */
type P = [number, number, number];

/** Pavé fermé, triangles tournés vers l'extérieur. */
export function boxTriangles([x0, y0, z0]: P, [x1, y1, z1]: P): number[] {
  const p = (i: number): P => [i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0];
  const quads = [
    [0, 2, 3, 1],
    [4, 5, 7, 6],
    [0, 1, 5, 4],
    [2, 6, 7, 3],
    [0, 4, 6, 2],
    [1, 3, 7, 5],
  ] as const;
  return quads.flatMap(([a, b, c, d]) => [a, b, c, a, c, d].flatMap(p));
}
