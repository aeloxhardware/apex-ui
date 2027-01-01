import { expect, it, vi } from 'vitest';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => store.set(k, v),
});

it('n’envoie les inter-couches au moteur que coupées, et retient le choix', async () => {
  const first = await import('./aeolisInterLayers');
  expect(first.aeolisInterLayerParams()).toEqual({});
  first.setAeolisInterLayers(false);
  expect(first.aeolisInterLayerParams()).toEqual({ intermediate_layers: false });

  vi.resetModules();
  const reloaded = await import('./aeolisInterLayers');
  expect(reloaded.aeolisInterLayerParams()).toEqual({ intermediate_layers: false });
  reloaded.setAeolisInterLayers(true);
  expect(reloaded.aeolisInterLayerParams()).toEqual({});
});
