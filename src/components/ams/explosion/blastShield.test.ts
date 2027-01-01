import { describe, expect, it } from 'vitest';
import { hideBehind, type Wall } from './blastShield';
import { simulateBlast } from './blastSimulation';

/** Tirage reproductible. */
const randomFrom = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const AIR = { axis: [0, 1], ground: 0.5, wall: false } as const;
const WALL: Wall = { x: 0.13, y: 0, nx: -1, ny: 0, radius: 0.21, strength: 1 };

/** Bouffées dont le centre est derrière le bouclier, là où il se tient. */
const sheltered = (wall: Wall | null, t: number) => {
  const blast = simulateBlast(AIR, randomFrom(7));
  blast.advanceTo(t, { orb: null, mouse: null, wall });
  return blast.puffs.filter((p) => p.x > 0.15 && p.x < 0.4 && Math.abs(p.y) < 0.2).length;
};

describe('bouclier devant une explosion', () => {
  it('rien ne passe derrière, alors que le feu y serait', () => {
    for (const t of [0.8, 1.6, 2.4]) {
      expect(sheltered(null, t)).toBeGreaterThan(2);
      expect(sheltered(WALL, t)).toBe(0);
    }
  });

  it('rangé, il ne change rien', () => {
    const [plain, watched] = [simulateBlast(AIR, randomFrom(3)), simulateBlast(AIR, randomFrom(3))];
    plain.advanceTo(3);
    watched.advanceTo(3, { orb: null, mouse: null, wall: { ...WALL, strength: 0 } });
    expect(watched.puffs).toEqual(plain.puffs);
  });

  it('garde toutes les valeurs finies quand il se lève en pleine fumée', () => {
    const blast = simulateBlast(AIR, randomFrom(5));
    blast.advanceTo(2);
    blast.advanceTo(5, { orb: null, mouse: null, wall: WALL });
    expect(blast.puffs.every((p) => [p.x, p.y, p.z, p.vx, p.vy].every(Number.isFinite))).toBe(true);
  });

  it('efface les particules derrière lui, pas les autres', () => {
    const marks = [0.3, 0, 1, -0.3, 0, 1];
    hideBehind(marks, WALL, 3, 2);
    expect(marks).toEqual([0.3, 0, 0, -0.3, 0, 1]);
  });
});
