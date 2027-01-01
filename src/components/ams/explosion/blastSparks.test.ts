import { describe, expect, it } from 'vitest';
import { BLAST_S, simulateBlast, type BlastPlace } from './blastSimulation';
import { MAX_MARKS, sparkAt, SPARK_STRIDE, sparkMarks } from './blastSparks';

function randomFrom(seed: number) {
  let last = seed;
  return () => (last = (last * 16807) % 2147483647) / 2147483647;
}

const AIR: BlastPlace = { axis: [0, 1], ground: 1, wall: false };
const LEFT: BlastPlace = { axis: [1, 0], ground: 0.6, wall: true };
const sparksOf = (place: BlastPlace, seed = 5) => simulateBlast(place, randomFrom(seed)).sparks;
const marksAt = (place: BlastPlace, t: number) => {
  const all = [false, true].flatMap((front) => sparkMarks(sparksOf(place), t, front));
  return Array.from({ length: all.length / SPARK_STRIDE }, (_, i) => all.slice(i * SPARK_STRIDE, (i + 1) * SPARK_STRIDE));
};
const spread = (values: number[]) => Math.max(...values) / Math.min(...values);

describe('particules de l’explosion', () => {
  it('en l’air, fusent dans toutes les directions', () => {
    for (const seed of [1, 5, 9]) {
      const sectors = new Array<number>(8).fill(0);
      for (const spark of sparksOf(AIR, seed)) {
        const [x, y] = sparkAt(spark, 0.1);
        const sector = Math.floor(((Math.atan2(y, x) + Math.PI) / (2 * Math.PI)) * 8) % 8;
        sectors[sector] = (sectors[sector] ?? 0) + 1;
      }
      expect(Math.min(...sectors)).toBeGreaterThanOrEqual(2);
    }
  });

  it('à un bord, fusent toutes vers l’intérieur', () => {
    for (const { direction } of sparksOf(LEFT)) {
      expect(direction[0]).toBeGreaterThan(0.1);
      expect(Math.hypot(...direction)).toBeCloseTo(1);
    }
  });

  it('ont des tailles et des chaleurs différentes', () => {
    const sparks = sparksOf(AIR);
    expect(spread(sparks.map((s) => s.radius))).toBeGreaterThan(3);
    expect(spread(sparks.map((s) => s.heat))).toBeGreaterThan(1.5);
  });

  it('laissent chacune une traînée, qui se dissipe avant la fin', () => {
    const trails = marksAt(AIR, 0.6).filter((mark) => (mark[7] ?? 0) >= 0);
    expect(trails.length).toBeGreaterThan(48 * 4);
    expect(marksAt(AIR, 0)).toEqual([]);
    expect(marksAt(AIR, BLAST_S - 2)).toEqual([]);
  });

  it('ne donnent que des dessins valables, jamais plus que la place prévue', () => {
    for (let t = 0.02; t < 8; t += 0.11) {
      const marks = marksAt(LEFT, t);
      expect(marks.length).toBeLessThanOrEqual(MAX_MARKS);
      expect(marks.flat().every(Number.isFinite)).toBe(true);
      expect(marks.every(([, , radius = 0]) => radius > 0)).toBe(true);
    }
  });
});
