/**
 * Hauteur de l'Assistant quand la boîte de tranchage (en haut à droite) est affichée : l'Assistant ne doit pas la recouvrir.
 * Il grandit vers le haut depuis le bas de l'écran ; la boîte occupe le haut de la même colonne. Fonctions pures, testées.
 */

/** Espace laissé entre le haut de l'Assistant et le bas de la boîte de tranchage, px. */
export const SLICING_BOX_GAP = 12;

/**
 * Hauteur maximale de l'Assistant, px.
 * @param viewportHeight hauteur de la fenêtre
 * @param bottomMargin marge de l'Assistant au bord bas de l'écran
 * @param slicingBoxBottom bas de la boîte de tranchage (coordonnée écran), ou null si elle n'est pas affichée
 */
export function assistantMaxHeight(viewportHeight: number, bottomMargin: number, slicingBoxBottom: number | null): number {
  if (slicingBoxBottom === null) return Number.POSITIVE_INFINITY;
  return Math.max(0, viewportHeight - bottomMargin - slicingBoxBottom - SLICING_BOX_GAP);
}

/** Hauteur affichée : celle voulue, réduite pour ne pas recouvrir la boîte, sans jamais descendre sous la hauteur du cercle. */
export function assistantHeight(wanted: number, circle: number, maxHeight: number): number {
  return Math.max(circle, Math.min(wanted, maxHeight));
}
