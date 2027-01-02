import { describe, expect, it } from 'vitest';
import { printbedInsets } from './metrics';

describe('place prise par Apex Printbed', () => {
  it('ne prend que le rail tant que le tiroir est fermé', () => {
    expect(printbedInsets('box', false, true)).toEqual({ top: 56, right: 0, bottom: 28, left: 76 });
    expect(printbedInsets('box', true, true).left).toBe(416);
  });

  it('garde la lecture en bas de la Prévisualisation, et le panneau de Modélisation à gauche', () => {
    expect(printbedInsets('layers', false, true).bottom).toBe(72);
    expect(printbedInsets('layers', false, false).bottom).toBe(238);
    expect(printbedInsets('settings', false, true).left).toBe(340);
  });

  it('donne à l’Accueil le panneau de gauche et la bande du bas', () => {
    expect(printbedInsets('home', false, false)).toEqual({ top: 56, right: 0, bottom: 238, left: 340 });
  });
});
