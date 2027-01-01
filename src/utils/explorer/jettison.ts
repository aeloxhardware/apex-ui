/**
 * Les deux réacteurs que l'Assistant éjecte en devenant humain (ADR 0022) : ils se déboîtent par crans, partent en toussant, l'un
 * explose au loin, l'autre fait une boucle et revient sur lui. Logique pure, en pixels de la fenêtre (y vers le bas).
 */
import type { Puff } from './engineAgony';

interface Point {
  x: number;
  y: number;
}
interface Key extends Point {
  t: number;
}

/** Un réacteur lâché dans la fenêtre : `turn`, son inclinaison (rad, 0 : tuyère en bas) ; `thrust` : sa flamme. */
export interface Loose extends Point {
  turn: number;
  thrust: number;
}
/** Il explose là ; `near` : contre le bouclier. */
export interface Burst extends Point {
  near: boolean;
}

/** Il se déboîte en deux crans (instant, écart en px), à vitesse constante (px/s), puis s'allume. */
const NOTCHES = [
  [0, 9],
  [0.24, 21],
] as const;
const NOTCH_SPEED = 250;
export const LIT_S = 0.55;
/** Trajets : instant, puis écart avec le point de départ, vers son côté et vers le haut (px). */
const FAR_WAY = [
  [LIT_S, 0, 0],
  [0.95, 70, 120],
  [1.45, 230, 330],
  [2, 390, 450],
] as const;
const LOOP_WAY = [
  [LIT_S, 0, 0],
  [1.2, 130, 130],
  [2.2, 180, 390],
  [3.2, 330, 500],
  [4.3, 460, 390],
  [5.4, 400, 230],
] as const;
/** Instant où le second l'atteint : bien après le premier, pour que les éclairs restent espacés (s). */
export const RETURN_S = 6.2;
/** Il se voit venir de loin : le bouclier a ce temps pour s'ouvrir (s). */
const WARNING_S = 1.2;
/** L'explosion a lieu à cette distance de sa poitrine, au-delà du bouclier (px). */
export const IMPACT_PX = 190;
/** Aucun trajet ne sort de la fenêtre (px). */
const MARGIN_PX = 50;

/** Traînée : bouffées par seconde, et leur vie (s). */
const SMOKES = 13;
const PUFF_S = 1.3;
const NOZZLE_PX = 17;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Place et vitesse à l'instant `t` sur une courbe lisse qui passe par `keys`. */
function alongPath(keys: readonly Key[], t: number): Point & { vx: number; vy: number } {
  const last = keys.length - 1;
  const next = Math.max(1, keys.findIndex((key) => key.t >= t) === -1 ? last : keys.findIndex((key) => key.t >= t));
  const [a, b] = [keys[next - 1], keys[next]];
  if (!a || !b) return { ...(a ?? { x: 0, y: 0 }), vx: 0, vy: 0 };
  const slope = (i: number, axis: 'x' | 'y') => {
    const [from, to] = [keys[Math.max(0, i - 1)] ?? a, keys[Math.min(last, i + 1)] ?? b];
    return (to[axis] - from[axis]) / (to.t - from.t);
  };
  const long = b.t - a.t;
  const s = clamp((t - a.t) / long);
  const on = (axis: 'x' | 'y') => {
    const [m0, m1, gap] = [slope(next - 1, axis) * long, slope(next, axis) * long, b[axis] - a[axis]];
    const [c2, c3] = [3 * gap - 2 * m0 - m1, m0 + m1 - 2 * gap];
    return [a[axis] + s * (m0 + s * (c2 + s * c3)), (m0 + s * (2 * c2 + 3 * s * c3)) / long] as const;
  };
  const [[x, vx], [y, vy]] = [on('x'), on('y')];
  return { x, y, vx, vy };
}

const notched = (t: number) =>
  NOTCHES.reduce((at, [from, to], i) => (t < from ? at : Math.min(to, (NOTCHES[i - 1]?.[1] ?? 0) + NOTCH_SPEED * (t - from))), 0);

/** Un trajet dans la place qu'il y a de ce côté et au-dessus. */
function wayFrom(way: readonly (readonly [number, number, number])[], from: Point, side: number, width: number): Key[] {
  const wide = Math.max(...way.map(([, aside]) => aside));
  const high = Math.max(...way.map(([, , up]) => up));
  const room = (side > 0 ? width - from.x : from.x) - MARGIN_PX;
  const [kx, ky] = [Math.max(0.02, Math.min(1, room / wide)), Math.max(0.1, Math.min(1, (from.y - MARGIN_PX) / high))];
  return way.map(([t, aside, up]) => ({ t, x: from.x + side * aside * kx, y: from.y - up * ky }));
}

