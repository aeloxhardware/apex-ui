import { describe, expect, it } from 'vitest';
import type { V3 } from './convexHull';
import { layFaces, roundOutline } from './orcaLayOnFace';
import { hullTriangles } from './solids';

/** Les 12 triangles d'un pavé posé à l'origine. */
function box(w: number, h: number, d: number): number[] {
  const p = (i: number): V3 => [i & 1 ? w : 0, i & 2 ? h : 0, i & 4 ? d : 0];
  const quads = [
    [0, 4, 6, 2],
    [1, 3, 7, 5],
    [0, 1, 5, 4],
    [2, 6, 7, 3],
    [0, 2, 3, 1],
    [4, 5, 7, 6],
  ];
  return quads.flatMap(([a, b, c, e]) => [a, b, c, a, c, e].flatMap((i) => [...p(i as number)]));
}

describe('layFaces', () => {
  it('rend les six faces d’un pavé, la plus grande d’abord, normales vers l’extérieur', () => {
    const faces = layFaces(box(30, 10, 20));
    expect(faces.map((f) => Math.round(f.area))).toEqual([600, 600, 300, 300, 200, 200]);
    const down = faces.find((f) => f.normal[1] < -0.99);
    expect(down?.outline.every(([x, y, z]) => Math.abs(y + 0.1) < 1e-9 && x > 0 && x < 30 && z > 0 && z < 20)).toBe(true);
  });

  it('écarte les faces trop petites pour y poser la pièce', () => {
    expect(layFaces(box(30, 30, 0.1)).map((f) => Math.round(f.area))).toEqual([900, 900]);
  });

  it('ne propose que des faces de l’enveloppe convexe', async () => {
    // Deux plots reliés par rien : leur enveloppe a un grand dessus qui n'existe sur aucun des deux.
    const apart = box(5, 5, 5).map((v, i) => (i % 3 === 0 ? v + 20 : v));
    const faces = layFaces(await hullTriangles([...box(5, 5, 5), ...apart]));
    expect(faces).toHaveLength(6);
    expect(faces[0]?.area).toBeCloseTo(125, 3);
  });
});

describe('roundOutline', () => {
  it('arrondit les coins sans sortir du polygone', () => {
    const out = roundOutline([
      { x: 0, z: 0 },
      { x: 10, z: 0 },
      { x: 10, z: 10 },
      { x: 0, z: 10 },
    ]);
    expect(out).toHaveLength(80);
    expect(out.every(({ x, z }) => x >= 0 && x <= 10 && z >= 0 && z <= 10)).toBe(true);
    // Le coin est émoussé : il ne touche plus le sommet d'origine.
    expect(Math.hypot(out[0]?.x ?? 0, out[0]?.z ?? 0)).toBeGreaterThan(0);
  });
});
