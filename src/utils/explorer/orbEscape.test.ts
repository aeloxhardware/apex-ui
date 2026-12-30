import { describe, expect, it } from 'vitest';
import { bubbleGive, bubbleTransform, springRests, stepSpring, stepStrain, type Spring } from './orbEscape';

/** Temps (s) pour que la bulle cède, tirée de `far` px ; Infinity si elle tient dix secondes. */
const timeToYield = (far: number) => {
  let strain = 0;
  for (let t = 0; t < 10; t += 1 / 60) if ((strain = stepStrain(strain, far, 1 / 60)) >= 1) return t;
  return Infinity;
};

describe('bulle qui retient la sphère', () => {
  it('suit de moins en moins la souris, dans le même sens', () => {
    const [near, far] = [bubbleGive({ x: 30, y: 0 }).x, bubbleGive({ x: 600, y: 0 }).x];
    expect(near).toBeGreaterThan(5);
    expect(far).toBeLessThanOrEqual(34);
    expect(far / 600).toBeLessThan(near / 30);
    expect(bubbleGive({ x: -50, y: 50 }).x).toBeLessThan(0);
    expect(bubbleGive({ x: 0, y: 0 })).toEqual({ x: 0, y: 0 });
  });
  it('tient à petite distance, et cède au bout d’un moment quand on insiste', () => {
    expect(timeToYield(40)).toBe(Infinity);
    expect(timeToYield(200)).toBeGreaterThan(0.8);
    expect(timeToYield(200)).toBeLessThan(1.5);
    expect(timeToYield(90)).toBeGreaterThan(timeToYield(200));
  });
  it('se remet quand on relâche l’effort', () => {
    expect(stepStrain(0.8, 0, 0.2)).toBeLessThan(0.8);
    expect(stepStrain(0.05, 0, 5)).toBe(0);
  });
  it('revient à sa place avec un léger rebond', () => {
    let spring: Spring = { at: { x: 30, y: 0 }, speed: { x: 0, y: 0 } };
    let [low, t] = [0, 0];
    for (; t < 5 && !springRests(spring); t += 1 / 240) {
      spring = stepSpring(spring, 1 / 240);
      low = Math.min(low, spring.at.x);
    }
    expect(t).toBeLessThan(1.5);
    expect(low).toBeLessThan(-2);
    expect(low).toBeGreaterThan(-15);
  });
  it('n’a aucune transformation au repos', () => {
    expect(bubbleTransform({ x: 0, y: 0 })).toBe('none');
    expect(bubbleTransform({ x: 20, y: 0 })).toContain('translate(20.00px');
  });
});
