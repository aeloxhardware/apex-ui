import { describe, expect, it } from 'vitest';
import {
  COVERED_RISK,
  createWear,
  DYING_S,
  dyingAt,
  floorOf,
  GULP_S,
  heightAt,
  isWild,
  listAt,
  plotOf,
  powerAt,
  HUMAN_RISK,
  REBUILD_RISK,
  restAfter,
  SMOKE_RISK,
  stageAt,
  stepSoot,
  wildAt,
  type Act,
  type Beat,
  type Fault,
  type Remedy,
} from './engineTrouble';
import { readingSeconds } from './explorerMind';
import { LEAVING, PLACE_TALK, RETURNING, SPOOL_SHOT } from './explorerPhrases';
import { CAUGHT, TREASURE, TROUBLE_TALK } from './troublePhrases';

function randomFrom(seed: number) {
  let last = seed;
  return () => (last = (last * 16807) % 2147483647) / 2147483647;
}
const DT = 1 / 60;
const AIR = { fanned: false, ready: true };
const DEAD: Fault['dead'][] = [
  [true, false],
  [false, true],
  [true, true],
];
const plots = Array.from({ length: 600 }, (_, i) => {
  const dead = DEAD[i % 3] ?? [true, true];
  const soot = i % 2 === 0 ? ([0, 0] as const) : ([0.9, 0.8] as const);
  return plotOf({ kind: 'failure', dead, soot }, randomFrom(7919 * (i + 1)));
});

/** Ce qui arrive à un Assistant neuf qui traverse la fumée pendant 2 s, puis vole 3 s à l'air libre. */
function crossing(seed: number, ready = true, covered = false) {
  const wear = createWear(randomFrom(seed));
  for (let t = 0; t < 5; t += DT) {
    const smoke = t < 2 ? 0.8 : 0;
    const fault = wear.step(DT, [smoke, smoke], { fanned: false, ready, covered: covered && smoke > 0 });
    if (fault) return fault;
  }
  return null;
}

describe('usure des propulseurs', () => {
  it('un passage dans la fumée finit en panne sept fois sur dix, en raté sinon', () => {
    expect(SMOKE_RISK).toBe(0.7);
    const kinds = Array.from({ length: 4000 }, (_, i) => crossing(104729 * (i + 1))?.kind ?? null);
    const failures = kinds.filter((kind) => kind === 'failure').length / kinds.length;
    expect(failures).toBeGreaterThan(0.66);
    expect(failures).toBeLessThan(0.74);
    expect(kinds.every((kind) => kind !== null)).toBe(true);
  });

  it('entièrement recouvert : neuf fois sur dix une panne, et une fois sur quatre les deux propulseurs', () => {
    expect(COVERED_RISK).toEqual({ any: 0.9, both: 0.25 });
    const faults = Array.from({ length: 4000 }, (_, i) => crossing(104729 * (i + 1), true, true));
    const share = (test: (fault: Fault | null) => boolean) => faults.filter(test).length / faults.length;
    expect(Math.abs(share((f) => f?.kind === 'failure') - 0.9)).toBeLessThan(0.03);
    expect(Math.abs(share((f) => f?.kind === 'failure' && f.dead[0] && f.dead[1]) - 0.25)).toBeLessThan(0.03);
    expect(share((f) => f === null)).toBe(0);
  });

  it('à l’air libre, une panne est rare', () => {
    const outings = Array.from({ length: 300 }, (_, i) => {
      const wear = createWear(randomFrom(7907 * (i + 1)));
      return Array.from({ length: 50 / DT }, () => wear.step(DT, [0, 0], AIR)).some((fault) => fault?.kind === 'failure');
    });
    const share = outings.filter(Boolean).length / outings.length;
    expect(share).toBeGreaterThan(0);
    expect(share).toBeLessThan(0.15);
  });

  it('attend qu’il soit libre pour se déclarer, et rester dans le même nuage ne recommence pas', () => {
    expect(crossing(5, false)).toBeNull();
    const wear = createWear(randomFrom(5));
    const faults = Array.from({ length: 10 / DT }, () => wear.step(DT, [0.8, 0.8], AIR)).filter(Boolean);
    expect(faults).toHaveLength(1);
  });

  it('tenu dans la fumée, il ne tombe pas en panne dès qu’on le lâche : il a le temps d’en sortir', () => {
    const wear = createWear(randomFrom(5));
    const run = (seconds: number, smoke: number, ready: boolean) =>
      Array.from({ length: Math.round(seconds / DT) }, () => wear.step(DT, [smoke, smoke], { fanned: false, ready })).filter(Boolean);
    expect(run(8, 0.8, false)).toHaveLength(0);
    expect(run(2, 0.8, true)).toHaveLength(0);
    expect(run(1, 0, true)).toHaveLength(1);
  });

  it('s’encrasse dans la fumée et se nettoie, plus vite si la souris l’évente', () => {
    const dirty = stepSoot(0, 1, false, 3);
    expect(dirty).toBeGreaterThan(0.8);
    expect(stepSoot(dirty, 0, true, 1)).toBeLessThan(stepSoot(dirty, 0, false, 1));
  });
});

