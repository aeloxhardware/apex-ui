/**
 * G-code de la machine XYZAB du moteur (`"machine":"apex-xyzab"` dans `; apex_kinematics_json`, limites #97 et #98
 * du moteur). Le fichier commande le PIVOT de la tête : (X, Y, Z) = pointe + L·R_A·R_B·(0, 0, 1), A et B en degrés
 * autour des axes que donne la description (A le plus externe). L'aperçu relit la POINTE et l'axe de l'outil, puis
 * traite le mouvement comme un cartésien à orientation d'outil (`b` = écart à la verticale, `c` = azimut, cf.
 * `toolAxisAt`).
 */

type Vec3 = [number, number, number];

export interface XyzabKinematics {
  /** Distance pivot → pointe (mm). */
  pivotToTip: number;
  /** Axe de A (le plus externe) puis de B, unitaires. */
  axisA: Vec3;
  axisB: Vec3;
  /** Position courante du PIVOT et angles courants (le fichier écrit tous les mots, on garde l'état quand même). */
  px: number;
  py: number;
  pz: number;
  a: number;
  b: number;
}

const DEG = Math.PI / 180;

function unit(v: unknown): Vec3 | null {
  if (!Array.isArray(v) || v.length !== 3 || !v.every((x) => typeof x === 'number' && Number.isFinite(x))) return null;
  const n = Math.hypot(v[0], v[1], v[2]);
  return n > 0 ? [v[0] / n, v[1] / n, v[2] / n] : null;
}

/** Description XYZAB lue dans la ligne JSON de l'en-tête ; null si ce n'est pas une machine XYZAB lisible. */
export function parseXyzabKinematics(text: string): XyzabKinematics | null {
  const m = /^; apex_kinematics_json (\{[^\r\n]*\})/m.exec(text.slice(0, 20000));
  if (!m) return null;
  let desc: { machine?: unknown; axes?: { letter?: unknown; axis?: unknown }[]; conventions?: { pivot_to_tip?: unknown } };
  try {
    desc = JSON.parse(m[1]);
  } catch {
    return null;
  }
  if (desc.machine !== 'apex-xyzab') return null;
  const axis = (letter: string) => unit(desc.axes?.find((a) => a.letter === letter)?.axis);
  const axisA = axis('A');
  const axisB = axis('B');
  const L = desc.conventions?.pivot_to_tip;
  if (!axisA || !axisB || typeof L !== 'number' || !(L >= 0)) {
    throw new Error('En-tête XYZAB illisible : axes A et B ou pivot_to_tip absents de « apex_kinematics_json ».');
  }
  return { pivotToTip: L, axisA, axisB, px: 0, py: 0, pz: 0, a: 0, b: 0 };
}

/** Rotation de Rodrigues de `v` autour de l'axe unitaire `k`, angle en radians. */
function rotate(v: Vec3, k: Vec3, t: number): Vec3 {
  const c = Math.cos(t),
    s = Math.sin(t);
  const d = v[0] * k[0] + v[1] * k[1] + v[2] * k[2];
  return [
    v[0] * c + (k[1] * v[2] - k[2] * v[1]) * s + k[0] * d * (1 - c),
    v[1] * c + (k[2] * v[0] - k[0] * v[2]) * s + k[1] * d * (1 - c),
    v[2] * c + (k[0] * v[1] - k[1] * v[0]) * s + k[2] * d * (1 - c),
  ];
}

/** Direction pointe → pivot pour (A, B) en degrés : R_A R_B (0, 0, 1), l'axe interne d'abord (comme le moteur). */
export function xyzabToolAxis(k: XyzabKinematics, aDeg: number, bDeg: number): Vec3 {
  return rotate(rotate([0, 0, 1], k.axisB, bDeg * DEG), k.axisA, aDeg * DEG);
}

export interface XyzabTip {
  x: number;
  y: number;
  z: number;
  /** Écart de l'outil à la verticale (degrés). */
  tilt: number;
  /** Azimut de l'inclinaison (degrés). */
  azimuth: number;
}

/** Pointe et orientation de l'outil pour le pivot et les angles courants de `k`. */
export function xyzabTip(k: XyzabKinematics): XyzabTip {
  const d = xyzabToolAxis(k, k.a, k.b);
  const L = k.pivotToTip;
  const tilt = Math.acos(Math.max(-1, Math.min(1, d[2]))) / DEG;
  const azimuth = Math.hypot(d[0], d[1]) > 1e-12 ? Math.atan2(d[1], d[0]) / DEG : 0;
  return { x: k.px - L * d[0], y: k.py - L * d[1], z: k.pz - L * d[2], tilt, azimuth };
}
