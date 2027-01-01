import { describe, expect, it } from 'vitest';
import { createBlastGrid, GRID } from './blastGrid';
import { createNoise, NOISE_SIDE } from './blastNoise';
import { BLAST_S, simulateBlast, type BlastPlace } from './blastSimulation';

function randomFrom(seed: number) {
  let last = seed;
  return () => (last = (last * 16807) % 2147483647) / 2147483647;
}

const floor: BlastPlace = { axis: [0, 1], ground: 0, wall: true };
const air: BlastPlace = { axis: [0, 1], ground: 1, wall: false };
const left: BlastPlace = { axis: [1, 0], ground: 0.6, wall: true };
const blastAt = (place: BlastPlace, t: number, seed = 5) => {
  const blast = simulateBlast(place, randomFrom(seed));
  blast.advanceTo(t);
  return blast.puffs;
};
const meanOf = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

describe('physique de l’explosion', () => {
  it('redonne la même explosion pour un même tirage, quel que soit le rythme des images', () => {
    const smooth = simulateBlast(left, randomFrom(5));
    for (let t = 0; t <= 2; t += 0.013) smooth.advanceTo(t);
    smooth.advanceTo(2);
    expect(smooth.puffs).toEqual(blastAt(left, 2));
    expect(blastAt(left, 2, 6)).not.toEqual(blastAt(left, 2));
  });

  it('ne traverse ni le sol ni le bord d’où elle part', () => {
    for (const place of [floor, left]) {
      const blast = simulateBlast(place, randomFrom(3));
      for (let t = 0.1; t < BLAST_S; t += 0.5) {
        blast.advanceTo(t);
        for (const b of blast.puffs) {
          expect(b.y).toBeGreaterThan(-place.ground);
          expect(b.x * place.axis[0] + b.y * place.axis[1]).toBeGreaterThan(0);
        }
      }
    }
  });

  it('en plein air, une boule sans base : autant de matière dessous que dessus, et rien au sol', () => {
    const early = blastAt(air, 0.4);
    const [low, high] = [Math.min(...early.map((b) => b.y)), Math.max(...early.map((b) => b.y))];
    expect(low).toBeLessThan(-0.1);
    expect(high + low).toBeLessThan(0.15 * (high - low));
    const blast = simulateBlast(air, randomFrom(3));
    for (let t = 0.5; t < BLAST_S; t += 0.5) {
      blast.advanceTo(t);
      const smoke = blast.puffs.filter((b) => b.density > 0.05);
      expect(Math.min(1, ...smoke.map((b) => b.y + air.ground - 0.35 * b.radius))).toBeGreaterThan(0.01);
    }
    expect(Math.max(...blastAt(air, BLAST_S).map((b) => b.density))).toBeLessThan(0.01);
  });

  it('le chapeau s’élève, refroidit, puis tout se dissipe', () => {
    const height = (t: number) =>
      meanOf(
        blastAt(floor, t)
          .slice(0, 12)
          .map((b) => b.y),
      );
    const heat = (t: number) =>
      meanOf(
        blastAt(floor, t)
          .slice(0, 12)
          .map((b) => b.heat),
      ); // au sol, les braises durent
    expect(height(0.3)).toBeGreaterThan(0.1);
    expect(height(3)).toBeGreaterThan(height(0.3));
    expect(heat(0.1)).toBeGreaterThan(0.8);
    expect(heat(6)).toBeLessThan(0.1);
    expect(Math.max(...blastAt(floor, BLAST_S).map((b) => b.density))).toBeLessThan(0.01);
  });
});

describe('grille de matière', () => {
  it('contient toute la fumée, éclairée par le haut, et se vide avec elle', () => {
    const grid = createBlastGrid();
    grid.fill(blastAt(floor, 2));
    const cells = Array.from({ length: GRID ** 3 }, (_, i) => i);
    const filled = cells.filter((i) => (grid.matter[4 * i] ?? 0) > 0);
    expect(filled.length).toBeGreaterThan(5000);
    const onEdge = (i: number) => [i % GRID, Math.floor(i / GRID) % GRID, Math.floor(i / GRID ** 2)].some((v) => v === 0 || v === GRID - 1);
    expect(filled.filter(onEdge).length).toBeLessThan(filled.length / 100);
    const lightIn = (row: number) =>
      meanOf(cells.filter((i) => Math.floor(i / GRID) % GRID === row).map((i) => grid.matter[4 * i + 2] ?? 0));
    expect(lightIn(GRID - 1)).toBe(1);
    expect(lightIn(4)).toBeLessThan(0.95);
    expect(grid.matter.every(Number.isFinite)).toBe(true);
    grid.fill([]);
    expect(Math.max(...cells.map((i) => grid.matter[4 * i] ?? 0))).toBe(0);
  });
});

describe('bruit de la fumée', () => {
  it('se raccorde d’un bord à l’autre et ne change pas d’une fois à l’autre', () => {
    const [noise, again] = [createNoise(), createNoise()];
    const first = noise(0);
    expect(again(0)).toEqual(first);
    const red = (x: number, y: number) => first[4 * (y * NOISE_SIDE + x)] ?? 0;
    for (let y = 0; y < NOISE_SIDE; y++) expect(Math.abs(red(0, y) - red(NOISE_SIDE - 1, y))).toBeLessThan(60);
  });
});
