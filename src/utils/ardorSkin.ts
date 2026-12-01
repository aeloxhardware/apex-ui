// Interrupteur « Lissage non planaire » d'Element Ardor (R-034). Le moteur coupe le lissage tant que `params.skin` vaut
// `null` ; un objet, même vide (`"skin": {}`), l'active avec les défauts de `SkinParams`. Le registre des réglages ne gère
// que des feuilles (`engineSettings.json`) : régler `skin.thickness` créerait déjà l'objet `skin` et activerait le
// lissage, d'où cet interrupteur, seul à décider de l'envoi de `skin`. Choix mémorisé sur la machine, ACTIF par défaut
// depuis le 2026-12-02 (demande de l'utilisateur : qualité des dessus d'Element Aeolis ; moteur, limite #99 : tranchage
// ×2 à ×5,5 sur les modèles de référence, 0 collision non résolue). Un choix déjà mémorisé (« false ») est respecté.
// Même patron que aeolisNozzle.ts (singleton + écouteurs).
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'apex-ardor-skin-enabled';
export const SKIN_PATH_PREFIX = 'skin.';

function readEnabled(): boolean {
  try { return localStorage.getItem(STORAGE_KEY) !== 'false'; } catch { return true; }
}

let enabled = readEnabled();
const listeners = new Set<() => void>();

export const isArdorSkinEnabled = (): boolean => enabled;

export function setArdorSkinEnabled(next: boolean) {
  enabled = next;
  try { localStorage.setItem(STORAGE_KEY, String(next)); } catch { /* localStorage indisponible */ }
  listeners.forEach((l) => l());
}

export function useArdorSkinEnabled(): boolean {
  const [, setTick] = useState(0);
  useEffect(() => {
    const l = () => setTick((n) => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return enabled;
}

/**
 * Applique l'interrupteur au `params` de la requête : actif, `skin` existe (au moins `{}`) ; éteint, aucun `skin.*`
 * ne part, même si un réglage avancé a été modifié (il resservira à la prochaine activation).
 */
export function applyArdorSkin(params: Record<string, unknown>, on: boolean = enabled): void {
  if (!on) { delete params.skin; return; }
  if (typeof params.skin !== 'object' || params.skin === null) params.skin = {};
}
