/**
 * L'intérieur d'un propulseur, en points, pièce par pièce : soufflante, étages de compresseur (roue, puis aubes fixes), chambre de
 * combustion et ses injecteurs, turbines, postcombustion, tuyère à volets, carter, tuyauterie, accessoires et capots.
 * Même repère que le propulseur (rayon 1, tuyère vers -Y), pièces à leur place une fois monté ; `engineTeardown.ts` les écarte.
 */
import { heightOf, PART_NAMES, type PartName } from '@/utils/explorer/engineTeardown';
import { thrusterProfile } from './explorerShape';

const TAU = 2 * Math.PI;
const GAP = 0.075;
/** Sorte de point : métal, incandescent, laiton. */
const [METAL, HOT, BRASS] = [0, 1, 2];

type Put = (at: readonly [number, number, number], normal: readonly [number, number, number], kind: number) => unknown;

function ring(put: Put, radius: number, y: number, kind: number, up = 0) {
  const count = Math.max(6, Math.round((TAU * radius) / GAP));
  for (let i = 0; i < count; i++) {
    const [c, s] = [Math.cos((i / count) * TAU), Math.sin((i / count) * TAU)];
    put([radius * c, y, radius * s], [c, up, s], kind);
  }
}

function tube(put: Put, radius: number, [from, to]: readonly [number, number], kind: number) {
  const rows = Math.max(1, Math.round(Math.abs(to - from) / GAP));
  for (let i = 0; i <= rows; i++) ring(put, radius, from + ((to - from) * i) / rows, kind);
}

interface Wheel {
  y: number;
  hub: number;
  tip: number;
  blades: number;
  /** Hauteur d'une ailette, vrillée du moyeu à la pointe. */
  chord: number;
  kind: number;
}

/** Une roue à ailettes, son moyeu et son bout d'arbre. */
function wheel(put: Put, { y, hub, tip, blades, chord, kind }: Wheel) {
  tube(put, hub, [y - chord / 2, y + chord / 2], METAL);
  tube(put, 0.09, [y - chord / 2 - 0.16, y + chord / 2 + 0.1], METAL);
  const [across, along] = [Math.max(2, Math.round((tip - hub) / GAP)), Math.max(1, Math.round(chord / GAP))];
  for (let b = 0; b < blades; b++)
    for (let i = 1; i <= across; i++)
      for (let j = 0; j <= along; j++) {
        const radius = hub + ((tip - hub) * i) / across;
        const h = j / along - 0.5;
        const angle = (b / blades) * TAU + h * (0.25 + 0.35 * (i / across));
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        put([radius * c, y + h * chord, radius * s], [-0.5 * s, 0.75, 0.5 * c], kind);
      }
}

/** Des aubes fixes : comme une roue, tenues par un anneau au bout. */
function vanes(put: Put, blade: Wheel) {
  wheel(put, blade);
  ring(put, blade.tip, blade.y - blade.chord / 2, METAL);
  ring(put, blade.tip, blade.y + blade.chord / 2, METAL);
}

/** Répète un petit tube vertical tout autour de l'axe. */
function around(put: Put, count: number, at: number, draw: (put: Put) => void) {
  for (let k = 0; k < count; k++) {
    const [c, s] = [Math.cos((k / count) * TAU), Math.sin((k / count) * TAU)];
    draw(([x, y, z], normal, kind) => put([at * c + x, y, at * s + z], normal, kind));
  }
}

/** Une boîte et ses faces, centrée en `at`. */
function box(put: Put, [x, y, z]: readonly [number, number, number], [w, h, d]: readonly [number, number, number], kind: number) {
  const steps = (size: number) => Array.from({ length: Math.round(size / GAP) + 1 }, (_, i) => -size / 2 + i * GAP);
  for (const side of [-1, 1]) {
    for (const u of steps(w)) for (const v of steps(h)) put([x + u, y + v, z + (side * d) / 2], [0, 0, side], kind);
    for (const u of steps(d)) for (const v of steps(h)) put([x + (side * w) / 2, y + v, z + u], [side, 0, 0], kind);
  }
}

/** Un tuyau qui court le long du carter en serpentant, et ses colliers. */
function pipe(put: Put, angle: number, sway: number, kind: number) {
  for (let i = 0; i <= 44; i++) {
    const a = angle + sway * Math.sin(i * 0.28);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const y = 0.5 - i * 0.028;
    for (const r of [0.74, 0.79]) put([r * c, y, r * s], [c, 0, s], i % 11 === 0 ? BRASS : kind);
  }
}