describe('scénario d’une panne', () => {
  it('ne passe jamais sous la fenêtre, d’où qu’il parte', () => {
    let lowest = 0;
    for (const { beats } of plots) {
      for (const start of [70, 500, 1000, 1030]) {
        let from = 0;
        for (const beat of beats) {
          for (let k = 0; k <= 1.2; k += 0.1) lowest = Math.max(lowest, heightAt(start, 1080, from, beat, k));
          from = restAfter(beat);
        }
      }
    }
    expect(lowest).toBeLessThanOrEqual(floorOf(1080));
  });

  it('une solution est toujours trouvée, et elle vient après la panne', () => {
    for (const { beats, after } of plots) {
      if (after === 'human') continue; // rien ne repart : c'est lui, la solution
      const rescue = beats.findIndex(({ say }) => say.startsWith('try-'));
      expect(rescue).toBeGreaterThan(0);
      if (after === 'limp') expect(beats.at(-1)?.power.some((p) => p === 1)).toBe(true);
      else expect(beats.at(-1)).toMatchObject({ act: beats.at(-2)?.act === 'rebuild' ? 'rainbow' : 'climb', power: [1, 1] });
    }
  });

  it('toutes les fins arrivent, et on ne rentre sur un propulseur que s’il en reste un', () => {
    const remedies = plots
      .filter(({ after }) => after !== 'human')
      .map(({ beats }) => beats.find(({ say }) => say.startsWith('try-'))?.say.slice(4));
    const all: Remedy[] = ['restart', 'shake', 'leaf', 'cannon', 'bounce', 'limp', 'rebuild'];
    expect(new Set(remedies)).toEqual(new Set(all));
    expect(new Set(plots.map(({ after }) => after))).toEqual(new Set(['resume', 'revision', 'limp', 'human']));
  });

  it('réacteur démonté : aucune poussée de ce côté, il penche et descend tant que ce n’est pas remonté', () => {
    const rebuilt = plots.filter(({ beats }) => beats.some(({ act }) => act === 'rebuild'));
    expect(rebuilt.length).toBeGreaterThan(20);
    for (const { beats } of rebuilt) {
      const at = beats.findIndex(({ act }) => act === 'rebuild');
      const [before, open] = [beats[at - 1], beats[at]];
      const dead = open?.power.filter((p) => p === 0) ?? [];
      expect(dead.length).toBeGreaterThan(0);
      for (let k = 0; k <= 1; k += 0.1) expect(powerAt('rebuild', 0, k)).toBe(0);
      expect(open?.depth).toBeGreaterThan((before?.depth ?? 1) + 0.1);
    }
    const alone = rebuilt.filter(({ beats }) => beats.some(({ act }) => act === 'rise'));
    expect(alone.length).toBeGreaterThan(10);
    for (const { beats } of alone) {
      const at = beats.findIndex(({ act }) => act === 'rise');
      const [rise, open] = [beats[at], beats[at + 1]];
      if (!rise || !open) throw new Error('scénario incomplet');
      const from = restAfter(beats[at - 1] ?? rise);
      // Il monte tout en haut, puis tombe presque jusqu'en bas, l'autre propulseur au ralenti.
      expect(heightAt(600, 1080, from, rise, 1)).toBeLessThan(200);
      expect(heightAt(600, 1080, restAfter(rise), open, 0)).toBeLessThan(200);
      expect(heightAt(600, 1080, restAfter(rise), open, 1)).toBeGreaterThan(950);
      expect(Math.max(...open.power)).toBeCloseTo(0.35);
    }
    expect(listAt('rebuild', [1, 0], 0, 0.5)).toBeGreaterThan(0.2);
    expect(listAt('rebuild', [0, 1], 0, 0.5)).toBeLessThan(-0.2);
  });
});

