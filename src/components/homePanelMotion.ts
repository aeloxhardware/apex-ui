/** Décalage d'entrée des panneaux d'Accueil (px). */
const ENTRY_OFFSET = { x: 24, y: 16 };

/**
 * Entrée d'un panneau d'Accueil. Pendant l'intro (`shown` faux) il est monté, invisible et DÉJÀ à sa place définitive :
 * l'emplacement du logo se mesure sur cette mise en page, et rien de lourd ne se crée pendant le vol du logo.
 */
export const homePanelMotion = (shown: boolean, axis: 'x' | 'y' = 'y') => ({
  initial: { opacity: 0, [axis]: shown ? ENTRY_OFFSET[axis] : 0 },
  animate: { opacity: shown ? 1 : 0, [axis]: 0 },
  exit: { opacity: 0, [axis]: ENTRY_OFFSET[axis] },
});
