// Flèches de la diffusion de la chaleur, ancrées à la surface (shader : viewport/heatFieldShaders.ts). Une flèche = un
// point de la surface et la direction du champ EN CE POINT. Avant (2026-12-29), la direction n'était lue qu'aux sommets
// du STL puis interpolée sur des triangles parfois longs de plusieurs centimètres, et le motif, compté depuis l'origine
// de la scène, se tordait dès que la direction variait : l'aperçu montrait des directions que le moteur n'avait pas.
//
// La surface est redécoupée (arêtes courtes), des points y sont semés à distance régulière, et chaque triangle connaît
// ses deux points les plus proches : une flèche qui déborde sur le domaine de sa voisine reste entière. Aucune
// géométrie de flèche : seulement des attributs. Logique pure, testée sans Babylon.
import type { HeatFieldIndex } from './heatFieldSurface';

type Vec3 = [number, number, number];

export interface SurfaceMesh {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
}

export interface HeatSurface extends SurfaceMesh {
  order: Float32Array;
  /** Point d'ancrage et direction de la flèche la plus proche, puis de la suivante (xyz par sommet). */
  anchors: [Float32Array, Float32Array];
  flows: [Float32Array, Float32Array];
}

/** Arête maximale du redécoupage, en part de l'espacement des flèches. */
const EDGE_SHARE = 0.4;
/** Plafond de triangles du redécoupage : au-delà, les arêtes s'allongent. */
const MAX_TRIANGLES = 400_000;
/** Aire moyenne d'un triangle du redécoupage, en part du carré de l'arête maximale (bissections successives). */
const AREA_PER_EDGE2 = 0.2;
/** Deux points de part et d'autre d'une paroi mince ou d'une arête vive ne se voient pas (cosinus des normales). */
const SAME_SIDE = 0.5;

const at = (a: ArrayLike<number>, i: number): number => a[i] ?? 0;
const vec = (a: ArrayLike<number>, i: number): Vec3 => [at(a, i * 3), at(a, i * 3 + 1), at(a, i * 3 + 2)];
const distance2 = (a: ArrayLike<number>, i: number, b: ArrayLike<number>, j: number) =>
  (at(a, i * 3) - at(b, j * 3)) ** 2 + (at(a, i * 3 + 1) - at(b, j * 3 + 1)) ** 2 + (at(a, i * 3 + 2) - at(b, j * 3 + 2)) ** 2;

function totalArea({ positions, indices }: SurfaceMesh): number {
  let area = 0;
  for (let t = 0; t + 2 < indices.length; t += 3) area += Math.hypot(...faceCross(positions, indices, t)) / 2;
  return area;
}

function faceCross(positions: ArrayLike<number>, indices: ArrayLike<number>, t: number): Vec3 {
  const [a, b, c] = [vec(positions, at(indices, t)), vec(positions, at(indices, t + 1)), vec(positions, at(indices, t + 2))];
  const u: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v: Vec3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
}

/**
 * Surface dont aucune arête ne dépasse `maxEdge` : bissection de l'arête la plus longue. Une arête trop longue est
 * toujours coupée en son milieu, quel que soit le triangle : deux voisins restent raccordés, sans fente.
 */
