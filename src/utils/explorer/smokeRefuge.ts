/**
 * Par où l'Assistant se sauve de la fumée d'une explosion (ADR 0020) : la sortie la plus proche, là où sa chute, s'il tombe en panne,
 * se verra jusqu'au bas de la fenêtre. Logique pure, en pixels de la fenêtre.
 */
import { insideView } from './explorerFlight';

interface Point {
  x: number;
  y: number;
}
interface View {
  width: number;
  height: number;
}
type Smoke = (at: Point) => number;

const DIRECTIONS = 16;
const STEP_PX = 40;
/** Il lui faut de l'air de part et d'autre, propulseurs compris, puis il s'écarte encore : sur un seul propulseur, il part dans tous les sens. */
const ASIDE_PX = 55;
const BEYOND_PX = 230;
const CLEAR = 0.1;
/** Prix en pixels de détour : une chute toute cachée, aucune fumée quittée, un demi-tour, et chaque pixel de hauteur qui manque sous lui. */
const HIDDEN_PX = 700;
const BURIED_PX = 2000;
const TURN_PX = 110;
const LOW = 2;
/** Hauteur qu'il lui faut pour une vraie chute, en part de la fenêtre. */
const FALL = 0.5;

const around = ({ x, y }: Point, reach: number): Point[] => [-reach, 0, reach].map((dx) => ({ x: x + dx, y }));
const thickest = (smoke: Smoke, points: readonly Point[]) => Math.max(...points.map(smoke));

/** Part de sa chute que la fumée cacherait, depuis ce point (0 à 1). */
export function hiddenFall(from: Point, view: View, smoke: Smoke): number {
  const rows = Math.max(1, Math.ceil((view.height - from.y) / (2 * STEP_PX)));
  const seen = Array.from({ length: rows }, (_, i) => thickest(smoke, around({ x: from.x, y: from.y + 2 * STEP_PX * i }, 3 * ASIDE_PX)));
  return seen.reduce((sum, v) => sum + v, 0) / rows;
}

/** Distance à parcourir dans cette direction pour être à l'air libre ; `null` : la fumée va jusqu'au bord. */
function wayOut(from: Point, dir: Point, view: View, smoke: Smoke): number | null {
  for (let far = STEP_PX; far < view.width + view.height; far += STEP_PX) {
    const p = { x: from.x + dir.x * far, y: from.y + dir.y * far };
    const kept = insideView(p, view);
    if (kept.x !== p.x || kept.y !== p.y) return null;
    if (thickest(smoke, around(p, ASIDE_PX)) < CLEAR) return far;
  }
  return null;
}

/** Le long du sol, l'endroit le plus proche où respirer, un peu à l'écart de la fumée ; à défaut, là où elle est la plus fine. */
export function clearSpot(x: number, { left, right }: { left: number; right: number }, smoke: (x: number) => number): number {
  const steps = Math.max(1, Math.ceil((right - left) / STEP_PX));
  const spots = Array.from({ length: steps + 1 }, (_, i) => left + ((right - left) * i) / steps);
  const seen = spots.map((at) => ({ at, thick: smoke(at) }));
  const clear = seen.filter(({ at }) => seen.every((s) => Math.abs(s.at - at) > 2 * ASIDE_PX || s.thick < CLEAR));
  if (clear.length > 0) return clear.reduce((best, s) => (Math.abs(s.at - x) < Math.abs(best.at - x) ? s : best)).at;
  return seen.reduce((best, s) => (s.thick < best.thick ? s : best)).at;
}

/** Où se sauver depuis `from`, lancé à la vitesse (`vx`, `vy`) : plutôt droit devant, et toujours dans la fenêtre. */
export function refugeFrom(from: Point & { vx: number; vy: number }, view: View, smoke: Smoke): Point {
  const speed = Math.max(340, Math.hypot(from.vx, from.vy));
  const ways = Array.from({ length: DIRECTIONS }, (_, i) => {
    const angle = (2 * Math.PI * i) / DIRECTIONS;
    const dir = { x: Math.cos(angle), y: Math.sin(angle) };
    const out = wayOut(from, dir, view, smoke);
    const far = (out ?? view.width) + BEYOND_PX;
    const goal = insideView({ x: from.x + dir.x * far, y: from.y + dir.y * far }, view);
    const turn = 1 - (dir.x * from.vx + dir.y * from.vy) / speed;
    const buried = out === null ? BURIED_PX * thickest(smoke, around(goal, ASIDE_PX)) : 0;
    const low = LOW * Math.max(0, goal.y - (1 - FALL) * view.height);
    const cost = Math.hypot(goal.x - from.x, goal.y - from.y) + HIDDEN_PX * hiddenFall(goal, view, smoke) + buried + TURN_PX * turn + low;
    return { goal, cost };
  });
  return ways.reduce((best, way) => (way.cost < best.cost ? way : best)).goal;
}
