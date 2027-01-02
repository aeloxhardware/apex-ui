import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
});

/** Recharge les modules : ils relisent le stockage comme au lancement. */
async function load() {
  vi.resetModules();
  const settings = await import('./engineSettings');
  const presets = await import('./processPresets');
  const height = settings.getEngineSetting('layers.layer_height_base')!;
  return { ...settings, ...presets, height };
}

beforeEach(() => store.clear());

describe('préréglages de traitement', () => {
  it('enregistre, choisit, rétablit, supprimer, et survit au relancement', async () => {
    const a = await load();
    const base = a.appDefaultOf(a.height);
    a.setEngineSettingValue(a.height, 0.16);
    expect(a.isProcessPresetModified()).toBe(true);
    expect(a.saveProcessPreset('  Fin  ')).toBe(true);
    expect(a.selectedProcessPreset().name).toBe('Fin');
    expect(a.isProcessPresetModified()).toBe(false);

    a.selectProcessPreset(a.FACTORY_PRESET.name);
    expect(a.getEngineSettingValue(a.height)).toBe(base);

    const b = await load();
    b.selectProcessPreset('Fin');
    expect(b.getEngineSettingValue(b.height)).toBe(0.16);
    b.setEngineSettingValue(b.height, 0.24);
    expect(b.isProcessPresetModified()).toBe(true);
    b.selectProcessPreset('Fin');
    expect(b.getEngineSettingValue(b.height)).toBe(0.16);

    b.deleteProcessPreset('Fin');
    expect(b.listProcessPresets()).toEqual([b.FACTORY_PRESET]);
    expect(b.getEngineSettingValue(b.height)).toBe(0.16);
    expect(b.isProcessPresetModified()).toBe(true);
  });

  it("n'écrase ni ne supprime le préréglage d'usine, et ne remplace que le préréglage choisi", async () => {
    const a = await load();
    expect(a.saveProcessPreset(a.FACTORY_PRESET.name)).toBe(false);
    expect(a.saveProcessPreset(' ')).toBe(false);
    a.deleteProcessPreset(a.FACTORY_PRESET.name);
    expect(a.listProcessPresets()).toEqual([a.FACTORY_PRESET]);
    a.saveProcessPreset('A');
    a.saveProcessPreset('B');
    expect(a.saveProcessPreset('A')).toBe(false);
    a.setEngineSettingValue(a.height, 0.16);
    expect(a.saveProcessPreset('B')).toBe(true);
    expect(a.selectedProcessPreset().values).toEqual({ [a.height.path]: 0.16 });
    expect(a.listProcessPresets()).toHaveLength(3);
  });

  it('ignore un stockage illisible ou étranger', async () => {
    store.set('apex.processPresets', '{pas du json');
    store.set('apex.processPreset', 'Disparu');
    const a = await load();
    expect(a.listProcessPresets()).toEqual([a.FACTORY_PRESET]);
    expect(a.selectedProcessPreset()).toBe(a.FACTORY_PRESET);
    store.set('apex.processPresets', JSON.stringify([null, { name: a.FACTORY_PRESET.name, values: {} }, { name: 'X' }]));
    const b = await load();
    expect(b.listProcessPresets()).toEqual([b.FACTORY_PRESET]);
  });
});
