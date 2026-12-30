/**
 * Couleurs fluides de la sphère de l'Assistant : un anneau de gouttes, une par couleur, chacune entre ses deux voisines du dégradé.
 * L'anneau tourne lentement, un courant l'étire et le resserre, les gouttes se repoussent quand elles se touchent. L'ordre des
 * couleurs ne change pas : seules des teintes proches se mêlent. Coordonnées en rayons de sphère, origine au centre. Fonctions
 * pures, testées ; le dessin est dans `components/assistant/OrbGradient.tsx`.
 */
import type { OrbMood } from './orbColor';

interface Drop {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface OrbFluid {
  drops: Drop[];
  /** Temps du courant, s : il avance avec l'agitation, donc le courant ralentit et accélère sans saut. */
  time: number;
  /** Agitation du moment (0 : immobile, 1 : actif). */
  flow: number;
}

/** Le dégradé, en rond (sens des aiguilles d'une montre depuis le haut à gauche), et le diamètre des gouttes en diamètres de sphère. */
export const ORB_DROPS = [
  { color: '#00aeff', size: 1 },
  { color: '#2f5bff', size: 1 },
  { color: '#8c48ff', size: 0.95 },
  { color: '#f0529a', size: 0.9 },
  { color: '#ff6a3d', size: 0.8 },
  { color: '#ffb400', size: 0.8 },
  { color: '#3cc878', size: 0.95 },
  { color: '#0fb9d6', size: 1 },
] as const;

const FLOW: Record<OrbMood, number> = { inactive: 0.12, active: 1, speaking: 1.7 };
/** Agitation ajoutée par la voix à pleine puissance. */
const VOICE_FLOW = 2.2;
const FLOW_TAU_S = 0.3;
/** Distance sous laquelle deux gouttes se repoussent, et rayon où le bord les ramène. */
const REACH = 0.45;
const EDGE = 0.55;
const PUSH = 1.5;
/** Rappel d'une goutte vers sa place dans l'anneau, rayon de l'anneau et vitesse de rotation (rad/s : un tour en 21 s). */
const TETHER = 14;
const RING = 0.62;
const SPIN = 0.3;
const EDGE_PULL = 24;
const DRAG = 3;
/** Pas de calcul maximal, s : au-delà, l'image est calculée en plusieurs pas (mouvement stable). */
const MAX_STEP_S = 0.02;

/** Place de la goutte `index` dans l'anneau à l'instant `time` (axe y vers le bas, comme à l'écran). */
const home = (index: number, time: number): [number, number] => {
  const angle = (index / ORB_DROPS.length) * 2 * Math.PI - 0.7 * Math.PI + SPIN * time;
  return [RING * Math.cos(angle), RING * Math.sin(angle)];
};

export const createFluid = (): OrbFluid => ({
  drops: ORB_DROPS.map((_, i) => {
    const [x, y] = home(i, 0);
    return { x, y, vx: 0, vy: 0 };
  }),
  time: 0,
  flow: 0,
});

/** Le courant : des tourbillons qui se déplacent et déforment l'anneau. */
const current = (x: number, y: number, t: number): [number, number] => [
  1.2 * Math.sin(3.4 * y + 0.8 * t) + 0.5 * Math.cos(1.1 * t + 2 * x),
  1.2 * Math.sin(3 * x - 0.6 * t + 1.3) + 0.5 * Math.sin(0.7 * t - 2 * y),
];

/** Force des autres gouttes et du bord sur la goutte `index`. */
function pressure(drops: readonly Drop[], index: number, self: Drop): [number, number] {
  const r = Math.hypot(self.x, self.y);
  const pull = r > EDGE ? (-EDGE_PULL * (r - EDGE)) / r : 0;
  let [fx, fy] = [pull * self.x, pull * self.y];
  drops.forEach((other, i) => {
    const [dx, dy] = [self.x - other.x, self.y - other.y];
    const d = Math.hypot(dx, dy);
    if (i === index || d >= REACH || d === 0) return;
    const push = (PUSH * (REACH / d - 1)) / d;
    fx += push * dx;
    fy += push * dy;
  });
  return [fx, fy];
}

function step(fluid: OrbFluid, goal: number, dt: number): OrbFluid {
  const flow = goal + (fluid.flow - goal) * Math.exp(-dt / FLOW_TAU_S);
  const time = fluid.time + flow * dt;
  const h = flow * dt;
  const drops = fluid.drops.map((d, i) => {
    const [cx, cy] = current(d.x, d.y, time);
    const wall = Math.max(0, 1 - d.x * d.x - d.y * d.y); // le courant s'annule au bord, comme contre une paroi
    const [hx, hy] = home(i, time);
    const [fx, fy] = pressure(fluid.drops, i, d);
    const vx = d.vx + (DRAG * (cx * wall - d.vx) + TETHER * (hx - d.x) + fx) * h;
    const vy = d.vy + (DRAG * (cy * wall - d.vy) + TETHER * (hy - d.y) + fy) * h;
    return { x: d.x + vx * h, y: d.y + vy * h, vx, vy };
  });
  return { drops, time, flow };
}

/** Image suivante. `moving` à faux (sphère figée, mouvement réduit) : le courant s'arrête en douceur. */
export function stepFluid(fluid: OrbFluid, mood: OrbMood, dtMs: number, energy: number, moving: boolean): OrbFluid {
  const voice = mood === 'speaking' ? Math.min(1, Math.max(0, energy)) : 0;
  const goal = moving ? FLOW[mood] + voice * VOICE_FLOW : 0;
  const total = Math.max(0, dtMs) / 1000;
  const steps = Math.ceil(total / MAX_STEP_S);
  let next = fluid;
  for (let i = 0; i < steps; i++) next = step(next, goal, total / steps);
  return next;
}
