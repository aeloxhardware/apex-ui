// Ce que laisse un corps qui traverse la fumée d'une explosion (ADR 0018), l'Assistant ou la souris : comme un avion dans un nuage
// noir, il y creuse un passage qui se referme et n'en emporte que des lambeaux, qui traînent derrière lui et se dissipent. Le nuage,
// lui, reste où il est. Même repère que blastSimulation.ts ; sans personne dedans, l'explosion est au bit près la même.
import type { Wall } from './blastShield';
import type { Puff } from './blastSimulation';

export interface Mover {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export interface BlastAir {
  orb: Mover | null;
  mouse: Mover | null;
  /** Le bouclier de l'Assistant devenu humain. */
  wall?: Wall | null;
}

/** Passage creusé dans la fumée ; `depth` : 1 vide, 0 refermé. */
export interface Hole {
  x: number;
  y: number;
  radius: number;
  depth: number;
}

/** Chemin parcouru entre deux lambeaux, ou temps s'il va vite (s) ; vie d'un lambeau et d'un passage (s). */
const SPACING = 0.028;
const SPACING_S = 0.04;
const SCRAP_S = 3;
const HOLE_S = 1.3;
const MOST_SCRAPS = 80;
/** Part de sa vitesse qu'il donne à un lambeau, et frein de l'air (1/s). */
const CARRIED = 0.62;
const BRAKE = 1.7;
/** Sorti du nuage, il en traîne encore un peu (s). */
const SHAKE_OFF_S = 0.5;
/** Ce que ressent le nuage lui-même : une bousculade, pas un entraînement (1/s). */
const NUDGE = 1.8;
const TOP_SPEED = 1.2;

const smooth = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Fumée en un point du plan de l'explosion (0 à 1) ; `cold` : la seule fumée refroidie. */
export function smokeAt(puffs: readonly Puff[], x: number, y: number, cold = true): number {
  let sum = 0;
  for (const b of puffs) {
    const near = Math.exp(-(((x - b.x) ** 2 + (y - b.y) ** 2) / (0.8 * b.radius) ** 2));
    sum += near * b.density * (cold ? 1 - smooth(0.12, 0.4, b.heat) : 1);
  }
  return Math.min(1, sum);
}

interface Scrap extends Puff {
  age: number;
  thick: number;
}

/** Un corps dans la fumée : ce qui y adhère encore, et le chemin fait depuis son dernier lambeau. */
interface Passage {
  load: number;
  walked: number;
}

function scrapOf({ x, y, vx, vy, radius }: Mover, speed: number, load: number, n: number): Scrap {
  const cap = Math.min(1, TOP_SPEED / speed) * CARRIED;
  // Arrachés tout autour de lui, à tour de rôle.
  const [side, deep] = [Math.cos(2.4 * n) * radius * 0.8, Math.sin(2.4 * n) * radius * 0.8];
  const [px, py] = [x - (vy / speed) * side - (vx / speed) * radius, y + (vx / speed) * side - (vy / speed) * radius];
  const size = radius * (0.78 + 0.26 * Math.sin(5.1 * n));
  return {
    ...{ x: px, y: py, z: deep, x0: px, y0: py, z0: deep },
    ...{ vx: vx * cap - (vy / speed) * side, vy: vy * cap + (vx / speed) * side, vz: deep },
    ...{ drag: 0, fullRadius: size, radius: size, heat: 0, firstHeat: 0, cooling: 1, delay: 0, floats: 0 },
    ...{ density: load, thick: load, age: 0 },
  };
}

function driftOn(s: Scrap, dt: number) {
  s.age += dt;
  const k = Math.min(1, s.age / SCRAP_S);
  const keep = Math.exp(-BRAKE * dt);
  const curl = 0.12 * dt;
  s.vx = s.vx * keep + curl * Math.sin(9 * s.y + 2 * s.age);
  s.vy = s.vy * keep + curl * Math.sin(8 * s.x - 1.7 * s.age);
  s.vz *= keep;
  s.x += s.vx * dt;
  s.y += s.vy * dt;
  s.z += s.vz * dt;
  s.radius = s.fullRadius * (1 + 1.1 * k);
  s.density = s.thick * (1 - k * k) ** 1.5;
}

/** Les bouffées qu'il frôle s'écartent un peu, et ne le suivent pas. */
function nudge(puffs: readonly Puff[], { x, y, vx, vy, radius }: Mover, speed: number, dt: number) {
  const cap = Math.min(1, TOP_SPEED / speed);
  for (const b of puffs) {
    const [dx, dy] = [b.x - x, b.y - y];
    const near = Math.exp(-(dx * dx + dy * dy + b.z * b.z) / (radius + 0.5 * b.radius) ** 2) * (1 - smooth(0.12, 0.4, b.heat));
    const push = NUDGE * near * cap * dt;
    const aside = (0.8 * speed) / (Math.hypot(dx, dy) + 0.02);
    b.vx += push * (0.5 * vx + aside * dx);
    b.vy += push * (0.5 * vy + aside * dy);
  }
}

export function createWake() {
  let scraps: Scrap[] = [];
  let holes: Hole[] = [];
  let count = 0;
  const passages: Record<'orb' | 'mouse', Passage> = { orb: { load: 0, walked: 0 }, mouse: { load: 0, walked: 0 } };

  const cross = (puffs: readonly Puff[], who: Mover, passage: Passage, dt: number) => {
    const speed = Math.hypot(who.vx, who.vy);
    const inside = smooth(0.15, 0.7, smokeAt(puffs, who.x, who.y));
    passage.load = Math.max(inside, passage.load * Math.exp(-dt / SHAKE_OFF_S));
    if (speed < 0.05) return;
    if (inside > 0) nudge(puffs, who, speed, dt);
    passage.walked += speed * dt;
    if (passage.walked < Math.max(SPACING, speed * SPACING_S) || passage.load < 0.08) return;
    passage.walked = 0;
    scraps = [...scraps.slice(1 - MOST_SCRAPS), scrapOf(who, speed, passage.load, count++)];
    if (inside > 0) holes = [...holes, { x: who.x, y: who.y, radius: 1.25 * who.radius, depth: inside }];
  };

  return {
    scraps: (): readonly Puff[] => scraps,
    holes: (): readonly Hole[] => holes,
    step: (puffs: readonly Puff[], air: BlastAir | null, dt: number) => {
      if (air?.orb) cross(puffs, air.orb, passages.orb, dt);
      if (air?.mouse) cross(puffs, air.mouse, passages.mouse, dt);
      if (scraps.length === 0 && holes.length === 0) return;
      scraps.forEach((s) => driftOn(s, dt));
      scraps = scraps.filter((s) => s.age < SCRAP_S);
      holes.forEach((h) => (h.depth -= dt / HOLE_S));
      holes = holes.filter((h) => h.depth > 0);
    },
  };
}
