/** Tendre le bras vers un point sans quitter le mouvement capté (ADR 0022) : le coude suit, dans le plan où il était. Logique pure. */
import { bonesWith, jointIn, type Bones, type Turn, type Vec } from './humanBones';

const SHOULDER = { left: 5, right: 12 } as const;
export type Side = keyof typeof SHOULDER;
/** Il ne tend jamais tout à fait le bras. */
const STRETCH = 0.985;

const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const size = (a: Vec) => Math.hypot(...a);
const unit = (a: Vec): Vec => {
  const l = size(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** La plus petite rotation qui mène `from` sur `to`. */
function align(from: Vec, to: Vec): Turn {
  const [a, b] = [unit(from), unit(to)];
  const [x, y, z] = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const c = dot(a, b);
  const k = 1 / Math.max(1e-6, 1 + c);
  return [
    [c + k * x * x, k * x * y - z, k * x * z + y],
    [k * x * y + z, c + k * y * y, k * y * z - x],
    [k * x * z - y, k * y * z + x, c + k * z * z],
  ];
}

/** Longueur du bras, de l'épaule au poignet. */
export function armLength(bones: Bones, side: Side): number {
  const [s, e, w] = [0, 1, 2].map((i) => jointIn(bones, SHOULDER[side] + i)) as [Vec, Vec, Vec];
  return size(add(e, s, -1)) + size(add(w, e, -1));
}

/** Les os, le poignet de ce côté mené à la part `k` du chemin vers `to` ; `k` négatif : il recule pour prendre de l'élan. */
export function reachTo(bones: Bones, side: Side, to: Vec, k: number): Bones {
  const first = SHOULDER[side];
  const [s, e, w] = [0, 1, 2].map((i) => jointIn(bones, first + i)) as [Vec, Vec, Vec];
  const [upper, fore] = [add(e, s, -1), add(w, e, -1)];
  const [a, b] = [size(upper), size(fore)];
  const wish = add(add(w, add(to, w, -1), k), s, -1);
  const far = Math.min(Math.max(size(wish), Math.abs(a - b) + 0.02), STRETCH * (a + b));
  const n = unit(wish);
  // Le coude reste du côté où il était, un peu plus bas.
  const lean = add(unit(upper), [0, -0.35, 0]);
  const pole = unit(add(lean, n, -dot(lean, n)));
  const along = (a * a + far * far - b * b) / (2 * far);
  const elbow = add(add([0, 0, 0], n, along), pole, Math.sqrt(Math.max(0, a * a - along * along)));
  const wrist = add([0, 0, 0], n, far);
  return bonesWith(bones, first, align(upper, elbow), align(fore, add(wrist, elbow, -1)));
}
