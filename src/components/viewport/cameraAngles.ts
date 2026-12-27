// Calculs d'angles de caméra du viewport (logique pure, sans Babylon).

export interface Direction { x: number; y: number; z: number }

/**
 * Angles (alpha, beta) d'une ArcRotateCamera qui regarde en face d'une surface de normale
 * unitaire `n`. Inverse de la projection qui place la caméra (position = cible + rayon·(cosα sinβ,
 * cosβ, sinα sinβ)) : la caméra se retrouve dans la direction de la normale, donc bien en face.
 *
 * Une face horizontale (|n.y| > 0,99) ne fixe pas l'azimut : on prend celui de la vue alignée du
 * plan XZ (x à droite, z en haut), et un bêta légèrement décalé pour éviter le blocage au pôle.
 */
export function cameraAnglesFacing(n: Direction): { alpha: number; beta: number; horizontal: boolean } {
  const horizontal = Math.abs(n.y) > 0.99;
  const beta = horizontal ? (n.y > 0 ? 0.01 : Math.PI - 0.01) : Math.acos(Math.max(-1, Math.min(1, n.y)));
  const alpha = horizontal ? -Math.PI / 2 : Math.atan2(n.z, n.x);
  return { alpha, beta, horizontal };
}

/** Forme de vue (largeur / hauteur) à partir de laquelle la distance par défaut montre tout le plateau et ses touches. */
const FULL_FRAMING_ASPECT = 1.75;

/** Distance de la vue par défaut : la vue recule quand elle est plus étroite que large, sinon ses côtés coupent le plateau. */
export function framingRadius(base: number, aspect: number): number {
  if (!Number.isFinite(aspect) || aspect <= 0) return base;
  return base * Math.max(1, FULL_FRAMING_ASPECT / aspect);
}
