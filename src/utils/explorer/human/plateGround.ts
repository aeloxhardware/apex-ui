/** Le plateau comme sol de l'Assistant devenu humain (ADR 0022) : du plateau à l'écran et retour, et où il se pose. Logique pure. */

export interface Point {
  x: number;
  y: number;
}
/** Le carré qui contient le plateau, vu à l'écran, dans l'ordre de son tour ; `round` : le plateau est le disque inscrit. */
export interface PlateView {
  corners: readonly [Point, Point, Point, Point];
  round: boolean;
}
/** Une place sur le plateau, de 0 à 1 dans chaque sens. */
export interface Perch {
  u: number;
  v: number;
}

/** Il ne se pose pas plus près du bord (part du plateau), ni ne marche plus près (px). */
const RIM = 0.04;
const SIDE_PX = 26;
const OUTLINE_POINTS = 48;

/** Du plateau à l'écran, et l'inverse. */
export function plateMap({ corners: [p0, p1, p2, p3] }: PlateView) {
  const [dx1, dy1, dx2, dy2] = [p1.x - p2.x, p1.y - p2.y, p3.x - p2.x, p3.y - p2.y];
  const [sx, sy] = [p0.x - p1.x + p2.x - p3.x, p0.y - p1.y + p2.y - p3.y];
  const whole = dx1 * dy2 - dx2 * dy1 || 1e-9;
  const [g, h] = [(sx * dy2 - dx2 * sy) / whole, (dx1 * sy - sx * dy1) / whole];
  const [a, b, d, e] = [p1.x - p0.x + g * p1.x, p3.x - p0.x + h * p3.x, p1.y - p0.y + g * p1.y, p3.y - p0.y + h * p3.y];
  return {
    toScreen: ({ u, v }: Perch): Point => {
      const w = g * u + h * v + 1;
      return { x: (a * u + b * v + p0.x) / w, y: (d * u + e * v + p0.y) / w };
    },
    toPlate: ({ x, y }: Point): Perch => {
      const [m, n, q, r] = [a - g * x, b - h * x, d - g * y, e - h * y];
      const [s, t, det] = [x - p0.x, y - p0.y, m * r - n * q || 1e-9];
      return { u: (s * r - n * t) / det, v: (m * t - s * q) / det };
    },
  };
}

/** Le tour du plateau à l'écran, point par point. */
export function plateOutline(plate: PlateView): Point[] {
  const { toScreen } = plateMap(plate);
  return Array.from({ length: OUTLINE_POINTS }, (_, i) => {
    const angle = (2 * Math.PI * i) / OUTLINE_POINTS - (3 * Math.PI) / 4;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    // Un plateau carré : le même tour, poussé jusqu'aux côtés.
    const out = plate.round ? 1 : 1 / Math.max(Math.abs(c), Math.abs(s));
    return toScreen({ u: 0.5 + (out * c) / 2, v: 0.5 + (out * s) / 2 });
  });
}

/** D'où à où va le plateau sur la droite `along` = `at` ; `null` s'il n'y passe pas. */
function span(outline: readonly Point[], along: 'x' | 'y', at: number): [number, number] | null {
  const across = along === 'x' ? 'y' : 'x';
  const met = outline.flatMap((p, i) => {
    const q = outline[(i + 1) % outline.length] ?? p;
    if (p[along] > at === q[along] > at) return [];
    return [p[across] + ((q[across] - p[across]) * (at - p[along])) / (q[along] - p[along])];
  });
  return met.length < 2 ? null : [Math.min(...met), Math.max(...met)];
}

/** Ramène une place à l'intérieur du plateau. */
export function keepOn({ u, v }: Perch, round: boolean): Perch {
  const most = 0.5 - RIM;
  if (!round) return { u: Math.min(1 - RIM, Math.max(RIM, u)), v: Math.min(1 - RIM, Math.max(RIM, v)) };
  const k = Math.min(1, most / (Math.hypot(u - 0.5, v - 0.5) || 1));
  return { u: 0.5 + (u - 0.5) * k, v: 0.5 + (v - 0.5) * k };
}

/** Lâché, pieds en `feet` et poitrine à la hauteur `chest` : où il se pose sur le plateau, ou `null` s'il tombe à côté ou devant. */
export function landingOn(plate: PlateView, feet: Point, chest: number): Perch | null {
  const column = span(plateOutline(plate), 'x', feet.x);
  if (!column || chest > column[1]) return null;
  const [far, near] = column;
  // Au-dessus du plateau, il tombe au milieu ; devant, il se rattrape sur le bord.
  const y = feet.y < far ? (far + near) / 2 : Math.min(feet.y, near);
  return keepOn(plateMap(plate).toPlate({ x: feet.x, y }), plate.round);
}

/** Jusqu'où il peut marcher, à gauche et à droite, à cette hauteur de l'écran. */
export function strollRoom(plate: PlateView, { x, y }: Point): [number, number] {
  const [left, right] = span(plateOutline(plate), 'y', y) ?? [x, x];
  return [Math.min(x, left + SIDE_PX), Math.max(x, right - SIDE_PX)];
}
