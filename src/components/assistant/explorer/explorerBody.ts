/** Le corps de l'Assistant en vol : où il est, son inclinaison, ses propulseurs. Ne décide de rien (voir `explorerStages.ts`). */
import { attitude, flightAt, glide, stepFlight, STROLL, wheelSpeed, type Flight } from '@/utils/explorer/explorerFlight';
import { directionTo, gazeAhead, stepGaze } from '@/utils/explorer/explorerGaze';
import { followHand, heldAttitude, heldWheelSpeed, letGo, stepSway, swayAt } from '@/utils/explorer/explorerHold';
import { eyeAt } from './explorerShape';
import type { ExplorerFrame } from './explorerGl';

/** Sa rotation s'arrête en douceur pendant la fin du retour (s). */
const SETTLE_S = 1.2;
/** Le canon rentre dans la sphère (s). */
const STOW_S = 0.55;

export function createBody(from: { x: number; y: number }, calm: boolean) {
  let flight: Flight = flightAt(from);
  let [time, gear, spin] = [0, 0, 0];
  /** 1 : il ne tourne plus sur lui-même, prêt à se confondre avec la sphère de la bulle. */
  let calmness = 0;
  const wheels: [number, number] = [0, 0];
  let held = false;
  let sway = swayAt();
  let gaze = gazeAhead();
  /** Canon : part sortie, et sa dernière visée, gardée pendant qu'il rentre. */
  let sprouted = 0;
  let aimed = { angle: 0, size: 1, kick: 0, seconds: 1 };
  const body = {
    /** Canon demandé : où il pointe, sa taille, son recul et son temps de sortie (s). `null` : il rentre. */
    cannon: null as { angle: number; size: number; kick: number; seconds: number } | null,
    /** Ce qu'il regarde, à l'écran ; `null` : l'utilisateur. */
    look: null as { x: number; y: number } | null,
    /** Balayage d'un modèle en cours (0 à 1). */
    scan: 0,
    /** Il rentre dans sa bulle : les propulseurs se replient. */
    landing: false,
    at: (): Flight => flight,
    time: () => time,
    /** Place de son œil à l'écran : le rayon du scanner en part. */
    eye: () => eyeAt(flight, gaze.at),
    fly: (goal: { x: number; y: number }, dt: number) => {
      const bob = calm ? 0 : 5 * Math.sin(time * 1.7);
      held = false;
      flight = stepFlight(flight, { x: goal.x, y: goal.y + bob }, STROLL, dt);
    },
    /** En main : il suit la souris. */
    hold: (hand: { x: number; y: number }, dt: number) => {
      held = true;
      flight = followHand(flight, hand, dt);
      body.look = { x: flight.x + 0.3 * flight.vx, y: flight.y + 0.3 * flight.vy };
    },
    letGo: () => (flight = letGo(flight)),
    /** Rentre d'une seule courbe ; rend une fonction qui le place à l'instant voulu. */
    homing: (seconds: number) => {
      const from = flight;
      held = false;
      return (goal: { x: number; y: number }, t: number) => {
        flight = glide(from, goal, seconds, t);
        calmness = Math.min(1, Math.max(0, (t - seconds + SETTLE_S) / SETTLE_S));
      };
    },
    advance: (dt: number) => {
      time += dt;
      gear = body.landing ? Math.max(0, gear - 1.1 * dt) : Math.min(1, gear + 1.05 * dt);
      if (body.cannon) {
        aimed = body.cannon;
        sprouted = Math.min(1, sprouted + dt / aimed.seconds);
      } else sprouted = Math.max(0, sprouted - dt / STOW_S);
      if (!body.landing) calmness = 0;
      spin += (1 - calmness) * dt * (0.35 + Math.min(1.2, Math.abs(flight.vx) / 500));
      sway = stepSway(sway, held ? heldAttitude(flight) : attitude(flight), dt);
      gaze = stepGaze(gaze, directionTo(flight, body.look), dt);
      const turn = (held ? heldWheelSpeed(flight) : wheelSpeed(flight)) * dt;
      wheels[0] += turn;
      wheels[1] -= turn;
    },
    frame: (): ExplorerFrame => {
      const { roll, pitch, thrust } = sway.at;
      const level = 1 - sprouted; // canon sorti, il se tient droit derrière lui
      const arm = { k: sprouted, angle: aimed.angle, size: aimed.size, kick: aimed.kick };
      return { time, spin, gear, gaze: gaze.at, wheels, scan: body.scan, arm, roll: roll * level, pitch: pitch * level, thrust };
    },
  };
  return body;
}
export type Body = ReturnType<typeof createBody>;
