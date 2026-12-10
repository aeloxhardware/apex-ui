// Orbite de caméra autour d'un axe du monde (logique pure, sans Babylon).

export interface Axis3 {
  x: number;
  y: number;
  z: number;
}
export interface Angles {
  alpha: number;
  beta: number;
}

const BETA_MIN = 0.01;

/**
 * Angle, dans le plan d'un anneau (base u, v), du point le plus proche de la caméra : `cu` et `cv` sont les composantes
 * de la direction cible → caméra sur u et v. Quand la caméra regarde le long de l'axe (composantes quasi nulles), l'angle
 * n'est pas défini : on garde `previous` pour que les flèches ne sautent pas.
 */
export function frontAngle(cu: number, cv: number, previous: number): number {
  return Math.hypot(cu, cv) < 1e-6 ? previous : Math.atan2(cv, cu);
}

/**
 * Nouveaux angles (alpha, beta) d'une ArcRotateCamera dont la position (cible + rayon·(cosα sinβ, cosβ,
 * sinα sinβ)) tourne de `angle` radians autour de l'axe `axis` (unitaire) passant par la cible. La vue n'est
 * alignée sur rien : elle part de l'orientation courante. Bêta est borné pour ne pas franchir le pôle, la caméra
 * ne gérant pas de roulis : `clamped` signale que le pôle est atteint (l'appelant renvoie alors la caméra dans l'autre sens).
 */
export function orbitAngles(alpha: number, beta: number, axis: Axis3, angle: number): { alpha: number; beta: number; clamped: boolean } {
  const v = { x: Math.cos(alpha) * Math.sin(beta), y: Math.cos(beta), z: Math.sin(alpha) * Math.sin(beta) };
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const dot = axis.x * v.x + axis.y * v.y + axis.z * v.z;
  // Formule de Rodrigues : v·cos + (axe × v)·sin + axe·(axe·v)·(1 − cos).
  const x = v.x * cos + (axis.y * v.z - axis.z * v.y) * sin + axis.x * dot * (1 - cos);
  const y = v.y * cos + (axis.z * v.x - axis.x * v.z) * sin + axis.y * dot * (1 - cos);
  const z = v.z * cos + (axis.x * v.y - axis.y * v.x) * sin + axis.z * dot * (1 - cos);
  const length = Math.hypot(x, y, z) || 1;
  const rawBeta = Math.acos(Math.max(-1, Math.min(1, y / length)));
  const newBeta = Math.min(Math.PI - BETA_MIN, Math.max(BETA_MIN, rawBeta));
  // Près du pôle l'azimut n'est plus défini : on garde l'ancien.
  const newAlpha = Math.hypot(x, z) < 1e-6 ? alpha : Math.atan2(z, x);
  return { alpha: newAlpha, beta: newBeta, clamped: newBeta !== rawBeta };
}

/** Repère de la caméra : direction cible → caméra, horizontale de l'écran, et leur produit vectoriel. */
function cameraBasis({ alpha, beta }: Angles): [Axis3, Axis3, Axis3] {
  const d = { x: Math.cos(alpha) * Math.sin(beta), y: Math.cos(beta), z: Math.sin(alpha) * Math.sin(beta) };
  const e = { x: -Math.sin(alpha), y: 0, z: Math.cos(alpha) };
  const u = { x: d.y * e.z - d.z * e.y, y: d.z * e.x - d.x * e.z, z: d.x * e.y - d.y * e.x };
  return [d, e, u];
}

const dot = (a: Axis3, b: Axis3) => a.x * b.x + a.y * b.y + a.z * b.z;

/**
 * Faire orbiter autour de `pivot` et non de la cible : l'ArcRotateCamera tourne autour de sa cible, on déplace donc
 * celle-ci (`point`) quand les angles passent de `from` à `to`, de sorte que le pivot garde la même place à l'écran
 * et la même profondeur. Rien n'est recadré : la vue part de ce qu'elle est.
 */
export function followOrbit(point: Axis3, pivot: Axis3, from: Angles, to: Angles): Axis3 {
  const v = { x: point.x - pivot.x, y: point.y - pivot.y, z: point.z - pivot.z };
  const [d0, e0, u0] = cameraBasis(from);
  const [d1, e1, u1] = cameraBasis(to);
  const [a, b, c] = [dot(v, d0), dot(v, e0), dot(v, u0)];
  return {
    x: pivot.x + d1.x * a + e1.x * b + u1.x * c,
    y: pivot.y + d1.y * a + e1.y * b + u1.y * c,
    z: pivot.z + d1.z * a + e1.z * b + u1.z * c,
  };
}
