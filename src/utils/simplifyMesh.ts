// « Simplifier le modèle » : réduit le nombre de triangles en repliant les arêtes qui déforment le moins la surface (erreur quadrique de
// Garland et Heckbert, 1997 ; méthode qu'emploie aussi OrcaSlicer). Logique pure, écrite pour Apex.
import { weldTriangles } from './meshSoup';

/** Quadrique symétrique 4 × 4 : ses 10 coefficients distincts. */
const Q = 10;
/** Cosinus minimal entre l'ancienne et la nouvelle normale d'un triangle : au-delà de 78°, le repli retournerait la surface. */
const MIN_TURN = 0.2;
/** Écart à la forme d'origine au-delà duquel une arête n'est plus repliée : une hauteur de couche (mm), moins sur un petit modèle. */
const MAX_DEVIATION_MM = 0.2;
const MAX_DEVIATION_RATIO = 0.01;

interface Mesh {
  pos: Float64Array;
  /** Trois sommets par triangle ; -1 : triangle disparu. */
  tri: Int32Array;
  quadrics: Float64Array;
  /** Triangles autour de chaque sommet. */
  around: Set<number>[];
  alive: number;
  /** Écart permis (mm). */
  reach: number;
}

const num = (a: ArrayLike<number>, i: number) => a[i] as number;

/** Normale non normalisée du triangle `t`, avec `moved` placé en `to`. */
function normalOf({ pos, tri }: Mesh, t: number, moved = -1, to: ArrayLike<number> = pos): [number, number, number] {
  const p = (corner: number, k: number) => {
    const v = num(tri, 3 * t + corner);
    return v === moved ? num(to, k) : num(pos, 3 * v + k);
  };
  const [ax, ay, az] = [p(0, 0), p(0, 1), p(0, 2)];
  const [ux, uy, uz] = [p(1, 0) - ax, p(1, 1) - ay, p(1, 2) - az];
  const [vx, vy, vz] = [p(2, 0) - ax, p(2, 1) - ay, p(2, 2) - az];
  return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
}

/** Ajoute à chaque sommet du triangle le carré de la distance à son plan, pondéré par l'aire. */
function addPlane(mesh: Mesh, t: number) {
  const [x, y, z] = normalOf(mesh, t);
  const length = Math.hypot(x, y, z);
  if (length === 0) return;
  const [a, b, c] = [x / length, y / length, z / length];
  const first = 3 * num(mesh.tri, 3 * t);
  const d = -(a * num(mesh.pos, first) + b * num(mesh.pos, first + 1) + c * num(mesh.pos, first + 2));
  const plane = [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d];
  for (let k = 0; k < 3; k++) {
    const v = num(mesh.tri, 3 * t + k) * Q;
    for (let i = 0; i < Q; i++) mesh.quadrics[v + i] = num(mesh.quadrics, v + i) + num(plane, i) * length;
  }
}

function allowedDeviation(pos: Float64Array): number {
  const span = [0, 1, 2].map((k) => {
    const axis = pos.filter((_, i) => i % 3 === k);
    const [min, max] = axis.reduce(([lo, hi], v) => [Math.min(lo, v), Math.max(hi, v)] as [number, number], [Infinity, -Infinity] as [
      number,
      number,
    ]);
    return max - min;
  });
  return Math.min(MAX_DEVIATION_MM, MAX_DEVIATION_RATIO * Math.hypot(...span));
}

function buildMesh(tris: ArrayLike<number>): Mesh {
  const ids = weldTriangles(tris);
  const count = ids.reduce((max, id) => Math.max(max, id + 1), 0);
  const pos = new Float64Array(count * 3);
  for (let i = 0; i < ids.length; i++) for (let k = 0; k < 3; k++) pos[3 * num(ids, i) + k] = num(tris, 3 * i + k);
  const mesh: Mesh = {
    pos,
    tri: Int32Array.from(ids),
    quadrics: new Float64Array(count * Q),
    around: Array.from({ length: count }, () => new Set<number>()),
    alive: ids.length / 3,
    reach: allowedDeviation(pos),
  };
  for (let t = 0; t < mesh.alive; t++) {
    addPlane(mesh, t);
    for (let k = 0; k < 3; k++) mesh.around[num(mesh.tri, 3 * t + k)]?.add(t);
  }
  return mesh;
}