export function refineSurface(mesh: SurfaceMesh, maxEdge: number): SurfaceMesh {
  const positions = Array.from(mesh.positions);
  const normals = Array.from(mesh.normals);
  const middles = new Map<string, number>();
  const middle = (a: number, b: number): number => {
    const key = a < b ? `${a}_${b}` : `${b}_${a}`;
    const known = middles.get(key);
    if (known !== undefined) return known;
    const [p, q, m, n] = [vec(positions, a), vec(positions, b), vec(normals, a), vec(normals, b)];
    const index = positions.length / 3;
    positions.push((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
    normals.push((m[0] + n[0]) / 2, (m[1] + n[1]) / 2, (m[2] + n[2]) / 2);
    middles.set(key, index);
    return index;
  };
  const out: number[] = [];
  const stack = Array.from(mesh.indices);
  const limit = maxEdge * maxEdge;
  while (stack.length >= 3) {
    const [c, b, a] = [stack.pop() ?? 0, stack.pop() ?? 0, stack.pop() ?? 0];
    const [ab, bc, ca] = [
      distance2(positions, a, positions, b),
      distance2(positions, b, positions, c),
      distance2(positions, c, positions, a),
    ];
    const longest = Math.max(ab, bc, ca);
    if (longest <= limit) out.push(a, b, c);
    else if (longest === ab) stack.push(a, middle(a, b), c, middle(a, b), b, c);
    else if (longest === bc) stack.push(b, middle(b, c), a, middle(b, c), c, a);
    else stack.push(c, middle(c, a), b, middle(c, a), a, b);
  }
  return { positions: Float32Array.from(positions), normals: Float32Array.from(normals), indices: Uint32Array.from(out) };
}

/** Points d'ancrage rangés par cellule (listes chaînées) : recherche des deux plus proches du même côté de la surface. */
class AnchorGrid {
  readonly pos: number[] = [];
  readonly normal: number[] = [];
  readonly flow: number[] = [];
  private readonly next: number[] = [];
  private readonly heads: Int32Array;
  private readonly min: Vec3 = [Infinity, Infinity, Infinity];
  private readonly dims: Vec3 = [1, 1, 1];

  constructor(
    positions: Float32Array,
    private readonly spacing: number,
  ) {
    const max: Vec3 = [-Infinity, -Infinity, -Infinity];
    positions.forEach((v, i) => {
      this.min[i % 3] = Math.min(at(this.min, i % 3), v);
      max[i % 3] = Math.max(at(max, i % 3), v);
    });
    max.forEach((v, a) => (this.dims[a] = Math.max(1, Math.floor((v - at(this.min, a)) / spacing) + 1)));
    this.heads = new Int32Array(this.dims[0] * this.dims[1] * this.dims[2]).fill(-1);
  }

  private coords(p: Vec3): Vec3 {
    return p.map((v, a) => Math.min(at(this.dims, a) - 1, Math.max(0, Math.floor((v - at(this.min, a)) / this.spacing)))) as Vec3;
  }

  add(p: Vec3, n: Vec3, flow: Vec3): void {
    const [x, y, z] = this.coords(p);
    const cell = (z * this.dims[1] + y) * this.dims[0] + x;
    this.next.push(at(this.heads, cell));
    this.heads[cell] = this.next.length - 1;
    this.pos.push(...p);
    this.normal.push(...n);
    this.flow.push(...flow);
  }

  /** Les deux points les plus proches de `p` (-1 : aucun) à moins de deux espacements, et la distance au premier. */
  nearest(p: Vec3, n: Vec3): { first: number; second: number; gap: number } {
    const best = { first: -1, second: -1, gap: Infinity };
    let secondGap = Infinity;
    this.around(p, (k) => {
      const m = vec(this.normal, k);
      if (m[0] * n[0] + m[1] * n[1] + m[2] * n[2] < SAME_SIDE) return;
      const gap = Math.sqrt(distance2(this.pos, k, p, 0));
      if (gap < best.gap) {
        [best.second, secondGap] = [best.first, best.gap];
        [best.first, best.gap] = [k, gap];
      } else if (gap < secondGap) [best.second, secondGap] = [k, gap];
    });
    return best;
  }

  private around(p: Vec3, visit: (anchor: number) => void): void {
    const c = this.coords(p);
    for (let i = 0; i < 27; i++) {
      const [x, y, z] = [c[0] + (i % 3) - 1, c[1] + (Math.floor(i / 3) % 3) - 1, c[2] + Math.floor(i / 9) - 1];
      if (x < 0 || y < 0 || z < 0 || x >= this.dims[0] || y >= this.dims[1] || z >= this.dims[2]) continue;
      for (let k = at(this.heads, (z * this.dims[1] + y) * this.dims[0] + x); k >= 0; k = at(this.next, k)) visit(k);
    }
  }
}

interface Facet {
  centre: Vec3;
  normal: Vec3;
}

function facet(mesh: SurfaceMesh, t: number): Facet {
  const [a, b, c] = [0, 1, 2].map((k) => vec(mesh.positions, at(mesh.indices, t + k))) as [Vec3, Vec3, Vec3];
  const cross = faceCross(mesh.positions, mesh.indices, t);
  const len = Math.hypot(...cross) || 1;
  return {
    centre: [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3],
    normal: [cross[0] / len, cross[1] / len, cross[2] / len],
  };
}

/** Sème les points d'ancrage : ordre mélangé (pas premier avec le nombre de triangles), écart minimal `spacing`. */
function sowAnchors(mesh: SurfaceMesh, field: HeatFieldIndex, spacing: number): AnchorGrid {
  const grid = new AnchorGrid(mesh.positions, spacing);
  const count = mesh.indices.length / 3;
  const stride = coprimeStride(count);
  for (let i = 0, t = 0; i < count; i++, t = (t + stride) % count) {
    const { centre, normal } = facet(mesh, t * 3);
    if (grid.nearest(centre, normal).gap < spacing) continue;
    grid.add(centre, normal, field.at(centre)?.grad ?? [0, 0, 0]);
  }
  return grid;
}

function coprimeStride(count: number): number {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  let stride = Math.max(1, Math.round(count * 0.618034));
  while (gcd(stride, count) !== 1) stride++;
  return stride;
}

/** Attributs du shader : ordre d'impression par sommet, et les deux flèches proches, constantes sur chaque triangle. */
export function heatSurface(source: SurfaceMesh, field: HeatFieldIndex, spacing: number): HeatSurface {
  const maxEdge = Math.max(spacing * EDGE_SHARE, Math.sqrt(totalArea(source) / (AREA_PER_EDGE2 * MAX_TRIANGLES)));
  const mesh = refineSurface(source, maxEdge);
  const grid = sowAnchors(mesh, field, spacing);
  const corners: number[] = [];
  const near: number[] = [];
  const known = new Map<string, number>();
  const indices = new Uint32Array(mesh.indices.length);
  for (let t = 0; t < mesh.indices.length; t += 3) {
    const { centre, normal } = facet(mesh, t);
    const { first, second } = grid.nearest(centre, normal);
    for (let k = t; k < t + 3; k++) {
      const corner = at(mesh.indices, k);
      const key = `${corner}_${first}_${second}`;
      let index = known.get(key);
      if (index === undefined) {
        index = corners.push(corner) - 1;
        near.push(first, second);
        known.set(key, index);
      }
      indices[k] = index;
    }
  }
  const pick = (from: ArrayLike<number>, which: (i: number) => number) => {
    const out = new Float32Array(corners.length * 3);
    for (let i = 0; i < corners.length; i++) if (which(i) >= 0) out.set(vec(from, which(i)), i * 3);
    return out;
  };
  const corner = (i: number) => at(corners, i);
  const [first, second] = [(i: number) => at(near, i * 2), (i: number) => at(near, i * 2 + 1)];
  const positions = pick(mesh.positions, corner);
  return {
    positions,
    normals: pick(mesh.normals, corner),
    indices,
    order: field.orders(positions),
    anchors: [pick(grid.pos, first), pick(grid.pos, second)],
    flows: [pick(grid.flow, first), pick(grid.flow, second)],
  };
}
