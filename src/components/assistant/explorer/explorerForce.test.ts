import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { plotOf } from '@/utils/explorer/engineTrouble';
import { createBody } from './explorerBody';
import { climbThenBreak } from './explorerForce';
import { createTrip, type Stage, type Stagehand } from './explorerStages';

const VIEW = { innerWidth: 1600, innerHeight: 900 };
const nothing = () => undefined;
const hand: Stagehand = { home: () => null, beam: nothing, merge: nothing, fire: nothing, say: nothing, check: nothing, light: nothing };

describe('panne demandée par le panneau de développeur', () => {
  beforeEach(() => vi.stubGlobal('window', Object.assign(new EventTarget(), VIEW)));
  afterEach(() => vi.unstubAllGlobals());

  it('sort de sa bulle, monte, puis seul le propulseur désigné s’éteint', () => {
    for (const dead of [
      [true, false],
      [false, true],
      [true, true],
    ] as const) {
      const body = createBody({ x: 60, y: 850 }, false);
      const trip = createTrip(body, hand, 60);
      let stage: Stage | null = climbThenBreak(trip, { dead }, () => null);
      let highest = Infinity;
      const lowest = [1, 1];
      for (let t = 0; t < 12 && stage && lowest.some((p, i) => p > 0.02 === dead[i]); t += 1 / 60) {
        stage = stage(1 / 60);
        body.advance(1 / 60);
        highest = Math.min(highest, body.at().y);
        body.frame().power.forEach((p, i) => (lowest[i] = Math.min(lowest[i] ?? 1, p)));
      }
      expect(highest).toBeLessThan(400);
      expect(lowest.map((p) => p < 0.1)).toEqual([...dead]);
    }
  });

  it('le curseur règle le démontage d’un seul réacteur, de jamais à toujours, et laisse la double panne tranquille', () => {
    const share = (dead: readonly [boolean, boolean], rebuild: number) => {
      const plots = Array.from({ length: 2000 }, () => plotOf({ kind: 'failure', dead, soot: [0, 0], alone: true, rebuild }));
      return plots.filter(({ beats }) => beats.some(({ act }) => act === 'rebuild')).length / plots.length;
    };
    expect([share([true, false], 0), share([false, true], 1)]).toEqual([0, 1]);
    expect(Math.abs(share([true, false], 0.7) - 0.7)).toBeLessThan(0.06);
    expect(share([true, true], 1)).toBeLessThan(0.2);
  });

  it('l’autre propulseur ne lâche jamais à son tour', () => {
    const plots = Array.from({ length: 400 }, () => plotOf({ kind: 'failure', dead: [true, false], soot: [0, 0], alone: true }));
    expect(plots.flatMap(({ beats }) => beats).some(({ say }) => say === 'domino')).toBe(false);
  });
});
