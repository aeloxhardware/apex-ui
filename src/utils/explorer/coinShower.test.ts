import { describe, expect, it } from 'vitest';
import { COIN_RISK, createCoinShower, MOST_COINS } from './coinShower';

const DT = 1 / 60;

describe('pièces du trésor', () => {
  it('sortent une à une après un temps, montent, retombent, puis il n’en reste aucune', () => {
    expect(COIN_RISK).toBe(0.6);
    const shower = createCoinShower();
    shower.step(DT, { x: 400, y: 300 });
    expect(shower.coins()).toHaveLength(0);
    shower.start();
    let [most, highest, lowest, first] = [0, 300, 300, Infinity];
    for (let t = 0; t < 6; t += DT) {
      shower.step(DT, { x: 400, y: 300 });
      const coins = shower.coins();
      if (coins.length > 0) first = Math.min(first, t);
      most = Math.max(most, coins.length);
      highest = Math.min(highest, ...coins.map(({ y }) => y));
      lowest = Math.max(lowest, ...coins.map(({ y }) => y));
    }
    expect(first).toBeGreaterThan(1);
    expect(most).toBeGreaterThan(20);
    expect(most).toBeLessThanOrEqual(MOST_COINS);
    expect(highest).toBeLessThan(230);
    expect(lowest).toBeGreaterThan(400);
    expect(shower.coins()).toHaveLength(0);
  });
});
