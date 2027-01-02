// Arêtes « franches » d'un maillage triangulé (sans Babylon) : sert à la sélection d'arêtes du viewport et à leur tracé en noir.
// Une arête est franche si elle borde une seule face, plus de deux, ou deux faces dont les normales forment plus de 25° ; les
// autres ne sont que des coutures de la triangulation. Les arêtes franches se chaînent tant que le tracé ne tourne pas de plus
// de 35° et qu'aucun autre trait n'y aboutit (un côté droit ou un cercle tessellé est UNE arête).

const FEATURE_COS = Math.cos((25 * Math.PI) / 180);
const CHAIN_COS = Math.cos((35 * Math.PI) / 180);
/** Au-delà, le calcul serait trop long à chaque sélection : le maillage n'offre pas d'arêtes. */
export const MAX_FEATURE_INDICES = 450000;

type Vec = [number, number, number];
interface TriEdge {
  a: number;
  b: number;
  /** Première face : sa normale, et si elle parcourt l'arête de `a` vers `b`. */
  n: Vec;
  forward: boolean;
  /** Cosinus de l'angle entre les normales des deux premières faces. */
  cos: number;
  faces: number;
}
interface Welded {
  coords: number[];
  remap: Int32Array;
}

const dot = (u: Vec, v: Vec) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];

const pointAt = (coords: ArrayLike<number>, i: number): Vec => [coords[i * 3] ?? 0, coords[i * 3 + 1] ?? 0, coords[i * 3 + 2] ?? 0];

/** Vecteur de longueur 1, ou `null` s'il est nul. */
function unit([x, y, z]: Vec): Vec | null {
  const length = Math.hypot(x, y, z);
  return length < 1e-18 ? null : [x / length, y / length, z / length];
}

/** Soudure des sommets confondus (les maillages à faces indépendantes dupliquent leurs sommets). */
function weldVertices(positions: ArrayLike<number>, quantum: number): Welded {
  const welded = new Map<string, number>();
  const remap = new Int32Array(positions.length / 3);
  const coords: number[] = [];
  for (let i = 0; i < remap.length; i += 1) {
    const [x, y, z] = pointAt(positions, i);
    const key = `${Math.round(x / quantum)},${Math.round(y / quantum)},${Math.round(z / quantum)}`;
    let id = welded.get(key);
    if (id === undefined) {
      id = coords.length / 3;
      welded.set(key, id);
      coords.push(x, y, z);
    }
    remap[i] = id;
  }
  return { coords, remap };
}

/** Normale d'un triangle, ou `null` s'il est dégénéré. */
function triangleNormal(coords: number[], i0: number, i1: number, i2: number): Vec | null {
  const p = pointAt(coords, i0);
  const q = pointAt(coords, i1);
  const r = pointAt(coords, i2);
  const u: Vec = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  const v: Vec = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
  return unit([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
}

/** Arêtes du maillage soudé, chacune avec l'angle de ses deux premières faces. */
function collectTriangleEdges(indices: ArrayLike<number>, { coords, remap }: Welded): Map<number, TriEdge> {
  const count = coords.length / 3;
  const edges = new Map<number, TriEdge>();
  const addEdge = (u: number, v: number, n: Vec) => {
    const a = Math.min(u, v);
    const b = Math.max(u, v);
    const forward = u < v;
    const key = a * count + b;
    const edge = edges.get(key);
    if (!edge) {
      edges.set(key, { a, b, n, forward, cos: 1, faces: 1 });
      return;
    }
    edge.faces += 1;
    // Deux faces tournées dans le même sens parcourent leur arête commune en sens opposés. Sinon l'une des deux est à l'envers
    // dans le fichier : on la retourne. Sans cela, un pli en lame de couteau (normales opposées) passerait pour une face plane.
    if (edge.faces === 2) edge.cos = edge.forward === forward ? -dot(edge.n, n) : dot(edge.n, n);
  };
  const corner = (c: number) => remap[indices[c] ?? 0] ?? 0;
  for (let t = 0; t + 2 < indices.length; t += 3) {
    const [i0, i1, i2] = [corner(t), corner(t + 1), corner(t + 2)];
    const n = triangleNormal(coords, i0, i1, i2);
    if (!n) continue;
    addEdge(i0, i1, n);
    addEdge(i1, i2, n);
    addEdge(i2, i0, n);
  }
  return edges;
}

const isSharp = (edge: TriEdge) => edge.faces !== 2 || edge.cos < FEATURE_COS;

/** Arêtes franches qui aboutissent à chaque sommet. */
function edgesByVertex(feature: TriEdge[]): Map<number, TriEdge[]> {
  const byVertex = new Map<number, TriEdge[]>();
  for (const edge of feature) {
    for (const v of [edge.a, edge.b]) {
      const list = byVertex.get(v);
      if (list) list.push(edge);
      else byVertex.set(v, [edge]);
    }
  }
  return byVertex;
}

/** Chaîne les arêtes franches en polylignes d'indices de sommets soudés. */
function chainEdges(feature: TriEdge[], coords: number[]): number[][] {
  const byVertex = edgesByVertex(feature);
  const used = new Set<TriEdge>();
  const direction = (from: number, to: number): Vec => {
    const p = pointAt(coords, from);
    const q = pointAt(coords, to);
    return unit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]) ?? [0, 0, 0];
  };
  /** Arête qui prolonge le tracé arrivé en `tip` depuis `prev`, s'il y en a une seule et qu'elle ne tourne pas trop. */
  const nextEdge = (prev: number, tip: number): TriEdge | null => {
    const around = byVertex.get(tip) ?? [];
    const edge = around.length === 2 ? around.find((e) => !used.has(e)) : undefined;
    if (!edge) return null;
    const other = edge.a === tip ? edge.b : edge.a;
    return dot(direction(prev, tip), direction(tip, other)) < CHAIN_COS ? null : edge;
  };
  /** Sommets ajoutés au bout du tracé, jusqu'à un coin, une jonction ou `start` (contour fermé). */
  const extend = (start: number, from: number, to: number): number[] => {
    const added: number[] = [];
    let prev = from;
    let tip = to;
    for (let edge = nextEdge(prev, tip); edge && tip !== start; edge = nextEdge(prev, tip)) {
      used.add(edge);
      [prev, tip] = [tip, edge.a === tip ? edge.b : edge.a];
      added.push(tip);
    }
    return added;
  };
  const chains: number[][] = [];
  for (const edge of feature) {
    if (used.has(edge)) continue;
    used.add(edge);
    const { a, b } = edge;
    const after = extend(a, a, b);
    const end = after[after.length - 1] ?? b;
    const before = end === a ? [] : extend(end, b, a);
    chains.push([...before.reverse(), a, b, ...after]);
  }
  return chains;
}

/**
 * Polylignes des arêtes franches, en coordonnées locales aplaties (x, y, z, x, y, z, …).
 * `radius` : rayon de la sphère englobante, qui fixe la tolérance de soudure des sommets.
 */
export function extractFeatureChains(
  positions: ArrayLike<number> | null | undefined,
  indices: ArrayLike<number> | null | undefined,
  radius: number,
  maxIndices = MAX_FEATURE_INDICES,
): number[][] {
  if (!positions || !indices || indices.length === 0 || indices.length > maxIndices) return [];
  const welded = weldVertices(positions, Math.max(1e-6, (radius || 1) * 1e-5));
  const feature = Array.from(collectTriangleEdges(indices, welded).values()).filter(isSharp);
  return chainEdges(feature, welded.coords).map((chain) => chain.flatMap((v) => pointAt(welded.coords, v)));
}
