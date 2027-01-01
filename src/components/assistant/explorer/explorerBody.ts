/** Le corps de l'Assistant en vol : où il est, son inclinaison, ses propulseurs. Ne décide de rien (voir `explorerStages.ts`). */
import { attitude, flightAt, glide, stepFlight, STROLL, wheelSpeed, type Flight } from '@/utils/explorer/explorerFlight';
import type { Human } from '@/utils/explorer/human/human';
import { directionTo, gazeAhead, stepGaze } from '@/utils/explorer/explorerGaze';
import { followHand, heldAttitude, heldWheelSpeed, letGo, stepSway, swayAt, type Attitude } from '@/utils/explorer/explorerHold';
import type { Stage } from '@/utils/explorer/engineTrouble';
import { createTeardown } from '@/utils/explorer/engineTeardown';
import { createCoinShower } from '@/utils/explorer/coinShower';
import { createAgony } from '@/utils/explorer/engineAgony';
import { eyeAt, nozzleAt } from './explorerShape';
import type { Jettison } from '@/utils/explorer/jettison';
import type { ExplorerFrame } from './explorerGl';
import type { ShieldFrame } from './explorerShield';

/** Sa rotation s'arrête en douceur pendant la fin du retour (s). */
const SETTLE_S = 1.2;
/** Le canon rentre dans la sphère (s). */
const STOW_S = 0.55;
/** Un propulseur s'éteint ou reprend en ce temps (s). */
const SPOOL_S = 0.05;
/** En panne, sa place suit le scénario avec ce retard (s). */
export const TRAIL_S = 0.18;
const BOUNCE_S = 0.03;

/** Panne en cours : force de chaque propulseur (0 éteint, 1 normal) et inclinaison qu'elle lui donne (rad). */
interface Trouble {
  /** Où en est chaque propulseur qui lâche. */
  stages: readonly [Stage | null, Stage | null];
  /** Le propulseur éteint se démonte et se remonte. */
  rebuild: boolean;
  /** Des pièces d'or jaillissent. */
  treasure?: boolean;
  power: readonly [number, number];
  list: number;
}

/** Où le canon pointe, sa taille, son recul et son temps de sortie (s). */
interface Aim {
  angle: number;
  size: number;
  kick: number;
  seconds: number;
}

/** Son inclinaison et la force de ses propulseurs, avec la panne s'il y en a une. */
function createPosture() {
  let sway = swayAt();
  const power: [number, number] = [1, 1];
  return {
    power,
    now: () => ({ ...sway.at, thrust: [sway.at.thrust[0] * power[0], sway.at.thrust[1] * power[1]] as const, power }),
    /** `fitted` : 0 pour un réacteur démonté, qui ne pousse pas quoi qu'il arrive. */
    step: (goal: Attitude, dt: number, trouble: Trouble | null, fitted: readonly [number, number]) => {
      sway = stepSway(sway, trouble ? { ...goal, roll: trouble.list } : goal, dt);
      const [left, right] = trouble?.power ?? [1, 1];
      const spool = 1 - Math.exp(-dt / SPOOL_S);
      power[0] += (left * fitted[0] - power[0]) * spool;
      power[1] += (right * fitted[1] - power[1]) * spool;
    },
  };
}

/** Le canon : il sort quand on le demande, et garde sa dernière visée pendant qu'il rentre. */
function createArm() {
  let sprouted = 0;
  let aimed: Aim = { angle: 0, size: 1, kick: 0, seconds: 1 };
  return {
    step: (wanted: Aim | null, dt: number) => {
      aimed = wanted ?? aimed;
      sprouted = wanted ? Math.min(1, sprouted + dt / aimed.seconds) : Math.max(0, sprouted - dt / STOW_S);
    },
    at: () => ({ k: sprouted, angle: aimed.angle, size: aimed.size, kick: aimed.kick }),
  };
}

const failingOf = (trouble: Trouble | null) => {
  if (!trouble) return null;
  const { power, stages } = trouble;
  return [
    { power: power[0], stage: stages[0] },
    { power: power[1], stage: stages[1] },
  ] as const;
};

/** Ce que montrent ses propulseurs quand ils lâchent, là où il est. */
function createFailing() {
  const agony = createAgony();
  const jets = [createTeardown(), createTeardown()] as const;
  const shower = createCoinShower();
  let [rebuilding, rich] = [false, false];
  const rebuild = (trouble: Trouble | null, dt: number) => {
    const wanted = trouble?.rebuild ?? false;
    if (wanted && !rebuilding) jets.forEach((jet, i) => trouble?.power[i] === 0 && jet.start());
    rebuilding = wanted;
    jets.forEach((jet) => jet.step(dt, !wanted));
  };
  const enrich = (at: Flight, treasure: boolean, dt: number) => {
    if (treasure && !rich) shower.start();
    rich = treasure;
    shower.step(dt, at);
  };
  return {
    step: (flight: Flight, roll: number, trouble: Trouble | null, dt: number) => {
      rebuild(trouble, dt);
      enrich(flight, trouble?.treasure ?? false, dt);
      const [left, right] = agony.arms();
      agony.step(dt, failingOf(trouble), [nozzleAt(flight, roll, -1, left), nozzleAt(flight, roll, 1, right)]);
    },
    fitted: () => [jets[0].at() ? 0 : 1, jets[1].at() ? 0 : 1] as const,
    at: ({ x, y }: Flight) => ({
      works: agony.works(),
      arms: agony.arms(),
      puffs: agony.puffs(),
      ribbons: agony.ribbons(),
      coins: shower.coins(),
      jets: [jets[0].at(), jets[1].at()] as const,
      at: { x, y },
    }),
  };
}

