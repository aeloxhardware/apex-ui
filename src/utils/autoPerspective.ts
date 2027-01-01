// « Perspective automatique » (OrcaSlicer) : vue orthogonale sur les vues de face, de dessus et de côté, perspective dès qu'on en sort.
import { onApex } from '@/events/apexEvents';
import { setPanPerspective } from './panPerspectivePrefs';

const QUARTER = Math.PI / 2;
/** Écart d'angle (rad) sous lequel la vue est tenue pour alignée ; les vues du dessus et du dessous s'arrêtent à 0,01 du pôle. */
const TOLERANCE = 0.015;

const nearMultiple = (angle: number, step: number) => Math.abs(angle - Math.round(angle / step) * step) < TOLERANCE;

/** Vrai si la caméra regarde le long d'un axe ; de dessus et de dessous, quel que soit l'angle autour du plateau. */
export function isAlignedView(alpha: number, beta: number): boolean {
  if (beta < TOLERANCE || beta > Math.PI - TOLERANCE) return true;
  return Math.abs(beta - QUARTER) < TOLERANCE && nearMultiple(alpha, QUARTER);
}

/** Suit la caméra ; rend la fonction d'arrêt, qui remet la perspective. */
export function followAlignedViews(): () => void {
  let aligned: boolean | null = null;
  const off = onApex('apex-camera-updated', ({ alpha, beta }) => {
    const now = isAlignedView(alpha, beta);
    if (now === aligned) return;
    aligned = now;
    setPanPerspective(!now);
  });
  return () => {
    off();
    if (aligned) setPanPerspective(true);
  };
}