/** Où il touche le bouclier, venu de `from`. */
function impactFrom(from: Point, chest: Point): Point {
  const [dx, dy] = [from.x - chest.x, from.y - chest.y];
  const far = Math.hypot(dx, dy) || 1;
  return { x: chest.x + (dx / far) * IMPACT_PX, y: chest.y + (dy / far) * IMPACT_PX };
}

interface Engine {
  start: Point;
  side: number;
  way: Key[];
  loops: boolean;
  gone: boolean;
  at: Loose;
  smoked: number;
}

/** `starts` : les deux propulseurs dans la fenêtre, gauche puis droit ; `width` : sa largeur. Celui qui a le plus de place fait la boucle. */
export function createJettison(starts: readonly [Point, Point], width: number, random: () => number = Math.random) {
  const looper = (starts[0].x + starts[1].x) / 2 > width / 2 ? 0 : 1;
  const engineOf = (start: Point, i: number): Engine => {
    const side = i === 0 ? -1 : 1;
    const loops = i === looper;
    const out = { x: start.x + side * notched(LIT_S), y: start.y };
    const way = wayFrom(loops ? LOOP_WAY : FAR_WAY, out, side, width);
    return { start, side, way, loops, gone: false, at: { ...start, turn: 0, thrust: 0 }, smoked: 0 };
  };
  const engines = [engineOf(starts[0], 0), engineOf(starts[1], 1)] as const;
  let age = 0;
  let puffs: Puff[] = [];

  /** Fin de sa course ; sans personne à atteindre, la boucle s'arrête au loin. */
  const endOf = ({ way, loops }: Engine, chest: Point | null) => (loops && chest ? RETURN_S : (way.at(-1)?.t ?? 0));
  const smoke = (engine: Engine, vx: number, vy: number, dt: number) => {
    engine.smoked += SMOKES * dt;
    if (engine.smoked < 1) return;
    engine.smoked -= 1;
    const speed = Math.hypot(vx, vy) || 1;
    const { x, y } = engine.at;
    puffs.push({
      ...{ x: x - (vx / speed) * NOZZLE_PX, y: y - (vy / speed) * NOZZLE_PX, vx: -0.12 * vx, vy: -0.12 * vy - 12 },
      ...{ radius: 6, heat: random() < 0.3 ? 0.7 : 0, age: 0, life: PUFF_S * (0.8 + 0.4 * random()), seed: random() },
    });
  };
  const fly = (engine: Engine, chest: Point | null, dt: number) => {
    const { start, side, way, loops } = engine;
    if (age < LIT_S) {
      engine.at = { x: start.x + side * notched(age), y: start.y, turn: 0, thrust: 0 };
      return;
    }
    const last = way.at(-1);
    const keys = loops && chest && last ? [...way, { ...impactFrom(last, chest), t: RETURN_S }] : way;
    const { x, y, vx, vy } = alongPath(keys, age);
    // Il tousse : sa flamme et son cap flottent, sans battement brusque.
    const cough = Math.sin(6.5 * age + side) * Math.sin(2.3 * age);
    const lit = clamp((age - LIT_S) / 0.3);
    engine.at = { x, y, turn: Math.atan2(-vx, -vy) * lit + 0.22 * cough * lit, thrust: lit * (0.75 + 0.25 * cough) };
    smoke(engine, vx, vy, dt);
  };
  return {
    /** Avance ; `chest` : l'humain que le second vise, ou `null` s'il ne peut pas se protéger. Rend les explosions de cet instant. */
    step: (dt: number, chest: Point | null): Burst[] => {
      age += dt;
      const bursts: Burst[] = [];
      for (const engine of engines) {
        if (engine.gone) continue;
        fly(engine, chest, dt);
        if (age < endOf(engine, chest)) continue;
        engine.gone = true;
        bursts.push({ x: engine.at.x, y: engine.at.y, near: engine.loops && chest !== null });
      }
      puffs.forEach((p) => {
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.radius += 15 * dt;
        p.heat *= Math.exp(-5 * dt);
      });
      puffs = puffs.filter((p) => p.age < p.life);
      return bursts;
    },
    /** Celui qui revient, dès qu'il est temps de lever le bouclier. */
    incoming: (): Point | null => {
      const back = engines[looper];
      return !back.gone && age > RETURN_S - WARNING_S ? back.at : null;
    },
    at: () => [engines[0].gone ? null : engines[0].at, engines[1].gone ? null : engines[1].at] as const,
    puffs: (): readonly Puff[] => puffs,
    isOver: () => engines.every(({ gone }) => gone) && puffs.length === 0,
  };
}
export type Jettison = ReturnType<typeof createJettison>;
