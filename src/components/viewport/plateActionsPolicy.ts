/**
 * Visibilité des boutons d'action du plateau (viewportPlateActions.ts) : ils ne sont dessinés que pour
 * une caméra au-dessus du plateau. Vus du dessous, leurs contours blancs flottent autour du verre et se
 * lisent comme un surlignage parasite de la surface inférieure.
 */

/** Vrai si la caméra est au-dessus (ou dans le plan) de la surface du plateau. */
export function cameraAbovePlate(cameraY: number, plateY: number): boolean {
  return cameraY >= plateY;
}

/** Les boutons sont activés : hors Modélisation/aperçu, caméra au-dessus. */
export function plateActionsEnabled(opts: { modeling: boolean; previewActive: boolean; aboveCamera: boolean }): boolean {
  return !opts.modeling && !opts.previewActive && opts.aboveCamera;
}
