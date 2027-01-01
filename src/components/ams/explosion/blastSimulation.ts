// Physique de l'explosion : 67 bouffées de gaz chaud soumises au souffle, à la portance de la chaleur, au poids de la suie, au
// frottement de l'air et au contact du bord et du sol. Formules de la simulation fournie par l'utilisateur, à ne pas retoucher, et
// réglages qu'il a choisis (ADR 0015). Seul ajout d'Apex : la boule sans base des explosions en plein air (ADR 0017), le sillage de ce qui traverse la fumée (`blastWake.ts`) et le bouclier qui l'arrête (`blastShield.ts`). Repère : origine au point d'impact, x à droite, y vers le haut, z vers l'écran ; 1 = hauteur du champignon.
import { throwSparks, type Spark } from './blastSparks';
import { stopPuff } from './blastShield';
import { createWake, type BlastAir } from './blastWake';

/** Instant où la fumée commence à se dissiper, et temps qu'elle met à disparaître (s). */
const FADE_FROM_S = 7.95;
const FADE_S = 8.2;
/** Durée de l'explosion, de l'allumage à la dernière volute (s). */
export const BLAST_S = FADE_FROM_S + FADE_S;

/** Portance du gaz chaud. */
const LIFT = 0.6;
/** Durée pendant laquelle le gaz reste chaud (1 : feu bref, 2 : feu prolongé). */
const HEAT = 1;
const STEP_S = 1 / 120;
const FRICTION = 1.3;
const BLOW = 18;
const LOG_BLOW = Math.log(1 + 1.25 * BLOW);
/** Au-dessous de cette température, le poids l'emporte. */
const LIFT_THRESHOLD = 0.075;

export interface Puff {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** Départ : la texture de la fumée voyage avec la bouffée. */
  x0: number;
  y0: number;
  z0: number;
  drag: number;
  fullRadius: number;
  radius: number;
  heat: number;
  firstHeat: number;
  cooling: number;
  /** De 1 (fumée jeune) à 0 (dissipée). */
  density: number;
  delay: number;
  /** Part portée par la chaleur : le pied de l'explosion reste au sol. */
  floats: number;
}

export interface BlastPlace {
  /** Sens du jet : du bord de la fenêtre vers l'intérieur (unitaire). */
  axis: readonly [number, number];
  /** Distance du point d'impact au bas de la fenêtre, qui sert de sol. */
  ground: number;
  /** Vrai si le jet part d'un bord de la fenêtre, que la matière ne traverse pas ; faux en plein air : une boule, sans pied ni base. */
  wall: boolean;
}

/** Nombre, hauteur le long du jet, distance à l'axe, rayon, refroidissement (s), part qui s'élève. */
const RINGS = [
  [4, 0.385, 0.045, 0.085, 1.3, 1], // sommet
  [8, 0.36, 0.135, 0.072, 1.3, 1], // chapeau
  [9, 0.275, 0.145, 0.064, 1.45, 0.85], // dessous du chapeau
  [9, 0.17, 0.18, 0.047, 1.35, 0.4], // anneau
  [6, 0.26, 0.05, 0.065, 2.3, 0.75], // cœur
  [6, 0.17, 0.05, 0.062, 2.8, 0.4],
  [6, 0.09, 0.06, 0.06, 2.8, 0.15],
  [14, 0.025, 0.115, 0.042, 1.35, 0.03], // base
  [5, 0.05, 0.07, 0.036, 7, 0.02], // braises au sol
] as const;
/** Bouffées du chapeau, qui portent l'anneau de vortex. */
const CAP = [4, 21] as const;

/** En plein air, des couches autour du point d'impact : nombre, distance au centre, rayon, refroidissement (s), part qui s'élève. */
const SHELLS = [
  [5, 0.05, 0.085, 2.6, 1], // cœur
  [18, 0.14, 0.068, 1.9, 0.95],
  [40, 0.225, 0.054, 1.35, 0.85], // croûte
] as const;
/** Rien ne la retient au sol : la suie d'une boule reste en suspension et se dissipe avant de s'y étaler. */
const AIR_FALL = 0.12;
/** Force de l'anneau de vortex : entier, il pincerait le bas de la boule et lui ferait un pied. */
const AIR_SWIRL = 0;

