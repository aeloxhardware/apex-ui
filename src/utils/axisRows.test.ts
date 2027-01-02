import { describe, expect, it } from 'vitest';
import { axisRows, machineRanges } from './axisRows';

const ranges = machineRanges([220, 220], '140', { a: [-180, 180], b: [-180, 180] });
const head = { x: -110, y: 10, z: 5, b: 12, c: 30 };

describe('axisRows', () => {
  it('donne des plages de 0 à la valeur maximale', () => {
    expect([ranges.x, ranges.y, ranges.z, ranges.a, ranges.b]).toEqual([
      [0, 220],
      [0, 220],
      [0, 140],
      [0, 360],
      [0, 360],
    ]);
  });
  it('compte X et Y depuis le bord du plateau et ramène A et B dans 0–360°', () => {
    const rows = axisRows(false, { ...head, wordA: -10, wordB: 45 }, ranges);
    expect(rows.map((r) => [r.name, r.value])).toEqual([
      ['X', 0],
      ['Y', 120],
      ['Z', 5],
      ['A', 350],
      ['B', 45],
    ]);
  });
  it('sans mots A et B, garde l’inclinaison et l’azimut sans barre', () => {
    const rows = axisRows(false, head, ranges);
    expect(rows.slice(3).map((r) => [r.name, r.range])).toEqual([
      ['B', null],
      ['C', null],
    ]);
  });
});