function errorAt(q: ArrayLike<number>, [x, y, z]: readonly [number, number, number]): number {
  const n = (i: number) => num(q, i);
  return (
    n(0) * x * x +
    2 * n(1) * x * y +
    2 * n(2) * x * z +
    2 * n(3) * x +
    n(4) * y * y +
    2 * n(5) * y * z +
    2 * n(6) * y +
    n(7) * z * z +
    2 * n(8) * z +
    n(9)
  );
}

type Point = readonly [number, number, number];

/** Point qui annule le gradient de l'erreur ; `null` si la surface est plate ou droite à cet endroit. */
function optimum(q: Float64Array): Point | null {
  const [a, b, c, d, e, f, g, h, i] = Array.from(q) as [number, number, number, number, number, number, number, number, number];
  const det = a * (e * h - f * f) - b * (b * h - f * c) + c * (b * f - e * c);
  const scale = (a + e + h) / 3;
  if (Math.abs(det) < 1e-4 * scale ** 3) return null;
  return [
    -(d * (e * h - f * f) - b * (g * h - f * i) + c * (g * f - e * i)) / det,
    -(a * (g * h - i * f) - d * (b * h - f * c) + c * (b * i - g * c)) / det,
    -(a * (e * i - f * g) - b * (b * i - g * c) + d * (b * f - e * c)) / det,
  ];
}

interface Collapse {
  cost: number;
  a: number;
  b: number;
  to: Point;
  /** Somme des âges des deux sommets à l'ajout : une arête dont un bout a bougé depuis est périmée. */
  age: number;
}

const pointOf = (mesh: Mesh, v: number): Point => [num(mesh.pos, 3 * v), num(mesh.pos, 3 * v + 1), num(mesh.pos, 3 * v + 2)];

/** Repli de l'arête a–b, ou `null` s'il écarterait trop la surface de sa forme d'origine. */
function planCollapse(mesh: Mesh, ages: Uint32Array, a: number, b: number): Collapse | null {
  const q = mesh.quadrics.slice(a * Q, a * Q + Q).map((v, i) => v + num(mesh.quadrics, b * Q + i));
  const [pa, pb] = [pointOf(mesh, a), pointOf(mesh, b)];
  const middle: Point = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, (pa[2] + pb[2]) / 2];
  const length = Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]);
  const best = optimum(q);
  const near = best && Math.hypot(best[0] - middle[0], best[1] - middle[1], best[2] - middle[2]) <= length;
  const choices: Point[] = near ? [best] : [middle, pa, pb];
  let to = middle;
  let cost = Infinity;
  for (const p of choices) {
    const error = Math.max(0, errorAt(q, p));
    if (error < cost) [cost, to] = [error, p];
  }
  // Somme des aires : l'erreur divisée par elle est le carré de l'écart moyen aux plans d'origine.
  const weight = num(q, 0) + num(q, 4) + num(q, 7);
  if (cost > weight * mesh.reach ** 2) return null;
  // À erreur égale (surface plane), les arêtes courtes d'abord : les triangles restent réguliers.
  return { cost: cost + length * 1e-9, a, b, to, age: num(ages, a) + num(ages, b) };
}

/** File de priorité : tas binaire sur le coût. */
class Heap {
  private readonly items: Collapse[] = [];

  push(item: Collapse | null) {
    if (!item) return;
    const { items } = this;
    let i = items.push(item) - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      const parent = items[up] as Collapse;
      if (parent.cost <= item.cost) break;
      items[i] = parent;
      i = up;
    }
    items[i] = item;
  }

  pop(): Collapse | undefined {
    const { items } = this;
    const top = items[0];
    const last = items.pop();
    if (items.length > 0 && last) this.sink(last);
    return top;
  }

  private sink(item: Collapse) {
    const { items } = this;
    const costAt = (i: number) => items[i]?.cost ?? Infinity;
    let i = 0;
    for (;;) {
      const child = costAt(2 * i + 1) <= costAt(2 * i + 2) ? 2 * i + 1 : 2 * i + 2;
      if (costAt(child) >= item.cost) break;
      items[i] = items[child] as Collapse;
      i = child;
    }
    items[i] = item;
  }
}

