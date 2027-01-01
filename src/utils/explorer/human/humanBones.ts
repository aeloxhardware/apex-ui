/**
 * Le squelette de l'Assistant devenu humain (ADR 0022) : une posture donne la matrice de chaque os. Repère : pieds à 0, taille 1, face
 * vers +z, son côté gauche vers +x. Logique pure ; articulations tirées du modèle par `scripts/human/bake_human.py`.
 */
import rig from './rig.json';

export type Vec = readonly [number, number, number];
/** Rotation, en lignes. */
export type Turn = readonly [Vec, Vec, Vec];
/** Une posture : la rotation de chaque os par rapport à son parent, en quaternions x, y, z, w à la suite. */
export type Pose = Float32Array;

/** Même ordre que `BONES` du script : tronc, puis bras et jambe gauches, puis droits. */
const PARENTS = [-1, 0, 1, 2, 3, 2, 5, 6, 0, 8, 9, 10, 2, 12, 13, 0, 15, 16, 17];
export const BONE_COUNT = PARENTS.length;
const [HANDS, ANKLES] = [
  [7, 14],
  [10, 17],
];
const joints: readonly Vec[] = rig.map(([x = 0, y = 0, z = 0]) => [x, y, z] as const);
const jointAt = (i: number): Vec => joints[i] ?? [0, 0, 0];

/** Milieu de la poitrine : là où se tenait la sphère, et le point que suit la fenêtre. */
export const CHEST = 0.7;
/** De l'articulation du bassin à l'assise, et du poignet au creux de la main qui tient. */
const SEAT = 0.085;
const GRIP = 0.045;

/** Le modèle tel quel, tant que les mouvements ne sont pas lus. */
export const restPose = (): Pose => Float32Array.from({ length: 4 * BONE_COUNT }, (_, i) => (i % 4 === 3 ? 1 : 0));

const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const times = (m: Turn, v: Vec): Vec => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
const chain = (a: Turn, b: Turn): Turn => {
  const row = (r: Vec): Vec => [
    r[0] * b[0][0] + r[1] * b[1][0] + r[2] * b[2][0],
    r[0] * b[0][1] + r[1] * b[1][1] + r[2] * b[2][1],
    r[0] * b[0][2] + r[1] * b[1][2] + r[2] * b[2][2],
  ];
  return [row(a[0]), row(a[1]), row(a[2])];
};

function turnOf(pose: Pose, bone: number): Turn {
  const [x = 0, y = 0, z = 0, w = 1] = pose.subarray(4 * bone, 4 * bone + 4);
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
    [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
    [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
  ];
}

interface Bone {
  turn: Turn;
  shift: Vec;
}
export type Bones = readonly Bone[];

/** Où se retrouve le point `p` porté par l'os `i`. */
const carried = (bones: Bones, i: number, p: Vec): Vec => {
  const bone = bones[i];
  if (!bone) return p;
  const q = times(bone.turn, p);
  return [q[0] + bone.shift[0], q[1] + bone.shift[1], q[2] + bone.shift[2]];
};

/** Tous les os, le bassin à sa place debout. */
export function bonesOf(pose: Pose): Bones {
  const bones: Bone[] = [];
  PARENTS.forEach((up, i) => {
    const parent = bones[up];
    const turn = parent ? chain(parent.turn, turnOf(pose, i)) : turnOf(pose, i);
    const at = parent ? carried(bones, up, jointAt(i)) : jointAt(i);
    const own = times(turn, jointAt(i));
    bones.push({ turn, shift: [at[0] - own[0], at[1] - own[1], at[2] - own[2]] });
  });
  return bones;
}

/** Les os, un bras (`first` : son épaule) tourné de `upper`, et son avant-bras et sa main de `fore`, autour de leurs articulations. */
export function bonesWith(bones: Bones, first: number, upper: Turn, fore: Turn): Bones {
  const next = [...bones];
  let at = carried(bones, first, jointAt(first));
  [upper, fore, fore].forEach((by, i) => {
    const bone = bones[first + i];
    if (!bone) return;
    const turn = chain(by, bone.turn);
    const own = times(turn, jointAt(first + i));
    next[first + i] = { turn, shift: [at[0] - own[0], at[1] - own[1], at[2] - own[2]] };
    at = carried(next, first + i, jointAt(first + i + 1));
  });
  return next;
}

/** Place de l'articulation `i`. */
export const jointIn = (bones: Bones, i: number): Vec => carried(bones, i, jointAt(i));

/** Entre ses deux mains : ce par quoi il tient. */
export function gripIn(bones: Bones): Vec {
  const [a, b] = HANDS.map((hand) => {
    const [from, wrist] = [jointIn(bones, hand - 1), jointIn(bones, hand)];
    const long = Math.hypot(wrist[0] - from[0], wrist[1] - from[1], wrist[2] - from[2]) || 1;
    return wrist.map((v, k) => v + (GRIP * (v - (from[k] ?? v))) / long);
  });
  const middle = (k: number) => ((a?.[k] ?? 0) + (b?.[k] ?? 0)) / 2;
  return [middle(0), middle(1), middle(2)];
}

/** Le dessous de ses fesses. */
export function seatIn(bones: Bones): Vec {
  const [x, y, z] = jointIn(bones, 0);
  return [x, y - SEAT, z];
}

/** Le point le plus bas de ses semelles : talon, avant du pied, bout de la chaussure. */
export function lowest(bones: Bones): number {
  const under = ANKLES.flatMap((ankle) => {
    const [a, b] = [jointAt(ankle), jointAt(ankle + 1)];
    return [
      carried(bones, ankle, [a[0], 0, a[2] - 0.035]),
      carried(bones, ankle, [b[0], 0, b[2]]),
      carried(bones, ankle + 1, [b[0], 0, b[2] + 0.04]),
    ];
  });
  return Math.min(...under.map(([, y]) => y));
}

/** Pour le shader : une matrice 4 × 4 par os, en colonnes. */
export function packBones(bones: Bones): Float32Array {
  const out = new Float32Array(16 * bones.length);
  bones.forEach(({ turn, shift }, i) => {
    for (let c = 0; c < 3; c++) {
      for (let r = 0; r < 3; r++) out[16 * i + 4 * c + r] = turn[r]?.[c] ?? 0;
      out[16 * i + 12 + c] = shift[c] ?? 0;
    }
    out[16 * i + 15] = 1;
  });
  return out;
}
