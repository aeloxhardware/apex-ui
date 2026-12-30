import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}
type Shot = Box & { pixels: Uint8Array };
const { captureUiPixels } = createRequire(import.meta.url)('./ui-pixels.cjs') as {
  captureUiPixels: (contents: unknown, box: Box | null) => Promise<Shot>;
};

/** Fenêtre de `width` × `height` px à cette densité, dont chaque point porte son numéro. */
function page(width: number, height: number, density: number) {
  const [w, h] = [Math.floor(width * density), Math.floor(height * density)];
  const bitmap = Buffer.alloc(4 * w * h);
  for (let i = 0; i < w * h; i++) bitmap.writeUInt32LE(i, 4 * i);
  const image = { toBitmap: () => bitmap, getSize: () => ({ width: w, height: h }) };
  return { contents: { capturePage: async () => image }, w, h };
}
const numberAt = (shot: Shot, x: number, y: number) => Buffer.from(shot.pixels).readUInt32LE(4 * (y * shot.width + x));

describe('image de la fenêtre en points bruts', () => {
  it.each([1, 1.25, 1.5, 2])('rend toute la fenêtre à la densité %s', async (density) => {
    const { contents, w, h } = page(101, 61, density);
    const shot = await captureUiPixels(contents, null);
    expect([shot.left, shot.top, shot.width, shot.height]).toEqual([0, 0, w, h]);
    expect(shot.pixels.length).toBe(4 * w * h);
  });

  it('découpe la zone demandée, limitée à la fenêtre', async () => {
    const { contents, w } = page(100, 60, 1);
    const shot = await captureUiPixels(contents, { left: 90, top: 50, width: 40, height: 40 });
    expect([shot.left, shot.top, shot.width, shot.height]).toEqual([90, 50, 10, 10]);
    expect(numberAt(shot, 3, 2)).toBe(52 * w + 93);
  });

  it('refuse une zone invalide', async () => {
    const { contents } = page(10, 10, 1);
    await expect(captureUiPixels(contents, { left: 0, top: NaN, width: 4, height: 4 })).rejects.toThrow('Zone');
    await expect(captureUiPixels(contents, { left: 0, top: 0, width: 0, height: 4 })).rejects.toThrow('Zone');
  });
});