const neighbours = (mesh: Mesh, v: number): Set<number> => {
  const out = new Set<number>();
  for (const t of mesh.around[v] ?? []) for (let k = 0; k < 3; k++) out.add(num(mesh.tri, 3 * t + k));
  out.delete(v);
  return out;
};

const hasVertex = ({ tri }: Mesh, t: number, v: number) => num(tri, 3 * t) === v || num(tri, 3 * t + 1) === v || num(tri, 3 * t + 2) === v;

/** Aucun triangle gardé autour de `v` ne se retourne ni ne s'écrase quand `v` va en `to`. */
function staysFacing(mesh: Mesh, v: number, other: number, to: Point): boolean {
  for (const t of mesh.around[v] ?? []) {
    if (hasVertex(mesh, t, other)) continue;
    const before = normalOf(mesh, t);
    const after = normalOf(mesh, t, v, to);
    const product = before[0] * after[0] + before[1] * after[1] + before[2] * after[2];
    if (product <= MIN_TURN * Math.hypot(...before) * Math.hypot(...after)) return false;
  }
  return true;
}

/** Repli permis : arête intérieure dont les bouts n'ont que deux voisins communs (sinon la surface se pincerait), sans face retournée. */
function canCollapse(mesh: Mesh, { a, b, to }: Collapse): boolean {
  const around = neighbours(mesh, b);
  if (!around.has(a)) return false;
  const shared = [...neighbours(mesh, a)].filter((v) => around.has(v));
  const faces = [...(mesh.around[a] ?? [])].filter((t) => hasVertex(mesh, t, b));
  return shared.length === 2 && faces.length === 2 && staysFacing(mesh, a, b, to) && staysFacing(mesh, b, a, to);
}

function removeTriangle(mesh: Mesh, t: number) {
  for (let k = 0; k < 3; k++) mesh.around[num(mesh.tri, 3 * t + k)]?.delete(t);
  mesh.tri[3 * t] = -1;
  mesh.alive -= 1;
}

function collapse(mesh: Mesh, { a, b, to }: Collapse) {
  mesh.pos.set(to, 3 * a);
  for (let i = 0; i < Q; i++) mesh.quadrics[a * Q + i] = num(mesh.quadrics, a * Q + i) + num(mesh.quadrics, b * Q + i);
  for (const t of mesh.around[b] ?? []) {
    if (hasVertex(mesh, t, a)) {
      removeTriangle(mesh, t);
      continue;
    }
    for (let k = 0; k < 3; k++) if (num(mesh.tri, 3 * t + k) === b) mesh.tri[3 * t + k] = a;
    mesh.around[a]?.add(t);
  }
  mesh.around[b]?.clear();
}

function seedEdges(mesh: Mesh, ages: Uint32Array): Heap {
  const heap = new Heap();
  for (let a = 0; a < mesh.around.length; a++) for (const b of neighbours(mesh, a)) if (a < b) heap.push(planCollapse(mesh, ages, a, b));
  return heap;
}

function toSoup({ pos, tri }: Mesh): number[] {
  const out: number[] = [];
  for (let t = 0; t < tri.length; t += 3) {
    if (num(tri, t) < 0) continue;
    for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) out.push(num(pos, 3 * num(tri, t + k) + c));
  }
  return out;
}

/** Vise `target` triangles, mais s'arrête avant d'abîmer la forme ; les bords libres et les pincements sont gardés tels quels. */
export function simplifyTriangles(tris: ArrayLike<number>, target: number): number[] {
  const mesh = buildMesh(tris);
  const ages = new Uint32Array(mesh.around.length);
  const heap = seedEdges(mesh, ages);
  while (mesh.alive > target) {
    const next = heap.pop();
    if (!next) break;
    const fresh = next.age === num(ages, next.a) + num(ages, next.b);
    if (!fresh || !canCollapse(mesh, next)) continue;
    collapse(mesh, next);
    ages[next.a] = num(ages, next.a) + 1;
    for (const v of neighbours(mesh, next.a)) heap.push(planCollapse(mesh, ages, next.a, v));
  }
  return toSoup(mesh);
}
