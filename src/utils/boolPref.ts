/** Choix oui/non de l'utilisateur, gardé dans `localStorage` et suivi par React. */
import { useSyncExternalStore } from 'react';

function readStored(key: string): boolean {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false; // localStorage indisponible
  }
}

/** Faux par défaut. */
export function boolPref(key: string) {
  let value = readStored(key);
  const listeners = new Set<() => void>();
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  const set = (next: boolean) => {
    value = next;
    try {
      localStorage.setItem(key, next ? '1' : '0');
    } catch {
      // no-op : le choix vaut pour cette séance.
    }
    listeners.forEach((listener) => listener());
  };
  const get = (): boolean => value;
  const use = (): boolean => useSyncExternalStore(subscribe, get);
  return { get, set, use };
}
