/**
 * Calculs purs de la bande du bas de la Prévisualisation : couches (dans l'ordre d'impression) et sections
 * d'inclinaison de la tête. Calculés UNE fois par fichier, en passes linéaires sur des tableaux typés (un fichier
 * peut compter plusieurs millions de mouvements : aucun objet alloué par mouvement).
 *
 * L'unité de la frise est la couche ; un fichier polaire n'a pas de rang de couche (`layerIndex` y vaut 0 partout),
 * l'unité est alors le point de trajectoire. Aucune couche n'est devinée.
 */

export interface BandData {
  kind: 'polar' | 'cartesian';
  moves: readonly { b: number; extruding: boolean }[];
  layerIndex: ArrayLike<number>;
}

export interface TiltSection {
  /** Première et dernière unité (rang à partir de 0, incluses). */
  first: number;
  last: number;
  /** Inclinaisons extrêmes déposées dans la section (degrés). */
  min: number;
  max: number;
  variable: boolean;
}

export interface BandModel {
  unit: 'layer' | 'point';
  /** Nombre d'unités (couches, ou points pour un fichier polaire). */
  count: number;
  /** Premier mouvement de chaque couche ; null quand l'unité est le point. */
  starts: Int32Array | null;
  sections: TiltSection[];
}

export const MAX_SECTIONS = 8;
/** Écart d'inclinaison (degrés) en dessous duquel deux unités sont « à la même inclinaison ». */
const TILT_TOLERANCE_DEG = 1;

interface UnitTilts {
  min: Float32Array;
  max: Float32Array;
}

function layerStarts(layerIndex: ArrayLike<number>, moveCount: number): Int32Array {
  let top = 0;
  for (let k = 0; k < moveCount; k++) top = Math.max(top, layerIndex[k] ?? 0);
  const starts = new Int32Array(top + 1);
  let current = 0;
  for (let k = 0; k < moveCount; k++) {
    const layer = layerIndex[k] ?? 0;
    while (current < layer) starts[++current] = k;
  }
  return starts;
}

function layerTilts(data: BandData, count: number): UnitTilts {
  const min = new Float32Array(count).fill(Infinity);
  const max = new Float32Array(count).fill(-Infinity);
  const { moves, layerIndex } = data;
  for (let k = 0; k < moves.length; k++) {
    const move = moves[k];
    if (!move?.extruding) continue;
    const layer = layerIndex[k] ?? 0;
    min[layer] = Math.min(min[layer] ?? move.b, move.b);
    max[layer] = Math.max(max[layer] ?? move.b, move.b);
  }
  return fillEmptyLayers(min, max);
}

/** Une couche sans dépôt prend l'inclinaison de la précédente (la première : 0°). */
function fillEmptyLayers(min: Float32Array, max: Float32Array): UnitTilts {
  for (let i = 0; i < min.length; i++) {
    if ((min[i] ?? 0) <= (max[i] ?? 0)) continue;
    min[i] = min[i - 1] ?? 0;
    max[i] = max[i - 1] ?? 0;
  }
  return { min, max };
}

/** Par point : un trajet à vide garde l'inclinaison du dernier dépôt, pour ne pas découper les sections. */
function pointTilts(moves: BandData['moves']): UnitTilts {
  const tilt = new Float32Array(moves.length);
  let carried = moves.find((m) => m.extruding)?.b ?? 0;
  for (let k = 0; k < moves.length; k++) {
    const move = moves[k];
    if (move?.extruding) carried = move.b;
    tilt[k] = carried;
  }
  return { min: tilt, max: tilt };
}

const isVariable = (min: number, max: number) => max - min > TILT_TOLERANCE_DEG;

/** Deux voisines se confondent si toutes deux variables, ou constantes à la même inclinaison. */
function sameTilt(a: TiltSection, min: number, max: number): boolean {
  const variable = isVariable(min, max);
  if (a.variable || variable) return a.variable && variable;
  return Math.abs((a.min + a.max) / 2 - (min + max) / 2) <= TILT_TOLERANCE_DEG;
}

