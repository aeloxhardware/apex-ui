// Régions de la segmentation (R-048) : lecture de `<nom>.regions.json`, couleurs, noms rattachés par `anchor`
// (les `id` changent d'un tranchage à l'autre). Repère moteur : mm, Z vers le haut.
export type Point = [number, number, number];

export interface Region {
  id: number;
  anchor: Point;
  faces: number[];
}

export interface RegionSet {
  vertices: Point[];
  faces: Point[];
  regions: Region[];
}

export interface SavedName {
  anchor: Point;
  name: string;
}

/** En dessous, une région est rangée avec les « petites » (souvent quelques faces). */
export const SMALL_REGION_FACES = 10;

// Couleurs de données : ni l'orange de mise en valeur, ni cyan.
const PALETTE = ['#e5534b', '#57ab5a', '#6c7ee1', '#c96198', '#d4c04a', '#986ee2', '#8b949e', '#a67458'];

export const regionColor = (index: number): string => PALETTE[index % PALETTE.length] ?? '#8b949e';

export function parseRegions(text: string): RegionSet | null {
  try {
    const data = JSON.parse(text) as { mesh?: { vertices?: Point[]; faces?: Point[] }; regions?: Region[] };
    const { vertices, faces } = data.mesh ?? {};
    if (!Array.isArray(vertices) || !Array.isArray(faces) || !Array.isArray(data.regions)) return null;
    return { vertices, faces, regions: data.regions };
  } catch {
    return null;
  }
}

function bounds(vertices: Point[]): { min: Point; size: Point } {
  const min: Point = [Infinity, Infinity, Infinity];
  const max: Point = [-Infinity, -Infinity, -Infinity];
  for (const v of vertices) {
    for (const axis of [0, 1, 2] as const) {
      min[axis] = Math.min(min[axis], v[axis]);
      max[axis] = Math.max(max[axis], v[axis]);
    }
  }
  return { min, size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]] };
}

/** Identité d'une pièce : ses dimensions au millimètre. */
export const modelKey = (set: RegionSet): string =>
  bounds(set.vertices)
    .size.map((v) => Math.round(v))
    .join('x');

const distance = (a: Point, b: Point): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Nom enregistré le plus proche de chaque région, à moins de `tolerance` mm, chacun servi une fois. */
export function matchNames(regions: Region[], saved: SavedName[], tolerance = 2): Map<number, string> {
  const pairs = regions
    .flatMap((r) => saved.map((s, i) => ({ id: r.id, i, name: s.name, d: distance(r.anchor, s.anchor) })))
    .filter((p) => p.d <= tolerance)
    .sort((a, b) => a.d - b.d);
  const names = new Map<number, string>();
  const used = new Set<number>();
  for (const pair of pairs) {
    if (names.has(pair.id) || used.has(pair.i)) continue;
    names.set(pair.id, pair.name);
    used.add(pair.i);
  }
  return names;
}

/** Remplace (ou retire, nom vide) le nom enregistré près de `anchor`. */
export function withName(saved: SavedName[], anchor: Point, name: string, tolerance = 2): SavedName[] {
  const others = saved.filter((s) => distance(s.anchor, anchor) > tolerance);
  return name.trim() ? [...others, { anchor, name: name.trim() }] : others;
}
