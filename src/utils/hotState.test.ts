import { describe, expect, it } from 'vitest';
import { keepAcrossHotReload } from './hotState';

describe('keepAcrossHotReload', () => {
  it("rend au module rechargé l'état de sa version précédente, au lieu de repartir de zéro", () => {
    const hot = { data: {} };
    const before = keepAcrossHotReload<{ path: string | null }>(hot, { path: null });
    before.path = 'C:/p/a.3mf';
    const after = keepAcrossHotReload<{ path: string | null }>(hot, { path: null });
    expect(after.path).toBe('C:/p/a.3mf');
    expect(after).toBe(before); // l'ancienne version, encore tenue par un écouteur, voit les mêmes valeurs
  });

  it("prend l'état initial dans l'application livrée (pas de rechargement à chaud)", () => {
    const initial = { path: null };
    expect(keepAcrossHotReload(undefined, initial)).toBe(initial);
  });
});
