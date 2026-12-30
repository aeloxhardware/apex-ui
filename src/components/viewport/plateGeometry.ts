import type { FrameMargins } from '@/utils/plateLook';

/**
 * Géométrie du plateau à la forme du profil (logique pure) : cadrage de la vue d'origine et contour des touches.
 * Repère du plateau, en mm : origine au centre, x vers la droite, y vers le fond, z vers le haut.
 */
export type Point = readonly [number, number];

export interface PlateSize {
  width: number;
  depth: number;
  height: number;
}

const ELEVATION = 0.86;

/** Vue d'origine : de face, la caméra au-dessus de l'avant du plateau. Angles d'une ArcRotateCamera. */
export const HOME_VIEW = { alpha: -Math.PI / 2, beta: Math.PI / 2 - ELEVATION, distance: 640 } as const;

/** Débord des touches autour du plateau (mm). */
const RIM = { left: 6, right: 38, front: 44 };
/** Pièce type gardée dans le cadre, en part du volume : haut du bras, au fond à droite. */
const HEADROOM = { x: 0.2345, y: 0.155, z: 0.788 };
const AIR_X = 24;
const AIR_Y = 12;

export interface Framing {
  /** Pixels par mm au centre du plateau. */
  scale: number;
  fov: number;
  /** Décalage de l'image (coordonnées normalisées, y vers le haut) qui met le tout au milieu de la place libre. */
  shiftX: number;
  shiftY: number;
}

/** Projection de la vue d'origine, à l'échelle 1 (y vers le bas). */
function projectHome(x: number, y: number, z = 0): Point {
  const s = Math.sin(ELEVATION);
  const c = Math.cos(ELEVATION);
  const d = HOME_VIEW.distance / (HOME_VIEW.distance + y * c - z * s);
  return [x * d, -(y * s + z * c) * d];
}

/** Champ et décalage de la caméra pour que plateau, touches et pièce tiennent dans la place libre. */
export function frameHome(
  plate: PlateSize,
  view: { width: number; height: number },
  margins: FrameMargins,
  /** Autres points à garder dans le cadre (x, y, hauteur), depuis le centre visé. */
  extra: readonly (readonly [number, number, number])[] = [],
): Framing {
  const halfW = plate.width / 2;
  const halfD = plate.depth / 2;
  const rim = margins.rim ?? RIM;
  const points = [
    projectHome(-halfW - rim.left, -halfD),
    projectHome(halfW + rim.right, -halfD),
    projectHome(halfW + rim.right, halfD),
    projectHome(-halfW - rim.left, halfD),
    projectHome(0, -halfD - RIM.front),
    projectHome(-halfW, -halfD - RIM.front),
    projectHome(plate.width * HEADROOM.x, plate.depth * HEADROOM.y, plate.height * HEADROOM.z),
    projectHome(-halfW, halfD + 14),
    ...extra.map(([x, y, z]) => projectHome(x, y, z)),
  ];
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const freeW = view.width - margins.left - margins.right - AIR_X;
  const freeH = view.height - margins.top - margins.bottom - AIR_Y;
  const scale = Math.max(0.2, Math.min(freeW / (x1 - x0), freeH / (y1 - y0)));
  const centerX = (margins.left + view.width - margins.right) / 2 - (scale * (x0 + x1)) / 2;
  const centerY = (margins.top + view.height - margins.bottom) / 2 - (scale * (y0 + y1)) / 2;
  return {
    scale,
    fov: 2 * Math.atan(view.height / (2 * HOME_VIEW.distance * scale)),
    shiftX: (2 * centerX) / view.width - 1,
    shiftY: 1 - (2 * centerY) / view.height,
  };
}

export type KeySide = 'front' | 'side' | 'left';

/** Rang de touches : écart avec le rang intérieur et profondeur, en mm. */
export interface KeyBand {
  offset: number;
  depth: number;
  /** Rang arrondi, bombé vers l'extérieur (option des Paramètres). */
  round?: boolean;
}
const KEY_DISTANCE = 7;
const KEY_BULGE = 9;
const ARC_STEPS = 8;
const KEY_DEPTH: Record<KeySide, number> = { front: 24, side: 19, left: 19 };

/** `u` : de −1 à 1 le long du côté ; `v` : mm depuis le bord du plateau ; `bulge` : renflement au milieu (0 : droit). */
function onRim(plate: PlateSize, side: KeySide, u: number, v: number, bulge: number): Point {
  const out = KEY_DISTANCE + v + bulge * (1 - u * u);
  if (side === 'front') return [(u * plate.width) / 2, -(plate.depth / 2 + out)];
  const x = plate.width / 2 + out;
  return [side === 'side' ? x : -x, (-u * plate.depth) / 2];
}

/** Rang intérieur d'un côté. */
export const keyBand = (side: KeySide, round = false): KeyBand => ({ offset: 0, depth: KEY_DEPTH[side], round });

/** Contour fermé et centre de la touche `index` d'un rang de `count`. */
export function plateKeyShape(
  plate: PlateSize,
  side: KeySide,
  index: number,
  count: number,
  band: KeyBand = keyBand(side),
): { outline: Point[]; center: Point } {
  const start = -1 + (2 * index) / count;
  const a = start + 0.012 + (index > 0 ? 0.008 : 0);
  const b = start + 2 / count - 0.012;
  const near = band.offset + 1.5;
  const far = band.offset + band.depth - 1.5;
  const bulge = band.round ? KEY_BULGE : 0;
  const steps = band.round ? ARC_STEPS : 1;
  const along = Array.from({ length: steps + 1 }, (_, j) => a + ((b - a) * j) / steps);
  const outer = along.map((u) => onRim(plate, side, u, far, bulge));
  const inner = along.map((u) => onRim(plate, side, u, near, bulge)).reverse();
  return { outline: [...outer, ...inner], center: onRim(plate, side, (a + b) / 2, band.offset + band.depth / 2, bulge) };
}

/** Place à garder à gauche et à droite du plateau pour des rangs qui débordent jusqu'à `reach` mm de son bord. */
export const rimOf = (reach: number) => KEY_DISTANCE + reach + KEY_BULGE;

/** Le point est dans le polygone (règle pair-impair). */
export function insidePolygon([x, y]: Point, polygon: readonly Point[]): boolean {
  let inside = false;
  polygon.forEach(([ax, ay], i) => {
    const [bx, by] = polygon[(i + 1) % polygon.length] ?? [ax, ay];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  });
  return inside;
}
