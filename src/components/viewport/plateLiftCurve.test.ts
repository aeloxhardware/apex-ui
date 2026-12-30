import { describe, expect, it } from 'vitest';
import { LIFT_MM, liftHeight } from './plateLiftCurve';

describe('liftHeight', () => {
  it('part du départ et finit à l’arrivée', () => {
    expect(liftHeight(-LIFT_MM, 0, 0)).toBeCloseTo(-LIFT_MM);
    expect(liftHeight(-LIFT_MM, 0, 1)).toBe(0);
    expect(liftHeight(0, -LIFT_MM, 0)).toBeCloseTo(0);
    expect(liftHeight(0, -LIFT_MM, 1)).toBe(-LIFT_MM);
  });

  it('passe par des hauteurs intermédiaires, sans saut', () => {
    for (const [from, to] of [
      [-LIFT_MM, 0],
      [0, -LIFT_MM],
    ] as const) {
      let last: number = from;
      for (let i = 1; i <= 60; i++) {
        const height = liftHeight(from, to, i / 60);
        expect(Math.abs(height - last)).toBeLessThan(LIFT_MM / 8);
        last = height;
      }
    }
  });

  it('le plateau qui retombe ne traverse pas le bas', () => {
    for (let i = 0; i <= 100; i++) expect(liftHeight(0, -LIFT_MM, i / 100)).toBeGreaterThanOrEqual(-LIFT_MM);
  });
});
