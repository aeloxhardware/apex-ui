import { describe, expect, it } from 'vitest';
import { axisRows, machineRanges, positionInRange } from './bandAxes';
import { formatNumber, sectionLabel, sectionRange, speedLabel } from './bandFormat';
import { MAX_SECTIONS, buildBandModel, friezeRatio, tickRanks, unitAt, unitAtRatio, unitStart, type BandData } from './bandModel';

/** Fichier cartésien : `tilts[L]` est l'inclinaison de la couche L, `perLayer` dépôts par couche. */
function layered(tilts: number[], perLayer = 4): BandData {
  const moves = tilts.flatMap((b) => Array.from({ length: perLayer }, () => ({ b, extruding: true })));
  return { kind: 'cartesian', moves, layerIndex: Uint32Array.from(moves, (_, k) => Math.floor(k / perLayer)) };
}

function built(data: BandData) {
  const model = buildBandModel(data);
  if (!model) throw new Error('modèle attendu');
  return model;
}

describe('buildBandModel', () => {
  it('ne donne rien pour un fichier vide', () => {
    expect(buildBandModel({ kind: 'cartesian', moves: [], layerIndex: new Uint32Array(0) })).toBeNull();
  });

  it('gère une seule couche', () => {
    const model = built(layered([0]));
    expect(model.count).toBe(1);
    expect(model.sections).toEqual([{ first: 0, last: 0, min: 0, max: 0, variable: false }]);
    expect(unitAt(model, 3)).toBe(0);
    expect(friezeRatio(model, 2, 4)).toBeCloseTo(0.5);
  });

  it('groupe les couches consécutives de même inclinaison', () => {
    const model = built(layered([0, 0, 0.4, 38, 38, 76]));
    expect(model.sections.map((s) => [s.first, s.last, sectionLabel(s)])).toEqual([
      [0, 2, 'Inclinaison 0°'],
      [3, 4, 'Inclinaison 38°'],
      [5, 5, 'Inclinaison 76°'],
    ]);
  });

  it("ignore l'inclinaison des trajets à vide et comble les couches sans dépôt", () => {
    const moves = [
      { b: 0, extruding: true },
      { b: 90, extruding: false },
      { b: 45, extruding: false },
      { b: 0, extruding: true },
    ];
    const model = built({ kind: 'cartesian', moves, layerIndex: [0, 0, 1, 2] });
    expect(model.count).toBe(3);
    expect(model.sections).toHaveLength(1);
  });

  it('trouve la couche d’un mouvement, jusqu’à la dernière', () => {
    const model = built(layered([0, 0, 0], 5));
    expect(Array.from(model.starts ?? [])).toEqual([0, 5, 10]);
    expect([0, 4.9, 5, 14, 999].map((t) => unitAt(model, t))).toEqual([0, 0, 1, 2, 2]);
    expect(unitStart(model, 99)).toBe(10);
    expect(unitStart(model, -1)).toBe(0);
    expect(unitAtRatio(model, 1)).toBe(2);
    expect(friezeRatio(model, 14, 15)).toBeLessThanOrEqual(1);
    expect(friezeRatio(model, 10, 15)).toBeCloseTo(2 / 3);
  });

  it('n’invente pas de couche pour un fichier polaire : l’unité est le point', () => {
    const moves = [0, 0, 10, 10, 10].map((b) => ({ b, extruding: true }));
    const model = built({ kind: 'polar', moves, layerIndex: new Uint32Array(5) });
    expect(model).toMatchObject({ unit: 'point', count: 5, starts: null });
    expect(model.sections.map((s) => [s.first, s.last])).toEqual([
      [0, 1],
      [2, 4],
    ]);
    expect(unitAt(model, 3.7)).toBe(3);
    expect(unitStart(model, 3)).toBe(3);
  });

  it('limite à 8 sections et dit « variable », en couvrant tout le fichier sans trou', () => {
    const tilts = [...Array.from({ length: 50 }, () => 0), ...Array.from({ length: 40 }, (_, i) => (i % 2) * 30)];
    const { sections } = built(layered(tilts, 1));
    expect(sections.length).toBeLessThanOrEqual(MAX_SECTIONS);
    expect(sections[0]).toMatchObject({ first: 0, variable: false });
    expect(sections[sections.length - 1]).toMatchObject({ last: 89, variable: true, min: 0, max: 30 });
    sections.slice(1).forEach((s, i) => expect(s.first).toBe((sections[i]?.last ?? 0) + 1));
  });

  it('reste borné quand toutes les unités changent', () => {
    const { sections } = built(
      layered(
        Array.from({ length: 5000 }, (_, i) => i % 90),
        1,
      ),
    );
    expect(sections.length).toBeLessThanOrEqual(MAX_SECTIONS);
    expect(sections[sections.length - 1]?.last).toBe(4999);
  });
});

describe('textes et axes', () => {
  it('écrit les nombres à la française', () => {
    expect(formatNumber(12.44, 1)).toBe('12,4');
    expect(formatNumber(-3, 0)).toBe('−3');
    expect(formatNumber(-0.01, 1)).toBe('0,0');
    expect(speedLabel(0.01)).toBe('0,01×');
    expect(sectionRange({ first: 0, last: 0, min: 0, max: 0, variable: false }, 'layer')).toBe('couche 1');
    expect(sectionRange({ first: 1, last: 3, min: 0, max: 40, variable: true }, 'point')).toBe('0° à 40°, points 2 à 4');
  });

  it('gradue sans doublon', () => {
    expect(tickRanks(412)).toEqual([1, 103, 206, 309, 412]);
    expect(tickRanks(1)).toEqual([1]);
  });

  it('ne donne une plage que lorsqu’elle est connue dans le même repère', () => {
    const head = { x: 0, y: 0, z: 70, b: 10, c: 0 };
    const ranges = machineRanges([220, 200], '140');
    expect(axisRows(false, head, ranges).map((r) => [r.name, r.range])).toEqual([
      ['X', [-110, 110]],
      ['Y', [-100, 100]],
      ['Z', [0, 140]],
      ['B', null],
      ['C', null],
    ]);
    expect(axisRows(true, head, ranges).map((r) => [r.name, r.range])).toEqual([
      ['R', null],
      ['C', null],
      ['Z', null],
      ['B', null],
    ]);
    expect(machineRanges(null, 'Inconnu')).toEqual({ x: null, y: null, z: null });
    expect(positionInRange(200, [0, 140])).toBe(1);
    expect(positionInRange(70, [0, 140])).toBe(0.5);
  });
});
