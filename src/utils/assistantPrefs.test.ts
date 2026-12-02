import { afterEach, describe, expect, it, vi } from 'vitest';
import { booleanPref } from './assistantPrefs';

function stubStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  });
  return data;
}

afterEach(() => vi.unstubAllGlobals());

describe('booleanPref', () => {
  it('vaut sa valeur par défaut tant que rien n’est enregistré', () => {
    stubStorage();
    expect(booleanPref('k1', true).get()).toBe(true);
    expect(booleanPref('k2', false).get()).toBe(false);
  });

  it('relit la valeur enregistrée, vraie ou fausse', () => {
    stubStorage({ a: 'false', b: 'true' });
    expect(booleanPref('a', true).get()).toBe(false);
    expect(booleanPref('b', false).get()).toBe(true);
  });

  it('enregistre le changement et prévient les abonnés, jusqu’au désabonnement', () => {
    const data = stubStorage();
    const pref = booleanPref('k', true);
    const seen: boolean[] = [];
    const off = pref.subscribe((v) => seen.push(v));
    pref.set(false);
    expect(pref.get()).toBe(false);
    expect(data.get('k')).toBe('false');
    off();
    pref.set(true);
    expect(seen).toEqual([false]);
  });

  it('reste utilisable quand localStorage est indisponible (navigation privée, tests)', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('bloqué');
      },
      setItem: () => {
        throw new Error('bloqué');
      },
    });
    const pref = booleanPref('k', true);
    expect(pref.get()).toBe(true);
    pref.set(false);
    expect(pref.get()).toBe(false);
  });
});
