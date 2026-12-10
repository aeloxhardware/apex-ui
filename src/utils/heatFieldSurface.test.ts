import { describe, expect, it } from 'vitest';
import { HeatFieldIndex, heatStartScene, heatSurfaceAttributes } from './heatFieldSurface';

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

describe('heatSurfaceAttributes', () => {
  it('un ordre et une direction unitaire par sommet ; hors champ : imprimé en dernier, sans direction', () => {
    const field = new HeatFieldIndex(column(), 0);
    const { order, grad } = heatSurfaceAttributes(new Float32Array([0, 0, 0, 0, 9, 0, 900, 900, 900]), field);
    expect(order[0]).toBeLessThan(order[1] ?? 0);
    expect(Array.from(grad.slice(0, 3))).toEqual([0, 1, 0]);
    expect(order[2]).toBe(1);
    expect(Array.from(grad.slice(6, 9))).toEqual([0, 0, 0]);
  });
});

describe('heatStartScene', () => {
  it('passe le départ en scène (Y haut) avec le décalage', () => {
    expect(heatStartScene([1, 2, 3], 10)).toEqual([1, 13, 2]);
  });
});
