import { describe, expect, it } from 'vitest';
import { directionTo, FACING, gazeAhead, glancesAway, stepGaze } from './explorerGaze';

const me = { x: 500, y: 400 };

describe('regard de l’Assistant', () => {
  it('se tourne du côté de ce qu’il observe', () => {
    const right = directionTo(me, { x: 900, y: 400 });
    expect(right[0]).toBeGreaterThan(0.7);
    expect(right[1]).toBeCloseTo(0);
    expect(directionTo(me, { x: 500, y: 100 })[1]).toBeGreaterThan(0.7); // plus haut à l'écran : vers le haut
    expect(directionTo(me, { x: 100, y: 800 })[0]).toBeLessThan(-0.4);
  });
  it('reste sur la face visible, même vers un but très lointain', () => {
    for (const x of [-9000, -300, 20, 600, 9000]) expect(directionTo(me, { x, y: 7000 })[2]).toBeGreaterThan(0.4);
  });
  it('regarde l’utilisateur quand il n’a rien à observer', () => {
    expect(directionTo(me, null)).toEqual(FACING);
    expect(directionTo(me, me)).toEqual(FACING);
  });
  it('tourne sans saut, en moins d’une demi-seconde, et reste unitaire', () => {
    const goal = directionTo(me, { x: 1500, y: 400 });
    let gaze = gazeAhead();
    for (let i = 0; i < 30; i++) {
      const next = stepGaze(gaze, goal, 1 / 60);
      expect(Math.hypot(...next.at)).toBeCloseTo(1);
      expect(Math.hypot(next.at[0] - gaze.at[0], next.at[2] - gaze.at[2])).toBeLessThan(0.13);
      gaze = next;
    }
    expect(gaze.at[0]).toBeCloseTo(goal[0], 1);
  });
  it('en parlant, alterne entre la chose et l’utilisateur', () => {
    expect(glancesAway(0.5)).toBe(true);
    expect(glancesAway(2)).toBe(false);
    expect(glancesAway(4.5)).toBe(true);
  });
});
