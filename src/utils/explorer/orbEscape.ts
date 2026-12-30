/**
 * La bulle de verre de l'Assistant retient sa sphère : tirée, elle s'étire de moins en moins ; tenue assez loin assez longtemps,
 * elle cède. Fonctions pures, en pixels et en secondes.
 */
interface Point {
  x: number;
  y: number;
}

/** Plus grand déplacement que la bulle accorde (px), et distance de la souris qui en donne les deux tiers. */
const GIVE_MAX = 34;
const GIVE_SCALE = 90;
/** En deçà, la bulle tient indéfiniment. */
const STRAIN_FROM = 55;
/** Temps pour céder quand on tire à fond (s) ; elle se remet deux fois plus vite. */
const YIELD_S = 1.1;

/** Déplacement de la bulle pour une souris tirée de `pull`. */
export function bubbleGive(pull: Point): Point {
  const far = Math.hypot(pull.x, pull.y);
  if (far === 0) return { x: 0, y: 0 };
  const give = GIVE_MAX * (1 - Math.exp(-far / GIVE_SCALE));
  return { x: (pull.x / far) * give, y: (pull.y / far) * give };
}

/** Usure de la bulle (0 : intacte, 1 : elle cède) après `dt` secondes tirée de `far` pixels. */
export function stepStrain(strain: number, far: number, dt: number): number {
  const effort = Math.min(1, Math.max(0, (far - STRAIN_FROM) / 110));
  const next = effort > 0 ? strain + (dt * (0.35 + 0.65 * effort)) / YIELD_S : strain - (2 * dt) / YIELD_S;
  return Math.min(1, Math.max(0, next));
}

export interface Spring {
  at: Point;
  speed: Point;
}

const STIFFNESS = 260;
const DAMPING = 11;

/** Retour élastique de la bulle vers sa place, avec un léger rebond. */
export function stepSpring({ at, speed }: Spring, dt: number): Spring {
  const axis = (p: number, v: number) => {
    const next = v + (-STIFFNESS * p - DAMPING * v) * dt;
    return [p + next * dt, next] as const;
  };
  const [x, vx] = axis(at.x, speed.x);
  const [y, vy] = axis(at.y, speed.y);
  return { at: { x, y }, speed: { x: vx, y: vy } };
}

export const springRests = ({ at, speed }: Spring): boolean => Math.hypot(at.x, at.y) < 0.2 && Math.hypot(speed.x, speed.y) < 4;

/** Transformation CSS de la bulle : déplacée, étirée dans le sens où on la tire, amincie en travers. */
export function bubbleTransform(give: Point, tremble = 0): string {
  const far = Math.hypot(give.x, give.y);
  if (far < 0.05) return 'none';
  const angle = Math.atan2(give.y, give.x);
  const long = 1 + far / 130;
  const [x, y] = [give.x + tremble, give.y - tremble].map((v) => v.toFixed(2));
  return `translate(${x}px, ${y}px) rotate(${angle.toFixed(4)}rad) scale(${long.toFixed(4)}, ${(1 / Math.sqrt(long)).toFixed(4)}) rotate(${(-angle).toFixed(4)}rad)`;
}
