/** Vol de l'Assistant sorti de sa bulle, en pixels de la fenêtre et en secondes : il vise un point, freine avant, s'incline. */
interface Point {
  x: number;
  y: number;
}

export interface Flight extends Point {
  vx: number;
  vy: number;
  /** Poussée de ses propulseurs (px/s²) : elle monte et retombe progressivement, et l'incline. */
  ax: number;
  ay: number;
}

interface FlightPace {
  /** Vitesse de croisière (px/s). */
  cruise: number;
  /** Vivacité : plus grande, il corrige plus vite. */
  grip: number;
  /** Temps que met la poussée à s'établir (s). */
  ease: number;
}

export const STROLL: FlightPace = { cruise: 340, grip: 1.7, ease: 0.32 };
/** Il se sauve. */
export const RUSH: FlightPace = { cruise: 640, grip: 3, ease: 0.16 };

const MAX_STEP_S = 1 / 60;

export const flightAt = ({ x, y }: Point): Flight => ({ x, y, vx: 0, vy: 0, ax: 0, ay: 0 });

function substep(f: Flight, goal: Point, { cruise, grip, ease }: FlightPace, dt: number): Flight {
  const [dx, dy] = [goal.x - f.x, goal.y - f.y];
  const far = Math.hypot(dx, dy);
  // Vitesse voulue : proportionnelle à la distance, donc un freinage doux, plafonnée à la croisière.
  const wanted = Math.min(cruise, far * grip * 0.4);
  const [wx, wy] = far > 0 ? [(dx / far) * wanted, (dy / far) * wanted] : [0, 0];
  const build = 1 - Math.exp(-dt / ease);
  const ax = f.ax + ((wx - f.vx) * grip - f.ax) * build;
  const ay = f.ay + ((wy - f.vy) * grip - f.ay) * build;
  const [vx, vy] = [f.vx + ax * dt, f.vy + ay * dt];
  return { x: f.x + vx * dt, y: f.y + vy * dt, vx, vy, ax, ay };
}

export function stepFlight(flight: Flight, goal: Point, pace: FlightPace, dt: number): Flight {
  const steps = Math.max(1, Math.ceil(dt / MAX_STEP_S));
  let f = flight;
  for (let i = 0; i < steps; i++) f = substep(f, goal, pace, dt / steps);
  return f;
}

/** Durée du retour (s) : assez longue pour rester sous `HOME_PEAK`, et jamais expédiée. */
const HOME_PEAK = 460;
export const homingSeconds = (far: number): number => Math.min(5, Math.max(1.3, (1.875 * far) / HOME_PEAK));

const capped = (x: number, y: number, max: number): [number, number] => {
  const k = Math.min(1, max / (Math.hypot(x, y) || 1));
  return [x * k, y * k];
};

/**
 * Retour dans la bulle, `t` secondes après son début : une seule courbe (polynôme de degré 5) qui part avec l'élan et la poussée
 * du moment, et arrive au centre avec une vitesse et une accélération nulles. Aucun à-coup, ni au départ ni à l'arrivée.
 */
export function glide(from: Flight, goal: Point, seconds: number, t: number): Flight {
  const s = Math.min(1, Math.max(0, t / seconds));
  const [vx, vy] = capped(from.vx, from.vy, 700);
  const [ax, ay] = capped(from.ax, from.ay, 900);
  const axis = (p: number, v: number, a: number, end: number) => {
    const [d, u, w] = [end - p, v * seconds, a * seconds * seconds];
    const [c3, c4, c5] = [10 * d - 6 * u - 1.5 * w, -15 * d + 8 * u + 1.5 * w, 6 * d - 3 * u - 0.5 * w];
    return {
      at: p + s * (u + s * (w / 2 + s * (c3 + s * (c4 + s * c5)))),
      speed: (u + s * (w + s * (3 * c3 + s * (4 * c4 + s * 5 * c5)))) / seconds,
      push: (w + s * (6 * c3 + s * (12 * c4 + s * 20 * c5))) / (seconds * seconds),
    };
  };
  const [x, y] = [axis(from.x, vx, ax, goal.x), axis(from.y, vy, ay, goal.y)];
  return { x: x.at, y: y.at, vx: x.speed, vy: y.speed, ax: x.push, ay: y.push };
}

export const isThere = (f: Flight, goal: Point, within = 14): boolean =>
  Math.hypot(goal.x - f.x, goal.y - f.y) < within && Math.hypot(f.vx, f.vy) < 60;

const clamp = (v: number, max: number) => Math.min(max, Math.max(-max, v));

/** Attitude : roulis vers le côté où il accélère, tangage quand il monte ou descend, et poussée de chaque propulseur (0 à 1). */
export function attitude({ ax, ay, vx }: Flight): { roll: number; pitch: number; thrust: [number, number] } {
  const roll = clamp(ax / 900 + vx / 1400, 0.6);
  const lift = 0.4 + clamp(-ay / 900, 0.35) + Math.min(0.3, Math.abs(ax) / 1200);
  const side = clamp(ax / 1500, 0.22);
  const keep = (v: number) => Math.min(1, Math.max(0.12, v));
  return { roll, pitch: clamp(ay / 2600, 0.35), thrust: [keep(lift + side), keep(lift - side)] };
}

/** Vitesse du dernier cercle de points des propulseurs (rad/s) : immobile à vitesse constante, il tourne quand l'Assistant accélère. */
export const wheelSpeed = ({ ax, ay }: Flight): number => Math.min(9, Math.max(0, Math.hypot(ax, ay) - 12) / 38);

/** Garde un point assez loin des bords pour que l'Assistant reste entier à l'écran. */
export const insideView = (p: Point, view: { width: number; height: number }, margin = 70): Point => ({
  x: Math.min(view.width - margin, Math.max(margin, p.x)),
  y: Math.min(view.height - margin, Math.max(margin, p.y)),
});
