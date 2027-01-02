import { SIZE, range, type Pattern, type Point, type Polyline } from './shared';

type Field = (x: number, y: number, z: number) => number;

const { sin, cos, PI } = Math;

const GYROID: Field = (x, y, z) => sin(x) * cos(y) + sin(y) * cos(z) + sin(z) * cos(x);
const DIAMOND: Field = (x, y, z) =>
  sin(x) * sin(y) * sin(z) + sin(x) * cos(y) * cos(z) + cos(x) * sin(y) * cos(z) + cos(x) * cos(y) * sin(z);
const FISCHER_KOCH: Field = (x, y, z) => cos(2 * x) * sin(y) * cos(z) + cos(x) * cos(2 * y) * sin(z) + sin(x) * cos(y) * cos(2 * z);

const GRID = 56;
const CELL = SIZE / GRID;

/** Segments de la ligne de niveau zéro dans une case (« marching squares »). */
function cellSegments(corners: Point[], values: number[]): Polyline[] {
  const crossings: Point[] = [];
  corners.forEach(([ax, ay], i) => {
    const j = (i + 1) % corners.length;
    const [bx, by] = corners[j] ?? [ax, ay];
    const a = values[i] ?? 0;
    const b = values[j] ?? 0;
    if (a < 0 === b < 0) return;
    const t = a / (a - b);
    crossings.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
  });
  return range(crossings.length / 2).map((i) => crossings.slice(2 * i, 2 * i + 2));
}

function contour(value: (x: number, y: number) => number): Polyline[] {
  return range(GRID * GRID).flatMap((index) => {
    const x = (index % GRID) * CELL;
    const y = Math.floor(index / GRID) * CELL;
    const corners: Point[] = [
      [x, y],
      [x + CELL, y],
      [x + CELL, y + CELL],
      [x, y + CELL],
    ];
    return cellSegments(
      corners,
      corners.map(([cx, cy]) => value(cx, cy)),
    );
  });
}

/** Coupe d'une surface périodique ; `warp` resserre la maille par endroits. */
function surface(field: Field, period: number, warp: (x: number, y: number) => Point = (x, y) => [x, y]): Pattern {
  return ({ layer, spacing }) => {
    const k = (2 * PI) / (spacing * period);
    const z = (layer + 0.5) * 0.55;
    return contour((x, y) => {
      const [wx, wy] = warp(x, y);
      return field(wx * k, wy * k, z);
    });
  };
}

/** Maille de plus en plus serrée vers la droite. */
const alongX = (x: number, y: number): Point => [x * (0.6 + x / (SIZE * 1.6)), y];
/** Maille plus serrée près des bords. */
const towardWalls = (x: number, y: number): Point => {
  const bend = (v: number) => v - (SIZE / 9) * sin((2 * PI * v) / SIZE);
  return [bend(x), bend(y)];
};

/** Motifs issus de surfaces périodiques, par clé. */
export const SURFACE_PATTERNS: Record<string, Pattern> = {
  gyroid: surface(GYROID, 3),
  tpmsd: surface(DIAMOND, 3.2),
  tpmsfk: surface(FISCHER_KOCH, 4),
  tpms_gradual_g: surface(GYROID, 3, alongX),
  tpms_gradual_d: surface(DIAMOND, 3.2, alongX),
  tpms_gradual_fk: surface(FISCHER_KOCH, 4, alongX),
  field: surface(GYROID, 3.4, towardWalls),
};
