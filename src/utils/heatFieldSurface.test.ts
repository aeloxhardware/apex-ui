import { describe, expect, it } from 'vitest';
import { HeatFieldIndex, heatStartScene } from './heatFieldSurface';

// Colonne verticale (repère moteur) : champ = hauteur z (0 à 9), gradient vers le haut (+Z moteur = +Y scène).
function column(): Float32Array {
  const out: number[] = [];
  for (let z = 0; z < 10; z++) out.push(0, 0, z, z, 0, 0, 1);
  return new Float32Array(out);
}

describe('HeatFieldIndex', () => {
  const field = new HeatFieldIndex(column(), 2);

  it("donne l'ordre d'impression normalisé et le gradient en scène", () => {
    const bottom = field.at([0, 2, 0]);
    const top = field.at([0, 11, 0]);
    expect(bottom?.order ?? 1).toBeLessThan(0.1);
    expect(top?.order ?? 0).toBeGreaterThan(0.9);
    expect(bottom?.grad).toEqual([0, 1, 0]);
  });

  it('rend null loin de tout échantillon', () => {
    expect(field.at([500, 500, 500])).toBeNull();
  });

  it('ignore les échantillons non finis', () => {
    const bad = new HeatFieldIndex(new Float32Array([0, 0, 0, 0, 0, 0, 1, NaN, 0, 0, 0, 0, 0, 1]), 0);
    expect(bad.at([0, 0, 0])?.order).toBe(0);
  });
});

describe('grille de recherche', () => {
  it('reste petite pour un champ plat (volume nul : 1,6 milliard de cellules, 6 Go, avant le 2026-12-29)', () => {
    const flat: number[] = [];
    for (let x = 0; x <= 40; x++) for (let y = 0; y <= 40; y++) flat.push(x, y, 0, x, 1, 0, 0);
    const field = new HeatFieldIndex(new Float32Array(flat), 0);
    const { dims } = (field as unknown as { grid: { dims: number[] } }).grid;
    expect(dims.reduce((a, b) => a * b, 1)).toBeLessThanOrEqual(8 * 41 * 41);
    expect(field.at([10, 0, 30])?.order).toBeCloseTo(0.25, 1);
  });
});

describe('HeatFieldIndex.orders', () => {
  it('un ordre par point ; hors champ : imprimé en dernier', () => {
    const order = new HeatFieldIndex(column(), 0).orders(new Float32Array([0, 0, 0, 0, 9, 0, 900, 900, 900]));
    expect(order[0]).toBeLessThan(order[1] ?? 0);
    expect(order[2]).toBe(1);
  });
});

describe('heatStartScene', () => {
  it('passe le départ en scène (Y haut) avec le décalage', () => {
    expect(heatStartScene([1, 2, 3], 10)).toEqual([1, 13, 2]);
  });
});
