import { describe, expect, it } from 'vitest';
import { frameHome, insidePolygon, plateKeyShape, rimOf } from './plateGeometry';

const PLATE = { width: 220, depth: 220, height: 140 };

describe('frameHome', () => {
  it('reprend l’échelle et la place du plateau de la maquette à 1440 × 900', () => {
    // Vue 3D de la maquette : 1104 × 794 px, à 336 px du bord gauche et 78 px du haut.
    const view = { width: 1104, height: 794 };
    const f = frameHome(PLATE, view, { left: 40, top: 50, right: 0, bottom: 6 });
    expect(f.scale).toBeCloseTo(2.943, 2);
    expect(336 + ((f.shiftX + 1) / 2) * view.width).toBeCloseTo(854.96, 1);
    expect(78 + ((1 - f.shiftY) / 2) * view.height).toBeCloseTo(452.51, 1);
  });

  it('rapetisse le plateau quand la vue rétrécit, sans jamais l’inverser', () => {
    const margins = { left: 40, top: 50, right: 0, bottom: 6 };
    const wide = frameHome(PLATE, { width: 1100, height: 790 }, margins);
    const small = frameHome(PLATE, { width: 700, height: 500 }, margins);
    expect(small.scale).toBeLessThan(wide.scale);
    expect(frameHome(PLATE, { width: 30, height: 20 }, margins).scale).toBeGreaterThan(0);
  });
});

describe('plateKeyShape', () => {
  it('pose les touches hors du plateau, dans l’ordre, sans chevauchement', () => {
    const keys = [0, 1, 2, 3].map((i) => plateKeyShape(PLATE, 'front', i, 4));
    keys.forEach(({ outline, center }) => {
      outline.forEach(([, y]) => expect(y).toBeLessThan(-110));
      expect(insidePolygon(center, outline)).toBe(true);
    });
    const spans = keys.map(({ outline }) => outline.map(([x]) => x));
    expect(Math.max(...(spans[0] ?? []))).toBeLessThan(Math.min(...(spans[1] ?? [])));
  });

  it('met la première touche de droite au fond du plateau', () => {
    expect(plateKeyShape(PLATE, 'side', 0, 7).center[1]).toBeGreaterThan(plateKeyShape(PLATE, 'side', 6, 7).center[1]);
  });
});

describe('rangs ajoutés', () => {
  it('pose les touches de gauche en miroir, et un second rang plus loin du plateau', () => {
    const inner = plateKeyShape(PLATE, 'left', 0, 7, { offset: 0, depth: 26 });
    const outer = plateKeyShape(PLATE, 'left', 0, 7, { offset: 36, depth: 22 });
    expect(inner.center[0]).toBeLessThan(-110);
    expect(inner.center[1]).toBeGreaterThan(0);
    expect(outer.center[0]).toBeLessThan(inner.center[0]);
  });

  it('cadre plus petit quand les touches débordent davantage', () => {
    const view = { width: 900, height: 700 };
    const margins = { left: 0, top: 0, right: 0, bottom: 0 };
    const wide = frameHome(PLATE, view, { ...margins, rim: { left: rimOf(58), right: rimOf(58) } });
    expect(wide.scale).toBeLessThan(frameHome(PLATE, view, margins).scale);
  });
});

describe('insidePolygon', () => {
  it('distingue dedans et dehors', () => {
    const square = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ] as const;
    expect(insidePolygon([5, 5], square)).toBe(true);
    expect(insidePolygon([15, 5], square)).toBe(false);
  });
});
