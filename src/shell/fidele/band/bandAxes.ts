/**
 * Lignes de la colonne « Axes » : mêmes axes, mêmes textes que HeadAxisValues. Une plage n'est donnée que si le
 * profil d'imprimante la connaît DANS LE MÊME REPÈRE que la valeur affichée ; sinon null (pas de barre) :
 *  - fichier polaire : le profil décrit une machine XYZAB, il ne donne aucune course en R, C, Z polaire ni B ;
 *  - B et C d'un fichier cartésien sont l'écart à la verticale et l'azimut de l'outil, pas des mots d'axe machine.
 */

export type AxisRange = readonly [number, number];

export interface MachineRanges {
  x: AxisRange | null;
  y: AxisRange | null;
  z: AxisRange | null;
}

export interface HeadPosition {
  x: number;
  y: number;
  z: number;
  b: number;
  c: number;
}

export interface AxisRow {
  name: string;
  value: number;
  digits: number;
  unit: 'mm' | '°';
  range: AxisRange | null;
  tip: string;
}

/** X et Y du fichier sont recentrés sur le plateau : la course va d'un demi-plateau à l'autre. */
export function machineRanges(plateSizeMm: AxisRange | null, printableHeight: unknown): MachineRanges {
  const height = Number(printableHeight);
  const centred = (size: number): AxisRange => [-size / 2, size / 2];
  return {
    x: plateSizeMm ? centred(plateSizeMm[0]) : null,
    y: plateSizeMm ? centred(plateSizeMm[1]) : null,
    z: height > 0 ? [0, height] : null,
  };
}

function polarRows(head: HeadPosition): AxisRow[] {
  return [
    { name: 'R', value: head.x, digits: 3, unit: 'mm', range: null, tip: 'Rayon de la buse au point de trajectoire où se trouve la tête.' },
    { name: 'C', value: head.y, digits: 2, unit: '°', range: null, tip: 'Angle du plateau au point où se trouve la tête.' },
    { name: 'Z', value: head.z, digits: 3, unit: 'mm', range: null, tip: 'Hauteur au point où se trouve la tête.' },
    { name: 'B', value: head.b, digits: 2, unit: '°', range: null, tip: 'Inclinaison de la tête au point où se trouve la tête.' },
  ];
}

export function axisRows(polar: boolean, head: HeadPosition, ranges: MachineRanges): AxisRow[] {
  if (polar) return polarRows(head);
  return [
    { name: 'X', value: head.x, digits: 3, unit: 'mm', range: ranges.x, tip: 'Position X de la buse au point où se trouve la tête.' },
    { name: 'Y', value: head.y, digits: 3, unit: 'mm', range: ranges.y, tip: 'Position Y de la buse au point où se trouve la tête.' },
    { name: 'Z', value: head.z, digits: 3, unit: 'mm', range: ranges.z, tip: 'Hauteur au point où se trouve la tête.' },
    { name: 'B', value: head.b, digits: 2, unit: '°', range: null, tip: 'Inclinaison de la tête au point où se trouve la tête.' },
    { name: 'C', value: head.c, digits: 2, unit: '°', range: null, tip: 'Azimut de l’outil au point où se trouve la tête.' },
  ];
}

/** Position 0–1 de la valeur dans sa plage (bornée). */
export function positionInRange(value: number, [min, max]: AxisRange): number {
  return max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0;
}
