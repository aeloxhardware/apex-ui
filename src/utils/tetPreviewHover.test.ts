import { describe, expect, it } from 'vitest';
import { tetPreviewBottomText } from './tetPreviewHover';

describe('tetPreviewBottomText', () => {
  it('donne la durée mesurée et TetraNet quand il a servi', () => {
    expect(tetPreviewBottomText({ total: 10, seconds: 12.34, mesher: 'tetranet' })).toBe(
      'Toile de tétraèdre générée en 12,3 s par le mailleur-tétraédraliseur Aelox Hardware TetraNet.',
    );
  });

  it("ne nomme pas TetraNet quand le moteur a employé TetGen", () => {
    expect(tetPreviewBottomText({ total: 10, seconds: 3, mesher: 'tetgen' })).toBe(
      'Toile de tétraèdre générée en 3 s par le mailleur-tétraédraliseur TetGen.',
    );
  });

  it("omet la durée quand le moteur ne l'a pas donnée", () => {
    expect(tetPreviewBottomText({ total: 10, seconds: null, mesher: null })).toBe(
      'Toile de tétraèdre générée par le mailleur-tétraédraliseur du moteur.',
    );
  });
});
