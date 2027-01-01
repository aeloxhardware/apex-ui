/** Formes de l'Assistant sorti de sa bulle : points de la sphère, propulseurs, flammes. Repère : Y vers le haut, rayon de la sphère = 1. */
type Station = readonly [radius: number, y: number];

/** Rayon de la sphère à l'écran (px), et distance de l'observateur, en rayons (`explorerShaders.ts`). */
export const ORB_RADIUS = 35;
export const EYE = 6;
/** Le gros point du regard, posé un peu au-dessus des autres (rayons de sphère). */
export const PUPIL_AT = 1.04;

/** Place à l'écran du gros point, pour une sphère centrée en `at` qui regarde vers `gaze`. */
export function eyeAt(at: { x: number; y: number }, [x, y, z]: readonly [number, number, number]): { x: number; y: number } {
  const reach = (ORB_RADIUS * PUPIL_AT * EYE) / (EYE - PUPIL_AT * z);
  return { x: at.x + x * reach, y: at.y - y * reach };
}

/** Bouche du propulseur du côté `side` (-1 ou 1) à l'écran, et la direction où il souffle, pour une sphère en `at` inclinée de `roll` ; `arm` : son écart. */
export function nozzleAt(at: { x: number; y: number }, roll: number, side: number, arm = 0) {
  const [body, own] = [-roll, side * SPLAY - LEAN * roll];
  const [dx, dy] = [Math.sin(body + own), Math.cos(body + own)];
  const [px, py] = [side * (ASIDE + arm), SAG];
  const reach = -NOZZLE_Y * THRUSTER;
  return {
    x: at.x + ORB_RADIUS * (px * Math.cos(body) - py * Math.sin(body) + reach * dx),
    y: at.y - ORB_RADIUS * (px * Math.sin(body) + py * Math.cos(body) - reach * dy),
    dx,
    dy,
  };
}

export interface Surface {
  /** Par sommet : position (3) puis normale (3). */
  vertices: Float32Array;
  indices: Uint16Array;
}

/** Propulseurs : taille, distance au centre et hauteur, en rayons de sphère ; écartement, et part du roulis qu'ils ajoutent (rad). */
export const THRUSTER = 0.3;
export const ASIDE = 1.46;
export const SAG = -0.06;
export const SPLAY = 0.1;
export const LEAN = 0.55;

const TAU = 2 * Math.PI;

/**
 * Profil d'un propulseur, relevé sur l'image de l'utilisateur (rayon du cylindre = 1) : sommet arrondi, cylindre, puis ogive
 * tronquée par la tuyère, deux fois moins large. Du sommet vers la tuyère.
 */
const TOP = 1.42;
const SHOULDER_Y = TOP - 0.34;
export const WAIST_Y = SHOULDER_Y - 1.1;
export const NOZZLE_Y = -TOP;
export const NOZZLE_R = 0.5;

export function thrusterProfile(steps = 14): Station[] {
  const dome = Array.from({ length: steps + 1 }, (_, i): Station => {
    const angle = (i / steps) * (Math.PI / 2);
    return [1 - 0.34 + 0.34 * Math.sin(angle), SHOULDER_Y + 0.34 * Math.cos(angle)];
  });
  // Ogive : verticale à la taille, de plus en plus rentrante vers la tuyère.
  const curve = (s: number) => 1 - Math.sqrt(1 - (0.93 * s) ** 2);
  const ogive = Array.from({ length: steps }, (_, i): Station => {
    const s = (i + 1) / steps;
    return [1 - (1 - NOZZLE_R) * (curve(s) / curve(1)), WAIST_Y + (NOZZLE_Y - WAIST_Y) * s];
  });
  return [[0, TOP], ...dome, [1, WAIST_Y], ...ogive];
}

/** Flamme : un cône fin qui part de la tuyère ; Y va de 0 à -1, le rayon est en part de celui de la tuyère. */
export const flameProfile = (steps = 12): Station[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const s = i / steps;
    return [Math.sqrt(Math.max(0, 1 - s)) * (0.92 + 0.35 * Math.sin(Math.PI * Math.min(1, s * 1.4))), -s] as const;
  });

/** Surface de révolution lisse autour de Y. */
export function revolve(profile: readonly Station[], segments = 40): Surface {
  const vertices: number[] = [];
  const indices: number[] = [];
  profile.forEach(([radius, y], row) => {
    const [r0, y0] = profile[Math.max(0, row - 1)] ?? [radius, y];
    const [r1, y1] = profile[Math.min(profile.length - 1, row + 1)] ?? [radius, y];
    const length = Math.hypot(r1 - r0, y1 - y0) || 1;
    const [out, up] = [(y0 - y1) / length, (r1 - r0) / length];
    for (let i = 0; i <= segments; i++) {
      const [c, s] = [Math.cos((i / segments) * TAU), Math.sin((i / segments) * TAU)];
      vertices.push(radius * c, y, radius * s, out * c, up, out * s);
      if (row === 0 || i === segments) continue;
      const at = row * (segments + 1) + i;
      const above = at - segments - 1;
      indices.push(above, at, above + 1, above + 1, at, at + 1);
    }
  });
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
}

