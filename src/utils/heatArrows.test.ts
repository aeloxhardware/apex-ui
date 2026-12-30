import { describe, expect, it } from 'vitest';
import { heatSurface, refineSurface, type SurfaceMesh } from './heatArrows';
import { HeatFieldIndex } from './heatFieldSurface';

/** Carré de 40 mm dans le plan z = 0 (deux triangles, tout le détail d'une face plane de STL). */
const square: SurfaceMesh = {
  positions: new Float32Array([0, 0, 0, 40, 0, 0, 40, 40, 0, 0, 40, 0]),
  normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]),
  indices: new Uint32Array([0, 1, 2, 0, 2, 3]),
};

const angleAt = (x: number) => (x / 40) * (Math.PI / 2);

/** Champ qui tourne : vers +Y scène en x = 0, vers +X en x = 40 (repère moteur : y et z échangés). */
function turningField(): HeatFieldIndex {
  const out: number[] = [];
  for (let x = 0; x <= 40; x++) for (let y = 0; y <= 40; y++) out.push(x, 0, y, y, Math.sin(angleAt(x)), 0, Math.cos(angleAt(x)));
  return new HeatFieldIndex(new Float32Array(out), 0);
}

const corners = (a: Float32Array, indices: Uint32Array, t: number) =>
  [0, 1, 2].map((k) => Array.from(a.subarray((indices[t + k] ?? 0) * 3, (indices[t + k] ?? 0) * 3 + 3)));

describe('refineSurface', () => {
  const fine = refineSurface(square, 3);

  it('ne laisse aucune arête plus longue que demandé et garde l’aire', () => {
    let area = 0;
    for (let t = 0; t < fine.indices.length; t += 3) {
      const [a = [], b = [], c = []] = corners(fine.positions, fine.indices, t);
      const side = (p: number[], q: number[]) => Math.hypot(...p.map((v, i) => v - (q[i] ?? 0)));
      expect(Math.max(side(a, b), side(b, c), side(c, a))).toBeLessThanOrEqual(3);
      area +=
        Math.abs(((b[0] ?? 0) - (a[0] ?? 0)) * ((c[1] ?? 0) - (a[1] ?? 0)) - ((c[0] ?? 0) - (a[0] ?? 0)) * ((b[1] ?? 0) - (a[1] ?? 0))) / 2;
    }
    expect(area).toBeCloseTo(1600, 3);
  });

  it('garde les triangles raccordés : chaque arête intérieure est partagée par deux triangles', () => {
    const uses = new Map<string, number>();
    for (let t = 0; t < fine.indices.length; t += 3) {
      for (let k = 0; k < 3; k++) {
        const pair = [fine.indices[t + k] ?? 0, fine.indices[t + ((k + 1) % 3)] ?? 0].sort((a, b) => a - b).join('_');
        uses.set(pair, (uses.get(pair) ?? 0) + 1);
      }
    }
    const single = [...uses].filter(([, n]) => n === 1).map(([pair]) => pair.split('_').map(Number));
    const onBorder = (v = 0) => [0, 40].includes(fine.positions[v * 3] ?? -1) || [0, 40].includes(fine.positions[v * 3 + 1] ?? -1);
    expect(Math.max(...uses.values())).toBe(2);
    expect(single.every(([a, b]) => onBorder(a) && onBorder(b))).toBe(true);
  });
});

describe('heatSurface', () => {
  const surface = heatSurface(square, turningField(), 4);

  it('chaque flèche porte la direction du champ en son point d’ancrage, même au milieu d’une grande face', () => {
    let worst = 1;
    for (const side of [0, 1] as const) {
      for (let v = 0; v < surface.order.length; v++) {
        const [x = 0] = surface.anchors[side].subarray(v * 3, v * 3 + 3);
        const [fx = 0, fy = 0] = surface.flows[side].subarray(v * 3, v * 3 + 3);
        if (fx === 0 && fy === 0) continue;
        worst = Math.min(worst, fx * Math.sin(angleAt(x)) + fy * Math.cos(angleAt(x)));
      }
    }
    expect(worst).toBeGreaterThan(Math.cos((3 * Math.PI) / 180));
  });

  it('ancrage et direction constants sur chaque triangle (le shader ne les interpole pas)', () => {
    for (const data of [...surface.anchors, ...surface.flows]) {
      for (let t = 0; t < surface.indices.length; t += 3) {
        const [a, b, c] = corners(data, surface.indices, t);
        expect(b).toEqual(a);
        expect(c).toEqual(a);
      }
    }
  });

  it('flèches régulièrement espacées', () => {
    const seen = new Set<string>();
    for (let v = 0; v < surface.order.length; v++) seen.add(Array.from(surface.anchors[0].subarray(v * 3, v * 3 + 3)).join());
    const points = [...seen].map((p) => p.split(',').map(Number));
    const gaps = points.flatMap((p, i) => points.slice(i + 1).map((q) => Math.hypot(...p.map((x, a) => x - (q[a] ?? 0)))));
    expect(points.length).toBeGreaterThan(50);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(4 - 1e-3);
  });

  it('une paroi mince ne prend pas les flèches de son autre face', () => {
    const back = { positions: [0, 0, -1, 0, 40, -1, 40, 40, -1, 40, 0, -1], normals: [0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1] };
    const wall: SurfaceMesh = {
      positions: Float32Array.from([...square.positions, ...back.positions]),
      normals: Float32Array.from([...square.normals, ...back.normals]),
      indices: Uint32Array.from([...square.indices, 4, 5, 6, 4, 6, 7]),
    };
    const out = heatSurface(wall, turningField(), 4);
    const gaps = Array.from(out.order, (_, v) => Math.abs((out.anchors[0][v * 3 + 2] ?? NaN) - (out.positions[v * 3 + 2] ?? NaN)));
    expect(Math.max(...gaps)).toBeLessThan(1e-4);
  });
});
