/** Suivi souple de la bulle de texte : elle reste immobile tant que l'Assistant ne fait que flotter, et rattrape ses voyages sans à-coup. */
interface Point {
  x: number;
  y: number;
}

export interface Follower extends Point {
  vx: number;
  vy: number;
}

/** Flottement ignoré (px), plus grand que celui de l'Assistant sur place, et vivacité du rattrapage (1/s). */
const SLACK_PX = 12;
const PULL = 9;
const MAX_STEP_S = 1 / 120;

export const followerAt = ({ x, y }: Point): Follower => ({ x, y, vx: 0, vy: 0 });

/** Ressort à amortissement critique vers le bord de la zone de flottement autour de `goal` : jamais de dépassement. */
export function stepFollower(from: Follower, goal: Point, dt: number): Follower {
  const steps = Math.max(1, Math.ceil(dt / MAX_STEP_S));
  const h = dt / steps;
  let { x, y, vx, vy } = from;
  for (let i = 0; i < steps; i++) {
    const [dx, dy] = [goal.x - x, goal.y - y];
    const far = Math.hypot(dx, dy);
    const missing = far > SLACK_PX ? (far - SLACK_PX) / far : 0;
    vx += (PULL * PULL * dx * missing - 2 * PULL * vx) * h;
    vy += (PULL * PULL * dy * missing - 2 * PULL * vy) * h;
    x += vx * h;
    y += vy * h;
  }
  return { x, y, vx, vy };
}
