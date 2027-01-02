import { describe, expect, it } from 'vitest';
import { faceCenter, measureBetween, snapToCorner } from './measure';
import { centerOfMass, flipTriangles, splitConnected } from './meshSoup';
import { contourShape, heightBlock, thinContour, traceContours, type Grid } from './reliefShape';
import { simplifyTriangles } from './simplifyMesh';
import { combineSolids, extrudeContours } from './solids';
import { boxTriangles } from './testMeshes';

const volume = (tris: number[]) => centerOfMass(tris)?.volume ?? 0;
const inverted = (tris: number[]) => centerOfMass(tris)?.inverted;

/** Grille pleine là où `inside` dit vrai. */
function grid(cols: number, rows: number, inside: (c: number, r: number) => boolean): Grid {
  const values = new Float32Array(cols * rows).map((_, i) => (inside(i % cols, Math.floor(i / cols)) ? 1 : 0));
  return { cols, rows, values };
}

/** Sphère à `n` bandes, triangles vers l'extérieur. */
function sphere(radius: number, n: number): number[] {
  const at = (i: number, j: number) => {
    const [t, p] = [(Math.PI * i) / n, (2 * Math.PI * (j % (2 * n))) / (2 * n)];
    const s = i === 0 || i === n ? 0 : Math.sin(t);
    return [radius * s * Math.cos(p), radius * s * Math.sin(p), radius * Math.cos(t)];
  };
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 2 * n; j++) {
      if (i > 0) out.push(...at(i, j), ...at(i + 1, j), ...at(i, j + 1));
      if (i < n - 1) out.push(...at(i, j + 1), ...at(i + 1, j), ...at(i + 1, j + 1));
    }
  }
  // Première bande : un triangle du pôle à l'anneau ; dernière : de l'anneau au pôle.
  return out;
}

describe('opérations booléennes', () => {
  const a = boxTriangles([0, 0, 0], [10, 10, 10]);
  const b = boxTriangles([5, 0, 0], [15, 10, 10]);

  it('réunit, soustrait et croise deux pavés', async () => {
    expect(volume(await combineSolids('union', [a, b]))).toBeCloseTo(1500, 1);
    expect(volume(await combineSolids('subtract', [a, b]))).toBeCloseTo(500, 1);
    expect(volume(await combineSolids('intersect', [a, b]))).toBeCloseTo(500, 1);
  });

  it('accepte un maillage retourné, et rend un solide tourné vers l’extérieur', async () => {
    const result = await combineSolids('subtract', [flipTriangles(a), b]);
    expect(volume(result)).toBeCloseTo(500, 1);
    expect(inverted(result)).toBe(false);
  });

  it('rend une liste vide sans matière commune, et refuse un maillage troué', async () => {
    expect(await combineSolids('intersect', [a, boxTriangles([20, 0, 0], [30, 10, 10])])).toEqual([]);
    await expect(combineSolids('union', [a.slice(9), b])).rejects.toThrow(/étanche/);
  });

  it('étire un dessin troué, quel que soit le sens de ses contours', async () => {
    const square = (r: number): [number, number][] => [
      [-r, -r],
      [r, -r],
      [r, r],
      [-r, r],
    ];
    expect(volume(await extrudeContours([square(5), square(2)], 3))).toBeCloseTo((100 - 16) * 3, 2);
  });
});

describe('simplification', () => {
  it('réduit une face plane subdivisée sans rien changer à la forme', () => {
    const flat = heightBlock({ kind: 'heights', width: 20, height: 20, cols: 11, rows: 11, levels: new Float32Array(121).fill(1) }, 5, 0);
    const small = simplifyTriangles(flat, 12);
    expect(small.length / 9).toBeLessThanOrEqual(20);
    expect(volume(small)).toBeCloseTo(2000, 3);
  });

  it('laisse un cube intact plutôt que de le déformer', () => {
    const cube = boxTriangles([0, 0, 0], [60, 60, 30]);
    expect(volume(simplifyTriangles(cube, 4))).toBeCloseTo(108000, 3);
  });

  it('ramène une sphère au quart de ses triangles, fermée et presque du même volume', () => {
    const ball = sphere(10, 24);
    const small = simplifyTriangles(ball, ball.length / 36);
    expect(small.length).toBeLessThanOrEqual(ball.length / 4);
    expect(Math.abs(volume(small) / volume(ball) - 1)).toBeLessThan(0.02);
    expect(splitConnected(small)).toHaveLength(1);
    expect(inverted(small)).toBe(inverted(ball));
  });
});

