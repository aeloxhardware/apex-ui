import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => {
    store.set(k, v);
  },
});
const { applyArdorSkin, setArdorSkinEnabled } = await import('./ardorSkin');

describe('lissage non planaire d’Element Ardor (R-034)', () => {
  beforeEach(() => {
    store.clear();
    setArdorSkinEnabled(false);
  });

  it('est actif par défaut (aucun choix mémorisé) et envoie relief: {} et skin: {}', async () => {
    store.clear();
    vi.resetModules();
    const fresh = await import('./ardorSkin');
    expect(fresh.isArdorSkinEnabled()).toBe(true);
    const params: Record<string, unknown> = { resolution: 2 };
    fresh.applyArdorSkin(params);
    expect(params).toEqual({ resolution: 2, skin: {}, relief: {} });
  });

  it('respecte un choix « éteint » mémorisé et n’envoie alors ni skin ni relief', async () => {
    store.set('apex-ardor-skin-enabled', 'false');
    vi.resetModules();
    const fresh = await import('./ardorSkin');
    expect(fresh.isArdorSkinEnabled()).toBe(false);
    const params: Record<string, unknown> = { resolution: 2 };
    fresh.applyArdorSkin(params);
    expect(params).toEqual({ resolution: 2 });
  });

  it('envoie relief: {} et skin: {} quand il est actif, et mémorise le choix', () => {
    setArdorSkinEnabled(true);
    const params: Record<string, unknown> = {};
    applyArdorSkin(params);
    expect(params.skin).toEqual({});
    expect(params.relief).toEqual({});
    expect(store.get('apex-ardor-skin-enabled')).toBe('true');
  });

  it('garde les réglages avancés quand il est actif, les retire quand il est éteint', () => {
    const on: Record<string, unknown> = { skin: { thickness: 0.3 } };
    applyArdorSkin(on, true);
    expect(on.skin).toEqual({ thickness: 0.3 });
    const off: Record<string, unknown> = { skin: { thickness: 0.3 }, relief: { angle_deg: 60 } };
    applyArdorSkin(off, false);
    expect('skin' in off).toBe(false);
    expect('relief' in off).toBe(false);
  });
});
