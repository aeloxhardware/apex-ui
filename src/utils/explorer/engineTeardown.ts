/**
 * Le réacteur s'éloigne, grossit, se démonte en vue éclatée puis se remonte tout seul (ADR 0020), d'un mouvement de machine : une
 * pièce après l'autre, à vitesse constante. Logique pure ; les pièces sont dessinées par `assistant/explorer/explorerJet.ts`.
 */
import { createServo, type Order } from './engineServo';

interface Travel {
  /** Glissement le long de l'axe, vers l'entrée d'air (rayons du réacteur). */
  slide: number;
  /** Écart sur le côté : capots, carter, accessoires. */
  out: number;
  /** Il tourne : roues à ailettes, par crans, en sens opposés d'une roue à l'autre. */
  spin: number;
  /** Ce qui s'écarte d'abord : 0 les capots, 1 le carter, 2 les accessoires. */
  layer: number;
}

/** Pièces enfilées sur l'axe, de l'entrée d'air à la tuyère : hauteur une fois montées, et sens de rotation. */
const AXIS = {
  spinner: [1.12, 1],
  lip: [1.3, 0],
  fan: [0.98, 1],
  fanVanes: [0.8, 0],
  lowShaft: [0.6, 1],
  lowRotorA: [0.68, -1],
  lowStatorA: [0.6, 0],
  lowRotorB: [0.52, -1],
  lowStatorB: [0.45, 0],
  highRotorA: [0.38, 1],
  highStatorA: [0.31, 0],
  highRotorB: [0.25, 1],
  highStatorB: [0.19, 0],
  highRotorC: [0.13, 1],
  diffuser: [0.06, 0],
  injectors: [-0.02, 0],
  outerLiner: [-0.24, 0],
  burners: [-0.24, 0],
  innerLiner: [-0.24, 0],
  guideVanes: [-0.5, 0],
  highTurbine: [-0.57, -1],
  turbineVanes: [-0.64, 0],
  lowTurbineA: [-0.71, 1],
  lowTurbineB: [-0.79, 1],
  struts: [-0.87, 0],
  cone: [-1, 0],
  flameHolder: [-1.06, 0],
  mixer: [-1.12, 0],
  nozzle: [-1.27, 0],
  petals: [-1.46, 0],
} as const;
/** Une fois ouvert, elles s'alignent à pas égal entre ces deux hauteurs. */
const SPREAD = 4.5;

const along = Object.entries(AXIS).map(([name, [y, spin]], i, all) => {
  const slide = SPREAD * (1 - (2 * i) / (all.length - 1)) - y;
  return [name, { slide, out: 0, spin, layer: 0 }] as const;
});

/** Ce qui s'écarte de côté. */
const ASIDE = {
  leftCowl: { slide: 0, out: -2.3, spin: 0, layer: 0 },
  rightCowl: { slide: 0, out: 2.3, spin: 0, layer: 0 },
  leftCase: { slide: 0, out: -0.8, spin: 0, layer: 1 },
  rightCase: { slide: 0, out: 0.8, spin: 0, layer: 1 },
  leftPipes: { slide: 0, out: -1.5, spin: 0, layer: 2 },
  rightPipes: { slide: 0, out: 1.5, spin: 0, layer: 2 },
  pump: { slide: 1.9, out: -1.5, spin: 0, layer: 2 },
  computer: { slide: 1.9, out: 1.5, spin: 0, layer: 2 },
  oilTank: { slide: -1.9, out: -1.5, spin: 0, layer: 2 },
  gearbox: { slide: -1.9, out: 1.5, spin: 0, layer: 2 },
} as const;

export type PartName = keyof typeof AXIS | keyof typeof ASIDE;
/** Rang de chaque pièce, le même que dans `explorerJet.ts`. */
export const PART_NAMES: readonly string[] = [...Object.keys(AXIS), ...Object.keys(ASIDE)];
export const PART_COUNT = PART_NAMES.length;
/** Hauteur d'une pièce de l'axe une fois montée. */
export const heightOf = (name: keyof typeof AXIS): number => AXIS[name][0];
const TRAVELS: readonly Travel[] = [...along.map(([, travel]) => travel), ...Object.values(ASIDE)];

