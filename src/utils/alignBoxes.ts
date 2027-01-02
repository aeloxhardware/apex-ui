/** Aligner et distribuer des modèles, comme dans Orca Slicer : calcul sur leurs boîtes englobantes, un axe à la fois (logique pure). */
export interface Span {
  min: number;
  max: number;
}

export type AlignEdge = 'min' | 'center' | 'max';
/** Axe de la machine : Z est la hauteur. */
export type PlateAxis = 'x' | 'y' | 'z';

/** Ce que le menu contextuel demande à la vue 3D de faire de la sélection. */
export type PlacementCommand =
  | { kind: 'centre' | 'drop' }
  | { kind: 'mirror' | 'distribute'; axis: PlateAxis }
  | { kind: 'align'; axis: PlateAxis; edge: AlignEdge };

const middle = ({ min, max }: Span) => (min + max) / 2;

/** Décalage de chaque modèle pour amener son bord (ou son milieu) sur celui de la sélection entière. */
export function alignOffsets(spans: readonly Span[], edge: AlignEdge): number[] {
  const all = { min: Math.min(...spans.map((s) => s.min)), max: Math.max(...spans.map((s) => s.max)) };
  const at = (span: Span) => (edge === 'center' ? middle(span) : span[edge]);
  return spans.map((span) => at(all) - at(span));
}

/** Décalages qui donnent le même écart entre les modèles, du premier au dernier ; les deux extrêmes ne bougent pas. */
export function distributeOffsets(spans: readonly Span[]): number[] {
  const offsets = spans.map(() => 0);
  const order = spans.map((span, index) => ({ span, index })).sort((a, b) => middle(a.span) - middle(b.span));
  const first = order[0];
  const last = order.at(-1);
  if (!first || !last || order.length < 3) return offsets;
  const filled = order.slice(1, -1).reduce((sum, { span }) => sum + span.max - span.min, 0);
  const gap = (last.span.min - first.span.max - filled) / (order.length - 1);
  let at = first.span.max + gap;
  for (const { span, index } of order.slice(1, -1)) {
    offsets[index] = at - span.min;
    at += span.max - span.min + gap;
  }
  return offsets;
}
