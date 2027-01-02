// Relief posé sur une face : dessin à contours (texte, SVG) tracé depuis ses pixels, ou image en niveaux de gris. Logique pure ; la lecture
// des fichiers et le dessin du texte sont dans reliefSources.ts.
import type { Contour } from './solids';

/** Dessin en mm, centré sur l'origine, Y vers le haut. */
export type ReliefShape =
  | { kind: 'contours'; width: number; height: number; contours: Contour[] }
  | { kind: 'heights'; width: number; height: number; cols: number; rows: number; levels: Float32Array };

/** Grille de valeurs de 0 à 1, première ligne en haut. */
export interface Grid {
  cols: number;
  rows: number;
  values: Float32Array;
}

const LEVEL = 0.5;
type Edge = 0 | 1 | 2 | 3;

/** Segments d'une case selon ses coins pleins (1 haut gauche, 2 haut droit, 4 bas droit, 8 bas gauche) ; bords : haut, droite, bas, gauche. */
const SEGMENTS: readonly (readonly [Edge, Edge][])[] = [
  [],
  [[3, 0]],
  [[0, 1]],
  [[3, 1]],
  [[1, 2]],
  [
    [3, 0],
    [1, 2],
  ],
  [[0, 2]],
  [[3, 2]],
  [[2, 3]],
  [[2, 0]],
  [
    [0, 1],
    [2, 3],
  ],
  [[2, 1]],
  [[1, 3]],
  [[1, 0]],
  [[0, 3]],
  [],
];

/** Point du bord `edge` de la case où la valeur passe par 0,5, et son repère unique dans la grille. */
function crossing(grid: Grid, col: number, row: number, edge: Edge): { key: string; x: number; y: number } {
  const value = (c: number, r: number) => (c < 0 || r < 0 || c >= grid.cols || r >= grid.rows ? 0 : (grid.values[r * grid.cols + c] ?? 0));
  const horizontal = edge === 0 || edge === 2;
  const c = edge === 1 ? col + 1 : col;
  const r = edge === 2 ? row + 1 : row;
  const from = value(c, r);
  const to = horizontal ? value(c + 1, r) : value(c, r + 1);
  const t = from === to ? 0.5 : (LEVEL - from) / (to - from);
  return { key: `${horizontal ? 'h' : 'v'}${c},${r}`, x: horizontal ? c + t : c, y: horizontal ? r : r + t };
}

function cellCase(grid: Grid, col: number, row: number): number {
  const full = (c: number, r: number) =>
    c >= 0 && r >= 0 && c < grid.cols && r < grid.rows && (grid.values[r * grid.cols + c] ?? 0) >= LEVEL ? 1 : 0;
  return full(col, row) + 2 * full(col + 1, row) + 4 * full(col + 1, row + 1) + 8 * full(col, row + 1);
}

/** Lignes fermées où la grille passe par 0,5 (marching squares), en pixels. */
export function traceContours(grid: Grid): Contour[] {
  const next = new Map<string, string>();
  const points = new Map<string, [number, number]>();
  for (let row = -1; row < grid.rows; row++) {
    for (let col = -1; col < grid.cols; col++) {
      for (const [a, b] of SEGMENTS[cellCase(grid, col, row)] ?? []) {
        const [from, to] = [crossing(grid, col, row, a), crossing(grid, col, row, b)];
        points.set(from.key, [from.x, from.y]);
        next.set(from.key, to.key);
      }
    }
  }
  const loops: Contour[] = [];
  for (const start of points.keys()) {
    const loop: Contour = [];
    for (let key: string | undefined = start; key !== undefined && next.has(key); ) {
      loop.push(points.get(key) ?? [0, 0]);
      const following: string | undefined = next.get(key);
      next.delete(key);
      key = following;
    }
    if (loop.length > 2) loops.push(loop);
  }
  return loops;
}