describe('démontage', () => {
  it('se démonte trois fois sur quatre avec un propulseur éteint, une fois sur dix avec les deux, et finit en arc-en-ciel', () => {
    expect(REBUILD_RISK).toEqual({ one: 0.75, both: 0.1 });
    const share = (dead: Fault['dead'], say: string) => {
      const random = randomFrom(4243);
      const many = Array.from({ length: 6000 }, () => plotOf({ kind: 'failure', dead, soot: [0, 0], alone: true }, random));
      return many.filter(({ beats }) => beats.at(-1)?.say === say).length / many.length;
    };
    expect(Math.abs(share([true, false], 'rainbow') - 0.75)).toBeLessThan(0.03);
    expect(Math.abs(share([true, true], 'rainbowBoth') - 0.1)).toBeLessThan(0.02);
  });

  it('une chute sur dix à deux réacteurs éteints finit en humain, jamais avec un seul ; toujours si le panneau le demande', () => {
    expect(HUMAN_RISK).toBe(0.1);
    const random = randomFrom(99991);
    const ends = (dead: Fault['dead'], human = false) =>
      Array.from({ length: 5000 }, () => plotOf({ kind: 'failure', dead, soot: [0, 0], alone: true, human }, random));
    const share = (plots: ReturnType<typeof ends>) => plots.filter(({ after }) => after === 'human').length / plots.length;
    expect(Math.abs(share(ends([true, true])) - 0.1)).toBeLessThan(0.02);
    expect(share(ends([true, false]))).toBe(0);
    expect(share(ends([true, true], true))).toBe(1);
    expect(ends([true, true], true)[0]?.beats.slice(-2)).toMatchObject([
      { act: 'crank', depth: 1 },
      { act: 'crank', depth: 1 },
    ]);
  });
});

describe('hauteur et ratés', () => {
  it('un raté n’a pas de suite', () => {
    const { beats, after } = plotOf({ kind: 'cough', dead: [true, false], soot: [0, 0] });
    expect([beats.length, after]).toEqual([1, 'resume']);
  });

  it('suit une fenêtre qui rétrécit, et la hauteur ne saute pas d’un temps à l’autre', () => {
    const beat: Beat = { act: 'sink', say: 'oneOut', power: [0, 1], depth: 0.5 };
    expect(heightAt(300, 1080, 0.2, beat, 0)).toBeCloseTo(300 + 0.2 * (floorOf(1080) - 300));
    expect(heightAt(300, 1080, 0.2, beat, 1)).toBeCloseTo(300 + 0.5 * (floorOf(1080) - 300));
    expect(heightAt(300, 500, 0.2, beat, 1)).toBeLessThan(floorOf(500));
  });
});

