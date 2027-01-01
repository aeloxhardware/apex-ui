import { describe, expect, it, vi } from 'vitest';

vi.stubGlobal('window', new EventTarget());
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined });
const setPanPerspective = vi.fn();
vi.mock('./panPerspectivePrefs', () => ({ setPanPerspective }));
const { followAlignedViews, isAlignedView } = await import('./autoPerspective');
const { emitApex } = await import('@/events/apexEvents');
const { filamentCost, formatCost, massOf } = await import('./filamentCost');
const { stlNames } = await import('./exportModels');
const { getViewModes, modelOpacity, subscribeViewModes, toggleViewMode } = await import('./viewModes');

const HALF = Math.PI / 2;

describe('modes d’affichage', () => {
  it('bascule un mode et prévient ses abonnés', () => {
    const heard = vi.fn();
    const off = subscribeViewModes(heard);
    toggleViewMode('xray');
    expect(getViewModes().has('xray')).toBe(true);
    toggleViewMode('xray');
    expect(getViewModes().has('xray')).toBe(false);
    off();
    expect(heard).toHaveBeenCalledTimes(2);
  });

  it('le focus passe avant l’exclusion et les rayons X, et n’estompe rien sans sélection', () => {
    const other = { selected: false, printable: true, anySelected: true };
    expect(modelOpacity(new Set(['focus', 'xray']), other)).toBe(0.15);
    expect(modelOpacity(new Set(['focus']), { ...other, anySelected: false })).toBe(1);
    expect(modelOpacity(new Set(['xray']), { ...other, printable: false })).toBe(0.3);
    expect(modelOpacity(new Set(['xray']), other)).toBe(0.4);
  });
});

describe('perspective automatique', () => {
  it('reconnaît les vues de face, de côté et de dessus, pas les vues de biais', () => {
    expect(isAlignedView(-HALF, HALF)).toBe(true);
    expect(isAlignedView(Math.PI, HALF)).toBe(true);
    expect(isAlignedView(0.7, 0.01)).toBe(true);
    expect(isAlignedView(0.7, HALF)).toBe(false);
    expect(isAlignedView(-HALF, 1)).toBe(false);
  });

  it('ne change la projection qu’en entrant ou en sortant, et rend la perspective à l’arrêt', () => {
    const at = (alpha: number, beta: number) =>
      emitApex('apex-camera-updated', { alpha, beta } as Parameters<typeof emitApex<'apex-camera-updated'>>[1]);
    const stop = followAlignedViews();
    at(0.5, 1);
    at(-HALF, HALF);
    at(-HALF, HALF);
    stop();
    expect(setPanPerspective.mock.calls).toEqual([[true], [false], [true]]);
  });
});

describe('export et coût', () => {
  it('donne des noms de fichier permis et tous différents', () => {
    expect(stlNames(['Pièce.stl', 'pièce.glb', 'a/b:c.stl', '.stl'])).toEqual(['Pièce.stl', 'pièce (2).stl', 'a_b_c.stl', 'Objet.stl']);
  });

  it('calcule le prix de la matière, ou dit qu’il est inconnu', () => {
    expect(massOf({ a: { massG: 100 }, b: { massG: 150 } })).toBe(250);
    expect(filamentCost(250, 20)).toBe(5);
    expect(filamentCost(250, null)).toBeNull();
    expect(filamentCost(250, 0)).toBeNull();
    expect(filamentCost(0, 20)).toBeNull();
    expect(formatCost(1.234)).toBe('1,23');
  });
});
