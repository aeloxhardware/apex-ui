/**
 * Place de l'Assistant quand la boîte de tranchage (à droite) est affichée : l'Assistant ne doit pas la recouvrir.
 * Il se range à côté d'elle en gardant sa taille ; il ne se réduit que si la fenêtre est trop étroite pour cela.
 * Fonctions pures, testées.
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

export interface SlicingBox {
  /** Bas et bord gauche de la boîte (coordonnées écran), ou null si elle n'est pas affichée. */
  bottom: number | null;
  left: number;
  /** Taille de la fenêtre. */
  viewport: number;
  screenWidth: number;
}

export interface AssistantSpot {
  side: 'left' | 'right';
  width: number;
  /** Hauteur voulue. */
  height: number;
  /** Marges au bord bas et au bord de son côté. */
  bottom: number;
  margin: number;
}

/** Marge au bord de son côté et hauteur maximale de l'Assistant. */
export function assistantPlacement(box: SlicingBox, spot: AssistantSpot): { offset: number; maxHeight: number } {
  const free = { offset: spot.margin, maxHeight: Number.POSITIVE_INFINITY };
  const maxHeight = assistantMaxHeight(box.viewport, spot.bottom, box.bottom);
  if (spot.height <= maxHeight) return free;
  const covered = { offset: spot.margin, maxHeight };
  // Au coin gauche, seule une fenêtre très étroite amène la boîte jusqu'à lui.
  if (spot.side === 'left') return spot.margin + spot.width + SLICING_BOX_GAP > box.left ? covered : free;
  const beside = box.screenWidth - box.left + SLICING_BOX_GAP;
  return beside + spot.width + spot.margin > box.screenWidth ? covered : { ...free, offset: beside };
}
