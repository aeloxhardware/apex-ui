import { describe, expect, it } from 'vitest';
import { alignOffsets, distributeOffsets } from './alignBoxes';

const spans = [
  { min: 0, max: 10 },
  { min: 30, max: 34 },
  { min: 12, max: 20 },
];

describe('aligner', () => {
  it('amène les bords ou les milieux sur ceux de la sélection entière', () => {
    expect(alignOffsets(spans, 'min')).toEqual([0, -30, -12]);
    expect(alignOffsets(spans, 'max')).toEqual([24, 0, 14]);
    expect(alignOffsets(spans, 'center')).toEqual([12, -15, 1]);
  });
});

describe('distribuer', () => {
  it('donne le même écart sans bouger les extrêmes', () => {
    const offsets = distributeOffsets(spans);
    expect(offsets).toEqual([0, 0, 4]);
    // 0–10, 16–24, 30–34 : deux écarts de 6.
  });

  it('ne fait rien avec moins de trois modèles', () => {
    expect(distributeOffsets(spans.slice(0, 2))).toEqual([0, 0]);
  });
});
