import { describe, expect, it } from 'vitest';
import { stepStir } from './pointerStir';

describe('air remué par la souris', () => {
  const still = { x: 0, y: 0, vx: 0, vy: 0 };

  it('prend la vitesse du geste, puis se calme quand la souris s’arrête', () => {
    let stir = still;
    for (let i = 1; i <= 60; i++) stir = stepStir(stir, { x: 5 * i, y: 0 }, 1 / 60);
    expect(stir.vx).toBeCloseTo(300, 0);
    for (let i = 0; i < 60; i++) stir = stepStir(stir, { x: 300, y: 0 }, 1 / 60);
    expect(Math.abs(stir.vx)).toBeLessThan(1);
  });

  it('un saut de la souris ne souffle pas en tempête, et un pas nul ne change rien', () => {
    expect(stepStir(still, { x: 5000, y: 0 }, 1 / 60).vx).toBeLessThan(1600);
    expect(stepStir(still, { x: 5, y: 0 }, 0)).toBe(still);
  });
});
