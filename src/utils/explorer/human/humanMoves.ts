/**
 * Les mouvements de l'Assistant devenu humain (ADR 0022), captés sur de vraies personnes (base de l'université Carnegie Mellon, citée dans
 * les crédits) et préparés par `scripts/human/bake_moves.py`. Ici : les lire, et passer de l'un à l'autre sans à-coup. Logique pure.
 */
import { BONE_COUNT, restPose, type Pose } from './humanBones';

export type MoveName =
  | 'idle'
  | 'walk'
  | 'run'
  | 'stop'
  | 'jump'
  | 'leap'
  | 'cartwheel'
  | 'flip'
  | 'spin'
  | 'hang'
  | 'sit'
  | 'fall'
  | 'land'
  | 'rise'
  | 'pickup'
  | 'talk'
  | 'laugh';

interface Move {
  loop: boolean;
  /** Images, et secondes, qu'il dure. */
  frames: number;
  seconds: number;
  /** Ce dont une boucle avance (de côté, vers l'avant), en part de sa taille. */
  turn: readonly [number, number];
  /** Instant où ses pieds quittent le sol (s). */
  takeoff: number;
  data: Int16Array;
}
type Moves = ReadonlyMap<string, Move>;

/** Par image : un quaternion par os, le bassin de côté et vers l'avant, la hauteur des semelles au-dessus du sol. */
const WIDTH = 4 * BONE_COUNT + 3;
const PLACE = 4 * BONE_COUNT;
const UNIT = 1 / 32767;
const LENGTH = 1 / 8000;

export function readMoves(file: ArrayBuffer): Moves {
  const long = new DataView(file).getUint32(0, true);
  const { fps, clips } = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, long))) as {
    fps: number;
    clips: { name: string; frames: number; loop: boolean; turn: [number, number]; takeoff: number }[];
  };
  let from = 4 + long;
  return new Map(
    clips.map(({ name, frames, loop, turn, takeoff }) => {
      const data = new Int16Array(file, from, frames * WIDTH);
      from += data.byteLength;
      return [name, { frames, loop, turn, takeoff: takeoff / fps, data, seconds: (loop ? frames : frames - 1) / fps }];
    }),
  );
}

let known: Moves = new Map();
export const learnMoves = (moves: Moves) => (known = moves);

const valueAt = (pose: Pose, i: number): number => pose[i] ?? 0;
const PARTS = [0, 1, 2, 3] as const;

/** De `a` vers `b`, à la part `k`, par le plus court chemin ; le résultat va dans `a`. */
function blend(a: Pose, b: Pose, k: number) {
  for (let i = 0; i < a.length; i += 4) {
    const near = PARTS.reduce<number>((sum, j) => sum + valueAt(a, i + j) * valueAt(b, i + j), 0);
    const to = near < 0 ? -k : k;
    const mixed = PARTS.map((j) => valueAt(a, i + j) * (1 - k) + valueAt(b, i + j) * to);
    const size = Math.hypot(...mixed) || 1;
    mixed.forEach((v, j) => (a[i + j] = v / size));
  }
}

/** Les deux images qui encadrent l'instant `t`, et la part de la seconde. */
function framesAt({ frames, seconds, loop }: Move, t: number) {
  const x = (Math.max(0, loop ? t % seconds : Math.min(t, seconds)) / seconds) * (loop ? frames : frames - 1);
  const i = Math.min(Math.floor(x), frames - 1);
  return { i, j: loop ? (i + 1) % frames : Math.min(i + 1, frames - 1), k: x - i };
}

function poseAt(move: Move, t: number): Pose {
  const { i, j, k } = framesAt(move, t);
  const frame = (n: number) => Float32Array.from(move.data.subarray(n * WIDTH, n * WIDTH + PLACE), (v) => v * UNIT);
  const pose = frame(i);
  blend(pose, frame(j), k);
  return pose;
}

/** Où en est son bassin (de côté, vers l'avant), tours de boucle compris, et la hauteur de ses semelles. */
function placeAt(move: Move, t: number): [number, number, number] {
  const { i, j, k } = framesAt(move, t);
  const read = (n: number, c: number) => (move.data[n * WIDTH + PLACE + c] ?? 0) * LENGTH;
  const laps = move.loop ? Math.floor(t / move.seconds) : 0;
  const along = (c: 0 | 1) => {
    const next = read(j, c) + (j < i ? move.turn[c] : 0);
    return read(i, c) * (1 - k) + next * k + laps * move.turn[c];
  };
  return [along(0), along(1), read(i, 2) * (1 - k) + read(j, 2) * k];
}

interface Layer {
  name: MoveName;
  move: Move | undefined;
  t: number;
  /** Sa part, de 0 à 1, sur ce qui se jouait avant, et la durée du passage (s). */
  k: number;
  fade: number;
}
const ease = (k: number) => k * k * (3 - 2 * k);

/** Joue un mouvement après l'autre : le précédent continue pendant que le suivant prend sa place, si bien que rien ne saute. */
export function createPlayer(first: MoveName) {
  let layers: Layer[] = [];
  let state = { pose: restPose(), side: 0, forward: 0, lift: 0 };
  const top = () => layers[layers.length - 1];
  const play = (name: MoveName, { fade = 0.3, at = 0 }: { fade?: number; at?: number } = {}) => {
    layers.push({ name, move: known.get(name), t: at, k: layers.length ? 0 : 1, fade });
  };
  const step = (dt: number, rate = 1) => {
    const next = { pose: restPose(), side: 0, forward: 0, lift: 0 };
    for (const layer of layers) {
      const { move, t } = layer;
      layer.k = Math.min(1, layer.k + dt / layer.fade);
      if (!move) continue;
      layer.t += dt * rate;
      const [k, was, now] = [ease(layer.k), placeAt(move, t), placeAt(move, layer.t)];
      blend(next.pose, poseAt(move, layer.t), k);
      next.side += (now[0] - was[0] - next.side) * k;
      next.forward += (now[1] - was[1] - next.forward) * k;
      next.lift += (now[2] - next.lift) * k;
    }
    // Ce qu'un mouvement entièrement installé recouvre ne sert plus.
    layers = layers.slice(Math.max(0, layers.map(({ k }) => k >= 1).lastIndexOf(true)));
    state = next;
  };
  play(first);
  step(0);
  return {
    play,
    step,
    now: () => state,
    name: () => top()?.name ?? first,
    /** Temps qu'il reste au mouvement en cours ; sans fin pour une boucle. */
    left: () => {
      const { move, t } = top() ?? {};
      if (!move) return 0;
      return move.loop ? Infinity : move.seconds - (t ?? 0);
    },
    /** Il vient de quitter le sol, ou n'a pas de saut à faire. */
    hasLeapt: () => (top()?.t ?? 0) >= (top()?.move?.takeoff ?? 0),
  };
}

/** Durée d'un mouvement (s), et de quoi il avance (part de sa taille). */
export const secondsOf = (name: MoveName): number => known.get(name)?.seconds ?? 0;
export const takeoffOf = (name: MoveName): number => known.get(name)?.takeoff ?? 0;
export const reachOf = (name: MoveName): number => {
  const move = known.get(name);
  return move ? placeAt(move, move.loop ? 0 : move.seconds)[1] : 0;
};
