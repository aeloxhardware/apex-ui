import { useSyncExternalStore } from 'react';

/** Réglage demandé par la recherche : le panneau Traitement ouvre sa page et le montre. */
export interface SettingsTarget {
  id: string;
  page: number;
}

let target: SettingsTarget | null = null;
const listeners = new Set<() => void>();

export function showSetting(next: SettingsTarget | null) {
  target = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useSettingsTarget = () => useSyncExternalStore(subscribe, () => target);
