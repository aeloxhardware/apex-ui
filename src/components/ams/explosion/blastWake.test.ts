import { describe, expect, it } from 'vitest';
import { createBlastGrid } from './blastGrid';
import { simulateBlast, type BlastPlace } from './blastSimulation';
import { smokeAt, type BlastAir } from './blastWake';

function randomFrom(seed: number) {
  let last = seed;
  return () => (last = (last * 16807) % 2147483647) / 2147483647;
}
const air: BlastPlace = { axis: [0, 1], ground: 1, wall: false };
const RATE = 60;
const Y = 0.1;
const start = (t: number) => {
  const blast = simulateBlast(air, randomFrom(5));
  blast.advanceTo(t);
  return blast;
};
/** L'Assistant traverse le nuage de gauche à droite, de x = -0.6 à x = 0.6, en 2 s. */
function flyThrough(from: number, alongside: (x: number, blast: ReturnType<typeof start>) => void = () => undefined) {
  const blast = start(from);
  for (let i = 1; i <= 2 * RATE; i++) {
    const x = -0.6 + (0.6 * i) / RATE;
    const orb: BlastAir['orb'] = { x, y: Y, vx: 0.6, vy: 0, radius: 0.062 };
    blast.advanceTo(from + i / RATE, { orb, mouse: null });
    alongside(x, blast);
  }
  return blast;
}
const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

describe('passage dans la fumée', () => {
  it('sans personne dedans, l’explosion est la même', () => {
    const [alone, watched] = [start(4), start(4)];
    alone.advanceTo(6);
    watched.advanceTo(6, { orb: { x: 3, y: 0, vx: 1, vy: 0, radius: 0.06 }, mouse: null });
    expect(watched.puffs).toEqual(alone.puffs);
    expect(watched.wake.scraps()).toHaveLength(0);
  });

  it('le nuage reste sur place : seuls des lambeaux partent derrière l’Assistant', () => {
    const [still, crossed] = [start(4), flyThrough(4)];
    still.advanceTo(6);
    const middle = (blast: typeof still) => mean(blast.puffs.map((b) => b.x));
    expect(Math.abs(middle(crossed) - middle(still))).toBeLessThan(0.03);
    const scraps = crossed.wake.scraps();
    expect(scraps.length).toBeGreaterThan(8);
    expect(Math.max(...scraps.map((s) => s.x))).toBeGreaterThan(Math.max(...still.puffs.map((b) => b.x)));
    expect(Math.max(...scraps.map((s) => s.x))).toBeLessThan(0.6);
  });

  it('les lambeaux se dissipent et le passage se referme', () => {
    const blast = flyThrough(4);
    expect(blast.wake.holes().length).toBeGreaterThan(0);
    blast.advanceTo(9);
    expect([blast.wake.scraps().length, blast.wake.holes().length]).toEqual([0, 0]);
  });

  it('le passage est creusé dans la grille', () => {
    const grid = createBlastGrid();
    const { puffs } = start(5);
    const total = () => grid.matter.reduce((sum, v, i) => sum + (i % 4 === 0 ? v : 0), 0);
    grid.fill(puffs);
    const full = total();
    grid.fill(puffs, [{ x: 0, y: Y, radius: 0.08, depth: 1 }]);
    expect(total()).toBeLessThan(full);
    expect(total()).toBeGreaterThan(0.8 * full);
  });

  it('n’arrache rien au feu', () => {
    const blast = simulateBlast(air, randomFrom(5));
    const mouse = { x: 0, y: 0, vx: 1, vy: 0, radius: 0.04 };
    blast.advanceTo(0.5, { orb: null, mouse });
    expect(blast.wake.scraps()).toHaveLength(0);
    expect(smokeAt(blast.puffs, 0, 0, false)).toBeGreaterThan(0.5);
  });
});
