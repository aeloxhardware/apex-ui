// Interrupteur « Surface-conformal » d'Element Ardor (R-034). Actif, il envoie le RELIEF façon Element Aeolis
// (`params.relief`, limite #103 du moteur : couches qui épousent les dessus) ET le lissage (`params.skin`), que le
// moteur ne garde alors qu'en dernier recours, sur les dessus que le relief n'épouse pas. Jusqu'au 2026-12-10, il
// n'envoyait que `skin` : la peau par zones seule, en morceaux sur les dessus étroits (bastingage arrière du Benchy),
// alors que le relief était attendu (aperçu de l'utilisateur). Le moteur coupe l'un et l'autre tant qu'ils valent
// `null` ; un objet, même vide, les active avec leurs défauts. Le registre des réglages ne gère que des feuilles
// (`engineSettings.json`) : régler `skin.thickness` créerait déjà l'objet `skin`, d'où cet interrupteur, seul à
// décider de l'envoi de `skin` et de `relief`. Choix mémorisé sur la machine, ACTIF par défaut (demande de
// l'utilisateur, 2026-12-02) ; un choix déjà mémorisé (« false ») est respecté.
// Même patron que aeolisNozzle.ts (singleton + écouteurs).
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'apex-ardor-skin-enabled';

function readEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

let enabled = readEnabled();
const listeners = new Set<() => void>();

export const isArdorSkinEnabled = (): boolean => enabled;

export function setArdorSkinEnabled(next: boolean) {
  enabled = next;
  try {
    localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    /* localStorage indisponible */
  }
  listeners.forEach((l) => l());
}

export function useArdorSkinEnabled(): boolean {
  const [, setTick] = useState(0);
  useEffect(() => {
    const l = () => setTick((n) => n + 1);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return enabled;
}

/**
 * Applique l'interrupteur au `params` de la requête : actif, `relief` et `skin` existent (au moins `{}`) ; éteint,
 * ni l'un ni l'autre ne part, même si un réglage avancé a été modifié (il resservira à la prochaine activation).
 */
export function applyArdorSkin(params: Record<string, unknown>, on: boolean = enabled): void {
  if (!on) {
    delete params.skin;
    delete params.relief;
    return;
  }
  if (typeof params.skin !== 'object' || params.skin === null) params.skin = {};
  if (typeof params.relief !== 'object' || params.relief === null) params.relief = {};
}
