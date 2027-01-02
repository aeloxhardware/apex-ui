/**
 * Lignes d'axes au point de trajectoire où se trouve la tête, partagées par la bande de Prévisualisation et
 * HeadAxisValues. Toute plage va de 0 à la valeur maximale de l'axe (demande de l'utilisateur, 2027-01-02) :
 *  - X et Y : le fichier est recentré sur le plateau, on compte depuis le coin (valeur + demi-plateau) ;
 *  - A et B (machine XYZAB) : angle du fichier ramené dans 0–360° (0° : tête droite) ;
 *  - une plage n'est donnée que si le profil la connaît dans le repère de la valeur : sinon null (pas de barre).
 */
import { DEFAULT_PRINTER_PROFILE, machineFacts } from './machineProfile';

export type AxisRange = readonly [number, number];

export interface MachineRanges {
  x: AxisRange | null;
  y: AxisRange | null;
  z: AxisRange | null;
  a: AxisRange | null;
  b: AxisRange | null;
}

export interface HeadPosition {
  x: number;
  y: number;
  z: number;
  b: number;
  c: number;
  /** Mots A et B du fichier (machine XYZAB seulement). */
  wordA?: number | undefined;
  wordB?: number | undefined;
}

export interface AxisRow {
  name: string;
  value: number;
  digits: number;
  unit: 'mm' | '°';
  range: AxisRange | null;
  tip: string;
}

const TURN_DEG = 360;

/** Course totale de l'axe rotatif, comptée de 0 (180 + 180 = 360°). */
function rotaryRange(limits: AxisRange | null): AxisRange | null {
  return limits ? [0, Math.min(TURN_DEG, limits[1] - limits[0])] : null;
}

export function machineRanges(
  plateSizeMm: AxisRange | null,
  printableHeight: unknown,
  rotary: { a: AxisRange | null; b: AxisRange | null },
): MachineRanges {
  const height = Number(printableHeight);
  return {
    x: plateSizeMm ? [0, plateSizeMm[0]] : null,
    y: plateSizeMm ? [0, plateSizeMm[1]] : null,
    z: height > 0 ? [0, height] : null,
    a: rotaryRange(rotary.a),
    b: rotaryRange(rotary.b),
  };
}

const facts = machineFacts(DEFAULT_PRINTER_PROFILE);

/** Courses des axes de l'imprimante par défaut, lues dans son profil. */
export const PRINTER_RANGES = machineRanges(
  facts.plateSizeMm,
  (DEFAULT_PRINTER_PROFILE as { printable_height?: unknown }).printable_height,
  { a: facts.aRangeDeg, b: facts.bRangeDeg },
);

const fromCorner = (value: number, range: AxisRange | null) => (range ? value + range[1] / 2 : value);

const wrapTurn = (deg: number) => ((deg % TURN_DEG) + TURN_DEG) % TURN_DEG;

function polarRows(head: HeadPosition): AxisRow[] {
  return [
    { name: 'R', value: head.x, digits: 3, unit: 'mm', range: null, tip: 'Rayon de la buse au point de trajectoire où se trouve la tête.' },
    { name: 'C', value: head.y, digits: 2, unit: '°', range: null, tip: 'Angle du plateau au point où se trouve la tête.' },
    { name: 'Z', value: head.z, digits: 3, unit: 'mm', range: null, tip: 'Hauteur au point où se trouve la tête.' },
    { name: 'B', value: head.b, digits: 2, unit: '°', range: null, tip: 'Inclinaison de la tête au point où se trouve la tête.' },
  ];
}

function linearRows(head: HeadPosition, ranges: MachineRanges): AxisRow[] {
  return [
    {
      name: 'X',
      value: fromCorner(head.x, ranges.x),
      digits: 3,
      unit: 'mm',
      range: ranges.x,
      tip: 'Position X de la buse au point où se trouve la tête, comptée depuis le bord du plateau.',
    },
    {
      name: 'Y',
      value: fromCorner(head.y, ranges.y),
      digits: 3,
      unit: 'mm',
      range: ranges.y,
      tip: 'Position Y de la buse au point où se trouve la tête, comptée depuis le bord du plateau.',
    },
    { name: 'Z', value: head.z, digits: 3, unit: 'mm', range: ranges.z, tip: 'Hauteur au point où se trouve la tête.' },
  ];
}

function rotaryRows(a: number, b: number, ranges: MachineRanges): AxisRow[] {
  return [
    {
      name: 'A',
      value: wrapTurn(a),
      digits: 2,
      unit: '°',
      range: ranges.a,
      tip: 'Angle de l’axe A de la tête, de 0 à 360° (0° : tête droite).',
    },
    {
      name: 'B',
      value: wrapTurn(b),
      digits: 2,
      unit: '°',
      range: ranges.b,
      tip: 'Angle de l’axe B de la tête, de 0 à 360° (0° : tête droite).',
    },
  ];
}

function toolRows(head: HeadPosition): AxisRow[] {
  return [
    { name: 'B', value: head.b, digits: 2, unit: '°', range: null, tip: 'Inclinaison de la tête au point où se trouve la tête.' },
    { name: 'C', value: head.c, digits: 2, unit: '°', range: null, tip: 'Azimut de l’outil au point où se trouve la tête.' },
  ];
}

export function axisRows(polar: boolean, head: HeadPosition, ranges: MachineRanges): AxisRow[] {
  if (polar) return polarRows(head);
  const { wordA, wordB } = head;
  const angles = wordA !== undefined && wordB !== undefined ? rotaryRows(wordA, wordB, ranges) : toolRows(head);
  return [...linearRows(head, ranges), ...angles];
}

/** Position 0–1 de la valeur dans sa plage (bornée). */
export function positionInRange(value: number, [min, max]: AxisRange): number {
  return max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0;
}
