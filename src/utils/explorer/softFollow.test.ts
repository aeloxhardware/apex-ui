import { describe, expect, it } from 'vitest';
import { followerAt, stepFollower } from './softFollow';

const FRAME = 1 / 60;

describe('suivi de la bulle de texte', () => {
  it('ne bouge pas quand l’Assistant flotte sur place', () => {
    let f = followerAt({ x: 100, y: 100 });
    for (let t = 0; t < 5; t += FRAME) f = stepFollower(f, { x: 100, y: 100 + 5 * Math.sin(1.7 * t) }, FRAME);
    expect(f).toEqual(followerAt({ x: 100, y: 100 }));
  });
  it('rattrape un voyage sans à-coup ni dépassement', () => {
    let f = followerAt({ x: 0, y: 0 });
    for (let t = 0; t < 3; t += FRAME) {
      const next = stepFollower(f, { x: 600, y: 0 }, FRAME);
      expect(next.x).toBeGreaterThanOrEqual(f.x - 1e-6);
      expect(next.x).toBeLessThan(600);
      f = next;
    }
    expect(600 - f.x).toBeLessThan(13);
  });
});
