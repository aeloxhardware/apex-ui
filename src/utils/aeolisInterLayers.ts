// Option « Inter-couches » d'Element Aeolis (R-024, `intermediate_layers` de `AeolisSliceParams`) : active par défaut
// dans le moteur, qui ne reçoit donc le champ que quand elle est coupée. Choix mémorisé sur la machine.
// Même patron que ardorSkin.ts (singleton + écouteurs).
import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'apex-aeolis-inter-layers';

function readEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

let enabled = readEnabled();
const listeners = new Set<() => void>();

const isEnabled = (): boolean => enabled;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setAeolisInterLayers(next: boolean) {
  enabled = next;
  try {
    localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    /* localStorage indisponible */
  }
  listeners.forEach((l) => l());
}

export const useAeolisInterLayers = (): boolean => useSyncExternalStore(subscribe, isEnabled);

/** Paramètre à envoyer : seulement ce qui diffère du défaut du moteur. */
export const aeolisInterLayerParams = (): { intermediate_layers?: false } => (enabled ? {} : { intermediate_layers: false });
