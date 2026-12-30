// Curseur d'orbite (choix de l'utilisateur, 2026-12-28) : le plateau d'impression et sa buse en miniature, inclinés comme
// les vrais, avec deux cadrans au choix
// (Paramètres › Affichage, désactivés par défaut). La couronne graduée posée autour du plateau donne le tour ; le rapporteur, à droite,
// donne l'inclinaison. Tout est dessiné autour de (0, 0), le point visé par la souris.
import { type Dials, formatAngle } from '@/utils/orbitDialPrefs';
import { type Angles, type Axis3, cameraBasis } from './orbitMath';

type Point = [number, number];
type Projector = (x: number, y: number, z: number) => Point;

const INK = '#f4f6fa';
const UNDERSIDE = '#9aa1ae';
const EDGE = '#14171d';
const HIGHLIGHT = '#f59e0b';
const EDGE_PX = 2.4;

const PLATE_HALF = 13;
const RING = 23;
const GAUGE = 31;
const DEG = Math.PI / 180;

/** Demi-côté (px) du carré qui contient le curseur dans toutes les orientations. */
export const ORBIT_CURSOR_HALF = 80;

/** Angles lus par les cadrans, en degrés entiers : tour depuis la vue de face (0 à 359), inclinaison (90 = vue de dessus). */
export function viewAngles({ alpha, beta }: Angles): { turn: number; tilt: number } {
  const turn = Math.round(alpha / DEG + 90);
  return { turn: ((turn % 360) + 360) % 360, tilt: Math.round(90 - beta / DEG) };
}

/** Projection à plat (sans fuite) du repère du plateau vers l'écran, Y vers le bas. */
function projector(angles: Angles): Projector {
  const [, right, down] = cameraBasis(angles);
  const on = (axis: Axis3, x: number, y: number, z: number) => axis.x * x + axis.y * y + axis.z * z;
  return (x, y, z) => [on(right, x, y, z), on(down, x, y, z)];
}

function trace(ctx: CanvasRenderingContext2D, points: Point[], close: boolean) {
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  if (close) ctx.closePath();
}

/** Forme pleine cernée de sombre : lisible sur le plateau comme sur une pièce claire. */
function facet(ctx: CanvasRenderingContext2D, points: Point[], color: string) {
  trace(ctx, points, true);
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = EDGE_PX;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fill();
}

/** Segments clairs, tous cernés avant d'être tracés pour que le cerne ne coupe aucun voisin. */
function strokes(ctx: CanvasRenderingContext2D, lines: Point[][], width: number, color = INK) {
  for (const [w, c] of [
    [width + EDGE_PX, EDGE],
    [width, color],
  ] as const) {
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    lines.forEach((line) => {
      trace(ctx, line, false);
      ctx.stroke();
    });
  }
}

function label(ctx: CanvasRenderingContext2D, text: string, [x, y]: Point) {
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = EDGE;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = INK;
  ctx.fillText(text, x, y);
}

function drawPlate(ctx: CanvasRenderingContext2D, at: Projector, fromAbove: boolean) {
  const k = PLATE_HALF;
  facet(ctx, [at(-k, 0, -k), at(k, 0, -k), at(k, 0, k), at(-k, 0, k)], fromAbove ? INK : UNDERSIDE);
  ctx.strokeStyle = 'rgba(20, 23, 29, 0.45)';
  ctx.lineWidth = 1;
  for (const line of [
    [at(-k, 0, 0), at(k, 0, 0)],
    [at(0, 0, -k), at(0, 0, k)],
  ]) {
    trace(ctx, line, false);
    ctx.stroke();
  }
}

/** La buse, pointe vers le plateau ; vue dans son axe, elle n'est plus qu'un rond. */
function drawNozzle(ctx: CanvasRenderingContext2D, at: Projector) {
  const [, tipY] = at(0, 7, 0);
  const [, topY] = at(0, 21, 0);
  const shoulderY = tipY + (topY - tipY) * 0.45;
  const width = 4.6;
  if (Math.abs(topY - tipY) >= 4) {
    const side = (s: number): Point[] => [
      [1.2 * s, tipY],
      [width * s, shoulderY],
      [width * s, topY],
    ];
    facet(ctx, [...side(1), ...side(-1).reverse()], INK);
    return;
  }
  ctx.beginPath();
  ctx.arc(0, topY, width, 0, Math.PI * 2);
  ctx.lineWidth = EDGE_PX;
  ctx.strokeStyle = EDGE;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.fill();
}

/** Cadran du tour : graduations tous les 15°, solidaires du plateau ; le repère orange reste du côté de la vue. */
function drawTurnDial(ctx: CanvasRenderingContext2D, at: Projector, { alpha }: Angles) {
  const tick = (angle: number, from: number, to: number): Point[] => [
    at(Math.cos(angle) * from, 0, Math.sin(angle) * from),
    at(Math.cos(angle) * to, 0, Math.sin(angle) * to),
  ];
  const ticks = Array.from({ length: 24 }, (_, i) => tick(i * 15 * DEG, i % 6 === 0 ? RING - 4 : RING - 2, RING + 1));
  strokes(ctx, ticks, 1.3);
  strokes(ctx, [tick(alpha, RING - 5, RING + 4)], 2.6, HIGHLIGHT);
}

/** Cadran de l'inclinaison : un demi-rapporteur face à l'écran, de la vue de dessous à la vue de dessus. */
function drawTiltDial(ctx: CanvasRenderingContext2D, tilt: number, text: string) {
  const polar = (degrees: number, r: number): Point => [Math.cos(degrees * DEG) * r, -Math.sin(degrees * DEG) * r];
  const arc = Array.from({ length: 31 }, (_, i) => polar(-90 + i * 6, GAUGE));
  const ticks = [-90, -60, -30, 0, 30, 60, 90].map((d) => [polar(d, GAUGE), polar(d, GAUGE + (d % 90 ? 3 : 5))]);
  strokes(ctx, [arc, ...ticks], 1.3);
  strokes(ctx, [[polar(tilt, GAUGE - 4), polar(tilt, GAUGE + 6)]], 2.6, HIGHLIGHT);
  label(ctx, text, polar(tilt, GAUGE + (text.length > 4 ? 27 : 18)));
}

export function drawOrbitCursor(ctx: CanvasRenderingContext2D, angles: Angles, dials: Dials): void {
  const { turn, tilt } = viewAngles(angles);
  const at = projector(angles);
  const fromAbove = Math.cos(angles.beta) >= 0;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'butt';
  ctx.font = '600 11px Oxanium, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (dials.tilt !== 'off') drawTiltDial(ctx, tilt, formatAngle(tilt, dials.tilt));
  if (!fromAbove) drawNozzle(ctx, at);
  if (dials.turn !== 'off') drawTurnDial(ctx, at, angles);
  drawPlate(ctx, at, fromAbove);
  if (fromAbove) drawNozzle(ctx, at);
  if (dials.turn === 'off') return;
  label(ctx, formatAngle(turn, dials.turn), [-GAUGE * 0.35, Math.max(RING * Math.abs(Math.cos(angles.beta)), 8) + 16]);
}
