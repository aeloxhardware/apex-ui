import { MotionGlobalConfig } from 'framer-motion';

/**
 * Bascule instantanée Préparation ↔ Prévisualisation (dans les deux sens).
 *
 * Le rideau plein écran masque déjà le changement d'espace : les animations propres aux éléments de l'interface
 * (mitose de la pilule, fondus, glissements, déformation de la barre d'outils…) n'ont pas de raison de se rejouer
 * derrière. Pendant la fenêtre ouverte par `beginInstantSwitch` (de l'écran couvert à la fin du dévoilage), tout
 * est donc posé d'un coup : Framer Motion saute à l'état final, les animations et transitions CSS durent 0 s
 * (cf. `styles/_instant-switch.scss`, le rideau lui-même excepté), et les morphs de verre ne sont pas lancés
 * (cf. `categoriesPreviewState.ts`). Le placement et la réorganisation des éléments, eux, ont lieu normalement.
 */
let active = false;

/** Vrai pendant une bascule Préparation ↔ Prévisualisation. */
export const isInstantSwitch = (): boolean => active;

export function beginInstantSwitch(): void {
  active = true;
  MotionGlobalConfig.skipAnimations = true;
  document.documentElement.dataset.apexInstantSwitch = '1';
}

export function endInstantSwitch(): void {
  if (!active) return;
  active = false;
  MotionGlobalConfig.skipAnimations = false;
  delete document.documentElement.dataset.apexInstantSwitch;
}

/**
 * Le changement d'espace de `from` (valeur de `data-apex-space`) vers `to` (clé de `SPACE_LABELS`) est-il un aller-retour
 * Préparation ↔ Prévisualisation ? (`box` = Préparation, `layers` = Prévisualisation.)
 */
export function isPrepPreviewSwitch(from: string | undefined, to: string): boolean {
  return (from === 'preparation' && to === 'layers') || (from === 'preview' && to === 'box');
}
