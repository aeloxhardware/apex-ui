/**
 * Préférences de l'Assistant (Paramètres › Assistant). Même patron que les autres réglages globaux
 * (singleton + localStorage + abonnés, cf. editJournalPrefs.ts), fabriqué une seule fois pour les deux.
 */

export interface BooleanPref {
  get: () => boolean;
  set: (next: boolean) => void;
  subscribe: (listener: (value: boolean) => void) => () => void;
}

export function booleanPref(storageKey: string, fallback: boolean): BooleanPref {
  const read = (): boolean => {
    try {
      const stored = localStorage.getItem(storageKey);
      return stored === null ? fallback : stored === 'true';
    } catch {
      return fallback;
    }
  };
  let value = read();
  const listeners = new Set<(value: boolean) => void>();
  return {
    get: () => value,
    set: (next) => {
      value = next;
      try {
        localStorage.setItem(storageKey, String(next));
      } catch {
        // no-op : localStorage indisponible, le réglage vaut pour la session.
      }
      listeners.forEach((listener) => listener(value));
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** Décharge les modèles (écoute, texte, voix) quand on ferme l'Assistant, pour libérer la mémoire. Activé par défaut. */
export const unloadOnClosePref = booleanPref('apex-assistant-unload-on-close', true);

/** Demande confirmation, dans l'espace de l'Assistant, avant de le décharger à la fermeture. Désactivé par défaut. */
export const confirmUnloadPref = booleanPref('apex-assistant-confirm-unload', false);
