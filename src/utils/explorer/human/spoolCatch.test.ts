import { describe, expect, it } from 'vitest';
import { tossAt } from '../../spoolToss';
import { catchTime, handsTo, pickingAt, REACH_PX } from './spoolCatch';

const chest = { x: 800, y: 600 };

describe('bobine lancée à l’humain', () => {
  it('la prend aussitôt si on la lâche dans ses mains', () => {
    expect(catchTime({ x: 820, y: 580, vx: 0, vy: 0 }, chest, 1)).toBe(0);
  });
  it('attrape un lancer doux, à portée de ses bras', () => {
    for (const toss of [
      { x: 500, y: 500, vx: 900, vy: -500 },
      { x: 810, y: 250, vx: 0, vy: 0 },
    ]) {
      const t = catchTime(toss, chest, 1) ?? NaN;
      expect(t).toBeGreaterThan(0.1);
      expect(handsTo(chest, tossAt(toss, t))).toBeLessThanOrEqual(REACH_PX);
    }
  });
  it('laisse le bouclier s’occuper d’un lancer violent', () => {
    expect(catchTime({ x: 200, y: 560, vx: 3400, vy: -100 }, chest, 1)).toBeNull();
  });
  it('laisse passer ce qui est hors de portée', () => {
    expect(catchTime({ x: 200, y: 300, vx: 0, vy: 0 }, chest, 1)).toBeNull();
  });
  it('se baisse, tend les bras, ou renonce selon la hauteur', () => {
    expect([40, 250, 500, -200].map((h) => pickingAt(h, 340))).toEqual(['crouch', 'stand', null, null]);
  });
});
