import { describe, expect, it } from 'vitest';
import { framingRadius } from './cameraAngles';

describe('framingRadius', () => {
  it('garde la distance de base dans une vue large', () => {
    expect(framingRadius(264, 16 / 9)).toBe(264);
  });
  it('recule dans une vue étroite, pour que les côtés ne coupent pas le plateau', () => {
    expect(framingRadius(200, 1.75 / 2)).toBeCloseTo(400);
  });
  it('ignore une vue sans taille', () => {
    expect(framingRadius(264, 0)).toBe(264);
    expect(framingRadius(264, Number.NaN)).toBe(264);
  });
});
