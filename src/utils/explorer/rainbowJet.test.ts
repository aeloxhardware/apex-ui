import { describe, expect, it } from 'vitest';
import type { Nozzle } from './engineAgony';
import { createRainbow } from './rainbowJet';

const DT = 1 / 60;
const NOZZLES: [Nozzle, Nozzle] = [
  { x: 100, y: 200, dx: 0, dy: 1 },
  { x: 200, y: 200, dx: 0, dy: 1 },
];

describe('jet arc-en-ciel', () => {
  it('est un seul ruban continu, qui part de la tuyère et s’élargit', () => {
    const jet = createRainbow();
    for (let t = 0; t < 1.5; t += DT) jet.step(DT, [true, false], NOZZLES);
    const ribbons = jet.ribbons();
    expect(ribbons).toHaveLength(1);
    const points = ribbons[0]?.points ?? [];
    expect(points[0]).toMatchObject({ x: 100, y: 200, age: 0 });
    points.slice(1).forEach(({ y, half }, i) => {
      expect(y).toBeGreaterThan(points[i]?.y ?? Infinity);
      expect(y - (points[i]?.y ?? 0)).toBeLessThan(12);
      expect(half).toBeGreaterThan(points[i]?.half ?? Infinity);
    });
    expect((points.at(-1)?.y ?? 0) - 200).toBeGreaterThan(150);
  });

  it('coupé, il finit de brûler dans l’air puis disparaît', () => {
    const jet = createRainbow();
    for (let t = 0; t < 1; t += DT) jet.step(DT, [true, true], NOZZLES);
    for (let t = 0; t < 0.3; t += DT) jet.step(DT, [false, false], NOZZLES);
    expect(jet.ribbons()).toHaveLength(2);
    expect(jet.ribbons()[0]?.cut).toBeGreaterThan(0.25);
    for (let t = 0; t < 1; t += DT) jet.step(DT, [false, false], NOZZLES);
    expect(jet.ribbons()).toHaveLength(0);
  });
});
