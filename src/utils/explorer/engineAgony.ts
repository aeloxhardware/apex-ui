/**
 * Un propulseur qui lâche, en images (ADR 0020) : à chaque raté sa mécanique se dérègle (anneaux qui s'ouvrent, tournent d'un
 * cran et se referment, bras qui l'écarte), il crache de la fumée, et parfois une flamme orange qui refroidit en fumée ; remonté, un
 * jet arc-en-ciel. Logique pure, en pixels de la fenêtre (y vers le bas).
 */
import { createServo, type Order } from './engineServo';
import type { Stage } from './engineTrouble';
import { createRainbow } from './rainbowJet';

interface Point {
  x: number;
  y: number;
}

/** Bouche d'un propulseur, et la direction où il souffle (unitaire). */
export interface Nozzle extends Point {
  dx: number;
  dy: number;
}

/** Une bouffée ; elle reste dans l'air, là où elle a été crachée. */
export interface Puff extends Point {
  vx: number;
  vy: number;
  radius: number;
  /** 1 : flamme, 0 : fumée. */
  heat: number;
  age: number;
  life: number;
  seed: number;
  /** Avalée par ce propulseur : d'où elle part. */
  swallowed?: Point & { by: 0 | 1; radius: number };
}

/** Bandes d'anneaux d'un propulseur, du sommet à la tuyère : chacune bouge d'un bloc, l'une après l'autre. */
export const BANDS = 6;
const BAND_DELAY_S = 0.035;
/** Vitesse constante des bandes (rayons par seconde), de leur rotation (rad/s) et du bras (rayons de sphère par seconde) : elles butent net. */
const BAND_SPEED = 13;
const TWIST_SPEED = 9;
const ARM_SPEED = 7;
/** Un cran de rotation (rad). */
const NOTCH = Math.PI / 6;
/** Le propulseur s'écarte parfois sur son bras (rayons de sphère), et revient par crans. */
const ARM_RISK = 0.45;
const ARM_OUT = 0.5;
/** Il se rallume au-dessus de la première force, il est éteint sous la seconde. */
const RELIT = [0.25, 0.12] as const;
const FIRE_RISK = 0.55;
export const MOST_PUFFS = 64;
/** Il avale : bouffées par seconde, d'où elles viennent (px), et un hoquet des anneaux toutes les tant de bouffées. */
const SWALLOWS = 24;
const REACH_PX = [45, 120] as const;
const GULP_EVERY = 6;
/** Mort, il fume encore : bouffées par seconde, et bien plus quand il essaie de repartir, avec un à-coup toutes les tant de bouffées. */
const SMOKES = { dead: 7, crank: 13 } as const;
const CRANK_EVERY = 11;
/** De la tuyère à l'entrée d'air (px). */
const LENGTH_PX = 30;
const COOL_S = 0.3;
const DRAG = 3.2;
/** La fumée monte (px/s²). */
const LIFT = 95;

/** Ce que montre une bande : son ouverture (part de son rayon), son glissement le long du propulseur, sa rotation (rad). */
export type Band = readonly [open: number, slide: number, twist: number];

/** Elle s'ouvre, tient, se referme trop, puis revient en deux crans. */
const strokeOf = (band: number, force: number): Order[] => {
  const wide = force * (band % 2 === 0 ? 0.62 : 0.3);
  const start = band * BAND_DELAY_S;
  return [
    [start, wide],
    [start + 0.14, -0.3 * force],
    [start + 0.24, -0.14 * force],
    [start + 0.32, 0],
  ];
};

/** La mécanique d'un propulseur : `jolt` la dérègle d'un coup, `eject` l'écarte sur son bras. */
export function createWorks() {
  const bands = Array.from({ length: BANDS }, () => ({ open: createServo(BAND_SPEED), twist: createServo(TWIST_SPEED) }));
  const arm = createServo(ARM_SPEED);
  return {
    bands: (): Band[] => bands.map(({ open, twist }, i) => [open.at(), 0.16 * (2.5 - i) * Math.max(0, open.at()), twist.at()]),
    arm: () => arm.at(),
    jolt: (force: number) => {
      bands.forEach(({ open, twist }, i) => {
        open.run(strokeOf(i, force));
        twist.run([[i * BAND_DELAY_S + 0.05, twist.goal() + (i % 2 === 0 ? NOTCH : -NOTCH)]]);
      });
    },
    eject: () => {
      arm.run([
        [0, ARM_OUT],
        [0.5, 0.6 * ARM_OUT],
        [0.62, 0.25 * ARM_OUT],
        [0.74, 0],
      ]);
    },
    step: (dt: number) => {
      bands.forEach(({ open, twist }) => {
        open.step(dt);
        twist.step(dt);
      });
      arm.step(dt);
    },
  };
}

function spit({ x, y, dx, dy }: Nozzle, fire: boolean, random: () => number): Puff {
  const speed = fire ? 80 + 430 * random() : 70 + 130 * random();
  const aside = (random() - 0.5) * (fire ? 0.35 : 1.3);
  return {
    x,
    y,
    vx: speed * (dx - dy * aside),
    vy: speed * (dy + dx * aside),
    radius: fire ? 6 + 4 * random() : 5 + 4 * random(),
    heat: fire ? 1 : 0,
    age: 0,
    life: fire ? 0.6 + 0.5 * random() : 1 + 0.8 * random(),
    seed: random(),
  };
}

const intakeOf = ({ x, y, dx, dy }: Nozzle): Point => ({ x: x - LENGTH_PX * dx, y: y - LENGTH_PX * dy });

