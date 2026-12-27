import { describe, expect, it } from 'vitest';
import { svgPath, turnedProjector, type Projector } from './plateProjection';

const flat: Projector = (x, _y, z) => [x, z];

describe('projection du plateau', () => {
  it('suit la rotation du plateau : un quart de tour amène X sur −Z', () => {
    const point = turnedProjector(flat, Math.PI / 2)(10, 0, 0);
    expect(point?.[0]).toBeCloseTo(0);
    expect(point?.[1]).toBeCloseTo(-10);
  });

  it('ne trace rien si un point est derrière la caméra', () => {
    expect(svgPath([[0, 0], null])).toBe('');
    expect(
      svgPath(
        [
          [0, 0],
          [5, 2.25],
        ],
        true,
      ),
    ).toBe('M0.0 0.0L5.0 2.3z');
  });
});
