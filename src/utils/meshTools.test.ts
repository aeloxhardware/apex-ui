import { describe, expect, it } from 'vitest';
import { convexHull } from './convexHull';
import { centerOfMass, facingOutward, splitConnected } from './meshSoup';
import { bestUpDirection } from './orcaOrient';

type P = [number, number, number];

/** Pavé fermé, triangles tournés vers l'extérieur. */
function box([x0, y0, z0]: P, [x1, y1, z1]: P): number[] {
  const p = (i: number): P => [i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0];
  const quads = [
    [0, 2, 3, 1],
    [4, 5, 7, 6],
    [0, 1, 5, 4],
    [2, 6, 7, 3],
    [0, 4, 6, 2],
    [1, 3, 7, 5],
  ] as const;
  return quads.flatMap(([a, b, c, d]) => [a, b, c, a, c, d].flatMap(p));
}

const flipped = (tris: number[]) => {
  const out: number[] = [];
  for (let i = 0; i < tris.length; i += 9) out.push(...tris.slice(i, i + 3), ...tris.slice(i + 6, i + 9), ...tris.slice(i + 3, i + 6));
  return out;
};

describe('maillages', () => {
  it('sépare deux pavés sans contact, garde entier un pavé seul', () => {
    const a = box([0, 0, 0], [1, 1, 1]);
    const b = box([5, 0, 0], [6, 2, 1]);
    const parts = splitConnected([...a, ...b]);
    expect(parts.map((part) => part.length)).toEqual([a.length, b.length]);
    expect(splitConnected(a)).toHaveLength(1);
  });

  it('trouve le centre de masse et le volume, quel que soit le sens des triangles', () => {
    const tris = box([0, 0, 0], [2, 4, 6]);
    for (const [soup, inverted] of [
      [tris, false],
      [flipped(tris), true],
    ] as const) {
      const mass = centerOfMass(soup);
      expect(Math.abs(mass?.volume ?? 0)).toBeCloseTo(48);
      expect(mass?.center.map((v) => Math.round(v * 1e6) / 1e6)).toEqual([1, 2, 3]);
      expect(mass?.inverted).toBe(inverted);
    }
    expect(centerOfMass([0, 0, 0, 1, 0, 0, 0, 1, 0])).toBeNull();
  });

  it('retourne vers l’extérieur un maillage inversé', () => {
    const tris = box([0, 0, 0], [1, 1, 1]);
    expect(facingOutward(flipped(tris))).toEqual(tris);
    expect(facingOutward(tris)).toEqual(tris);
  });

  it('l’enveloppe convexe oublie les points intérieurs', () => {
    const hull = convexHull([...box([0, 0, 0], [10, 10, 10]), ...box([4, 4, 4], [5, 5, 5])]);
    expect(hull.every((v) => Math.abs(v) < 1e-3 || Math.abs(v - 10) < 1e-3)).toBe(true);
    expect(Math.abs(centerOfMass(hull)?.volume ?? 0)).toBeCloseTo(1000, 0);
  });
});

describe('orientation automatique', () => {
  it('couche une plaque debout sur sa grande face', () => {
    const [x, y, z] = bestUpDirection(box([0, 0, 0], [40, 40, 2]));
    expect(Math.abs(z)).toBeCloseTo(1, 3);
    expect(Math.hypot(x, y)).toBeLessThan(0.05);
  });

  it('pose un T sur sa barre plutôt que sur son pied', () => {
    // Pied sans sa face du dessus, collée à la barre : à l'intérieur, elle compterait comme un surplomb.
    const foot = box([-3, 0, -10], [3, 20, 10]);
    foot.splice(3 * 18, 18);
    const [, y] = bestUpDirection([...box([-20, 20, -10], [20, 25, 10]), ...foot]);
    expect(y).toBeLessThan(-0.95);
  });
});