/** Ce qu'ils crachent se mêle à la fumée qu'il laisse. */
const withTrails = <T extends Pick<ExplorerFrame, 'puffs'>>(shown: T, jettison: Jettison | null): T =>
  jettison ? { ...shown, puffs: [...shown.puffs, ...jettison.puffs()] } : shown;

/** Il rejoint `goal` avec un retard de `trail` secondes. */
function trailing({ x, y }: Flight, goal: { x: number; y: number }, trail: number, dt: number): Flight {
  const k = 1 - Math.exp(-dt / trail);
  const [dx, dy] = [(goal.x - x) * k, (goal.y - y) * k];
  return { x: x + dx, y: y + dy, vx: dx / dt, vy: dy / dt, ax: 0, ay: 0 };
}

/** Sa pose, redressée à mesure que le canon sort : il se tient droit derrière lui. */
const levelled = ({ power, thrust, roll, pitch }: ReturnType<ReturnType<typeof createPosture>['now']>, out: number) => ({
  power,
  thrust,
  roll: roll * (1 - out),
  pitch: pitch * (1 - out),
});

/** Le dernier cercle de points de chaque propulseur, qui tourne avec sa poussée. */
function createWheels() {
  const at: [number, number] = [0, 0];
  const step = (turn: number, power: readonly [number, number]) => {
    at[0] += turn * power[0];
    at[1] -= turn * power[1];
  };
  return { at, step };
}

/** Ce qu'il porte devenu humain, ou laisse partir en le devenant (ADR 0022). */
function createOutfit() {
  const outfit = {
    /** Son corps d'humain : c'est lui qui dit alors où il est, par `put`. */
    human: null as Human | null,
    /** Il a une bobine dans les mains. */
    spool: false,
    /** Ses réacteurs, éjectés, encore en vol. */
    jettison: null as Jettison | null,
    /** Son bouclier, et sa face ; `null` : rangé. */
    shield: null as Omit<ShieldFrame, 'x' | 'y'> | null,
    /** Le même, avec sa place vue de son centre (px). */
    shieldAt: (): ShieldFrame | null => outfit.shield && outfit.human && { ...outfit.shield, ...outfit.human.wrist() },
  };
  return outfit;
}

export function createBody(from: { x: number; y: number }, calm: boolean) {
  let flight: Flight = flightAt(from);
  let [time, gear, spin] = [0, 0, 0];
  /** 1 : il ne tourne plus sur lui-même, prêt à se confondre avec la sphère de la bulle. */
  let calmness = 0;
  const wheels = createWheels();
  let held = false;
  let trail = TRAIL_S;
  const posture = createPosture();
  const failing = createFailing();
  const arm = createArm();
  let gaze = gazeAhead();
  const body = Object.assign(createOutfit(), {
    /** Canon demandé ; `null` : il rentre. */
    cannon: null as Aim | null,
    /** Ce qu'il regarde, à l'écran ; `null` : l'utilisateur. */
    look: null as { x: number; y: number } | null,
    /** Balayage d'un modèle en cours (0 à 1). */
    scan: 0,
    trouble: null as Trouble | null,
    put: (at: Flight) => (flight = at),
    /** Il rentre dans sa bulle : les propulseurs se replient. */
    landing: false,
    at: (): Flight => flight,
    time: () => time,
    /** Place de son œil à l'écran : le rayon du scanner en part. */
    eye: () => eyeAt(flight, gaze.at),
    fly: (goal: { x: number; y: number }, dt: number, pace = STROLL) => {
      const bob = calm ? 0 : 5 * Math.sin(time * 1.7);
      held = false;
      flight = stepFlight(flight, { x: goal.x, y: goal.y + bob }, pace, dt);
    },
    /** En panne : il est là où le scénario le veut, sans jamais dépasser `goal`. `loose` : rien ne l'amortit, ses rebonds sont francs. */
    sink: (goal: { x: number; y: number }, dt: number, loose: boolean) => {
      if (dt <= 0) return;
      trail += ((loose ? BOUNCE_S : TRAIL_S) - trail) * (1 - Math.exp(-5 * dt));
      held = false;
      flight = trailing(flight, goal, trail, dt);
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
      arm.step(body.cannon, dt);
      if (!body.landing) calmness = 0;
      spin += (1 - calmness) * dt * (0.35 + Math.min(1.2, Math.abs(flight.vx) / 500));
      posture.step(held ? heldAttitude(flight) : attitude(flight), dt, body.trouble, failing.fitted());
      failing.step(flight, posture.now().roll, body.trouble, dt);
      gaze = stepGaze(gaze, directionTo(flight, body.look), dt);
      wheels.step((held ? heldWheelSpeed(flight) : wheelSpeed(flight)) * dt, posture.power);
    },
    frame: (): ExplorerFrame => ({
      ...{ time, spin, gear, gaze: gaze.at, wheels: wheels.at, scan: body.scan },
      ...{ arm: arm.at(), human: body.human?.frame() ?? null },
      ...{ loose: body.jettison?.at() ?? null, shield: body.shieldAt() },
      ...withTrails(failing.at(flight), body.jettison),
      ...levelled(posture.now(), arm.at().k),
    }),
  });
  return body;
}
export type Body = ReturnType<typeof createBody>;
