import { describe, expect, it } from 'vitest';
import { buildTetPreviewBuffers, engineMinZ } from './tetPreviewGeometry';

// Un tétraèdre unité (repère moteur, Z vers le haut) et le même, 10 mm plus haut.
const unit = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1];
const two = new Float32Array([...unit, ...unit.map((v, i) => (i % 3 === 2 ? v + 10 : v))]);

describe('engineMinZ', () => {
  it('rend le plus bas Z', () => {
    expect(engineMinZ(two)).toBe(0);
    expect(engineMinZ(new Float32Array())).toBe(Infinity);
  });
});

describe('buildTetPreviewBuffers', () => {
  const b = buildTetPreviewBuffers(two, 5);

  it('12 sommets par tétraèdre', () => {
    expect(b.positions.length).toBe(2 * 36);
    expect(b.seeds.length).toBe(2 * 12);
    expect(b.barys.length).toBe(2 * 36);
  });

  it('passe du repère moteur (Z haut) au repère scène (Y haut) avec le décalage', () => {
    expect(b.min).toEqual([0, 5, 0]);
    expect(b.max).toEqual([1, 16, 1]);
  });

  it('normales unitaires tournées vers l’extérieur', () => {
    for (let o = 0; o < 36; o += 3) {
      const n = [b.normals[o] ?? 0, b.normals[o + 1] ?? 0, b.normals[o + 2] ?? 0];
      expect(Math.hypot(n[0] ?? 0, n[1] ?? 0, n[2] ?? 0)).toBeCloseTo(1);
      const toVertex = [0, 1, 2].map((a) => (b.positions[o + a] ?? 0) - (b.centroids[o + a] ?? 0));
      expect(toVertex.reduce((s, v, a) => s + v * (n[a] ?? 0), 0)).toBeGreaterThan(0);
    }
  });

  it('coordonnées barycentriques unitaires par coin de face, graine constante par tétraèdre', () => {
    expect(Array.from(b.barys.slice(0, 9))).toEqual([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    const first = b.seeds[0] ?? -1;
    expect(Array.from(b.seeds.slice(0, 12)).every((v) => v === first)).toBe(true);
    expect(first).toBeGreaterThanOrEqual(0);
    expect(first).toBeLessThan(1);
  });
});
