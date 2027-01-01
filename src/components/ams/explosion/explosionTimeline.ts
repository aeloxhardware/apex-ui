// Déroulé d'une explosion de bobine, en secondes depuis l'allumage (t = 0) ; l'aspiration de l'interface le précède, avec des temps
// négatifs. Logique pure ; courbes de la simulation fournie par l'utilisateur (ADR 0015).
import { BLAST_S, type BlastPlace } from './blastSimulation';

const CHARGE_S = 0.8;
const TENSION_S = 0.033;
/** Les contrastes se calment d'abord, l'interface ne bouge qu'ensuite. */
const CALM_S = 0.07;
/** Durée de l'aspiration, avant l'allumage. */
export const PULL_S = CHARGE_S + TENSION_S;
/** Retour en place de l'interface, après l'allumage. */
const REBOUND_S = 0.15;
/** L'interface a retrouvé sa place et ses contrastes : son image ne sert plus. */
export const SETTLED_S = REBOUND_S + 0.35;
/** L'interface est prise en ce temps quand son image arrive en retard (s). */
const GRIP_S = 0.14;
/** Écart minimal entre deux allumages, où qu'ils soient : plus rapprochés, ils dépasseraient trois éclairs par seconde. */
export const IGNITION_GAP_S = 1.8;
/** Temps que met une explosion abrégée à s'effacer. */
export const HURRY_S = 0.8;
/** Jusqu'à cet âge, une explosion est encore en feu : deux feux à la fois feraient trop d'éclairs. */
const BURNING_S = 4.5;

/**
 * Instants d'allumage des explosions qui doivent s'effacer quand une autre s'allume à `next` (s) : celles encore en feu, et toutes
 * sauf la dernière, pour que l'application reste fluide.
 */
export const outlived = (ignitions: readonly number[], next: number) =>
  ignitions.filter((at, i) => next - at < BURNING_S || i < ignitions.length - 1);

export { BLAST_S };

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (k: number) => k * k * (3 - 2 * k);

/** Force de l'aspiration : un léger recul, une lente montée en charge jusqu'à 1, puis un relâchement sec avec un court rebond. */
export function pullAt(t: number): number {
  const since = t + PULL_S;
  if (since <= 0 || t >= REBOUND_S) return 0;
  if (since < CHARGE_S) {
    const k = clamp01((since - CALM_S) / (CHARGE_S - CALM_S));
    return smooth(k) - 0.1 * Math.sin(Math.PI * Math.min(k / 0.35, 1));
  }
  if (t < 0) return 1;
  const k = t / REBOUND_S;
  return Math.exp(-4.5 * k) * Math.cos(9 * k) * (1 - k);
}

/** Atténuation des contrastes de l'interface pendant qu'elle bouge : 0 avant et après, 1 au plus fort. */
export const calmAt = (t: number) =>
  smooth(clamp01((t + PULL_S) / CALM_S)) * (1 - smooth(clamp01((t - REBOUND_S) / (SETTLED_S - REBOUND_S))));

/** Prise de l'interface, `since` secondes après l'arrivée de son image : ses contrastes se calment d'abord, elle bouge ensuite. */
export function gripAt(since: number): { calm: number; pull: number } {
  const k = (2 * since) / GRIP_S;
  return { calm: clamp01(k), pull: smooth(clamp01(k - 1)) };
}

/** Taille de la bobine pendant qu'elle est avalée, de 1 à 0 : elle a disparu avant l'allumage. */
export const swallowedAt = (t: number) => 1 - clamp01((t + PULL_S) / CHARGE_S) ** 3;

/** Rémanence de la fumée formée (s) : sans elle, ses reliefs qui glissent au sol scintilleraient. */
const SMOKE_LINGER_S = 0.08;

/** Durée sur laquelle l'explosion se fond dans ses images précédentes (s) : nulle au départ, plus longue tant que le feu bouillonne. */
export function lingerAt(t: number): number {
  const fire = 1 - smooth(clamp01((t - 3.4) / 1.4));
  return smooth(clamp01((t - 0.35) / 0.5)) * (SMOKE_LINGER_S + (0.22 - SMOKE_LINGER_S) * fire);
}

/** Lueur de l'éclair. */
export function haloAt(t: number): number {
  const glow = Math.min(0.25 + t * 4, 1) * Math.exp(-Math.pow(Math.max(t - 0.3, 0) / 0.6, 1.5));
  return glow > 0.01 ? glow : 0;
}

/** Taille de l'anneau de vapeur, choisie par l'utilisateur. */
const VAPOR = 1.15;

/**
 * Anneau de vapeur (rayon, hauteur, épaisseur, opacité), lancé par l'onde de choc, freiné par l'air, puis dilué. Il ceint le chapeau
 * du champignon ou, en plein air (`wall` faux), le milieu de la boule de feu.
 */
export function vaporAt(t: number, wall = true): [number, number, number, number] {
  // Pas encore lancé, il reste fin : la carte graphique le calcule même invisible, et un anneau épais couvrirait toute la fenêtre.
  const since = Math.max(t - 0.12, 0);
  const run = 1 - Math.exp(-1.25 * since);
  const veil = Math.min(since / 0.7, 1) * Math.pow(Math.max(1 - since / 3.6, 0), 1.3);
  return [VAPOR * (0.12 + 0.66 * run), wall ? 0.22 + 0.1 * run : 0.1 * run, Math.sqrt(VAPOR) * (0.018 + 0.03 * run), veil];
}

/** Point d'impact (px de la fenêtre) et direction de l'intérieur, (0, 0) en pleine fenêtre. */
export interface ImpactPoint {
  x: number;
  y: number;
  inX: number;
  inY: number;
}

export interface BlastFrame extends BlastPlace {
  /** Hauteur du champignon (px). */
  scale: number;
  /** Centre de l'aspiration, et sa portée (px). */
  center: [number, number];
  reach: [number, number];
}

/**
 * Hauteur du champignon, en part du petit côté de la fenêtre : 0,7 fois sa première taille (choix de l'utilisateur). Au-delà de 0,75, le
 * feu couvrirait trop de points à la fois (éclairs).
 */
const SCALE = 0.7 * 0.75;
const PULL_REACH_PX = 260;
const PULL_INSET_PX = 16;

function axisOf({ inX, inY }: ImpactPoint): readonly [number, number] {
  if (inY !== 0) return [0, inY < 0 ? 1 : -1];
  return inX === 0 ? [0, 1] : [Math.sign(inX), 0];
}

/** Place de l'explosion : le jet part du bord vers l'intérieur ; en pleine fenêtre, vers le haut et sans bord qui le retienne. */
export function frameBlast(at: ImpactPoint, view: { width: number; height: number }): BlastFrame {
  const wall = at.inX !== 0 || at.inY !== 0;
  const axis = axisOf(at);
  const scale = SCALE * Math.min(view.width, view.height);
  const inset = wall ? PULL_INSET_PX : 0;
  const [along, across] = wall ? [0.4, 0.75] : [0.38, 0.38];
  const upright = axis[0] === 0;
  return {
    axis,
    wall,
    scale,
    ground: (view.height - at.y) / scale,
    center: [at.x + axis[0] * inset, at.y - axis[1] * inset],
    reach: [PULL_REACH_PX * (upright ? across : along), PULL_REACH_PX * (upright ? along : across)],
  };
}
