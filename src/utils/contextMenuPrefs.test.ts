import { afterEach, describe, expect, it, vi } from 'vitest';
import { getMenuStyle, menuUseOf, setMenuStyle } from './contextMenuPrefs';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('apparence du menu contextuel', () => {
  it('Deux volets à la souris, la Roue au doigt et dans Apex Printbed', () => {
    const none = { finger: false, coarse: false, printbed: false };
    expect(getMenuStyle(menuUseOf(none))).toBe('panes');
    for (const by of ['finger', 'coarse', 'printbed']) expect(getMenuStyle(menuUseOf({ ...none, [by]: true })), by).toBe('wheel');
  });

  it('les deux choix sont indépendants', () => {
    setMenuStyle('mouse', 'search');
    expect(getMenuStyle('mouse')).toBe('search');
    expect(getMenuStyle('touch')).toBe('wheel');
    setMenuStyle('mouse', 'panes');
  });

  it('un choix enregistré est relu, un choix inconnu est ignoré', async () => {
    const stored: Record<string, string> = { 'apex-context-menu-mouse': 'cascade', 'apex-context-menu-touch': 'barre' };
    vi.stubGlobal('localStorage', { getItem: (key: string) => stored[key] ?? null, setItem: vi.fn() });
    vi.resetModules();
    const prefs = await import('./contextMenuPrefs');
    expect(prefs.getMenuStyle('mouse')).toBe('cascade');
    expect(prefs.getMenuStyle('touch')).toBe('wheel');
  });
});
