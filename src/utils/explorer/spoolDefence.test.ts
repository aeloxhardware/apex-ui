import { describe, expect, it } from 'vitest';
import { interceptTime, kickAt, realTime, shotsAt, slowed } from './spoolDefence';
import { tossAt } from '../spoolToss';

const me = { x: 900, y: 420 };

describe('défense contre les bobines', () => {
  it('abat une bobine qui fonce sur lui, avant qu’elle le touche', () => {
    const toss = { x: 200, y: 300, vx: 1400, vy: -500 };
    const hit = interceptTime(toss, me, 2) ?? NaN;
    const at = tossAt(toss, hit);
    expect(Math.hypot(at.x - me.x, at.y - me.y)).toBeGreaterThan(100);
  });
  it('laisse passer une bobine au large, ou qui s’éloigne', () => {
    expect(interceptTime({ x: 200, y: 300, vx: 0, vy: 0 }, me, 2)).toBeNull();
    expect(interceptTime({ x: 940, y: 460, vx: 900, vy: 200 }, me, 2)).toBeNull();
  });
  it('garde le temps de tirer quand elle est lâchée juste au-dessus de lui', () => {
    expect(interceptTime({ x: 900, y: 250, vx: 0, vy: 0 }, me, 2)).toBeGreaterThanOrEqual(0.12);
  });
  it('ralentit le vol sans saut, et sait retrouver l’heure', () => {
    expect(slowed(0.001)).toBeCloseTo(0.001, 4);
    expect(slowed(1)).toBeLessThan(0.4);
    expect(slowed(realTime(0.25))).toBeCloseTo(0.25, 5);
    expect(realTime(0.12)).toBeGreaterThan(0.2);
  });
  it('recule à chaque tir, puis se calme', () => {
    expect(kickAt(0.5, 0.1)).toBe(0);
    expect(kickAt(0.5, 0.45)).toBeGreaterThan(0.5);
    expect(kickAt(0.5, 1.2)).toBeLessThan(0.01);
  });
  it('tire avant l’impact, puis plus rien', () => {
    const toss = { x: 200, y: 300, vx: 1400, vy: -500 };
    expect(shotsAt(toss, me, 0.4, 0, 100).bolts).toBe('');
    expect(shotsAt(toss, me, 0.4, 0.37, 100).bolts).not.toBe('');
    expect(shotsAt(toss, me, 0.4, 0.42, 100).sparks).not.toBe('');
    expect(shotsAt(toss, me, 0.4, 0.8, 100)).toEqual({ bolts: '', sparks: '' });
  });
});