describe('mesure', () => {
  it('donne distance, écarts par axe, angle et écart des faces parallèles', () => {
    const m = measureBetween({ at: [0, 0, 0], normal: [-1, 0, 0] }, { at: [30, 40, 0], normal: [1, 0, 0] });
    expect(m).toMatchObject({ distance: 50, along: { x: 30, y: 0, z: 40 }, gap: 30 });
    const corner = measureBetween({ at: [0, 0, 0], normal: [1, 0, 0] }, { at: [1, 0, 0], normal: [0, 1, 0] });
    expect(corner.faceAngle).toBeCloseTo(90);
    expect(corner.gap).toBeNull();
  });

  it('accroche un sommet proche, pas un sommet lointain', () => {
    expect(snapToCorner([0.4, 0, 0], [[0, 0, 0]], 1)).toEqual([0, 0, 0]);
    expect(snapToCorner([4, 0, 0], [[0, 0, 0]], 1)).toEqual([4, 0, 0]);
  });
});

describe('assemblage', () => {
  it('trouve le centre d’une face plane, où que l’on ait cliqué dessus', () => {
    expect(faceCenter(boxTriangles([0, 0, 0], [10, 20, 30]), [1, 1, 30], [0, 0, 1])).toEqual([5, 10, 30]);
  });
});

describe('dessins en relief', () => {
  it('trace le contour extérieur et le trou d’un anneau carré', () => {
    const ring = grid(20, 20, (c, r) => c >= 2 && c < 18 && r >= 2 && r < 18 && !(c >= 7 && c < 13 && r >= 7 && r < 13));
    expect(traceContours(ring)).toHaveLength(2);
  });

  it('ferme un dessin qui touche le bord de l’image, et sépare deux pixels en diagonale', () => {
    expect(traceContours(grid(4, 4, () => true))).toHaveLength(1);
    expect(traceContours(grid(2, 2, (c, r) => c === r))).toHaveLength(2);
  });

  it('allège un contour sans perdre ses coins', () => {
    const line: [number, number][] = [
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
      [2, 2],
      [1, 2],
      [0, 2],
      [0, 1],
    ];
    expect(thinContour(line, 0.01)).toEqual([
      [0, 0],
      [2, 0],
      [2, 2],
      [0, 2],
    ]);
  });

  it('met le dessin à la hauteur demandée, centré, Y vers le haut', () => {
    const shape = contourShape(
      grid(40, 20, (c, r) => c >= 5 && c < 35 && r >= 5 && r < 15),
      10,
    );
    expect(shape?.width).toBeCloseTo(30, 0);
    const ys = shape?.kind === 'contours' ? shape.contours.flat().map((p) => p[1]) : [];
    expect([Math.min(...ys), Math.max(...ys)].map((v) => Math.round(v * 100) / 100)).toEqual([-5, 5]);
    expect(
      contourShape(
        grid(4, 4, () => false),
        10,
      ),
    ).toBeNull();
  });

  it('fait d’une image un bloc fermé, que l’on peut réunir à une pièce', async () => {
    const levels = Float32Array.from({ length: 9 }, (_, i) => (i === 4 ? 1 : 0));
    const block = heightBlock({ kind: 'heights', width: 10, height: 10, cols: 3, rows: 3, levels }, 3, 1);
    expect(inverted(block)).toBe(false);
    const base = boxTriangles([-10, -10, -5], [10, 10, 0]);
    expect(volume(await combineSolids('union', [base, block]))).toBeGreaterThan(volume(base));
  });
});
