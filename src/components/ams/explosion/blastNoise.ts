// Bruit 3D répétable de la fumée, repris de la simulation fournie par l'utilisateur (ADR 0015) : dans le rouge, des bosses
// arrondies ; dans le vert, de grandes nappes lisses.
const CELLS = 6;
const SHEETS = 4;
export const NOISE_SIDE = 64;

type Point = readonly [number, number, number];

const AROUND = [-1, 0, 1].flatMap((c) => [-1, 0, 1].flatMap((b) => [-1, 0, 1].map((a): Point => [a, b, c])));
const CORNERS = AROUND.filter((p) => p.every((v) => v >= 0));

function randomFrom(seed: number): () => number {
  let last = seed;
  return () => (last = (last * 16807) % 2147483647) / 2147483647;
}

/** Numéro d'une case dans un pavage périodique de `side` cases de côté. */
const cellAt = ([x, y, z]: Point, side: number) => (((z + side) % side) * side + ((y + side) % side)) * side + ((x + side) % side);

const ease = (t: number) => t * t * (3 - 2 * t);

/** Carré de la distance au point le plus proche. */
function bumpAt([x, y, z]: Point, points: Float32Array): number {
  const [cx, cy, cz] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  let nearest = 9;
  for (const [a, b, c] of AROUND) {
    const cell: Point = [cx + a, cy + b, cz + c];
    const n = 3 * cellAt(cell, CELLS);
    const ex = cell[0] + (points[n] ?? 0) - x;
    const ey = cell[1] + (points[n + 1] ?? 0) - y;
    const ez = cell[2] + (points[n + 2] ?? 0) - z;
    nearest = Math.min(nearest, ex * ex + ey * ey + ez * ez);
  }
  return nearest;
}

function sheetAt([x, y, z]: Point, values: Float32Array): number {
  const [ix, iy, iz] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const [fx, fy, fz] = [ease(x - ix), ease(y - iy), ease(z - iz)];
  const share = (side: number, f: number) => (side ? f : 1 - f);
  return CORNERS.reduce((sum, [a, b, c]) => {
    const value = values[cellAt([ix + a, iy + b, iz + c], SHEETS)] ?? 0;
    return sum + share(a, fx) * share(b, fy) * share(c, fz) * value;
  }, 0);
}

/** Prépare le bruit ; la fonction rendue en calcule une tranche (points RVBA), pour étaler ce travail sans figer la page. */
export function createNoise(): (slice: number) => Uint8Array {
  const random = randomFrom(7);
  const points = Float32Array.from({ length: CELLS ** 3 * 3 }, () => 0.1 + 0.8 * random());
  const values = Float32Array.from({ length: SHEETS ** 3 }, random);
  return (slice) => {
    const pixels = new Uint8Array(NOISE_SIDE ** 2 * 4);
    for (let i = 0; i < NOISE_SIDE ** 2; i++) {
      const at = [i % NOISE_SIDE, Math.floor(i / NOISE_SIDE), slice] as const;
      const scaled = (side: number): Point => [(at[0] / NOISE_SIDE) * side, (at[1] / NOISE_SIDE) * side, (at[2] / NOISE_SIDE) * side];
      pixels[4 * i] = Math.min(255, bumpAt(scaled(CELLS), points) * 255);
      pixels[4 * i + 1] = sheetAt(scaled(SHEETS), values) * 255;
      pixels[4 * i + 3] = 255;
    }
    return pixels;
  };
}