const smooth = (from: number, to: number, v: number) => {
  const t = Math.min(Math.max((v - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
};

const about = (k: number, random: () => number) => 1 + k * (random() * 2 - 1);

/** Bouffée soufflée vers le point (X, Y, Z), qu'elle atteindrait en 1,25 s par le seul souffle. */
function puffTo(
  [X, Y, Z]: readonly [number, number, number],
  [radius, tau, floats]: readonly [number, number, number],
  random: () => number,
): Puff {
  const v = BLOW / LOG_BLOW;
  return {
    ...{ x: X * 0.05, y: Y * 0.05, z: Z * 0.05 },
    ...{ vx: X * v, vy: Y * v, vz: Z * v },
    ...{ x0: X * 0.4 + random() * 0.02, y0: Y * 0.4, z0: Z * 0.4 },
    drag: LOG_BLOW / Math.hypot(X, Y, Z),
    fullRadius: radius * about(0.16, random),
    radius: 0,
    heat: 1,
    firstHeat: tau > 5 ? 0.55 : 1,
    cooling: tau * about(0.18, random) * HEAT,
    density: 1,
    delay: random(),
    floats,
  };
}

function ringOf(ring: (typeof RINGS)[number], [ax, ay]: BlastPlace['axis'], random: () => number): Puff[] {
  const [count, height, distance, ...gas] = ring;
  const phase = random() * 6.283;
  return Array.from({ length: count }, (_, i) => {
    const angle = phase + ((i + 0.35 * (random() - 0.5)) / count) * 6.283;
    const d = distance * about(0.14, random);
    const e = height * about(0.1, random);
    const side = Math.cos(angle) * d;
    return puffTo([ax * e - ay * side, ay * e + ax * side, Math.sin(angle) * d], gas, random);
  });
}

/** Angle d'or : des points successifs couvrent la sphère sans s'aligner. */
const GOLDEN = 2.39996;

function shellOf([count, distance, ...gas]: (typeof SHELLS)[number], random: () => number): Puff[] {
  const phase = random() * 6.283;
  return Array.from({ length: count }, (_, i) => {
    const up = 1 - (2 * i + 1) / count;
    const angle = phase + GOLDEN * i + 0.3 * (random() - 0.5);
    const d = distance * about(0.16, random);
    const side = Math.sqrt(1 - up * up) * d;
    return puffTo([Math.cos(angle) * side, up * d, Math.sin(angle) * side], gas, random);
  });
}

interface Vortex {
  x: number;
  y: number;
  z: number;
  radius: number;
  strength: number;
}

/** Anneau de vortex : il enroule le chapeau du champignon sur lui-même. */
function vortexOf(cap: readonly Puff[], [ax, ay]: BlastPlace['axis'], strength: number): Vortex {
  const vortex = { x: 0, y: 0, z: 0, radius: 0, strength };
  for (const p of cap) {
    vortex.x += p.x;
    vortex.y += p.y;
    vortex.z += p.z;
  }
  vortex.x /= cap.length;
  vortex.y /= cap.length;
  vortex.z /= cap.length;
  for (const p of cap) {
    const h = (p.x - vortex.x) * ax + (p.y - vortex.y) * ay;
    vortex.radius += Math.hypot(p.x - vortex.x - h * ax, p.y - vortex.y - h * ay, p.z - vortex.z);
  }
  vortex.radius /= cap.length;
  return vortex;
}

/** Vitesse de l'air autour de la bouffée : le vortex, et une turbulence douce propre à chaque endroit. */
function windAt(b: Puff, vortex: Vortex, [ax, ay]: BlastPlace['axis'], t: number): [number, number, number] {
  const h = (b.x - vortex.x) * ax + (b.y - vortex.y) * ay;
  const [lx, ly, lz] = [b.x - vortex.x - h * ax, b.y - vortex.y - h * ay, b.z - vortex.z];
  const rho = Math.hypot(lx, ly, lz) + 1e-4;
  const swirl = 0.02 * vortex.strength * smooth(0.2, 1, t) * Math.exp(-t / 2.2);
  const q = swirl / ((rho - vortex.radius) ** 2 + h * h + 0.012);
  const [out, along] = [q * h, -q * (rho - vortex.radius)];
  const k = 0.02 * smooth(0.8, 3, t);
  return [
    (lx / rho) * out + ax * along + k * Math.sin(9 * b.y + 1.3 * t + 5 * b.z),
    (ly / rho) * out + ay * along + k * 0.5 * Math.sin(8 * b.z - 1.1 * t + 6 * b.x),
    (lz / rho) * out + k * Math.sin(9 * b.x + 0.9 * t + 7 * b.y),
  ];
}

/** Chaud, le gaz monte ; froid, la suie retombe (`weight` : son poids). L'air le freine et l'entraîne. */
function drive(b: Puff, [ux, uy, uz]: readonly [number, number, number], t: number, weight: number) {
  const hot = Math.exp(-t / Math.min(b.cooling, 1.45 * HEAT));
  b.heat = b.firstHeat * Math.exp(-Math.pow(t / (1.12 * b.cooling), 1.5));
  const rise = 0.55 * LIFT * b.floats * hot * smooth(0.4, 1.4, t);
  const fall = 0.34 * weight * (1 - smooth(0, LIFT_THRESHOLD, hot)) * (0.75 + 0.5 * b.delay);
  const speed = Math.hypot(b.vx, b.vy, b.vz);
  const brake = b.drag * speed * Math.exp(-t * 0.8) + FRICTION * smooth(0.3, 1.5, t);
  const f = 1 / (1 + brake * STEP_S);
  const tied = FRICTION * STEP_S;
  b.vx = (b.vx + ux * tied) * f;
  b.vy = (b.vy + uy * tied - (fall - rise) * FRICTION * STEP_S) * f;
  b.vz = (b.vz + uz * tied) * f;
}

/** Les bouffées se repoussent : la fumée s'étale en s'entassant. */
function repel(a: Puff, b: Puff) {
  const [dx, dy, dz] = [b.x - a.x, b.y - a.y, b.z - a.z];
  const near = (a.radius + b.radius) * 0.7;
  const d2 = dx * dx + dy * dy + dz * dz;
  if (d2 > near * near) return;
  const d = Math.sqrt(d2) + 1e-4;
  const s = ((near - d) / d) * 1.6 * STEP_S;
  a.vx -= dx * s;
  a.vy -= dy * s;
  a.vz -= dz * s;
  b.vx += dx * s;
  b.vy += dy * s;
  b.vz += dz * s;
}

function repelAll(puffs: readonly Puff[]) {
  for (const [i, a] of puffs.entries()) {
    for (let j = i + 1; j < puffs.length; j++) {
      const b = puffs[j];
      if (b) repel(a, b);
    }
  }
}

/** Le bas de la fenêtre : la suie s'y étale. */
function landOn(b: Puff, ground: number, vortex: Vortex) {
  const floor = -ground + 0.35 * b.radius;
  if (b.y >= floor) return;
  b.y = floor;
  if (b.vy >= 0) return;
  const push = -b.vy * 0.8;
  const l = Math.hypot(b.x - vortex.x, b.z - vortex.z) + 1e-3;
  b.vx += ((b.x - vortex.x) / l) * push;
  b.vz += ((b.z - vortex.z) / l) * push;
  b.vy = 0;
}

/** Le bord d'où part le jet. */
function keepInside(b: Puff, [ax, ay]: BlastPlace['axis']) {
  const n = b.x * ax + b.y * ay - 0.25 * b.radius;
  if (n >= 0) return;
  b.x -= ax * n;
  b.y -= ay * n;
  const vn = b.vx * ax + b.vy * ay;
  if (vn >= 0) return;
  b.vx -= ax * vn;
  b.vy -= ay * vn;
}

/** Le gaz gonfle, puis se dilue dans l'air. */
function grow(b: Puff, t: number) {
  const old = Math.min(Math.max((t - FADE_FROM_S - b.delay * 0.35 * FADE_S) / (0.65 * FADE_S), 0), 1);
  const blown = Math.log(1 + BLOW * t) / LOG_BLOW;
  b.radius = b.fullRadius * (0.32 + 0.68 * blown + (0.135 * Math.max(t - 0.8, 0)) / (1 + 0.06 * t)) * (1 + 0.35 * old);
  b.density = 1 - old;
}

export interface BlastSimulation {
  puffs: readonly Puff[];
  /** Lambeaux arrachés au nuage, et passages creusés. */
  wake: Pick<ReturnType<typeof createWake>, 'scraps' | 'holes'>;
  /** Particules projetées, tirées après les bouffées : celles-ci n'en dépendent pas (ADR 0019). */
  sparks: readonly Spark[];
  /** Avance jusqu'à `t` secondes après l'allumage, par pas fixes : le même tirage redonne toujours la même explosion. `air` : ce qui traverse la fumée. */
  advanceTo: (t: number, air?: BlastAir | null) => void;
}

export function simulateBlast(place: BlastPlace, random: () => number): BlastSimulation {
  const { axis, ground, wall } = place;
  const puffs = wall ? RINGS.flatMap((ring) => ringOf(ring, axis, random)) : SHELLS.flatMap((shell) => shellOf(shell, random));
  const cap = wall ? puffs.slice(...CAP) : puffs;
  const [weight, strength] = wall ? [1, 1] : [AIR_FALL, AIR_SWIRL];
  const wake = createWake();
  let [steps, t] = [0, 0];
  const step = (air: BlastAir | null) => {
    steps++;
    t += STEP_S;
    const vortex = vortexOf(cap, axis, strength);
    for (const b of puffs) drive(b, windAt(b, vortex, axis, t), t, weight);
    if (t >= 1) repelAll(puffs);
    wake.step(puffs, air, STEP_S);
    for (const b of puffs) {
      b.x += b.vx * STEP_S;
      b.y += b.vy * STEP_S;
      b.z += b.vz * STEP_S;
      landOn(b, ground, vortex);
      if (air?.wall) stopPuff(b, air.wall, STEP_S);
      if (wall) keepInside(b, axis);
      grow(b, t);
    }
  };
  return {
    puffs,
    sparks: throwSparks(place, random),
    wake,
    advanceTo: (goal, air = null) => {
      while (steps < Math.floor(Math.min(goal, BLAST_S) / STEP_S + 1e-6)) step(air);
    },
  };
}
