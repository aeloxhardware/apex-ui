import { describe, expect, it } from 'vitest';
import { matchNames, modelKey, parseRegions, withName } from './regions';

const text = JSON.stringify({
  mesh: {
    vertices: [
      [0, 0, 0],
      [10, 0, 0],
      [0, 20, 5],
    ],
    faces: [[0, 1, 2]],
  },
  regions: [{ id: 3, anchor: [1, 1, 1], faces: [0] }],
});

describe('regions', () => {
  it('lit le fichier du moteur et refuse le reste', () => {
    const set = parseRegions(text);
    expect(set?.regions).toHaveLength(1);
    expect(set && modelKey(set)).toBe('10x20x5');
    expect(parseRegions('{}')).toBeNull();
    expect(parseRegions('pas du json')).toBeNull();
  });

  it('rattache les noms par anchor, pas par id', () => {
    const regions = [
      { id: 7, anchor: [1, 1, 1.5] as [number, number, number], faces: [] },
      { id: 8, anchor: [30, 0, 0] as [number, number, number], faces: [] },
    ];
    expect([...matchNames(regions, [{ anchor: [1, 1, 1], name: 'Socle' }])]).toEqual([[7, 'Socle']]);
  });

  it('remplace puis retire un nom', () => {
    const saved = withName([{ anchor: [1, 1, 1], name: 'Socle' }], [1, 1, 1.2], ' Pied ');
    expect(saved).toEqual([{ anchor: [1, 1, 1.2], name: 'Pied' }]);
    expect(withName(saved, [1, 1, 1.2], '')).toEqual([]);
  });
});
