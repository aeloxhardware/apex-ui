import { expect, it } from 'vitest';
import { PART_COUNT } from '@/utils/explorer/engineTeardown';
import { jetDots } from './explorerJet';
import { thrusterDots } from './explorerShape';

it('le réacteur ouvert a bien plus de points que fermé, toutes ses pièces, et tient dans ses capots une fois monté', () => {
  const dots = jetDots();
  const count = dots.length / 9;
  expect(count).toBeGreaterThan((12 * thrusterDots().length) / 7);
  expect(count).toBeLessThan(24000);
  const parts = new Set<number>();
  for (let i = 0; i < count; i++) {
    const [x = 0, y = 0, z = 0] = dots.subarray(9 * i, 9 * i + 3);
    expect(Math.hypot(x, z)).toBeLessThan(1.001);
    expect(Math.abs(y)).toBeLessThan(1.6);
    parts.add(dots[9 * i + 7] ?? -1);
  }
  expect(parts.size).toBe(PART_COUNT);
});
