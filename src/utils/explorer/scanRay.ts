/** Géométrie du rayon du scanner : parcourir le contour visé, et le replier en éventail. Pixels de la fenêtre. */
export interface RimPoint {
  x: number;
  y: number;
}

/** Point à la part `u` (0 à 1) de la longueur du contour : les filets s'y répartissent régulièrement. */
export function alongRim(rim: readonly RimPoint[], u: number): RimPoint {
  const steps = rim.slice(1).map((p, i) => Math.hypot(p.x - (rim[i]?.x ?? p.x), p.y - (rim[i]?.y ?? p.y)));
  let left = Math.min(1, Math.max(0, u)) * steps.reduce((a, b) => a + b, 0);
  for (const [i, step] of steps.entries()) {
    const [a, b] = [rim[i], rim[i + 1]];
    if (a && b && step > 0 && left <= step) return { x: a.x + ((b.x - a.x) * left) / step, y: a.y + ((b.y - a.y) * left) / step };
    left -= step;
  }
  return rim.at(-1) ?? { x: 0, y: 0 };
}

/** Contour replié vers son milieu : `open` à 0, un seul trait ; à 1, tout l'éventail. */
export function foldRim(rim: readonly RimPoint[], open: number): RimPoint[] {
  const middle = alongRim(rim, 0.5);
  return rim.map(({ x, y }) => ({ x: middle.x + (x - middle.x) * open, y: middle.y + (y - middle.y) * open }));
}
