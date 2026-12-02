// Cadrage du zoom cinématique de début de tranchage (viewport/viewportSliceZoom.ts). Logique pure, testée sans Babylon.

/** Marge autour de la sphère englobante : le modèle et l'éclaté de l'animation des tétraèdres restent dans l'image. */
const FRAME_MARGIN = 1.3; // 1,6 avant le 2026-12-02 : l'utilisateur voulait plus près
/** Inclinaison finale (depuis la verticale) : vue de trois quarts, ni de dessus ni à ras du plateau. */
export const SLICE_ZOOM_BETA = 1.05;
/** Rotation ajoutée autour du modèle pendant le zoom (rad) : mouvement de caméra plutôt que simple travelling. */
export const SLICE_ZOOM_ORBIT = 0.35;
/** Courbe de Bézier du mouvement (accélère puis ralentit doucement). */
// Ease-in-out standard (0.42, 0, 0.58, 1) : milieu bien moins pentu qu'avec (0.65, 0, 0.35, 1), pas de coup d'accélérateur.
export const SLICE_ZOOM_BEZIER: [number, number, number, number] = [0.42, 0, 0.58, 1];
/** Durée du mouvement, en secondes. */
export const SLICE_ZOOM_SECONDS = 2.6;

export interface Box3 {
  min: [number, number, number];
  max: [number, number, number];
}

/**
 * Centre et distance de caméra pour voir toute la boîte : sphère englobante, champ vertical `fov` et rapport largeur /
 * hauteur `aspect` (le plus étroit des deux champs décide), bornés par les limites de la caméra.
 */
export function sliceZoomFraming(
  box: Box3, fov: number, aspect: number, limits: { lower: number; upper: number },
): { center: [number, number, number]; radius: number } {
  const center: [number, number, number] = [
    (box.min[0] + box.max[0]) / 2, (box.min[1] + box.max[1]) / 2, (box.min[2] + box.max[2]) / 2,
  ];
  const sphere = Math.hypot(box.max[0] - box.min[0], box.max[1] - box.min[1], box.max[2] - box.min[2]) / 2;
  const horizontalFov = 2 * Math.atan(Math.tan(fov / 2) * Math.max(aspect, 0.1));
  const halfAngle = Math.min(fov, horizontalFov) / 2;
  const distance = (sphere * FRAME_MARGIN) / Math.sin(Math.max(halfAngle, 0.05));
  return { center, radius: Math.min(Math.max(distance, limits.lower), limits.upper) };
}
