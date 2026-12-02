import { describe, expect, it } from 'vitest';
import { BAR_COUNT, barsSettled, micBarTargets, micLevelToUnit, stepBars } from './assistantMicBars';

describe('micLevelToUnit', () => {
  it('silence = 0, voix forte = 1, entre les deux croissant', () => {
    expect(micLevelToUnit(0)).toBe(0);
    expect(micLevelToUnit(0.003)).toBe(0);
    expect(micLevelToUnit(0.5)).toBe(1);
    expect(micLevelToUnit(0.01)).toBeLessThan(micLevelToUnit(0.03));
    expect(micLevelToUnit(0.01)).toBeGreaterThan(0);
    expect(micLevelToUnit(0.02)).toBeGreaterThan(0.5); // une voix douce se voit déjà
  });
});

describe('micBarTargets', () => {
  it('au silence, toutes les barres sont au repos', () => {
    expect(micBarTargets(0, 3.2)).toEqual(new Array(BAR_COUNT).fill(0));
  });
  it('avec de la voix, les barres montent, jamais au-delà de 1', () => {
    const bars = micBarTargets(1, 1.3);
    expect(bars).toHaveLength(BAR_COUNT);
    expect(Math.max(...bars)).toBeGreaterThan(0.4);
    expect(Math.max(...bars)).toBeLessThanOrEqual(1);
  });
  it('varie dans le temps', () => {
    expect(micBarTargets(0.8, 0.5)).not.toEqual(micBarTargets(0.8, 0.9));
  });
});

describe('stepBars', () => {
  it('monte plus vite qu’il ne retombe', () => {
    const up = stepBars([0], [1], 16.7)[0] ?? 0;
    const down = 1 - (stepBars([1], [0], 16.7)[0] ?? 0);
    expect(up).toBeGreaterThan(down);
  });
  it('donne le même résultat à 30 et à 60 images par seconde', () => {
    let fast = [0];
    for (let i = 0; i < 12; i++) fast = stepBars(fast, [1], 1000 / 60);
    let slow = [0];
    for (let i = 0; i < 6; i++) slow = stepBars(slow, [1], 1000 / 30);
    expect(slow[0]).toBeCloseTo(fast[0] ?? 0, 5);
  });
  it('revient exactement à zéro et le signale', () => {
    let bars = [0.5, 1];
    for (let i = 0; i < 200; i++) bars = stepBars(bars, [0, 0], 16.7);
    expect(bars).toEqual([0, 0]);
    expect(barsSettled(bars)).toBe(true);
    expect(barsSettled([0, 0.1])).toBe(false);
  });
});
