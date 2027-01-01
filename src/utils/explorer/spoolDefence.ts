/** Une bobine lancée fonce sur l'Assistant : quand l'abattre, et ses tirs à l'écran (px, secondes depuis le lancer). Pur. */
import { tossAt, type Toss } from '../spoolToss';

interface Point {
  x: number;
  y: number;
}

/** Passer plus près que cela, c'est le percuter (px : lui, plus une bobine). */
const DANGER = 95;
/** Il l'abat dès qu'elle arrive à cette distance, au-delà de la bouche du canon (px), au plus tôt après `HASTE_S` de vol. */
const SAFE = 500;
const HASTE_S = 0.12;
const STEP_S = 1 / 120;

/** Instant où il l'abat, ou `null` si elle ne le menace pas d'ici `until` : elle passe au large, ou elle s'éloigne déjà. */
export function interceptTime(toss: Toss, me: Point, until: number, { danger, safe } = { danger: DANGER, safe: SAFE }): number | null {
  const far = (t: number) => ((p) => Math.hypot(p.x - me.x, p.y - me.y))(tossAt(toss, t));
  let reached = Infinity;
  let coming = false;
  for (let t = 0; t <= until; t += STEP_S) {
    const d = far(t);
    if (d < safe) reached = Math.min(reached, t);
    if (t > 0 && d < danger && d < far(t - STEP_S)) coming = true;
  }
  return coming ? Math.min(until, Math.max(HASTE_S, reached)) : null;
}

/** Ralenti pendant qu'il dégaine : le vol de la bobine passe en douceur de sa vitesse normale à cette part (constante de temps en s). */
const SLOW = 0.3;
const SLOW_TAU_S = 0.07;

/** Temps de vol écoulé après `elapsed` secondes réelles, au ralenti. */
export const slowed = (elapsed: number): number => SLOW * elapsed + (1 - SLOW) * SLOW_TAU_S * (1 - Math.exp(-elapsed / SLOW_TAU_S));

/** Durée réelle au bout de laquelle le vol ralenti atteint `t`. */
export function realTime(t: number): number {
  let [low, high] = [0, t / SLOW];
  for (let i = 0; i < 30; i++) {
    const middle = (low + high) / 2;
    if (slowed(middle) < t) low = middle;
    else high = middle;
  }
  return high;
}

const SHOTS = 3;
const SHOT_GAP_S = 0.09;
const TRAVEL_S = 0.1;
const SPARK_S = 0.22;

export interface Shots {
  /** Tracés SVG : traits de laser, et étincelles aux impacts. */
  bolts: string;
  sparks: string;
}

const line = (from: Point, to: Point) => `M${from.x.toFixed(1)} ${from.y.toFixed(1)}L${to.x.toFixed(1)} ${to.y.toFixed(1)}`;

/** Recul à l'instant `t` : un coup sec par tir, vite amorti (0 à 1 environ). */
export function kickAt(hit: number, t: number): number {
  let kick = 0;
  for (let i = 0; i < SHOTS; i++) {
    const age = t - (hit - i * SHOT_GAP_S - TRAVEL_S);
    if (age > 0) kick += Math.min(1, age / 0.02) * Math.exp(-age / 0.09);
  }
  return kick;
}

/** Les tirs à l'instant réel `t`, depuis la bouche du canon, à `muzzle` px de lui : le dernier atteint la bobine à `hit`. */
export function shotsAt(toss: Toss, me: Point, hit: number, t: number, muzzle: number): Shots {
  let [bolts, sparks] = ['', ''];
  for (let i = 0; i < SHOTS; i++) {
    const lands = hit - (SHOTS - 1 - i) * SHOT_GAP_S;
    const target = tossAt(toss, slowed(lands));
    const far = Math.hypot(target.x - me.x, target.y - me.y) || 1;
    const along = (k: number) => {
      const s = Math.min(1, muzzle / far);
      const at = s + (1 - s) * Math.min(1, Math.max(0, k));
      return { x: me.x + (target.x - me.x) * at, y: me.y + (target.y - me.y) * at };
    };
    const k = 1 - (lands - t) / TRAVEL_S;
    if (k > 0 && k < 1.5) bolts += line(along(k - 0.5), along(k));
    const age = (t - lands) / SPARK_S;
    if (age <= 0 || age >= 1) continue;
    for (let ray = 0; ray < 6; ray++) {
      const turn = (ray / 6) * 2 * Math.PI + i;
      const at = (r: number) => ({ x: target.x + r * Math.cos(turn), y: target.y + r * Math.sin(turn) });
      sparks += line(at(6 + 20 * age), at(6 + 20 * age + 9 * (1 - age)));
    }
  }
  return { bolts, sparks };
}
