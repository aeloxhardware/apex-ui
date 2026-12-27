import { describe, expect, it } from 'vitest';
import { homePanelMotion } from './homePanelMotion';

describe('homePanelMotion', () => {
  it("pendant l'intro, le panneau est invisible mais déjà à sa place (le logo vole vers le bon endroit)", () => {
    for (const axis of ['x', 'y'] as const) {
      const m = homePanelMotion(false, axis);
      expect(m.initial).toEqual({ opacity: 0, [axis]: 0 });
      expect(m.animate).toEqual({ opacity: 0, [axis]: 0 });
    }
  });

  it('hors intro, il glisse jusqu’à sa place', () => {
    expect(homePanelMotion(true).initial).toEqual({ opacity: 0, y: 16 });
    expect(homePanelMotion(true, 'x').initial).toEqual({ opacity: 0, x: 24 });
    expect(homePanelMotion(true).animate).toEqual({ opacity: 1, y: 0 });
  });
});
