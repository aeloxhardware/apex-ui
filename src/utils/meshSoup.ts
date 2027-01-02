// Maillage donné comme une liste de triangles à plat (9 nombres par triangle) : pièces séparées, centre de masse. Logique pure.

const at = (values: ArrayLike<number>, i: number): number => values[i] as number;

/** Numéro de sommet de chaque coin : deux coins à la même position (au centième de micron) ont le même. */
export function weldTriangles(tris: ArrayLike<number>): Uint32Array {
  const ids = new Uint32Array(Math.floor(tris.length / 3));
  const seen = new Map<string, number>();
  const key = (v: number) => Math.round(v * 1e5);
  for (let i = 0; i < ids.length; i++) {
    const k = `${key(at(tris, 3 * i))},${key(at(tris, 3 * i + 1))},${key(at(tris, 3 * i + 2))}`;
    const id = seen.get(k) ?? seen.size;
    if (id === seen.size) seen.set(k, id);
    ids[i] = id;
  }
  return ids;
}

function findRoot(parent: Uint32Array, start: number): number {
  let i = start;
  while (at(parent, i) !== i) {
    parent[i] = at(parent, at(parent, i));
    i = at(parent, i);
  }
  return i;
}

/** Pièces sans sommet commun, de la première rencontrée à la dernière (« Diviser en objets » d'Orca). */
export function splitConnected(tris: ArrayLike<number>): number[][] {
  const ids = weldTriangles(tris);
  const parent = new Uint32Array(ids.length).map((_, i) => i);
  const join = (a: number, b: number) => {
    parent[findRoot(parent, a)] = findRoot(parent, b);
  };
  for (let t = 0; t + 2 < ids.length; t += 3) {
    join(at(ids, t + 1), at(ids, t));
    join(at(ids, t + 2), at(ids, t));
  }
  const parts = new Map<number, number[]>();
  for (let t = 0; t + 2 < ids.length; t += 3) {
    const root = findRoot(parent, at(ids, t));
    const part = parts.get(root) ?? [];
    for (let k = 0; k < 9; k++) part.push(at(tris, 3 * t + k));
    parts.set(root, part);
  }
  return [...parts.values()];
}

/** Centre de masse et volume (mm³) d'un solide homogène ; `null` si le maillage n'enferme pas de volume. */
export function centerOfMass(tris: ArrayLike<number>): { center: [number, number, number]; volume: number; inverted: boolean } | null {
  let total = 0;
  const sum: [number, number, number] = [0, 0, 0];
  // Rapporté au premier sommet : loin de l'origine, les volumes des tétraèdres se compenseraient mal.
  const o = [tris[0] ?? 0, tris[1] ?? 0, tris[2] ?? 0];
  for (let t = 0; t + 8 < tris.length; t += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = Array.from({ length: 9 }, (_, k) => at(tris, t + k) - at(o, k % 3)) as [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ];
    const v = ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
    total += v;
    sum[0] += v * (ax + bx + cx);
    sum[1] += v * (ay + by + cy);
    sum[2] += v * (az + bz + cz);
  }
  if (Math.abs(total) < 1e-9) return null;
  const mean = (k: 0 | 1 | 2) => sum[k] / (4 * total) + at(o, k);
  return { center: [mean(0), mean(1), mean(2)], volume: Math.abs(total) / 6, inverted: total < 0 };
}

/** Les mêmes triangles, tournés dans l'autre sens. */
export function flipTriangles(tris: readonly number[]): number[] {
  const out = tris.slice();
  for (let t = 0; t + 8 < out.length; t += 9)
    for (let k = 3; k < 6; k++) [out[t + k], out[t + k + 3]] = [at(out, t + k + 3), at(out, t + k)];
  return out;
}

/** Les mêmes triangles, tournés vers l'extérieur du solide (la scène est un miroir du repère des fichiers). */
export const facingOutward = (tris: number[]): number[] => (centerOfMass(tris)?.inverted ? flipTriangles(tris) : tris);
