// L'air autour des explosions : la souris et l'Assistant en promenade, suivis seulement tant qu'il y a de la fumée (ADR 0018).
import { onApex } from '@/events/apexEvents';
import { trackStir, type Stir } from '@/utils/pointerStir';
import type { Wall } from './blastShield';
import { smokeAt, type BlastAir } from './blastWake';
import type { Puff } from './blastSimulation';

/** Ce que la souris déplace autour d'elle (px). */
const HAND_PX = 22;

interface Orb extends Stir {
  radius: number;
  wall?: Wall | null;
}

export interface AirAround {
  mouse: Stir | null;
  orb: Orb | null;
}

/** L'air de la fenêtre (px, y vers le bas) dans le repère d'une explosion née en `at`, haute de `scale` px. */
export function airFor({ mouse, orb }: AirAround, at: { x: number; y: number }, scale: number): BlastAir {
  const local = (m: Stir) => ({ x: (m.x - at.x) / scale, y: (at.y - m.y) / scale, vx: m.vx / scale, vy: -m.vy / scale });
  const wall = orb?.wall;
  const facing = wall && { ...local({ ...wall, vx: 0, vy: 0 }), nx: wall.nx, ny: -wall.ny };
  return {
    ...(facing && { wall: { ...facing, radius: wall.radius / scale, strength: wall.strength } }),
    mouse: mouse && { ...local(mouse), radius: HAND_PX / scale },
    orb: orb && { ...local(orb), radius: orb.radius / scale },
  };
}

/** Une explosion à l'écran, vue par qui demande s'il est dans sa fumée. */
export interface Cloud {
  puffs: readonly Puff[];
  at: { x: number; y: number };
  scale: number;
  presence: number;
}

/** Fumée en un point de la fenêtre (0 à 1), toutes explosions confondues. */
export const thicknessAt = (clouds: readonly Cloud[], { x, y }: { x: number; y: number }): number =>
  Math.max(0, ...clouds.map(({ puffs, at, scale, presence }) => presence * smokeAt(puffs, (x - at.x) / scale, (at.y - y) / scale, false)));

/** `clouds` : les explosions déjà allumées. */
export function watchAir(clouds: () => readonly Cloud[]) {
  const stir = trackStir();
  let orb: Orb | null = null;
  let last = performance.now();
  const offs = [
    onApex('apex-explorer-move', (next) => (orb = next)),
    onApex('apex-smoke-probe', ({ x, y, reply }) => reply(thicknessAt(clouds(), { x, y }))),
  ];
  return {
    step: (now: number): AirAround => {
      const dt = (now - last) / 1000;
      last = now;
      return { mouse: stir.step(dt), orb };
    },
    stop: () => {
      stir.stop();
      offs.forEach((off) => off());
    },
  };
}
