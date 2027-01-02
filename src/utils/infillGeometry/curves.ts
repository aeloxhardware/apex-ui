import { SIZE, clipPath, range, type Pattern, type Point, type Polyline } from './shared';
import { parallel } from './lines';

const CENTER = SIZE / 2;

/** Spirale d'Archimède ; `radius` déforme le rayon selon l'angle. */
function spiral(spacing: number, radius: (r: number, angle: number) => number): Polyline[] {
  const turns = (SIZE * 0.75) / spacing;
  const steps = Math.ceil(turns * 72);
  const path = range(steps).map((i): Point => {
    const angle = (i / 72) * 2 * Math.PI;
    const r = radius((i / 72) * spacing, angle);
    return [CENTER + r * Math.cos(angle), CENTER + r * Math.sin(angle)];
  });
  return clipPath(path);
}

/** Courbe tracée à la tortue à partir d'un système de réécriture, ramenée au carré. */
function turtle(axiom: string, rules: Record<string, string>, order: number): Polyline {
  let text = axiom;
  for (let i = 0; i < order; i += 1) text = [...text].map((c) => rules[c] ?? c).join('');
  let x = 0;
  let y = 0;
  let heading = 0;
  const path: Point[] = [[0, 0]];
  for (const c of text) {
    if (c === '+') heading += 1;
    else if (c === '-') heading += 3;
    else if (c === 'F') {
      x += Math.round(Math.cos((heading * Math.PI) / 2));
      y += Math.round(Math.sin((heading * Math.PI) / 2));
      path.push([x, y]);
    }
  }
  return fit(path);
}

function fit(path: Polyline): Polyline {
  const xs = path.map(([x]) => x);
  const ys = path.map(([, y]) => y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const scale = (SIZE - 4) / Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY, 1);
  return path.map(([x, y]): Point => [2 + (x - minX) * scale, 2 + (y - minY) * scale]);
}

const HILBERT = { A: '+BF-AFA-FB+', B: '-AF+BFB+FA-' };
const SIERPINSKI = { X: 'XF-F+F-XF+F+XF-F+F-X' };

const order = (spacing: number, coarse: number): number => (spacing > coarse ? 2 : 3);

/** Crans d'une courbe anguleuse : plat, montée, plat, descente. */
const trapezoid = (t: number): number => {
  const u = ((t % 4) + 4) % 4;
  if (u < 1) return 1;
  if (u < 2) return 3 - 2 * u;
  return u < 3 ? -1 : 2 * u - 7;
};

/** Rangées de vagues anguleuses, mises en regard deux à deux. */
function rows(spacing: number, amplitude: number, vertical: boolean): Polyline[] {
  const step = spacing / 2;
  return range(Math.ceil(SIZE / spacing) + 2).flatMap((row) => {
    const sign = row % 2 ? -1 : 1;
    const path = range(Math.ceil(SIZE / step) + 3).map((i): Point => {
      const along = (i - 1) * step;
      const across = (row - 0.5) * spacing + sign * amplitude * trapezoid(i);
      return vertical ? [across, along] : [along, across];
    });
    return clipPath(path);
  });
}

/** Branches d'arbre partant des parois ; elles s'allongent avec la hauteur. */
const lightning: Pattern = ({ layer, spacing }) => {
  const grow = Math.min(1, 0.35 + layer * 0.15);
  const count = Math.max(2, Math.round(40 / spacing));
  return range(count).flatMap((i) => {
    const at = ((i + 0.5) * SIZE) / count;
    const length = (22 + ((i * 17) % 20)) * grow;
    const branches: Polyline[] = [];
    for (const side of [0, 1]) {
      const dir = side ? -1 : 1;
      const root: Point = side ? [SIZE - at, SIZE] : [at, 0];
      const node: Point = [root[0] + dir * length * 0.2, root[1] + dir * length];
      branches.push([root, node], [node, [node[0] + length * 0.4, node[1] + dir * length * 0.4]]);
      if (layer > 1) branches.push([node, [node[0] - length * 0.35, node[1] + dir * length * 0.3]]);
    }
    return branches.flatMap(clipPath);
  });
};

/** Motifs courbes et anguleux, par clé. */
export const CURVE_PATTERNS: Record<string, Pattern> = {
  concentric: ({ spacing }) =>
    range(Math.ceil(CENTER / spacing)).map((i): Polyline => {
      const a = i * spacing + 2;
      const b = SIZE - a;
      return [
        [a, a],
        [b, a],
        [b, b],
        [a, b],
        [a, a],
      ];
    }),
  oscillating_spiral: ({ layer, spacing }) =>
    spiral(spacing * 1.2, (r, angle) => r + Math.sin(angle * 14 + layer * Math.PI) * spacing * 0.2),
  archimedeanchords: ({ spacing }) => spiral(spacing, (r) => r),
  octagramspiral: ({ spacing }) => spiral(spacing * 1.4, (r, angle) => r * (1 + 0.25 * Math.abs(Math.sin(angle * 4)))),
  hilbertcurve: ({ spacing }) => [turtle('A', HILBERT, order(spacing, 10) + 1)],
  cross: ({ spacing }) => [turtle('F+XF+F+XF', SIERPINSKI, order(spacing, 10))],
  cross3d: ({ layer, spacing }) => {
    const shrink = 1 - (layer % 6) * 0.025;
    const path = turtle('F+XF+F+XF', SIERPINSKI, order(spacing, 10));
    return [path.map(([x, y]): Point => [CENTER + (x - CENTER) * shrink, CENTER + (y - CENTER) * shrink])];
  },
  honeycomb: ({ spacing }) => rows(spacing * 1.5, spacing * 0.36, false),
  '3dhoneycomb': ({ layer, spacing }) => {
    const amplitude = spacing * 0.6 * Math.abs(Math.sin((layer + 0.5) * 0.7));
    return rows(spacing * 1.6, amplitude, layer % 2 === 1);
  },
  crosshatch: ({ layer, spacing }) => {
    const phase = layer % 8;
    if (phase === 3 || phase === 7) return rows(spacing, spacing * 0.35, phase === 7);
    return parallel(phase < 3 ? 0 : 90, spacing);
  },
  lightning,
};