/** De la fumée prise tout autour de l'entrée d'air, dans un large cône devant elle. */
function swallow(nozzle: Nozzle, by: 0 | 1, random: () => number): Puff {
  const { x, y } = intakeOf(nozzle);
  const angle = Math.atan2(-nozzle.dy, -nozzle.dx) + (random() - 0.5) * 2.4;
  const far = REACH_PX[0] + (REACH_PX[1] - REACH_PX[0]) * random();
  const from = { x: x + far * Math.cos(angle), y: y + far * Math.sin(angle) };
  const radius = 11 + 8 * random();
  return {
    ...from,
    vx: 0,
    vy: 0,
    radius,
    heat: 0,
    age: 0,
    life: 0.42 + 0.2 * random(),
    seed: random(),
    swallowed: { ...from, by, radius },
  };
}

/** Aspirée : de plus en plus vite, et de plus en plus fine pour entrer. */
function drawIn(p: Puff, from: NonNullable<Puff['swallowed']>, nozzle: Nozzle, dt: number): Puff {
  const age = p.age + dt;
  const k = Math.min(1, age / p.life) ** 2.2;
  const to = intakeOf(nozzle);
  return { ...p, age, x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, radius: from.radius * (1 - 0.72 * k) };
}

function stepPuff(p: Puff, dt: number): Puff {
  const slow = Math.exp(-DRAG * dt);
  const [vx, vy] = [p.vx * slow, p.vy * slow - LIFT * (1 - p.heat) * dt];
  const radius = p.radius + (p.heat > 0.3 ? 26 : 15) * dt;
  return { ...p, vx, vy, x: p.x + vx * dt, y: p.y + vy * dt, radius, heat: p.heat * Math.exp(-dt / COOL_S), age: p.age + dt };
}

/** Ce que le scénario impose à un propulseur : sa force, et où il en est quand il lâche. */
export interface Failing {
  power: number;
  stage: Stage | null;
}

/** Les deux propulseurs ; `failing` : `null` hors panne. */
export function createAgony(random: () => number = Math.random) {
  const works = [createWorks(), createWorks()] as const;
  const rainbow = createRainbow();
  const lit = [true, true];
  let quiet = true;
  let puffs: Puff[] = [];
  /** Bouffées avalées depuis le début de cette panne, par propulseur. */
  const fed: [number, number] = [0, 0];
  const burst = (nozzle: Nozzle, count: number, fire: boolean) => {
    for (let i = 0; i < count; i++) puffs.push(spit(nozzle, fire, random));
  };
  /** Hors agonie (un raté, une relance), le premier hoquet crache une flamme ; les suivants, une fois sur deux. */
  const relight = (i: 0 | 1, nozzle: Nozzle, stage: Stage | null) => {
    works[i].jolt(stage === 'flicker' ? 0.45 : 0.85);
    if (stage === 'spit' || (stage === null && random() < FIRE_RISK)) burst(nozzle, 9, true);
  };
  const cutOut = (i: 0 | 1, nozzle: Nozzle, stage: Stage | null) => {
    works[i].jolt(stage === 'flicker' ? 0.6 : 1);
    burst(nozzle, stage === 'flicker' ? 2 : 5, false);
    if (stage === 'flicker') return;
    if (random() < ARM_RISK) works[i].eject();
    if (stage === 'spit' || (stage === null && quiet)) burst(nozzle, 6, true);
    quiet = false;
  };
  const gulp = (i: 0 | 1, nozzle: Nozzle, dt: number) => {
    const before = Math.floor(fed[i]);
    fed[i] += SWALLOWS * dt;
    for (let n = before; n < Math.floor(fed[i]); n++) {
      puffs.push(swallow(nozzle, i, random));
      if (n % GULP_EVERY === 0) works[i].jolt(0.4);
    }
  };
  /** Rien que de la fumée : il ne redémarre pas. */
  const smoulder = (i: 0 | 1, nozzle: Nozzle, stage: keyof typeof SMOKES, dt: number) => {
    const before = Math.floor(fed[i]);
    fed[i] += SMOKES[stage] * dt;
    for (let n = before; n < Math.floor(fed[i]); n++) {
      const jolted = stage === 'crank' && n % CRANK_EVERY === 0;
      burst(nozzle, jolted ? 4 : 1, false);
      if (jolted) works[i].jolt(0.8);
    }
  };
  const watch = (i: 0 | 1, { power, stage }: Failing, nozzle: Nozzle, dt: number) => {
    if (stage === 'gulp') gulp(i, nozzle, dt);
    else if (stage === 'dead' || stage === 'crank') smoulder(i, nozzle, stage, dt);
    else fed[i] = 0;
    if (lit[i] && power < RELIT[1]) {
      lit[i] = false;
      cutOut(i, nozzle, stage);
    } else if (!lit[i] && power > RELIT[0]) {
      lit[i] = true;
      relight(i, nozzle, stage);
    }
  };
  return {
    step: (dt: number, failing: readonly [Failing, Failing] | null, nozzles: readonly [Nozzle, Nozzle]) => {
      if (failing) {
        watch(0, failing[0], nozzles[0], dt);
        watch(1, failing[1], nozzles[1], dt);
      } else {
        lit[0] = lit[1] = quiet = true;
      }
      rainbow.step(dt, [failing?.[0].stage === 'rainbow', failing?.[1].stage === 'rainbow'], nozzles);
      works.forEach((work) => work.step(dt));
      puffs = puffs
        .map((p) => (p.swallowed ? drawIn(p, p.swallowed, nozzles[p.swallowed.by], dt) : stepPuff(p, dt)))
        .filter(({ age, life }) => age < life)
        .slice(-MOST_PUFFS);
    },
    puffs: (): readonly Puff[] => puffs,
    ribbons: rainbow.ribbons,
    works: () => [works[0].bands(), works[1].bands()] as const,
    arms: () => [works[0].arm(), works[1].arm()] as const,
  };
}
