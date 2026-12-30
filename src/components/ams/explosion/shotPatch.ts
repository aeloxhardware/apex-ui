// Image nette de l'interface, sans la bobine en vol. Chaque capture sait où la bobine a pu passer ; ces points sont repris dans une
// capture plus ancienne où elle était ailleurs, sinon comblés d'après leur entourage. Logique pure.

/** Rectangle en points de l'écran, bords droit et bas exclus. */
export interface PixelBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Capture {
  /** Place dans la fenêtre (points de l'écran). */
  left: number;
  top: number;
  width: number;
  height: number;
  /** Bleu, vert, rouge, opacité ; première ligne en haut. */
  pixels: Uint8Array;
  /** Où la bobine et sa bulle ont pu se trouver. */
  hidden: readonly PixelBox[];
}

const isIn = (box: PixelBox, x: number, y: number) => x >= box.left && x < box.right && y >= box.top && y < box.bottom;

const areaOf = ({ left, top, width, height }: Capture): PixelBox => ({ left, top, right: left + width, bottom: top + height });

const sees = (shot: Capture, x: number, y: number) => isIn(areaOf(shot), x, y) && !shot.hidden.some((box) => isIn(box, x, y));

const within = (box: PixelBox, area: PixelBox): PixelBox => ({
  left: Math.max(area.left, Math.floor(box.left)),
  top: Math.max(area.top, Math.floor(box.top)),
  right: Math.min(area.right, Math.ceil(box.right)),
  bottom: Math.min(area.bottom, Math.ceil(box.bottom)),
});

function eachPoint(box: PixelBox, visit: (x: number, y: number) => void) {
  for (let y = box.top; y < box.bottom; y++) for (let x = box.left; x < box.right; x++) visit(x, y);
}

/** Rectangle qui contient tout ce qui reste inconnu, ou `null`. */
function hullOf(points: readonly (readonly [number, number])[]): PixelBox | null {
  if (points.length === 0) return null;
  const hull = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  for (const [x, y] of points) {
    hull.left = Math.min(hull.left, x);
    hull.top = Math.min(hull.top, y);
    hull.right = Math.max(hull.right, x + 1);
    hull.bottom = Math.max(hull.bottom, y + 1);
  }
  return hull;
}

/** Fond les quatre bords du trou l'un dans l'autre : chaque point suit les plus proches. */
function fillHole(shot: Capture, hole: PixelBox) {
  const { pixels, width, left, top } = shot;
  const area = areaOf(shot);
  const at = (x: number, y: number) => 4 * ((y - top) * width + (x - left));
  const known = {
    left: hole.left > area.left,
    right: hole.right < area.right,
    top: hole.top > area.top,
    bottom: hole.bottom < area.bottom,
  };
  eachPoint(hole, (x, y) => {
    const sides = [
      [known.left, at(hole.left - 1, y), x - hole.left + 1],
      [known.right, at(hole.right, y), hole.right - x],
      [known.top, at(x, hole.top - 1), y - hole.top + 1],
      [known.bottom, at(x, hole.bottom), hole.bottom - y],
    ] as const;
    const near = sides.filter(([usable]) => usable).map(([, from, distance]) => ({ from, weight: 1 / distance ** 2 }));
    const total = near.reduce((sum, { weight }) => sum + weight, 0);
    if (total === 0) return;
    const to = at(x, y);
    for (let c = 0; c < 3; c++) pixels[to + c] = near.reduce((sum, { from, weight }) => sum + (pixels[from + c] ?? 0) * weight, 0) / total;
  });
}

/** Retire la bobine de la première capture, à l'aide des suivantes (plus anciennes). Modifie ses points sur place. */
export function patchCapture(shot: Capture, older: readonly Capture[]): Capture {
  const unknown: [number, number][] = [];
  const mend = (x: number, y: number) => {
    const source = older.find((other) => sees(other, x, y));
    if (!source) {
      unknown.push([x, y]);
      return;
    }
    const from = 4 * ((y - source.top) * source.width + (x - source.left));
    shot.pixels.set(source.pixels.subarray(from, from + 4), 4 * ((y - shot.top) * shot.width + (x - shot.left)));
  };
  for (const box of shot.hidden) eachPoint(within(box, areaOf(shot)), mend);
  const hole = hullOf(unknown);
  if (hole) fillHole(shot, hole);
  return { ...shot, hidden: [] };
}
