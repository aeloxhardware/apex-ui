import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fideleInsets, METRICS, plateMargins } from './metrics';

const scss = readFileSync('src/shell/fidele/_metrics.scss', 'utf8');
const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

describe('cotes du thème Fidèle', () => {
  it.each(Object.entries(METRICS))('%s : même valeur dans la feuille de style', (name, value) => {
    expect(scss).toContain(`$${kebab(name)}: ${value}px;`);
  });

  it('laisse à la vue 3D la place entre les panneaux de chaque espace', () => {
    expect(fideleInsets('box', { width: 1440, height: 900 }, false)).toEqual({ top: 78, right: 0, bottom: 28, left: 336 });
    expect(fideleInsets('layers', { width: 1440, height: 900 }, false)).toEqual({ top: 78, right: 0, bottom: 212, left: 336 });
    expect(fideleInsets('layers', { width: 1280, height: 800 }, true)).toEqual({ top: 78, right: 0, bottom: 72, left: 310 });
    expect(fideleInsets('developer', { width: 1440, height: 900 }, false)).toEqual({ top: 78, right: 0, bottom: 28, left: 0 });
  });

  it('garde les mêmes bords à l’Accueil et en Prévisualisation', () => {
    for (const [width, height] of [
      [1440, 900],
      [1280, 720],
    ] as const) {
      for (const folded of [false, true]) {
        expect(fideleInsets('home', { width, height }, folded)).toEqual(fideleInsets('layers', { width, height }, folded));
      }
    }
  });

  it('suit les tailles choisies à la souris', () => {
    const view = { width: 1440, height: 900 };
    expect(fideleInsets('layers', view, false, { dock: 420, band: 300 })).toMatchObject({ bottom: 328, left: 420 });
    expect(fideleInsets('layers', view, true, { dock: null, band: 300 })).toMatchObject({ bottom: 72, left: 336 });
  });

  it('garde le plateau à côté du panneau de Prévisualisation', () => {
    expect(plateMargins('box').right).toBe(0);
    expect(plateMargins('layers').right).toBeGreaterThan(METRICS.sheetWidth + METRICS.sheetGap);
  });
});
