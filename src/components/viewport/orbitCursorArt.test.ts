import { describe, expect, it } from 'vitest';
import { drawOrbitCursor, ORBIT_CURSOR_HALF, viewAngles } from './orbitCursorArt';
import { HOME_VIEW } from './plateGeometry';
import { formatAngle } from '@/utils/orbitDialPrefs';

const HALF_PI = Math.PI / 2;

/** Contexte 2D qui retient les points tracés et les textes écrits. */
function recorder() {
  const points: [number, number][] = [];
  const texts = new Set<string>();
  const record = {
    beginPath: () => undefined,
    closePath: () => undefined,
    stroke: () => undefined,
    fill: () => undefined,
    strokeText: () => undefined,
    lineTo: (x: number, y: number) => points.push([x, y]),
    arc: (x: number, y: number) => points.push([x, y]),
    fillText: (text: string, x: number, y: number) => {
      texts.add(text);
      points.push([x, y]);
    },
  };
  return { ctx: record as unknown as CanvasRenderingContext2D, points, texts };
}

describe('viewAngles', () => {
  it('lit 0° de tour sur la vue de face, celle de l’ouverture', () => {
    expect(viewAngles(HOME_VIEW).turn).toBe(0);
  });

  it('compte le tour de 0 à 359, quel que soit le nombre de tours faits', () => {
    expect(viewAngles({ alpha: 0, beta: 1 }).turn).toBe(90);
    expect(viewAngles({ alpha: -Math.PI, beta: 1 }).turn).toBe(270);
    expect(viewAngles({ alpha: -HALF_PI + 6 * Math.PI, beta: 1 }).turn).toBe(0);
  });

  it('donne 90° de dessus, 0° à hauteur du plateau, négatif de dessous', () => {
    expect(viewAngles({ alpha: 0, beta: 0 }).tilt).toBe(90);
    expect(viewAngles({ alpha: 0, beta: HALF_PI }).tilt).toBe(0);
    expect(viewAngles({ alpha: 0, beta: Math.PI }).tilt).toBe(-90);
  });
});

describe('drawOrbitCursor', () => {
  it.each([0.01, 0.6, HALF_PI, 2.4, Math.PI - 0.01])('tient dans son carré et écrit ses deux angles (bêta %s)', (beta) => {
    for (const unit of ['deg', 'rad', 'gon'] as const) {
      for (let alpha = 0; alpha < 6.3; alpha += 0.35) {
        const { ctx, points, texts } = recorder();
        drawOrbitCursor(ctx, { alpha, beta }, { turn: unit, tilt: unit });
        const { turn, tilt } = viewAngles({ alpha, beta });
        expect([...texts].sort()).toEqual([...new Set([formatAngle(turn, unit), formatAngle(tilt, unit)])].sort());
        expect(Math.max(...points.flat().map(Math.abs))).toBeLessThan(ORBIT_CURSOR_HALF - 6);
      }
    }
  });

  it('n’écrit aucun angle quand les deux cadrans sont désactivés', () => {
    const { ctx, texts } = recorder();
    drawOrbitCursor(ctx, HOME_VIEW, { turn: 'off', tilt: 'off' });
    expect(texts.size).toBe(0);
  });
});