/** Bornes des suites d'unités à inclinaison (presque) constante : indice de début de chaque suite. */
function tiltRuns({ min, max }: UnitTilts): Int32Array {
  const starts = new Int32Array(min.length);
  let n = 0;
  let refMid = 0;
  let refVariable = false;
  for (let i = 0; i < min.length; i++) {
    const lo = min[i] ?? 0;
    const hi = max[i] ?? 0;
    const variable = isVariable(lo, hi);
    const mid = (lo + hi) / 2;
    const same = variable === refVariable && (variable || Math.abs(mid - refMid) <= TILT_TOLERANCE_DEG);
    if (n > 0 && same) continue;
    starts[n++] = i;
    refMid = mid;
    refVariable = variable;
  }
  return starts.subarray(0, n);
}

function runSection(tilts: UnitTilts, first: number, end: number): TiltSection {
  let min = Infinity;
  let max = -Infinity;
  for (let i = first; i < end; i++) {
    min = Math.min(min, tilts.min[i] ?? 0);
    max = Math.max(max, tilts.max[i] ?? 0);
  }
  return { first, last: end - 1, min, max, variable: isVariable(min, max) };
}

/** Une passe : les suites plus courtes que `minLength` se regroupent avec leurs voisines courtes. */
function groupRuns(runs: TiltSection[], minLength: number): TiltSection[] {
  const out: TiltSection[] = [];
  let previousShort = false;
  for (const run of runs) {
    const short = run.last - run.first + 1 < minLength;
    const tail = out[out.length - 1];
    if (tail && ((short && previousShort) || sameTilt(tail, run.min, run.max))) {
      tail.last = run.last;
      tail.min = Math.min(tail.min, run.min);
      tail.max = Math.max(tail.max, run.max);
      tail.variable = isVariable(tail.min, tail.max);
    } else out.push({ ...run });
    previousShort = short;
  }
  return out;
}

function tiltSections(tilts: UnitTilts): TiltSection[] {
  const starts = tiltRuns(tilts);
  const count = tilts.min.length;
  const runs = Array.from(starts, (first, i) => runSection(tilts, first, starts[i + 1] ?? count));
  let sections = runs;
  // Au-delà de 8 sections, le seuil de longueur double : les passages courts deviennent « inclinaison variable ».
  for (let minLength = Math.max(2, count / 32); sections.length > MAX_SECTIONS; minLength *= 2) {
    sections = groupRuns(runs, minLength);
  }
  return sections;
}

export function buildBandModel(data: BandData): BandModel | null {
  const moveCount = data.moves.length;
  if (moveCount === 0) return null;
  if (data.kind === 'polar') {
    return { unit: 'point', count: moveCount, starts: null, sections: tiltSections(pointTilts(data.moves)) };
  }
  const starts = layerStarts(data.layerIndex, moveCount);
  return { unit: 'layer', count: starts.length, starts, sections: tiltSections(layerTilts(data, starts.length)) };
}

/** Unité (couche ou point) du mouvement `index` — recherche dichotomique, appelée pendant la lecture. */
export function unitAt(model: BandModel, index: number): number {
  const { starts, count } = model;
  const move = Math.max(0, Math.floor(index));
  if (!starts) return Math.min(count - 1, move);
  let lo = 0;
  let hi = count;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if ((starts[mid] ?? 0) <= move) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** Premier mouvement de l'unité (bornée à la plage du fichier). */
export function unitStart(model: BandModel, unit: number): number {
  const clamped = Math.max(0, Math.min(model.count - 1, Math.round(unit)));
  return model.starts ? (model.starts[clamped] ?? 0) : clamped;
}

/** Position 0–1 sur la frise (axe en unités) de la lecture `t`, avancement dans la couche compris. */
export function friezeRatio(model: BandModel, t: number, moveCount: number): number {
  const unit = unitAt(model, t);
  const start = unitStart(model, unit);
  const end = unit + 1 < model.count ? unitStart(model, unit + 1) : moveCount;
  const inside = end > start ? Math.max(0, Math.min(1, (t - start) / (end - start))) : 0;
  return Math.min(1, (unit + inside) / model.count);
}

export function unitAtRatio(model: BandModel, ratio: number): number {
  return Math.max(0, Math.min(model.count - 1, Math.floor(ratio * model.count)));
}

/** Rangs (à partir de 1) des graduations : début, quarts et fin, sans doublon. */
export function tickRanks(count: number): number[] {
  const ranks = [0, 0.25, 0.5, 0.75, 1].map((q) => Math.max(1, Math.round(q * count)));
  return [...new Set(ranks)];
}
