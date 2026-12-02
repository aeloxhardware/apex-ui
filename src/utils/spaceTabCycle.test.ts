import { describe, expect, it } from 'vitest';
import { currentSpaceTab, stepSpaceTab } from './spaceTabCycle';

describe('spaceTabCycle', () => {
  it('lit l’onglet courant', () => {
    expect(currentSpaceTab('3d-view', false)).toBe('box');
    expect(currentSpaceTab('3d-view', true)).toBe('layers');
    expect(currentSpaceTab('settings', false)).toBeNull();
    expect(currentSpaceTab('home', false)).toBeNull();
  });
  it('alterne uniquement entre Préparation et Prévisualisation', () => {
    expect(stepSpaceTab('box')).toBe('layers');
    expect(stepSpaceTab('layers')).toBe('box');
    expect(stepSpaceTab(null)).toBe('box');
  });
});
