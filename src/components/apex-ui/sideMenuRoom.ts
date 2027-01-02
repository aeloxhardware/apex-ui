/** Écart du menu avec le panneau, et avec ce qu'il ne doit pas recouvrir. */
export const SIDE_MENU_GAP = 8;

/** Ce que le menu ne recouvre jamais : le cercle (ou la pilule) de l'Assistant et la barre d'aide du bas. */
export const BELOW_SELECTOR = '[data-assistant-side], [data-apex-help-band]';

type Edges = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;

/** Bande verticale de l'écran où le menu se pose, de `left` à `right`. */
interface Lane {
  left: number;
  right: number;
  height: number;
}

/**
 * Marge à laisser en bas de l'écran pour que le menu s'arrête au-dessus des obstacles qui croisent sa bande ; un obstacle
 * sur le côté ne compte pas, ni un obstacle qui occupe la moitié haute (le menu n'aurait plus de place).
 */
export function roomBelow(obstacles: readonly Edges[], lane: Lane): number {
  const inLane = obstacles.filter((o) => o.right > lane.left && o.left < lane.right && o.top > lane.height / 2 && o.top < lane.height);
  return Math.max(0, ...inLane.map((o) => lane.height - o.top)) + SIDE_MENU_GAP;
}
