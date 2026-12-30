/** L'Assistant en main : il suit la souris de près, et se balance selon la vitesse du geste. Fonctions pures, en pixels et en secondes. */
import type { attitude, Flight } from './explorerFlight';

interface Point {
  x: number;
  y: number;
}

/** Vivacité du suivi (1/s) : il a `2 / FOLLOW` secondes de retard sur un geste régulier, assez pour lisser la souris. */
const FOLLOW = 48;
/** Temps que met la prise à se recentrer sous la souris (s). */
const RECENTRE_S = 0.11;
/** Lâché en plein geste, il ne garde que cet élan (px/s). */
const CARRIED = 320;

/**
 * Suit la souris par un ressort à amortissement critique, résolu exactement : jamais de dépassement, et le même mouvement quel que
 * soit le rythme des images.
 */
export function followHand(from: Flight, hand: Point, dt: number): Flight {
  const decay = Math.exp(-FOLLOW * dt);
  const axis = (p: number, v: number, goal: number) => {
    const gap = p - goal;
    const pull = v + FOLLOW * gap;
    return [goal + (gap + pull * dt) * decay, (v - FOLLOW * pull * dt) * decay] as const;
  };
  const [x, vx] = axis(from.x, from.vx, hand.x);
  const [y, vy] = axis(from.y, from.vy, hand.y);
  return { x, y, vx, vy, ax: 0, ay: 0 };
}

/** Écart entre la souris et son centre, quand on le prend par le bord : il se résorbe au lieu de sauter. */
export const recentre = ({ x, y }: Point, dt: number): Point => {
  const k = Math.exp(-dt / RECENTRE_S);
  return { x: x * k, y: y * k };
};

export function letGo(flight: Flight): Flight {
  const k = Math.min(1, CARRIED / (Math.hypot(flight.vx, flight.vy) || 1));
  return { ...flight, vx: flight.vx * k, vy: flight.vy * k, ax: 0, ay: 0 };
}

export type Attitude = ReturnType<typeof attitude>;

/** Attitude en main : tirée de la vitesse, régulière, et non de l'accélération, qui change de signe à chaque petit geste. */
export function heldAttitude({ vx, vy }: Flight): Attitude {
  const side = 0.16 * Math.tanh(vx / 900);
  const thrust = 0.4 + 0.4 * Math.tanh(Math.hypot(vx, vy) / 1100);
  return { roll: 0.5 * Math.tanh(vx / 900), pitch: 0.3 * Math.tanh(vy / 900), thrust: [thrust + side, thrust - side] };
}

/** Vitesse du dernier cercle des propulseurs, en main (rad/s). */
export const heldWheelSpeed = ({ vx, vy }: Flight): number => 9 * Math.tanh(Math.hypot(vx, vy) / 1200);

export interface Sway {
  at: Attitude;
  speed: Attitude;
}

const still: Attitude = { roll: 0, pitch: 0, thrust: [0.4, 0.4] };
export const swayAt = (at: Attitude = still): Sway => ({ at, speed: { roll: 0, pitch: 0, thrust: [0, 0] } });

/** Balancement : raideur et amortissement, un léger dépassement qui lui donne du poids. */
const STIFFNESS = 210;
const DAMPING = 20;
const SWAY_STEP_S = 1 / 240;

/** L'attitude rejoint celle que demande le vol sans jamais sauter, y compris quand on le prend ou qu'on le lâche. */
export function stepSway({ at, speed }: Sway, goal: Attitude, dt: number): Sway {
  const steps = Math.max(1, Math.ceil(dt / SWAY_STEP_S));
  const h = dt / steps;
  const axis = (p: number, v: number, to: number): [number, number] => {
    let [q, w] = [p, v];
    for (let i = 0; i < steps; i++) {
      w += (STIFFNESS * (to - q) - DAMPING * w) * h;
      q += w * h;
    }
    return [q, w];
  };
  const roll = axis(at.roll, speed.roll, goal.roll);
  const pitch = axis(at.pitch, speed.pitch, goal.pitch);
  const left = axis(at.thrust[0], speed.thrust[0], goal.thrust[0]);
  const right = axis(at.thrust[1], speed.thrust[1], goal.thrust[1]);
  return {
    at: { roll: roll[0], pitch: pitch[0], thrust: [left[0], right[0]] },
    speed: { roll: roll[1], pitch: pitch[1], thrust: [left[1], right[1]] },
  };
}