/**
 * Un propulseur en cercles de points serrés, du sommet à la tuyère. Par point : position (3), normale (3), et 1 pour le dernier
 * cercle, celui qui tourne quand l'Assistant accélère. `gap` : écart entre deux points.
 */
export const thrusterDots = (gap = 0.17): Float32Array => profileDots(thrusterProfile(40), gap, [NOZZLE_R, NOZZLE_Y - gap * 0.75]);

/** Cercles de points le long d'un profil, et `wheel`, un dernier cercle à part. Mêmes données par point que `thrusterDots`. */
function profileDots(profile: readonly Station[], gap: number, wheel?: Station): Float32Array {
  const dots: number[] = [];
  const ring = ([radius, y]: Station, [nr, ny]: Station, last: boolean, row: number) => {
    const count = Math.max(1, Math.round((TAU * radius) / (last ? gap * 1.7 : gap)));
    for (let i = 0; i < count; i++) {
      const angle = ((i + (row % 2) / 2) / count) * TAU;
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      dots.push(radius * c, y, radius * s, nr * c, ny, nr * s, last ? 1 : 0);
    }
  };
  let [walked, row] = [0, 0];
  profile.slice(1).forEach(([r1, y1], i) => {
    const [r0, y0] = profile[i] ?? [r1, y1];
    const length = Math.hypot(r1 - r0, y1 - y0);
    if (length === 0) return;
    const normal: Station = [(y0 - y1) / length, (r1 - r0) / length];
    for (; row * gap * 0.92 <= walked + length; row++) {
      const k = (row * gap * 0.92 - walked) / length;
      ring([r0 + (r1 - r0) * k, y0 + (y1 - y0) * k], normal, false, row);
    }
    walked += length;
  });
  if (wheel) ring(wheel, [1, 0], true, 0);
  return new Float32Array(dots);
}

/** Points de la sphère de l'Assistant sorti : assez pour que ceux des propulseurs en sortent. */
export const ORB_DOTS = 704;

interface Seen {
  at: number;
  x: number;
  y: number;
  z: number;
}

/** Les points de la sphère visibles du côté `side` quand elle a tourné de `spin`. */
function facingSide(sphere: Float32Array, side: number, spin: number): Seen[] {
  const [c, s] = [Math.cos(spin), Math.sin(spin)];
  const facing: Seen[] = [];
  for (let at = 0; at < sphere.length; at += 3) {
    const [x = 0, y = 0, z = 0] = sphere.subarray(at, at + 3);
    const seen = { at, x: c * x + s * z, y, z: c * z - s * x };
    if (seen.x * side > 0.2) facing.push(seen);
  }
  return facing;
}

/** Celui qui est le plus dans la direction `want`. */
function nearest(points: readonly Seen[], [x, y, z]: readonly [number, number, number]): number {
  let [best, near] = [0, -Infinity];
  for (const p of points) {
    const close = p.x * x + p.y * y + p.z * z;
    if (close > near) [best, near] = [p.at, close];
  }
  return best;
}

/**
 * Le point de la sphère d'où sort chaque point d'un propulseur, pris du côté `side` (-1 à gauche, 1 à droite) tel qu'on le voit
 * quand elle a tourné de `spin`. Par point : sa place sur la sphère (3, avant rotation) et son tour de départ, de 0 (le sommet du
 * propulseur, le premier) à 1 (la tuyère). `dots` : ceux de `thrusterDots`.
 */
export function thrusterDonors(dots: Float32Array, sphere: Float32Array, side: number, spin: number): Float32Array {
  const facing = facingSide(sphere, side, spin);
  const donors = new Float32Array((dots.length / 7) * 4);
  for (let i = 0; i < donors.length / 4; i++) {
    const [x = 0, y = 0, z = 0] = dots.subarray(i * 7, i * 7 + 3);
    // La forme du propulseur reportée sur le flanc de la sphère : son haut vient du haut, son avant de l'avant.
    const best = nearest(facing, [side * 0.75 + 0.35 * x, (0.8 * y) / TOP, 0.85 * z]);
    const jitter = (i * 0.618034) % 1;
    donors.set(sphere.subarray(best, best + 3), i * 4);
    donors[i * 4 + 3] = 0.75 * Math.min(1, (TOP - y) / (2 * TOP)) + 0.25 * jitter;
  }
  return donors;
}

/** Points régulièrement espacés sur la sphère (spirale de Fibonacci, comme la sphère de la bulle). */
export function spherePoints(count: number): Float32Array {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    points.set([r * Math.cos(i * golden), y, r * Math.sin(i * golden)], 3 * i);
  }
  return points;
}
