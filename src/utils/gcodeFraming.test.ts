import { describe, expect, it } from 'vitest';
import { tipsBox } from './gcodeFraming';

const TIPS: [number, number, number][] = [
  [-500, 0, 0],
  [10, 1, 20],
  [30, 41, 60],
];

describe('tipsBox', () => {
  it('ne garde que les mouvements qui déposent', () => {
    expect(
      tipsBox(
        3,
        (k) => k > 0,
        (k) => TIPS[k] ?? [0, 0, 0],
      ),
    ).toEqual({ min: [10, 1, 20], max: [30, 41, 60] });
  });
  it('rend null quand rien ne dépose', () => {
    expect(
      tipsBox(
        3,
        () => false,
        () => [0, 0, 0],
      ),
    ).toBeNull();
    expect(
      tipsBox(
        0,
        () => true,
        () => [0, 0, 0],
      ),
    ).toBeNull();
  });
});
