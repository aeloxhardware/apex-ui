import { describe, expect, it } from 'vitest';
import { rasterTriangles } from './thumbnailRaster';
import type { FlatTriangle } from './threeMfThumbnail';

const tri = (points: FlatTriangle['points'], z: number, shade: number): FlatTriangle => ({
  points,
  shade,
  depth: z,
  z: [z, z, z],
});
const alphaAt = (px: Uint8ClampedArray, w: number, x: number, y: number) => px[(y * w + x) * 4 + 3];
const redAt = (px: Uint8ClampedArray, w: number, x: number, y: number) => px[(y * w + x) * 4];

describe('rasterTriangles', () => {
  it("remplit l'intérieur du triangle et laisse le reste transparent", () => {
    const px = rasterTriangles([tri([1, 1, 9, 1, 1, 9], 1, 1)], 10, 10);
    expect(alphaAt(px, 10, 2, 2)).toBe(255);
    expect(alphaAt(px, 10, 8, 8)).toBe(0);
  });

  it("garde le triangle le plus proche, quel que soit l'ordre de dessin", () => {
    const near = tri([0, 0, 10, 0, 0, 10], 1, 1);
    const far = tri([0, 0, 10, 0, 0, 10], 5, 0);
    const a = rasterTriangles([near, far], 10, 10);
    const b = rasterTriangles([far, near], 10, 10);
    expect(redAt(a, 10, 1, 1)).toBe(redAt(b, 10, 1, 1));
    expect(redAt(a, 10, 1, 1)).toBe(220);
  });
});
