import { describe, expect, it } from 'vitest';
import { DEFAULT_ORBIT, drawModel, halvePixels, renderModel, type RenderModel } from './threeMfThumbnail';

// Cube de 10 mm posé sur le plateau (repère imprimante, Z vers le haut).
const CUBE = {
  name: 'cube',
  positions: [0, 0, 0, 10, 0, 0, 10, 10, 0, 0, 10, 0, 0, 0, 10, 10, 0, 10, 10, 10, 10, 0, 10, 10],
  indices: [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7],
};
const model = renderModel([CUBE]) as RenderModel;

/** Cadre occupé par le modèle : gauche, droite, haut, bas. */
function bounds(px: Uint8ClampedArray, width: number) {
  const box = { left: Infinity, right: 0, top: Infinity, bottom: 0 };
  for (let i = 0; i < px.length / 4; i++) {
    if (px[i * 4 + 3] === 0) continue;
    const [x, y] = [i % width, Math.floor(i / width)];
    box.left = Math.min(box.left, x);
    box.right = Math.max(box.right, x);
    box.top = Math.min(box.top, y);
    box.bottom = Math.max(box.bottom, y);
  }
  return [box.left, box.right, box.top, box.bottom] as const;
}

describe('renderModel', () => {
  it('ne donne rien à dessiner sans géométrie', () => {
    expect(renderModel([])).toBeNull();
    expect(renderModel([{ name: 'vide', positions: [], indices: [] }])).toBeNull();
  });
});

describe('drawModel', () => {
  it('remplit le modèle sans trou, sous tous les angles', () => {
    for (const yaw of [0, 1, 2.5, -1.7]) {
      const px = drawModel(model, 120, 80, { yaw, elevation: 0.5 }, false);
      expect(px[(40 * 120 + 60) * 4 + 3]).toBe(255);
    }
  });

  it("change l'image quand l'angle change", () => {
    const a = drawModel(model, 120, 80, { yaw: 0, elevation: 0.6 }, false);
    expect(a).not.toEqual(drawModel(model, 120, 80, { yaw: 1.2, elevation: 0.6 }, false));
  });

  it('garde le même cadrage à toute taille : la grande image recouvre exactement la miniature', () => {
    const small = bounds(drawModel(model, 240, 160, DEFAULT_ORBIT, false), 240);
    const large = bounds(drawModel(model, 960, 640, DEFAULT_ORBIT, false), 960);
    small.forEach((edge, i) => expect(Math.abs(edge - (large[i] ?? 0) / 4)).toBeLessThan(1.5));
  });

  it('lisse les bords sans changer de taille', () => {
    const px = drawModel(model, 120, 80, DEFAULT_ORBIT, true);
    expect(px).toHaveLength(120 * 80 * 4);
    const alphas = new Set(px.filter((_, i) => i % 4 === 3));
    expect([...alphas].some((a) => a > 0 && a < 255)).toBe(true);
  });
});

it('halvePixels garde la couleur du modèle sur ses bords', () => {
  // Un seul pixel sur quatre appartient au modèle : même couleur, un quart d'opacité.
  const px = new Uint8ClampedArray(16);
  px.set([200, 100, 50, 255], 4);
  expect([...halvePixels(px, 1, 1)]).toEqual([200, 100, 50, 64]);
});
