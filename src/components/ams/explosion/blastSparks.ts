// Particules projetées par l'explosion (ADR 0019) : de l'étincelle blanche au gros éclat qui rougeoie, chacune laisse une traînée de
// fumée. Trajectoires en formules fermées (souffle freiné par l'air, puis pesanteur) : rien à garder d'une image à l'autre. Même repère
// que blastSimulation.ts.
import type { BlastPlace } from './blastSimulation';

type Triple = readonly [number, number, number];

export interface Spark {
  direction: Triple;
  /** Distance qu'elle atteindrait par le seul souffle, et freinage de l'air (1/s). */
  reach: number;
  drag: number;
  radius: number;
  /** Température de départ (1 : blanc), et temps de refroidissement (s). */
  heat: number;
  cooling: number;
  /** Départ après l'allumage, et durée du vol (s). */
  delay: number;
  flight: number;
  /** Traînée : nombre de volutes, et durée de chacune (s). */
  wisps: number;
  smoke: number;
  /** Tirage propre à la particule, de 0 à 1. */
  seed: number;
}

/** Nombre, tailles et vitesses tiennent la limite d'éclairs : plus larges ou plus vives, elles balaieraient trop de points (ADR 0019). */
const COUNT = 48;
const GRAVITY = 0.5;
/** À un bord, écart le plus grand avec le jet (cosinus) : aucune ne part le long du bord. */
const WIDEST = 0.2;
const GOLDEN = 2.39996;
/** La fumée ne commence qu'à la sortie de la boule de feu (part du trajet). */
const SMOKE_FROM = 0.16;
/** Devant l'explosion, la fumée n'apparaît qu'à cette distance du centre : plus près, les traînées se croiseraient sur le feu. */
const CLEAR = [0.2, 0.4] as const;
/** Traînée lumineuse d'une particule : le chemin de ces dernières secondes. */
const STREAK_S = 0.035;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Directions réparties : toute la sphère en plein air, le côté intérieur à un bord. */
function directionOf(i: number, { axis: [ax, ay], wall }: BlastPlace, random: () => number): Triple {
  const k = (i + random()) / COUNT;
  const along = wall ? mix(1, WIDEST, k) : 1 - 2 * k;
  const around = GOLDEN * i + 0.5 * random();
  const side = Math.sqrt(1 - along * along) * Math.cos(around);
  return [ax * along - ay * side, ay * along + ax * side, Math.sqrt(1 - along * along) * Math.sin(around)];
}

function sparkOf(direction: Triple, random: () => number): Spark {
  const size = random() ** 2.2; // beaucoup de petites, quelques grosses
  const heat = mix(0.55, 1, random());
  const cooling = mix(0.4, 1.7, size) * mix(0.7, 1.15, random());
  return {
    direction,
    reach: mix(1.15, 0.72, size) * mix(0.6, 1, random()),
    drag: mix(2.4, 1.3, size),
    radius: mix(0.0022, 0.011, size),
    heat,
    cooling,
    delay: 0.12 * random(),
    flight: 1.3 * cooling,
    wisps: Math.round(mix(9, 26, size)),
    smoke: mix(1.1, 4.2, size) * mix(0.8, 1.2, random()),
    seed: random(),
  };
}

export const throwSparks = (place: BlastPlace, random: () => number): Spark[] =>
  Array.from({ length: COUNT }, (_, i) => sparkOf(directionOf(i, place, random), random));

/** Place de la particule après `s` secondes de vol. */
export function sparkAt({ direction: [x, y, z], reach, drag, radius }: Spark, s: number): Triple {
  const run = 1 - Math.exp(-drag * s);
  const fall = (GRAVITY / drag) * (s - run / drag) * mix(0.6, 1, clamp01(radius / 0.01));
  return [x * reach * run, y * reach * run - fall, z * reach * run];
}

const heatAt = ({ heat, cooling }: Spark, s: number) => heat * Math.exp(-((s / cooling) ** 1.5));

/** Nombres par dessin : centre, rayon, température, étirement (xy), opacité, tirage (négatif pour la particule elle-même). */
export const SPARK_STRIDE = 8;
/** Place de l'opacité parmi ces nombres. */
export const SPARK_VEIL = 6;
/** Dessins au plus par image. */
export const MAX_MARKS = COUNT * 28;

/** Volute émise à `s`, montée et déviée par l'air depuis. */
function wispAt(spark: Spark, s: number, age: number): readonly [number, number] {
  const [x, y] = sparkAt(spark, s);
  const sway = 0.022 * (1 - Math.exp(-0.7 * age));
  const phase = 6.283 * spark.seed;
  return [x + sway * Math.sin(5 * s + phase + 0.6 * age), y + 0.018 * age + sway * Math.cos(6 * s + 2 * phase)];
}

/** Part visible d'une volute à cet endroit : entière derrière l'explosion, qui la cache elle-même. */
function clearAt({ direction }: Spark, x: number, y: number): number {
  if (direction[2] < 0) return 1;
  const k = clamp01((Math.hypot(x, y) - CLEAR[0]) / (CLEAR[1] - CLEAR[0]));
  return k * k * (3 - 2 * k);
}

function pushTrail(marks: number[], spark: Spark, s: number) {
  const { drag, flight, wisps, smoke, radius, seed } = spark;
  const whole = 1 - Math.exp(-drag * flight);
  /** Émissions à intervalles réguliers sur le trajet, fixes dans le temps : la traînée ne glisse pas. */
  const emittedAt = (i: number) => -Math.log(1 - whole * mix(SMOKE_FROM, 1, i / wisps)) / drag;
  for (let i = 1; i <= wisps; i++) {
    const at = emittedAt(i);
    const age = s - at;
    if (age <= 0) return;
    if (age >= smoke) continue;
    const [x, y] = wispAt(spark, at, age);
    const before = emittedAt(i - 1);
    const [px, py] = wispAt(spark, before, s - before);
    const thin = 1 - 0.45 * (i / wisps);
    const wide = radius * thin * (1.3 + 3.4 * (1 - Math.exp(-1.1 * age)));
    const veil = Math.min(age / 0.05, 1) * (1 - age / smoke) ** 1.4 * 0.8 * clearAt(spark, x, y);
    marks.push(x, y, wide, heatAt(spark, at) * Math.exp(-age / (0.05 + 9 * radius)), x - px, y - py, veil, (seed * 31 + i * 0.377) % 1);
  }
}

function pushHead(marks: number[], spark: Spark, s: number) {
  const heat = heatAt(spark, s);
  const lit = clamp01((heat - 0.12) / 0.15);
  if (s >= spark.flight || lit <= 0) return;
  const [x, y] = sparkAt(spark, s);
  const [px, py] = sparkAt(spark, Math.max(0, s - STREAK_S));
  marks.push((x + px) / 2, (y + py) / 2, spark.radius, heat, x - px, y - py, lit, -1);
}

/** Ce qu'il faut dessiner `t` secondes après l'allumage, derrière l'explosion ou devant elle, du plus ancien au plus récent. */
export function sparkMarks(sparks: readonly Spark[], t: number, front: boolean): number[] {
  const marks: number[] = [];
  const seen = sparks.filter((spark) => spark.direction[2] >= 0 === front && t > spark.delay);
  seen.forEach((spark) => pushTrail(marks, spark, t - spark.delay));
  seen.forEach((spark) => pushHead(marks, spark, t - spark.delay));
  return marks;
}