const CLOSED = 0.3;
const GROWN = 0.85;
/** Assez loin pour que le capot ouvert ne touche pas la sphère (rayons de sphère). */
const AWAY = 2.5;
const TILT = 0.4;
const NOTCH = Math.PI / 5;
/** Les capots s'ouvrent, les pièces sortent des bouts vers le cœur ; tout rentre dans l'ordre inverse (s). */
const COWLS_AT = 0.5;
const PARTS_AT = 0.85;
const SPIN_AT = 2.5;
const BACK_AT = 3.6;
const COWLS_BACK_AT = 5.15;
const SHUT_AT = 5.55;
const APART_S = 0.035;
const LAYER_S = 0.13;
/** Tout est remonté (s). */
export const TEARDOWN_S = 6.2;
/** Interrompu, il se remonte à cette cadence. */
const HURRY = 3;

const loose = TRAVELS.map(({ slide }, i) => ({ i, slide: Math.abs(slide) })).filter(({ slide }) => slide > 0);
/** Les bouts d'abord : chacune trouve la voie libre. */
const ORDER = [...loose].sort((a, b) => b.slide - a.slide).map(({ i }) => i);

function ordersFor({ slide, out, spin, layer }: Travel, i: number): { slide: Order[]; out: Order[]; spin: Order[] } {
  const turn = ORDER.indexOf(i);
  const leave = PARTS_AT + turn * APART_S;
  const back = BACK_AT + (ORDER.length - 1 - turn) * APART_S;
  const notches = [0, 1, 2, 3].map((n): Order => [SPIN_AT + 0.27 * n + 0.008 * i, spin * NOTCH * (n + 1)]);
  return {
    // Il marque un temps à mi-course, dans les deux sens.
    slide: [
      [leave, 0.6 * slide],
      [leave + 0.3, slide],
      [back, 0.35 * slide],
      [back + 0.28, 0],
    ],
    out: [
      [COWLS_AT + layer * LAYER_S, 0.2 * out],
      [COWLS_AT + layer * LAYER_S + 0.14, out],
      [COWLS_BACK_AT - layer * LAYER_S, 0.15 * out],
      [COWLS_BACK_AT - layer * LAYER_S + 0.28, 0],
    ],
    spin: spin === 0 ? [] : notches,
  };
}

/** Ce qu'il faut pour dessiner le réacteur ouvert. */
export interface Teardown {
  /** Taille du réacteur et écart en plus de sa place (rayons de sphère), penché vers nous (rad). */
  size: number;
  away: number;
  tilt: number;
  /** Part de son intérieur qui se voit (0 fermé, 1 ouvert). */
  open: number;
  /** Par pièce : glissement, écart, rotation. */
  parts: number[];
}

export function createTeardown() {
  const parts = TRAVELS.map(() => ({ slide: createServo(9), out: createServo(9), spin: createServo(9) }));
  const [size, away, tilt] = [createServo(1.9, CLOSED), createServo(7), createServo(1.8)];
  let left = 0;
  return {
    start: () => {
      left = TEARDOWN_S;
      away.run([
        [0, 0.4 * AWAY],
        [0.16, AWAY],
        [SHUT_AT + 0.2, 0],
      ]);
      size.run([
        [0.1, GROWN],
        [SHUT_AT, CLOSED],
      ]);
      tilt.run([
        [0.3, TILT],
        [SHUT_AT, 0],
      ]);
      TRAVELS.forEach((travel, i) => {
        const orders = ordersFor(travel, i);
        parts[i]?.slide.run(orders.slide);
        parts[i]?.out.run(orders.out);
        parts[i]?.spin.run(orders.spin.map(([at, to]) => [at, to] as const));
      });
    },
    step: (dt: number, hurried: boolean) => {
      if (left <= 0) return;
      const pace = hurried ? HURRY * dt : dt;
      left -= pace;
      [size, away, tilt, ...parts.flatMap(({ slide, out, spin }) => [slide, out, spin])].forEach((servo) => servo.step(pace));
    },
    /** `null` : remonté, c'est un propulseur ordinaire. */
    at: (): Teardown | null =>
      left <= 0
        ? null
        : {
            size: size.at(),
            away: away.at(),
            tilt: tilt.at(),
            open: Math.min(1, Math.max(0, (size.at() - CLOSED) / (GROWN - CLOSED))),
            parts: parts.flatMap(({ slide, out, spin }) => [slide.at(), out.at(), spin.at()]),
          },
  };
}
