/**
 * Le jet arc-en-ciel d'un réacteur remonté (ADR 0020) : un seul ruban de feu, continu, dont chaque tranche garde l'élan du gaz et reste
 * dans l'air quand l'Assistant s'éloigne. Logique pure, en pixels de la fenêtre (y vers le bas) ; dessiné par `explorerRainbow.ts`.
 */
import type { Nozzle } from './engineAgony';

interface Slice {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  /** Quand elle est sortie (s) : le grain du feu y est attaché, et coule avec elle. */
  born: number;
}

/** Un point du ruban, de la tuyère vers la pointe : place, direction en travers (unitaire), demi-largeur (px), âge (0 à 1), naissance (s). */
interface RibbonPoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
  half: number;
  age: number;
  born: number;
}
export interface Ribbon {
  points: readonly RibbonPoint[];
  /** Naissance de sa dernière tranche, et temps depuis qu'il est coupé de la tuyère (s). */
  last: number;
  cut: number;
}

const LIFE_S = 0.95;
const SPEED = 560;
const DRAG = 2.6;
const FROM_PX = 7;
const TO_PX = 58;
export const MOST_SLICES = 130;

const move = (s: Slice, dt: number): Slice => {
  const slow = Math.exp(-DRAG * dt);
  const [vx, vy] = [s.vx * slow, s.vy * slow];
  return { ...s, vx, vy, x: s.x + vx * dt, y: s.y + vy * dt, age: s.age + dt };
};

function ribbonOf(slices: readonly Slice[], cut: number): Ribbon | null {
  const last = slices[0];
  if (!last || slices.length < 3) return null;
  const points = slices.map(({ x, y, age, born }, i): RibbonPoint => {
    const [a, b] = [slices[Math.max(0, i - 2)] ?? last, slices[Math.min(slices.length - 1, i + 2)] ?? last];
    const long = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const k = Math.min(1, age / LIFE_S);
    return { x, y, nx: -(b.y - a.y) / long, ny: (b.x - a.x) / long, half: FROM_PX + (TO_PX - FROM_PX) * k ** 0.7, age: k, born };
  });
  return { points, last: last.born, cut };
}

export function createRainbow() {
  const jets: { slices: Slice[]; cut: number }[] = [
    { slices: [], cut: 0 },
    { slices: [], cut: 0 },
  ];
  let time = 0;
  return {
    /** `burning` : quels réacteurs crachent. */
    step: (dt: number, burning: readonly [boolean, boolean], nozzles: readonly [Nozzle, Nozzle]) => {
      time += dt;
      jets.forEach((jet, i) => {
        jet.slices = jet.slices.map((s) => move(s, dt)).filter(({ age }) => age < LIFE_S);
        jet.cut += dt;
        const nozzle = nozzles[i];
        if (!burning[i] || !nozzle || dt <= 0) return;
        const { x, y, dx, dy } = nozzle;
        jet.slices = [{ x, y, vx: SPEED * dx, vy: SPEED * dy, age: 0, born: time }, ...jet.slices].slice(0, MOST_SLICES);
        jet.cut = 0;
      });
    },
    ribbons: (): Ribbon[] => jets.flatMap(({ slices, cut }) => ribbonOf(slices, cut) ?? []),
  };
}
