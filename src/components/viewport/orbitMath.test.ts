import { describe, expect, it } from 'vitest';
import { followOrbit, frontAngle, orbitAngles } from './orbitMath';

describe('orbitAngles', () => {
  it("autour de l'axe vertical, seul alpha change", () => {
    const r = orbitAngles(0.5, 1.1, { x: 0, y: 1, z: 0 }, 0.7);
    expect(r.beta).toBeCloseTo(1.1, 6);
    expect(Math.cos(r.alpha - 0.5)).toBeCloseTo(Math.cos(0.7), 6);
    expect(r.clamped).toBe(false);
  });

  it('un angle nul laisse la vue intacte', () => {
    const r = orbitAngles(0.5, 1.1, { x: 1, y: 0, z: 0 }, 0);
    expect(r.alpha).toBeCloseTo(0.5, 6);
    expect(r.beta).toBeCloseTo(1.1, 6);
  });

  it("autour d'un axe horizontal, bêta change sans jamais franchir le pôle", () => {
    const r = orbitAngles(Math.PI / 2, 0.05, { x: 1, y: 0, z: 0 }, -0.045);
    expect(r.beta).toBeGreaterThan(0);
    expect(r.beta).toBeLessThan(Math.PI);
    expect(r.clamped).toBe(true);
  });
});

describe('frontAngle', () => {
  it("donne l'angle du point de l'anneau tourné vers la caméra", () => {
    expect(frontAngle(1, 0, 2)).toBeCloseTo(0);
    expect(frontAngle(0, 3, 2)).toBeCloseTo(Math.PI / 2);
  });
  it("garde l'angle précédent quand la caméra regarde le long de l'axe", () => {
    expect(frontAngle(0, 0, 1.2)).toBe(1.2);
  });
});

describe('followOrbit', () => {
  const ORIGIN = { x: 0, y: 0, z: 0 };
  const from = { alpha: 0.4, beta: 1.1 };
  const target = { x: 30, y: 115, z: -20 };

  it('autour de la verticale, la cible tourne autour du pivot avec la caméra', () => {
    const r = followOrbit(target, ORIGIN, from, { alpha: from.alpha + Math.PI / 2, beta: from.beta });
    expect(r.x).toBeCloseTo(20, 6);
    expect(r.y).toBeCloseTo(115, 6);
    expect(r.z).toBeCloseTo(30, 6);
  });

  it('garde le pivot à la même profondeur et à la même distance de la cible', () => {
    const to = { alpha: 1.3, beta: 0.6 };
    const r = followOrbit(target, ORIGIN, from, to);
    const depth = (p: typeof target, a: typeof from) =>
      p.x * Math.cos(a.alpha) * Math.sin(a.beta) + p.y * Math.cos(a.beta) + p.z * Math.sin(a.alpha) * Math.sin(a.beta);
    expect(depth(r, to)).toBeCloseTo(depth(target, from), 6);
    expect(Math.hypot(r.x, r.y, r.z)).toBeCloseTo(Math.hypot(target.x, target.y, target.z), 6);
  });
});
