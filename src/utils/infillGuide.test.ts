import { describe, expect, it } from 'vitest';
import { getEngineSetting } from './engineSettings';
import { infillLayer, SIZE } from './infillGeometry';
import { WAITING_PATTERNS } from './infillPatterns';
import { infillHelp, infillSheet } from './infillSheets';

const keys = [...(getEngineSetting('toolpath2d.infill_pattern')?.enum ?? []), ...WAITING_PATTERNS.map((p) => p.key)];

describe('fiches des motifs de remplissage', () => {
  it('existent pour chaque tuile, avec motif et usage au bas de l’écran', () => {
    expect(keys).toHaveLength(36);
    for (const key of keys) {
      expect(infillSheet(key), key).toBeDefined();
      expect(infillHelp(key), key).toMatch(/^Motif : .+ Usage : .+/);
    }
  });

  it('ont un schéma qui reste dans le carré, à toutes les couches et aux deux densités', () => {
    for (const key of keys) {
      for (const [layer, spacing] of [
        [0, 8],
        [3, 16],
        [7, 8],
      ] as const) {
        const points = infillLayer(key, layer, spacing).flat();
        expect(points.length, key).toBeGreaterThan(1);
        const outside = points.filter(([x, y]) => Math.min(x, y) < -0.5 || Math.max(x, y) > SIZE + 0.5);
        expect(outside, key).toEqual([]);
      }
    }
  });

  it('dessine le zigzag croisé du moteur : une couche sur deux tournée de 90°', () => {
    const [first] = infillLayer('crossed_zigzag', 0, 10);
    const [second] = infillLayer('crossed_zigzag', 1, 10);
    expect(first?.[0]?.[1]).toBeCloseTo(first?.[1]?.[1] ?? -1);
    expect(second?.[0]?.[0]).toBeCloseTo(second?.[1]?.[0] ?? -1);
  });
});