/** Le profil du propulseur entre deux hauteurs, d'un seul côté (`half` : -1, 1) ou des deux (0). */
function skin(put: Put, [high, low]: readonly [number, number], half: number) {
  const profile = thrusterProfile(60).filter(([r, y]) => r > 0.5 && y <= high && y >= low);
  let last = Infinity;
  for (const [radius, y] of dense(profile)) {
    if (last - y < GAP * 0.8) continue;
    last = y;
    ring((at, normal, kind) => (half === 0 || at[0] * half >= 0) && put(at, normal, kind), radius, y, METAL);
  }
}

/** Le cylindre n'a que deux points de profil : on en remet entre les deux. */
const dense = (profile: readonly (readonly [number, number])[]) =>
  profile.flatMap(([r0, y0], i) => {
    const [r1, y1] = profile[i + 1] ?? [r0, y0];
    const steps = Math.max(1, Math.round(Math.hypot(r1 - r0, y1 - y0) / (GAP / 3)));
    return Array.from({ length: steps }, (_, k) => [r0 + ((r1 - r0) * k) / steps, y0 + ((y1 - y0) * k) / steps] as const);
  });

const SPLIT_Y = -1.12;
const rotor =
  (name: Parameters<typeof heightOf>[0], hub: number, tip: number, blades: number, kind = METAL) =>
  (put: Put) =>
    wheel(put, { y: heightOf(name), hub, tip, blades, chord: 0.075, kind });
const stator =
  (name: Parameters<typeof heightOf>[0], hub: number, tip: number, blades: number, kind = METAL) =>
  (put: Put) =>
    vanes(put, { y: heightOf(name), hub, tip, blades, chord: 0.04, kind });
const pipes = (side: number) => (put: Put) =>
  [-0.9, -0.45, 0, 0.45, 0.9].forEach((turn, i) => {
    pipe(put, (side > 0 ? 0 : Math.PI) + turn, 0.08 + 0.05 * (i % 3), i % 2 === 0 ? BRASS : METAL);
  });

