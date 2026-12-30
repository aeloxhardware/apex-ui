import { describe, expect, it } from 'vitest';
import { alongRim, foldRim } from './scanRay';

const rim = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 30 },
];

describe('rayon du scanner', () => {
  it('parcourt le contour à pas régulier, d’un bout à l’autre', () => {
    expect(alongRim(rim, 0)).toEqual({ x: 0, y: 0 });
    expect(alongRim(rim, 0.5)).toEqual({ x: 10, y: 10 });
    expect(alongRim(rim, 1)).toEqual({ x: 10, y: 30 });
    expect(alongRim(rim, 7)).toEqual({ x: 10, y: 30 });
  });
  it('accepte un contour réduit à un point, ou vide', () => {
    expect(alongRim([{ x: 4, y: 5 }], 0.3)).toEqual({ x: 4, y: 5 });
    expect(alongRim([], 0.3)).toEqual({ x: 0, y: 0 });
  });
  it('se replie en un seul trait, puis s’ouvre en entier', () => {
    foldRim(rim, 0).forEach((p) => expect(p).toEqual({ x: 10, y: 10 }));
    expect(foldRim(rim, 1)).toEqual(rim);
  });
});
