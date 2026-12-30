import { describe, expect, it } from 'vitest';
import { createFluid, ORB_DROPS, stepFluid, type OrbFluid } from './orbFluid';
import type { OrbMood } from './orbColor';

const run = (mood: OrbMood, frames: number, energy = 0, moving = true, each?: (f: OrbFluid) => void) => {
  let fluid = createFluid();
  for (let i = 0; i < frames; i++) {
    fluid = stepFluid(fluid, mood, 16, energy, moving);
    each?.(fluid);
  }
  return fluid;
};

/** Chemin total parcouru par les gouttes. */
const travel = (mood: OrbMood, energy = 0, moving = true) => {
  let sum = 0;
  let before = createFluid();
  run(mood, 600, energy, moving, (f) => {
    f.drops.forEach((d, i) => (sum += Math.hypot(d.x - (before.drops[i]?.x ?? 0), d.y - (before.drops[i]?.y ?? 0))));
    before = f;
  });
  return sum;
};

describe('fluide de la sphère', () => {
  it('garde toutes les couleurs dans la sphère, même à pleine voix pendant une minute', () => {
    run('speaking', 3750, 1, true, (f) => {
      expect(f.drops).toHaveLength(ORB_DROPS.length);
      f.drops.forEach((d) => expect(Math.hypot(d.x, d.y)).toBeLessThan(1));
    });
  });

  it('les couleurs se repoussent : jamais deux au même endroit', () => {
    run('active', 3750, 0, true, (f) => {
      f.drops.forEach((a, i) => f.drops.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.12)));
    });
  });

  it('bouge peu inactif, plus actif, encore plus quand la voix est forte', () => {
    expect(travel('active')).toBeGreaterThan(4 * travel('inactive'));
    expect(travel('speaking', 1)).toBeGreaterThan(1.5 * travel('active'));
  });

  it('garde l’ordre du dégradé : chaque couleur reste entre ses voisines', () => {
    const full = 2 * Math.PI;
    const gaps: number[] = [];
    run('active', 3750, 0, true, (f) => {
      const angles = f.drops.map((d) => Math.atan2(d.y, d.x));
      const around = angles.map((a, i) => ((angles[(i + 1) % angles.length] ?? 0) - a + 2 * full) % full);
      expect(around.reduce((sum, gap) => sum + gap, 0)).toBeCloseTo(full, 6);
      gaps.push(around[0] ?? 0);
    });
    // Un fluide, pas une roue : l'écart entre deux couleurs s'étire et se resserre.
    expect(Math.max(...gaps) / Math.min(...gaps)).toBeGreaterThan(2);
  });

  it('immobile quand la sphère est figée', () => {
    expect(travel('active', 0, false)).toBe(0);
  });
});