const DRAW: Record<PartName, (put: Put) => void> = {
  spinner: (put) => {
    for (let i = 0; i <= 5; i++) ring(put, 0.24 * (1 - i / 5.5), 1.08 + 0.06 * i, BRASS, 0.8);
  },
  lip: (put) => tube(put, 0.93, [1.3, 1.22], BRASS),
  fan: (put) => wheel(put, { y: 0.98, hub: 0.24, tip: 0.9, blades: 18, chord: 0.17, kind: METAL }),
  fanVanes: (put) => vanes(put, { y: 0.8, hub: 0.46, tip: 0.92, blades: 26, chord: 0.08, kind: METAL }),
  lowShaft: (put) => {
    tube(put, 0.13, [0.85, 0.3], BRASS);
    for (const y of [0.8, 0.58, 0.36]) ring(put, 0.2, y, METAL);
  },
  lowRotorA: rotor('lowRotorA', 0.3, 0.66, 20),
  lowStatorA: stator('lowStatorA', 0.32, 0.66, 24),
  lowRotorB: rotor('lowRotorB', 0.33, 0.63, 22),
  lowStatorB: stator('lowStatorB', 0.34, 0.63, 26),
  highRotorA: rotor('highRotorA', 0.35, 0.6, 24),
  highStatorA: stator('highStatorA', 0.36, 0.6, 28),
  highRotorB: rotor('highRotorB', 0.37, 0.57, 26),
  highStatorB: stator('highStatorB', 0.38, 0.57, 30),
  highRotorC: rotor('highRotorC', 0.39, 0.55, 28),
  diffuser: stator('diffuser', 0.36, 0.6, 18, BRASS),
  injectors: (put) => {
    ring(put, 0.56, 0, BRASS);
    ring(put, 0.6, 0.02, BRASS);
    around(put, 12, 0.46, (p) => tube(p, 0.035, [0.02, -0.12], BRASS));
  },
  outerLiner: (put) => {
    for (const y of [-0.04, -0.12, -0.2, -0.28, -0.36, -0.44]) ring(put, 0.63, y, METAL);
  },
  burners: (put) => around(put, 12, 0.46, (p) => tube(p, 0.09, [-0.08, -0.4], HOT)),
  innerLiner: (put) => tube(put, 0.3, [-0.04, -0.44], METAL),
  guideVanes: stator('guideVanes', 0.32, 0.6, 22, HOT),
  highTurbine: rotor('highTurbine', 0.3, 0.58, 26, BRASS),
  turbineVanes: stator('turbineVanes', 0.29, 0.58, 24, BRASS),
  lowTurbineA: rotor('lowTurbineA', 0.28, 0.57, 24, BRASS),
  lowTurbineB: rotor('lowTurbineB', 0.27, 0.56, 22, BRASS),
  struts: stator('struts', 0.24, 0.56, 7),
  cone: (put) => {
    for (let i = 0; i <= 6; i++) ring(put, 0.28 * (1 - i / 6.6), -0.9 - 0.06 * i, METAL, -0.4);
  },
  flameHolder: (put) => {
    for (const radius of [0.2, 0.34, 0.48]) ring(put, radius, -1.06, HOT);
    around(put, 6, 0.34, (p) => ring(p, 0.05, -1.03, BRASS));
  },
  mixer: (put) => {
    for (let i = 0; i < 90; i++) {
      const angle = (i / 90) * TAU;
      for (const [k, y] of [-1.06, -1.12, -1.18].entries()) {
        const radius = 0.48 + 0.035 * (k + 1) * Math.sin(12 * angle);
        put([radius * Math.cos(angle), y, radius * Math.sin(angle)], [Math.cos(angle), 0, Math.sin(angle)], METAL);
      }
    }
  },
  nozzle: (put) => skin(put, [SPLIT_Y, -2], 0),
  petals: (put) => {
    tube(put, 0.47, [-1.42, -1.5], METAL);
    ring(put, 0.45, -1.53, HOT);
  },
  leftCowl: (put) => skin(put, [2, SPLIT_Y], -1),
  rightCowl: (put) => skin(put, [2, SPLIT_Y], 1),
  leftCase: (put) => half(put, -1),
  rightCase: (put) => half(put, 1),
  leftPipes: pipes(-1),
  rightPipes: pipes(1),
  pump: (put) => {
    around(put, 1, 0, (p) => tube((at, n, k) => p([at[0] - 0.55, at[1], at[2] + 0.55], n, k), 0.13, [0.35, 0.05], BRASS));
    box(put, [-0.55, 0.42, 0.55], [0.2, 0.1, 0.2], METAL);
  },
  computer: (put) => {
    box(put, [0.55, 0.25, 0.55], [0.3, 0.4, 0.15], METAL);
    for (const y of [0.12, 0.25, 0.38]) box(put, [0.55, y, 0.64], [0.18, 0.02, 0.02], HOT);
  },
  oilTank: (put) => {
    for (let i = 0; i <= 8; i++) {
      const radius = 0.17 * Math.sqrt(1 - ((i - 4) / 4.4) ** 2);
      ring((at, n, k) => put([at[0] - 0.55, at[1], at[2] + 0.55], n, k), radius, -0.1 - 0.06 * i, METAL);
    }
  },
  gearbox: (put) => {
    box(put, [0.55, -0.3, 0.55], [0.36, 0.22, 0.2], METAL);
    for (const x of [0.45, 0.65]) ring((at, n, k) => put([at[0] + x, at[1], at[2] + 0.55], n, k), 0.09, -0.45, BRASS);
  },
};

/** Le carter du corps chaud, d'un seul côté, avec ses brides. */
function half(put: Put, side: number) {
  const keep: Put = (at, normal, kind) => at[0] * side >= 0 && put(at, normal, kind);
  tube(keep, 0.7, [0.62, -0.85], METAL);
  for (const y of [0.62, 0.02, -0.5, -0.85]) ring(keep, 0.74, y, BRASS);
}

const isCowl = (name: string) => ['leftCowl', 'rightCowl', 'nozzle', 'petals', 'lip'].includes(name);

/** Par point : position (3), normale (3), sorte, pièce, et 1 s'il est caché tant que le réacteur est fermé. */
export function jetDots(): Float32Array {
  const dots: number[] = [];
  Object.entries(DRAW).forEach(([name, draw]) => {
    draw((at, normal, kind) => dots.push(...at, ...normal, kind, PART_NAMES.indexOf(name), isCowl(name) ? 0 : 1));
  });
  return new Float32Array(dots);
}