describe('propulseurs en panne', () => {
  it('un propulseur qui lâche avale, clignote, recrache, puis s’éteint pour de bon', () => {
    const stages = Array.from({ length: 400 }, (_, i) => stageAt((i / 400) * (DYING_S + 0.2)));
    expect(stages.filter((stage, i) => stage !== stages[i - 1])).toEqual(['gulp', 'flicker', 'spit', null]);
    expect(dyingAt(0.5 * GULP_S)).toBe(1);
    const seen = Array.from({ length: 200 }, (_, i) => dyingAt((i / 200) * DYING_S));
    const relit = seen.flatMap((v, i) => (i > 0 && v > 0.3 && (seen[i - 1] ?? 0) < 0.3 ? [(i / 200) * DYING_S] : []));
    expect(relit).toHaveLength(6);
    // Jamais plus de trois éclairs par seconde.
    relit.forEach((t) => expect(relit.filter((u) => u >= t && u < t + 1).length).toBeLessThanOrEqual(3));
    expect(dyingAt(DYING_S + 0.01)).toBe(0);
  });

  it('avec un seul propulseur il part dans tous les sens, avec aucun il tombe', () => {
    expect([isWild('sink', [0, 1]), isWild('hang', [0, 0]), isWild('climb', [1, 1])]).toEqual([true, false, false]);
    const path = Array.from({ length: 240 }, (_, i) => wildAt(i / 60, 1));
    for (const axis of ['x', 'y'] as const) {
      const values = path.map((p) => p[axis]);
      expect(Math.max(...values) - Math.min(...values)).toBeGreaterThan(130);
    }
    expect(wildAt(0, 1)).toMatchObject({ x: 0, y: 0 });
  });

  it('sans propulseur il touche le bas, rebondit de moins en moins haut, et la hauteur ne saute jamais', () => {
    const beat: Beat = { act: 'crank', say: 'failedTry', power: [0, 0], depth: 1 };
    const path = Array.from({ length: 401 }, (_, i) => heightAt(100, 1080, 0.64, beat, i / 400));
    const floor = floorOf(1080);
    const tops = path.filter((y, i) => i > 90 && y < (path[i - 1] ?? 0) && y <= (path[i + 1] ?? 0));
    expect(Math.max(...path)).toBeGreaterThan(floor - 3);
    expect(tops.length).toBeGreaterThanOrEqual(3);
    expect(tops[0]).toBeLessThan(floor - 200);
    tops.slice(1).forEach((y, i) => expect(y).toBeGreaterThan(tops[i] ?? 0));
    let widest = 0;
    for (const { beats } of plots) {
      let last = 100;
      let from = 0;
      for (const now of beats) {
        for (let k = 0; k <= 1.0001; k += 0.005) {
          const y = heightAt(100, 1080, from, now, k);
          widest = Math.max(widest, Math.abs(y - last));
          last = y;
        }
        from = restAfter(now);
      }
    }
    expect(widest).toBeLessThan(60);
  });

  it('ses essais de relance ne clignotent pas : trois reprises au plus par seconde', () => {
    for (const act of ['sputter', 'ignite', 'crank'] satisfies Act[]) {
      const values = Array.from({ length: 200 }, (_, i) => powerAt(act, 0, i / 200));
      const rises = values.filter((v, i) => i > 1 && v > (values[i - 1] ?? 0) && (values[i - 1] ?? 0) <= (values[i - 2] ?? 0));
      expect(rises.length).toBeLessThanOrEqual(9); // un temps dure au moins 3,2 s
    }
  });
});

describe('dialogues des pannes', () => {
  // Les deux sujets de l'arc-en-ciel partagent leurs phrases.
  const all = [...new Set(Object.values(TROUBLE_TALK).flat()), ...CAUGHT];
  it('sont variés, tous différents, et ont le temps d’être lus', () => {
    Object.values(TROUBLE_TALK).forEach((lines) => expect(new Set(lines).size).toBeGreaterThanOrEqual(5));
    expect(TROUBLE_TALK.rainbow).toContain(TREASURE);
    expect(all.length).toBeGreaterThan(120);
    expect(new Set([...all, ...LEAVING, ...RETURNING, ...SPOOL_SHOT, ...Object.values(PLACE_TALK).flat()]).size).toBe(
      all.length + LEAVING.length + RETURNING.length + SPOOL_SHOT.length + Object.values(PLACE_TALK).flat().length,
    );
    all.forEach((text) => expect(text.length, text).toBeLessThanOrEqual(125));
    all.forEach((text) => expect(text.length / readingSeconds(text), text).toBeLessThan(19));
  });
});
