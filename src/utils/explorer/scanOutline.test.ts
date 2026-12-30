import { describe, expect, it } from 'vitest';
import { DIRECTIONS, facing, outlineOf, sliceAt } from './scanOutline';

/** Pyramide de base 20 x 20 posée à y = 5, haute de 10. */
const pyramid = {
  positions: [-10, 5, -10, 10, 5, -10, 10, 5, 10, -10, 5, 10, 0, 15, 0],
  indices: [0, 1, 2, 0, 2, 3, 0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4],
};
const widest = (slice: { x: number }[]) => Math.max(...slice.map((p) => p.x));
const slice = (k: number) => {
  const outline = outlineOf(pyramid, 5, 15);
  return outline ? sliceAt(outline, k) : [];
};

describe('contour du modèle scanné', () => {
  it('suit la forme : large en bas, étroit en haut', () => {
    expect(widest(slice(0))).toBeGreaterThan(9.5);
    expect(widest(slice(0.5))).toBeCloseTo(5, 1);
    expect(widest(slice(1))).toBeLessThan(0.5);
  });
  it('passe d’une tranche à l’autre sans saut', () => {
    for (let k = 0.01; k < 1; k += 0.01) expect(Math.abs(widest(slice(k)) - widest(slice(k - 0.01)))).toBeLessThan(0.12);
  });
  it('ne garde que le côté tourné vers l’observateur, d’un bord à l’autre', () => {
    const front = facing(slice(0.2), { x: 0, z: 200 });
    expect(front.length).toBeGreaterThan(DIRECTIONS / 4);
    expect(front.length).toBeLessThan(DIRECTIONS);
    front.forEach((p) => expect(p.z).toBeGreaterThan(0));
    expect(Math.sign(front[0]?.x ?? 0)).toBe(-Math.sign(front.at(-1)?.x ?? 0));
    front.slice(1).forEach((p, i) => expect(p.x).toBeLessThanOrEqual((front[i]?.x ?? 0) + 1e-6));
  });
  it('ne trouve rien dans un modèle vide ou plat', () => {
    expect(outlineOf({ positions: [], indices: [] }, 0, 10)).toBeNull();
    expect(outlineOf(pyramid, 5, 5)).toBeNull();
  });
  it('vu d’aplomb, garde tout le tour', () => {
    expect(facing(slice(0.2), { x: 0, z: 0 })).toHaveLength(DIRECTIONS);
  });
});
