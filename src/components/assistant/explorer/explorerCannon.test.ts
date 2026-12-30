import { describe, expect, it } from 'vitest';
import { cannonDots, cannonSize, muzzleReach, sprout } from './explorerCannon';
import { ORB_RADIUS } from './explorerShape';

describe('canon de l’Assistant', () => {
  it('est ridiculement plus gros que lui, et sort devant lui', () => {
    const dots = cannonDots();
    const rows = Array.from({ length: dots.length / 7 }, (_, i) => [
      Math.hypot(dots[7 * i] ?? 0, dots[7 * i + 2] ?? 0),
      dots[7 * i + 1] ?? 0,
    ]);
    expect(Math.max(...rows.map(([r]) => r ?? 0))).toBeGreaterThan(2);
    expect(Math.max(...rows.map(([, y]) => y ?? 0))).toBeLessThan(0);
    expect(rows.length).toBeLessThan(18000);
    expect(muzzleReach(1)).toBeGreaterThan(7 * ORB_RADIUS);
  });
  it('se fait plus petit quand la bobine est déjà tout près', () => {
    expect(cannonSize(600)).toBe(1.35);
    expect(cannonSize(200)).toBeCloseTo(0.75);
    expect(muzzleReach(cannonSize(350))).toBeLessThan(350);
  });
  it('a deux rails face à face, un entrefer vide entre eux, et un noyau au fond', () => {
    const dots = cannonDots();
    const front = Array.from({ length: dots.length / 7 }, (_, i) => ({
      x: dots[7 * i] ?? 0,
      d: -(dots[7 * i + 1] ?? 0),
      kind: dots[7 * i + 6],
    }));
    const muzzle = front.filter(({ d }) => d > 5.5).map(({ x }) => x);
    expect(Math.max(...muzzle)).toBeGreaterThan(1.9);
    expect(Math.min(...muzzle)).toBeLessThan(-1.9);
    expect(muzzle.every((x) => Math.abs(x) > 0.45)).toBe(true);
    expect(front.filter(({ kind }) => kind === 1).every(({ d }) => d < 4.1)).toBe(true);
  });
  it('part de rien, s’allonge avant d’enfler, et finit à sa taille', () => {
    expect(sprout(0)).toEqual({ wide: 0, long: 0 });
    expect(sprout(0.3).long).toBeGreaterThan(sprout(0.3).wide);
    expect(sprout(1)).toEqual({ wide: 1, long: 1 });
  });
});
