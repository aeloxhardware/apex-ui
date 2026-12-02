/**
 * Politique de la capture floutée du tracé (gcodeBlurRT, cf. viewportPlate.ts) : le verre du plateau
 * ne montre que la partie du tracé de l'AUTRE côté de la caméra. Rendre cette capture à chaque image
 * coûte un second passage complet de la scène ; on ne la rend donc que lorsqu'elle peut contenir
 * quelque chose.
 */

/** Résolution de la capture floutée, relativement à l'écran : elle est floutée de toute façon. */
export const GCODE_BLUR_SCALE = 0.5;

/** Tolérance (mm) sous le plan du plateau avant de considérer du tracé comme enfoui. */
const BURIED_EPSILON_MM = 0.01;

/**
 * Vrai si la capture peut contenir des pixels : vue du dessus, seulement s'il existe du tracé sous le
 * plateau ; vue du dessous, le tracé posé sur le plateau est visible à travers le verre.
 */
export function gcodeBlurNeeded(cameraY: number, plateY: number, lowestTraceY: number): boolean {
  const fromAbove = cameraY >= plateY;
  if (!fromAbove) return true;
  return lowestTraceY < plateY - BURIED_EPSILON_MM;
}
