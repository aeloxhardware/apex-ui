import { SIZE, clipSegment, range, type Pattern, type Polyline } from './shared';

const REACH = SIZE * 1.5;

/** Droites parallèles à `angle` (degrés), espacées de `spacing`, décalées de `offset`, dans le carré [min, max]². */
export function parallel(angle: number, spacing: number, offset = 0, min = 0, max = SIZE): Polyline[] {
  const a = (angle * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const shift = ((offset % spacing) + spacing) % spacing;
  const half = Math.ceil(REACH / spacing);
  return range(2 * half + 1).flatMap((i) => {
    const d = (i - half) * spacing + shift;
    const x = SIZE / 2 - uy * d;
    const y = SIZE / 2 + ux * d;
    const cut = clipSegment([x - ux * REACH, y - uy * REACH], [x + ux * REACH, y + uy * REACH], min, max);
    return cut ? [cut] : [];
  });
}

/** Les mêmes droites raccordées bout à bout : un seul trait en zigzag. */
function zigzag(angle: number, spacing: number, offset = 0, min = 0, max = SIZE): Polyline[] {
  const path = parallel(angle, spacing, offset, min, max).flatMap((line, i) => (i % 2 ? [...line].reverse() : line));
  return path.length ? [path] : [];
}

const three = (spacing: number, offset: number): Polyline[] => [0, 60, 120].flatMap((angle) => parallel(angle, spacing * 1.5, offset));

const cubic: Pattern = ({ layer, spacing }) => three(spacing, layer * spacing * 0.2);

/** Les trois directions à `spacing`, gardées seulement dans un anneau de largeur `width` le long des bords. */
function ring(width: number, spacing: number, offset: number): Polyline[] {
  const side = SIZE - width;
  return [0, 60, 120].flatMap((angle) =>
    parallel(angle, spacing, offset).flatMap(([from, to]) => {
      if (!from || !to) return [];
      const steps = 40;
      const points = range(steps + 1).map((i): [number, number] => [
        from[0] + ((to[0] - from[0]) * i) / steps,
        from[1] + ((to[1] - from[1]) * i) / steps,
      ]);
      return points
        .slice(1)
        .map((point, i): Polyline => [points[i] ?? point, point])
        .filter(([, [x, y]]: Polyline) => x < width || x > side || y < width || y > side);
    }),
  );
}

/** Droites dont chacune est un peu inclinée, en alternance. */
const tilted: Pattern = ({ layer, spacing }) => {
  const base = layer % 2 ? 135 : 45;
  return [4, -4].flatMap((tilt, i) => parallel(base + tilt, spacing * 2, i * spacing));
};

/** Paires de droites dont l'écart suit la hauteur (treillis). */
const pairs = (angles: number[], spacing: number, gap: number): Polyline[] =>
  angles.flatMap((angle) => [...parallel(angle, spacing * 2, gap), ...parallel(angle, spacing * 2, -gap)]);

const wave = (phase: number): number => (Math.abs((phase % 6) - 3) / 3) * 2 - 1;

/** Motifs faits de droites, par clé. */
export const LINE_PATTERNS: Record<string, Pattern> = {
  lines: ({ spacing }) => parallel(0, spacing),
  grid: ({ spacing }) => [...parallel(0, spacing * 2), ...parallel(90, spacing * 2)],
  crossed_zigzag: ({ layer, spacing }) => zigzag(layer % 2 ? 90 : 0, spacing),
  'zig-zag': ({ layer, spacing }) => zigzag(layer % 2 ? 135 : 45, spacing),
  'zig-zag2': ({ spacing }) => zigzag(45, spacing),
  alignedrectilinear: ({ spacing }) => parallel(45, spacing),
  'cross-zag': ({ layer, spacing }) => zigzag(45, spacing, layer * spacing * 0.25),
  'locked-zag': ({ layer, spacing }) => [
    ...ring(18, spacing * 0.8, layer % 2 ? spacing * 0.4 : 0),
    ...zigzag(45, spacing * 2, 0, 16, SIZE - 16),
  ],
  line: tilted,
  triangles: ({ spacing }) => three(spacing, 0),
  'tri-hexagon': ({ spacing }) => three(spacing, spacing * 0.75),
  cubic,
  adaptivecubic: ({ layer, spacing }) => [
    ...cubic({ layer, spacing: spacing * 2 }),
    ...ring(26, spacing * 1.5, layer * spacing * 0.2),
    ...ring(12, spacing * 0.75, layer * spacing * 0.2),
  ],
  supportcubic: ({ layer, spacing }) => cubic({ layer, spacing: spacing * Math.max(1, 3 - layer * 0.35) }),
  quarter_cubic: ({ layer, spacing }) => pairs([0, 60, 120], spacing * 1.5, (layer + 1) * spacing * 0.15),
  tetrahedral: ({ layer, spacing }) => pairs([45, 135], spacing, (layer + 1) * spacing * 0.2),
  'lateral-honeycomb': ({ layer, spacing }) => pairs([90], spacing, Math.max(-0.5, Math.min(0.5, wave(layer + 1))) * spacing + spacing / 2),
  'lateral-lattice': ({ layer, spacing }) => [
    ...parallel(90, spacing * 2, layer * spacing * 0.35),
    ...parallel(90, spacing * 2, -layer * spacing * 0.35 + spacing),
  ],
};
