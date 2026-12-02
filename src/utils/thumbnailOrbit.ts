// Orbite d'une miniature de projet : le bouton gauche enfoncé, le glissement fait tourner le modèle autour de lui-même.
import type { Orbit } from './threeMfThumbnail';

/** Radians par pixel glissé. */
const SENSITIVITY = 0.012;
/** Élévation permise : de légèrement sous le plateau au-dessus du modèle (pas de culbute). */
const MIN_ELEVATION = (-15 * Math.PI) / 180;
const MAX_ELEVATION = (89 * Math.PI) / 180;

/** Le modèle suit la souris : glisser vers la droite amène sa face avant vers la droite ; vers le bas, la vue s'abaisse (sens demandé par l'utilisateur). */
export function orbitAfterDrag(orbit: Orbit, dx: number, dy: number): Orbit {
  return {
    yaw: orbit.yaw + dx * SENSITIVITY,
    elevation: Math.min(MAX_ELEVATION, Math.max(MIN_ELEVATION, orbit.elevation - dy * SENSITIVITY)),
  };
}

/** En dessous de ce déplacement (pixels), le geste reste un clic et ouvre le projet. */
export const CLICK_SLOP = 4;
