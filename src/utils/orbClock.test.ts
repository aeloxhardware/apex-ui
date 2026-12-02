import { describe, expect, it } from 'vitest';
import { OrbClock } from './orbClock';

const run = (clock: OrbClock, ms: number, step = 1000 / 60): void => {
  for (let t = 0; t < ms; t += step) clock.advance(step);
};

describe('OrbClock', () => {
  it('arrêtée, le temps de la sphère ne bouge pas', () => {
    const clock = new OrbClock(1000);
    run(clock, 500);
    expect(clock.time).toBe(1000);
    expect(clock.stopped).toBe(true);
  });

  it('accélère progressivement : la vitesse monte sans saut, jusqu’à la pleine vitesse', () => {
    const clock = new OrbClock(0, 220);
    clock.setRunning(true);
    const speeds: number[] = [];
    for (let i = 0; i < 120; i++) {
      clock.advance(1000 / 60);
      speeds.push(clock.factor);
    }
    expect(speeds[0]).toBeGreaterThan(0);
    expect(speeds[0]).toBeLessThan(0.15);
    for (let i = 1; i < speeds.length; i++) expect(speeds[i] ?? 0).toBeGreaterThanOrEqual(speeds[i - 1] ?? 0);
    expect(speeds[speeds.length - 1]).toBe(1);
  });

  it('s’arrête progressivement : elle continue un moment à tourner, puis s’immobilise tout à fait', () => {
    const clock = new OrbClock(0, 220, true);
    clock.setRunning(false);
    clock.advance(1000 / 60);
    expect(clock.factor).toBeGreaterThan(0.85);
    const before = clock.time;
    run(clock, 2000);
    expect(clock.time).toBeGreaterThan(before);
    expect(clock.factor).toBe(0);
    expect(clock.stopped).toBe(true);
    const frozen = clock.time;
    run(clock, 500);
    expect(clock.time).toBe(frozen);
  });

  it('donne le même résultat à 30 et à 60 images par seconde', () => {
    const fast = new OrbClock(0, 220);
    const slow = new OrbClock(0, 220);
    fast.setRunning(true);
    slow.setRunning(true);
    run(fast, 600, 1000 / 60);
    run(slow, 600, 1000 / 30);
    expect(slow.time).toBeCloseTo(fast.time, 0);
  });

  it('un écart de temps négatif est ignoré', () => {
    const clock = new OrbClock(5, 220, true);
    clock.advance(-50);
    expect(clock.time).toBe(5);
  });
});
