/** Le regard de l'Assistant : où se place, sur sa sphère, le gros point tourné vers ce qu'il observe. Repère : X à droite, Y en haut, Z vers l'utilisateur. */
interface Point {
  x: number;
  y: number;
}

export type Vec3 = readonly [number, number, number];

export interface Gaze {
  /** Direction du regard (unitaire). */
  at: Vec3;
  speed: Vec3;
}

/** Vivacité du regard (1/s) : il précède le corps, qui met un tiers de seconde à prendre de l'élan. */
const QUICK = 11;
/** Un but proche se regarde presque de face ; un but lointain fait tourner l'œil, mais il ne quitte jamais la face visible. */
const NEAR_PX = 55;
const DEPTH = 0.5;
/** Il regarde ce dont il parle, puis l'utilisateur (s). */
const GLANCE_S = 1.3;
const ROUND_S = 4;

export const FACING: Vec3 = [0, 0, 1];
export const gazeAhead = (): Gaze => ({ at: FACING, speed: [0, 0, 0] });

const unit = ([x, y, z]: Vec3): Vec3 => {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
};

/** Direction à prendre pour regarder `target` depuis `from` ; sans but, il regarde l'utilisateur. */
export function directionTo(from: Point, target: Point | null | undefined): Vec3 {
  if (!target) return FACING;
  const [x, y] = [target.x - from.x, from.y - target.y];
  return unit([x, y, NEAR_PX + DEPTH * Math.hypot(x, y)]);
}

/** Tourne l'œil vers `goal`, sans saut ni dépassement (ressort à amortissement critique, résolu exactement). */
export function stepGaze({ at, speed }: Gaze, goal: Vec3, dt: number): Gaze {
  const decay = Math.exp(-QUICK * dt);
  const axis = (p: number, v: number, to: number) => {
    const gap = p - to;
    const pull = v + QUICK * gap;
    return [to + (gap + pull * dt) * decay, (v - QUICK * pull * dt) * decay] as const;
  };
  const [x, y, z] = [axis(at[0], speed[0], goal[0]), axis(at[1], speed[1], goal[1]), axis(at[2], speed[2], goal[2])];
  return { at: unit([x[0], y[0], z[0]]), speed: [x[1], y[1], z[1]] };
}

/** En parlant depuis `age` secondes : un coup d'œil à la chose, puis à l'utilisateur, et ainsi de suite. */
export const glancesAway = (age: number): boolean => age % ROUND_S < GLANCE_S;
