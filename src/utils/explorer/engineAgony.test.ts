import { describe, expect, it } from 'vitest';
import { createAgony, createWorks, type Nozzle } from './engineAgony';
import { DYING_S, dyingAt, stageAt } from './engineTrouble';

const DT = 1 / 60;
const NOZZLES: [Nozzle, Nozzle] = [
  { x: 100, y: 200, dx: 0, dy: 1 },
  { x: 200, y: 200, dx: 0, dy: 1 },
];

describe('agonie d’un propulseur', () => {
  it('ses bandes d’anneaux s’ouvrent l’une après l’autre, butent, se referment trop, puis reprennent leur place', () => {
    const works = createWorks();
    works.jolt(1);
    const seen = Array.from({ length: 60 }, () => {
      works.step(DT);
      return works.bands().map(([open]) => open);
    });
    const opens = [0, 2, 4].map((band) => seen.findIndex((row) => (row[band] ?? 0) > 0.6));
    expect(opens[0]).toBeLessThan(6);
    expect(opens[1]).toBeGreaterThan(opens[0] ?? 0);
    expect(opens[2]).toBeGreaterThan(opens[1] ?? 0);
    expect(Math.min(...seen.map((row) => row[0] ?? 0))).toBeCloseTo(-0.3);
    seen.at(-1)?.forEach((v) => expect(v).toBeCloseTo(0));
    // Butée franche : arrivée à fond, elle ne bouge plus tant qu'elle tient.
    expect(seen.filter((row) => row[0] === seen[opens[0] ?? 0]?.[0]).length).toBeGreaterThan(3);
  });

  it('tourne d’un cran à chaque raté, et revient de son bras', () => {
    const works = createWorks();
    works.jolt(1);
    works.eject();
    let out = 0;
    for (let t = 0; t < 1.5; t += DT) {
      works.step(DT);
      out = Math.max(out, works.arm());
    }
    expect(works.bands()[0]?.[2]).toBeCloseTo(Math.PI / 6);
    expect(out).toBeCloseTo(0.5);
    expect(works.arm()).toBeCloseTo(0);
  });
});

describe('ce que crache un propulseur qui lâche', () => {
  it('avale d’abord de la fumée, clignote sans feu, puis recrache des flammes ; l’autre propulseur ne bouge pas', () => {
    const agony = createAgony(() => 0.5);
    const fine = { power: 1, stage: null };
    const hottest = { gulp: 0, flicker: 0, spit: 0 };
    let swallowed = 0;
    for (let t = 0; t < DYING_S; t += DT) {
      const stage = stageAt(t);
      agony.step(DT, [{ power: dyingAt(t), stage }, fine], NOZZLES);
      if (stage) hottest[stage] = Math.max(hottest[stage], ...agony.puffs().map(({ heat }) => heat));
      if (stage === 'gulp') swallowed = Math.max(swallowed, agony.puffs().length);
    }
    expect(swallowed).toBeGreaterThan(8);
    expect([hottest.gulp, hottest.flicker]).toEqual([0, 0]);
    expect(hottest.spit).toBeGreaterThan(0.9);
    expect(agony.puffs().every(({ x }) => x < 150)).toBe(true);
    expect(
      agony
        .works()[1]
        .flat()
        .every((v) => v === 0),
    ).toBe(true);
    expect(agony.arms()[1]).toBe(0);
    for (let t = 0; t < 3; t += DT) agony.step(DT, null, NOZZLES);
    expect(agony.puffs()).toHaveLength(0);
  });

  it('la fumée avalée finit dans l’entrée d’air, au-dessus de la tuyère', () => {
    const agony = createAgony(() => 0.5);
    for (let t = 0; t < 0.7; t += DT)
      agony.step(
        DT,
        [
          { power: 1, stage: 'gulp' },
          { power: 1, stage: null },
        ],
        NOZZLES,
      );
    const far = agony.puffs().map(({ x, y }) => Math.hypot(x - 100, y - 170));
    expect(Math.min(...far)).toBeLessThan(20);
    expect(Math.max(...far)).toBeGreaterThan(60);
  });

  it('mort, il fume sans la moindre flamme, davantage quand il essaie de repartir', () => {
    const count = (stage: 'dead' | 'crank') => {
      const agony = createAgony(() => 0.5);
      agony.step(
        DT,
        [
          { power: 0, stage },
          { power: 1, stage: null },
        ],
        NOZZLES,
      );
      for (let t = 0; t < 3; t += DT)
        agony.step(
          DT,
          [
            { power: 0, stage },
            { power: 1, stage: null },
          ],
          NOZZLES,
        );
      expect(Math.max(...agony.puffs().map(({ heat }) => heat))).toBe(0);
      return agony.puffs().length;
    };
    expect(count('dead')).toBeGreaterThan(4);
    expect(count('crank')).toBeGreaterThan(count('dead'));
  });
});

describe('après un remontage', () => {
  it('hors panne, rien ne sort', () => {
    const agony = createAgony();
    for (let t = 0; t < 2; t += DT) agony.step(DT, null, NOZZLES);
    expect(agony.puffs()).toHaveLength(0);
  });
});
