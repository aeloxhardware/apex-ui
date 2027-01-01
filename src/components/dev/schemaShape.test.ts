import { describe, expect, it } from 'vitest';
import { flamePath, leadTo, leadToBoth, ORB, orbPath, thrusterAt, thrusterPath, thrusterPlace, VIEW } from './schemaShape';

const numbers = (path: string) => (path.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe('schéma de l’Assistant', () => {
  it('place un propulseur de chaque côté de la sphère, sans la toucher', () => {
    expect(ORB.x - thrusterAt(-1).x).toBeCloseTo(thrusterAt(1).x - ORB.x);
    expect(thrusterAt(1).x - ORB.x).toBeGreaterThan(ORB.r);
    expect(thrusterPlace(-1)).not.toBe(thrusterPlace(1));
  });

  it('ne dessine que des nombres, dans le cadre', () => {
    for (const path of [orbPath(), thrusterPath(), flamePath(), leadTo(-1, 80).path, leadTo(1, 360).path, leadToBoth().path]) {
      expect(path).not.toMatch(/NaN|undefined/);
      expect(Math.max(...numbers(path))).toBeLessThanOrEqual(VIEW.width);
    }
    for (const { y } of [...leadToBoth().ends, ...leadTo(1, 360).ends]) expect(y).toBeLessThan(VIEW.height - 20);
  });

  it('chaque trait mène au bon propulseur : à gauche, à droite, ou aux deux', () => {
    const [left] = leadTo(-1, 80).ends;
    const [right] = leadTo(1, 360).ends;
    expect(left?.x).toBeLessThan(ORB.x - ORB.r);
    expect(right?.x).toBeGreaterThan(ORB.x + ORB.r);
    expect(leadToBoth().ends.map(({ x }) => Math.sign(x - ORB.x))).toEqual([-1, 1]);
  });
});
