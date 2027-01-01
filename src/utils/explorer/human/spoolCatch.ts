/** L'Assistant devenu humain et une bobine lancée (ADR 0022) : peut-il l'attraper, et à quel instant de son vol ? Logique pure, en pixels. */
import { TOSS_GRAVITY, tossAt, type Toss } from '../../spoolToss';

interface Point {
  x: number;
  y: number;
}

/** Le milieu de ses épaules au-dessus de sa poitrine, et jusqu'où ses mains vont chercher (px). */
const SHOULDERS_PX = 34;
export const REACH_PX = 128;
/** Assez près pour la prendre sans l'attendre davantage (px). */
const HANDY_PX = 80;
/** Plus vite que cela, il ne l'attrape pas : il lève son bouclier (px/s). */
const TOO_FAST = 2300;
const STEP_S = 1 / 120;

/** Distance de ses épaules à ce point. */
export const handsTo = (chest: Point, p: Point): number => Math.hypot(p.x - chest.x, p.y - chest.y + SHOULDERS_PX);

/** Instant où il la prend, ou `null` si elle passe hors de portée ou trop vite. */
export function catchTime(toss: Toss, chest: Point, until: number): number | null {
  let best = { t: 0, far: Infinity };
  for (let t = 0; t <= until && best.far > HANDY_PX; t += STEP_S) {
    const far = handsTo(chest, tossAt(toss, t));
    if (far < best.far) best = { t, far };
  }
  const speed = Math.hypot(toss.vx, toss.vy + TOSS_GRAVITY * best.t);
  return best.far <= REACH_PX && speed < TOO_FAST ? best.t : null;
}

/** Au sol, une bobine à cette hauteur (px, depuis ses semelles) : il se baisse, tend les bras, ou ne peut pas l'atteindre. */
export function pickingAt(height: number, tall: number): 'crouch' | 'stand' | null {
  if (height < -0.18 * tall || height > 1.08 * tall) return null;
  return height < 0.42 * tall ? 'crouch' : 'stand';
}
