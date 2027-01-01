import { describe, expect, it } from 'vitest';
import {
  BLAST_S,
  calmAt,
  frameBlast,
  gripAt,
  haloAt,
  IGNITION_GAP_S,
  lingerAt,
  outlived,
  PULL_S,
  pullAt,
  SETTLED_S,
  swallowedAt,
  vaporAt,
} from './explosionTimeline';

const times = (from: number, to: number, count = 200) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);

describe('déroulé de l’explosion', () => {
  it('part d’une interface intacte et la rend intacte', () => {
    for (const t of [-PULL_S, SETTLED_S, BLAST_S]) {
      expect(pullAt(t)).toBeCloseTo(0);
      expect(calmAt(t)).toBe(0);
    }
    expect(pullAt(-0.001)).toBe(1);
  });

  it('ne bouge l’interface que contrastes calmés : sinon les textes feraient des éclairs', () => {
    const moving = times(-PULL_S, SETTLED_S).filter((t) => Math.abs(pullAt(t)) > 1e-9);
    expect(moving.length).toBeGreaterThan(50);
    for (const t of moving) expect(calmAt(t)).toBeGreaterThan(0.99);
  });

  it('une image arrivée en retard est calmée avant d’être tirée', () => {
    for (const since of times(0, 0.3)) {
      const { calm, pull } = gripAt(since);
      if (pull > 0) expect(calm).toBe(1);
    }
    expect(gripAt(-1)).toEqual({ calm: 0, pull: 0 });
    expect(gripAt(1)).toEqual({ calm: 1, pull: 1 });
  });

  it('avale la bobine avant l’allumage', () => {
    expect(swallowedAt(-PULL_S)).toBe(1);
    expect(swallowedAt(-0.01)).toBe(0);
  });

  it('halo et anneau montent puis s’éteignent, sans jamais repartir', () => {
    const turns = (values: number[]) => {
      const ways = values.slice(1).map((v, i) => Math.sign(v - (values[i] ?? 0)));
      return ways.filter((way) => way !== 0).filter((way, i, all) => i > 0 && way !== all[i - 1]).length;
    };
    expect(turns(times(0, BLAST_S).map(haloAt))).toBe(1);
    expect(turns(times(0, BLAST_S).map((t) => vaporAt(t)[3]))).toBe(1);
    expect(haloAt(BLAST_S)).toBe(0);
    expect(vaporAt(BLAST_S)[3]).toBe(0);
  });

  it('l’anneau reste fin tant qu’il est invisible : épais, il figerait l’application à l’allumage', () => {
    for (const t of times(0, BLAST_S)) {
      const [radius, , thickness, veil] = vaporAt(t);
      expect(thickness).toBeLessThan(0.06);
      if (t < 0.12) expect([radius < 0.2, veil]).toEqual([true, 0]);
    }
  });

  it('en plein air, l’anneau part du milieu de la boule et non du chapeau', () => {
    expect(vaporAt(0, false)[1]).toBe(0);
    expect(vaporAt(0)[1]).toBeCloseTo(0.22);
    expect(vaporAt(2, false)[0]).toBe(vaporAt(2)[0]);
  });

  it('fond le feu dans ses images passées tant qu’il bouillonne, la fumée bien moins', () => {
    expect(lingerAt(0.2)).toBe(0);
    expect(lingerAt(2)).toBeGreaterThan(0.2);
    expect(lingerAt(6)).toBeCloseTo(0.08);
  });
});

describe('explosions qui se suivent', () => {
  it('abrège celles qui brûlent encore, et n’en laisse que deux', () => {
    expect(outlived([0], IGNITION_GAP_S)).toEqual([0]);
    expect(outlived([0], 6)).toEqual([]);
    expect(outlived([0, 5], 10)).toEqual([0]);
  });
});

describe('place de l’explosion', () => {
  const view = { width: 1920, height: 1080 };

  it('jaillit du bord vers l’intérieur', () => {
    expect(frameBlast({ x: 900, y: 1080, inX: 0, inY: -1 }, view)).toMatchObject({ axis: [0, 1], wall: true, ground: 0 });
    expect(frameBlast({ x: 900, y: 0, inX: 0, inY: 1 }, view).axis).toEqual([0, -1]);
    expect(frameBlast({ x: 0, y: 500, inX: 1, inY: 0 }, view).axis).toEqual([1, 0]);
    expect(frameBlast({ x: 1920, y: 500, inX: -1, inY: 0 }, view).axis).toEqual([-1, 0]);
  });

  it('en pleine fenêtre, monte sans bord et retombe au bas de la fenêtre', () => {
    const { axis, wall, ground, scale } = frameBlast({ x: 900, y: 500, inX: 0, inY: 0 }, view);
    expect({ axis, wall }).toEqual({ axis: [0, 1], wall: false });
    expect(ground * scale).toBeCloseTo(580);
  });

  it('ne dépasse jamais la part de fenêtre dont l’innocuité est mesurée', () => {
    expect(frameBlast({ x: 0, y: 0, inX: 1, inY: 0 }, view).scale).toBeCloseTo(567);
  });
});
