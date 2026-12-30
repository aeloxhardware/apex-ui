import { describe, expect, it } from 'vitest';
import { examineModel, type ModelShape, type PlateRoom } from './modelReport';

const room: PlateRoom = { minX: -100, maxX: 100, minZ: -100, maxZ: 100, y: 1, height: 200 };

type P = readonly [number, number, number];

/** Prisme : un contour (x, y) tiré le long de Z. */
function prism(outline: readonly (readonly [number, number])[], depth: number, at: P = [0, 0, 0]): ModelShape {
  const n = outline.length;
  const points: P[] = [-depth / 2, depth / 2].flatMap((z) => outline.map(([x, y]): P => [x + at[0], y + at[1], z + at[2]]));
  const indices: number[] = [];
  for (let i = 1; i < n - 1; i++) indices.push(0, i + 1, i, n, n + i, n + i + 1);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    indices.push(i, j, n + j, i, n + j, n + i);
  }
  return { positions: new Float32Array(points.flat()), indices };
}
const box = (w: number, h: number, d: number, at: P = [0, 1, 0]) =>
  prism(
    [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h],
      [-w / 2, h],
    ],
    d,
    at,
  );
/** Équerre posée sur la pointe : une plaque inclinée à 45°. */
const tilted = () => {
  const s = Math.SQRT1_2;
  return prism(
    [
      [0, 0],
      [40 * s, 40 * s],
      [36 * s, 44 * s],
      [-4 * s, 4 * s],
    ],
    30,
    [0, 1, 0],
  );
};
const look = (shape: ModelShape, inches = false) => examineModel(shape, room, inches);

describe('examen d’un modèle', () => {
  it('ne trouve rien à redire à un cube posé', () => {
    const report = look(box(20, 20, 20));
    expect(report.issue).toBeNull();
    expect(report.fixes).toEqual([]);
    report.size.forEach((v) => expect(v).toBeCloseTo(20));
    expect(report.overhang).toBe(0);
  });
  it('voit ce qui dépasse, flotte, s’enfonce ou ne tient pas', () => {
    expect(look(box(20, 20, 20, [95, 1, 0]))).toMatchObject({ issue: 'outside', fixes: ['arrange'] });
    expect(look(box(20, 20, 20, [0, 5, 0]))).toMatchObject({ issue: 'floating', fixes: ['drop'] });
    expect(look(box(20, 20, 20, [0, -4, 0]))).toMatchObject({ issue: 'sunk', fixes: ['drop'] });
    const big = look(box(250, 20, 20));
    expect(big).toMatchObject({ issue: 'too-big', fixes: ['shrink'] });
    expect(big.fit).toBeCloseTo(0.8);
  });
  it('propose les pouces à un modèle minuscule, une seule fois', () => {
    expect(look(box(2, 2, 2))).toMatchObject({ issue: 'tiny', fixes: ['inches'] });
    expect(look(box(2, 2, 2), true)).toMatchObject({ issue: 'tiny', fixes: [] });
  });
  it('propose une face plus stable à une plaque en équilibre sur son arête', () => {
    const report = look(tilted());
    expect(report.issue).toBe('wobbly');
    expect(report.fixes).toEqual(['lay-flat']);
    // La grande face du dessous, inclinée à 45°.
    expect(Math.abs(report.flat?.[0] ?? 0)).toBeCloseTo(Math.SQRT1_2, 2);
    expect(Math.abs(report.flat?.[1] ?? 0)).toBeCloseTo(Math.SQRT1_2, 2);
  });
  it('mesure le surplomb d’un T, et propose de le retourner', () => {
    const tee = prism(
      [
        [-5, 0],
        [5, 0],
        [5, 30],
        [30, 30],
        [30, 36],
        [-30, 36],
        [-30, 30],
        [-5, 30],
      ],
      20,
      [0, 1, 0],
    );
    // Contour concave : l'éventail des bouts n'est pas propre, mais les faces du dessous, elles, le sont.
    const report = look(tee);
    expect(report.issue).toBe('overhang');
    expect(report.overhang).toBeGreaterThan(0.08);
    expect(report.fixes).toEqual(['lay-flat']);
  });
  it('donne le même résultat quand les triangles sont à l’envers', () => {
    const shape = tilted();
    const flipped = Array.from(shape.indices);
    for (let i = 0; i < flipped.length; i += 3) [flipped[i], flipped[i + 1]] = [flipped[i + 1] ?? 0, flipped[i] ?? 0];
    const [a, b] = [look(shape), look({ ...shape, indices: flipped })];
    expect(b.issue).toBe(a.issue);
    expect(b.overhang).toBeCloseTo(a.overhang);
    (a.flat ?? []).forEach((v, i) => expect(b.flat?.[i]).toBeCloseTo(v));
  });
});