function farthestFromChord(points: Contour, from: number, to: number): { index: number; gap: number } {
  const [ax, ay] = points[from] ?? [0, 0];
  const [bx, by] = points[to] ?? [0, 0];
  const length = Math.hypot(bx - ax, by - ay);
  let found = { index: -1, gap: 0 };
  for (let i = from + 1; i < to; i++) {
    const [x, y] = points[i] ?? [0, 0];
    const gap = length === 0 ? Math.hypot(x - ax, y - ay) : Math.abs((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / length;
    if (gap > found.gap) found = { index: i, gap };
  }
  return found;
}

/** Contour allégé (Douglas et Peucker) : aucun point retiré n'était à plus de `tolerance` du tracé gardé. */
export function thinContour(contour: Contour, tolerance: number): Contour {
  const closed: Contour = [...contour, contour[0] ?? [0, 0]];
  const keep = new Set([0, Math.floor(contour.length / 2)]);
  const spans: [number, number][] = [
    [0, Math.floor(contour.length / 2)],
    [Math.floor(contour.length / 2), contour.length],
  ];
  for (let span = spans.pop(); span; span = spans.pop()) {
    const { index, gap } = farthestFromChord(closed, ...span);
    if (gap <= tolerance) continue;
    keep.add(index);
    spans.push([span[0], index], [index, span[1]]);
  }
  return contour.filter((_, i) => keep.has(i));
}

/** Dessin tracé, mis à `height` mm de haut et centré ; `null` si l'image est vide. */
export function contourShape(grid: Grid, height: number): ReliefShape | null {
  const traced = traceContours(grid)
    .map((loop) => thinContour(loop, 0.15))
    .filter((loop) => loop.length > 2);
  const all = traced.flat();
  if (all.length === 0) return null;
  const span = (k: 0 | 1) => all.reduce(([min, max], p) => [Math.min(min, p[k]), Math.max(max, p[k])], [Infinity, -Infinity]);
  const [[x0 = 0, x1 = 0], [y0 = 0, y1 = 0]] = [span(0), span(1)];
  const scale = height / (y1 - y0);
  const contours = traced.map((loop) => loop.map(([x, y]): [number, number] => [(x - (x0 + x1) / 2) * scale, ((y0 + y1) / 2 - y) * scale]));
  return { kind: 'contours', width: (x1 - x0) * scale, height, contours };
}

/**
 * Bloc dont le dessus suit l'image : de z = -`sink` à z = niveau × `depth`. Fermé, triangles tournés vers l'extérieur. Un plancher très mince
 * garde le bloc d'un seul tenant là où l'image est noire et l'enfoncement nul.
 */
export function heightBlock({ width, height, cols, rows, levels }: Extract<ReliefShape, { kind: 'heights' }>, depth: number, sink: number) {
  const out: number[] = [];
  const FLOOR = 0.01;
  const point = (c: number, r: number, top: boolean) => [
    (c / (cols - 1) - 0.5) * width,
    (0.5 - r / (rows - 1)) * height,
    top ? Math.max(FLOOR - sink, (levels[r * cols + c] ?? 0) * depth) : -sink,
  ];
  type Corner = readonly [number, number, boolean];
  const quad = (a: Corner, b: Corner, c: Corner, d: Corner) => out.push(...[a, b, c, a, c, d].flatMap((p) => point(...p)));
  for (let r = 0; r + 1 < rows; r++) {
    for (let c = 0; c + 1 < cols; c++) {
      quad([c, r, true], [c, r + 1, true], [c + 1, r + 1, true], [c + 1, r, true]);
      quad([c, r, false], [c + 1, r, false], [c + 1, r + 1, false], [c, r + 1, false]);
    }
  }
  const [right, bottom] = [cols - 1, rows - 1];
  for (let c = 0; c < right; c++) {
    quad([c, 0, false], [c, 0, true], [c + 1, 0, true], [c + 1, 0, false]);
    quad([c, bottom, false], [c + 1, bottom, false], [c + 1, bottom, true], [c, bottom, true]);
  }
  for (let r = 0; r < bottom; r++) {
    quad([0, r, false], [0, r + 1, false], [0, r + 1, true], [0, r, true]);
    quad([right, r, false], [right, r, true], [right, r + 1, true], [right, r + 1, false]);
  }
  return out;
}
