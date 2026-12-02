import { useSyncExternalStore } from 'react';
import type { BooleanPref } from '@/utils/assistantPrefs';

/** Valeur d'un réglage booléen global (cf. `utils/assistantPrefs.ts`), mise à jour quand il change ailleurs. */
export function useBooleanPref(pref: BooleanPref): [boolean, (next: boolean) => void] {
  const value = useSyncExternalStore(pref.subscribe, pref.get);
  return [value, pref.set];
}
