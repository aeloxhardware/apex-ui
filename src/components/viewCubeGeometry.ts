// Géométrie du gizmo d'axes du ViewCube : projection des axes et ordre de dessin.

type Vec3 = [number, number, number];

export interface GizmoAxis {
  key: string;
  label: string;
  color: string;
  dir: Vec3;
  alpha: number;
  beta: number;
}

interface ProjectedAxis extends GizmoAxis {
  sx: number;
  sy: number;
  depth: number;
}

export const GIZMO_SIZE = 100;
export const GIZMO_CENTER = GIZMO_SIZE / 2;
const REACH = 34;

// Projection orthographique d'un axe 3D vers l'écran 2D selon les angles de la caméra.
// `depth` > 0 : l'extrémité est du côté de la caméra.
function projectAxis(dir: Vec3, alpha: number, beta: number) {
  const [x, y, z] = dir;
  // Caméra Babylon (main gauche) en (cos α · sin β, cos β, sin α · sin β) autour de sa cible.
  const rx = -x * Math.sin(alpha) + z * Math.cos(alpha);
  const toCamera = x * Math.cos(alpha) + z * Math.sin(alpha);
  const ry = y * Math.sin(beta) - toCamera * Math.cos(beta);
  const rz2 = y * Math.cos(beta) + toCamera * Math.sin(beta);
  return { sx: GIZMO_CENTER + rx * REACH, sy: GIZMO_CENTER - ry * REACH, depth: rz2 };
}

/**
 * Axes projetés, du plus éloigné au plus proche : c'est l'ordre de dessin (peintre). Le trait
 * d'un axe se dessine juste avant son point, à la même profondeur ; ainsi un point de derrière
 * reste sous les traits de devant au lieu de les recouvrir.
 */
export function gizmoDrawOrder(axes: readonly GizmoAxis[], alpha: number, beta: number): ProjectedAxis[] {
  return axes.map((axis) => ({ ...axis, ...projectAxis(axis.dir, alpha, beta) })).sort((a, b) => a.depth - b.depth);
}
