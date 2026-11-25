import { describe, expect, it } from 'vitest';
import { currentSpaceTab, stepSpaceTab } from './spaceTabCycle';

describe('spaceTabCycle', () => {
  it('lit l’onglet courant', () => {
    expect(currentSpaceTab('3d-view', false)).toBe('box');
    expect(currentSpaceTab('3d-view', true)).toBe('layers');
    expect(currentSpaceTab('settings', false)).toBe('settings');
    expect(currentSpaceTab('home', false)).toBeNull();
  });
  it('avance et recule en boucle', () => {
    expect(stepSpaceTab('box', 1)).toBe('layers');
    expect(stepSpaceTab('params', 1)).toBe('box');
    expect(stepSpaceTab('box', -1)).toBe('params');
    expect(stepSpaceTab('developer', -1)).toBe('settings');
  });
  it('depuis l’Accueil : premier (Tab) ou dernier (Maj+Tab)', () => {
    expect(stepSpaceTab(null, 1)).toBe('box');
    expect(stepSpaceTab(null, -1)).toBe('params');
  });
});
