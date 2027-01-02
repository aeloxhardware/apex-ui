// Boîte englobante du tracé déposé, pour cadrer la caméra de la Prévisualisation. Logique pure, testée sans Babylon.
import type { Box3 } from './sliceZoomFraming';

/** Au-delà, un mouvement sur n suffit à situer le tracé (un fichier peut en compter des millions). */
const MAX_SAMPLES = 50000;

/**
 * Boîte des pointes de buse des mouvements qui déposent (`include`), lues par `tip` (repère de la scène) ; null si
 * aucun ne dépose. Les trajets à vide sont ignorés : un retour à l'origine ne doit pas décentrer la vue.
 */
export function tipsBox(
  count: number,
  include: (k: number) => boolean,
  tip: (k: number) => readonly [number, number, number],
): Box3 | null {
  const box: Box3 = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  const stride = Math.max(1, Math.ceil(count / MAX_SAMPLES));
  for (let k = 0; k < count; k += stride) {
    if (!include(k)) continue;
    const [x, y, z] = tip(k);
    box.min = [Math.min(box.min[0], x), Math.min(box.min[1], y), Math.min(box.min[2], z)];
    box.max = [Math.max(box.max[0], x), Math.max(box.max[1], y), Math.max(box.max[2], z)];
  }
  return Number.isFinite(box.min[0]) ? box : null;
}
