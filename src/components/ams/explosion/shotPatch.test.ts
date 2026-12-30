import { describe, expect, it } from 'vitest';
import { patchCapture, type Capture, type PixelBox } from './shotPatch';

const SPOOL = 255;

/** Capture dont chaque point vaut `ground(x, y)`, la bobine recouvrant `spool`. */
function shoot(area: PixelBox, ground: (x: number, y: number) => number, spool: PixelBox | null = null): Capture {
  const [width, height] = [area.right - area.left, area.bottom - area.top];
  const pixels = new Uint8Array(4 * width * height).fill(255);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [X, Y] = [x + area.left, y + area.top];
      const covered = spool && X >= spool.left && X < spool.right && Y >= spool.top && Y < spool.bottom;
      pixels.fill(covered ? SPOOL : ground(X, Y), 4 * (y * width + x), 4 * (y * width + x) + 3);
    }
  }
  return { left: area.left, top: area.top, width, height, pixels, hidden: spool ? [spool] : [] };
}

const at = (shot: Capture, x: number, y: number) => shot.pixels[4 * ((y - shot.top) * shot.width + (x - shot.left))] ?? -1;
const box = (left: number, top: number, right: number, bottom: number): PixelBox => ({ left, top, right, bottom });
const pattern = (x: number, y: number) => (x * 7 + y * 13) % 100;

describe('image de l’interface sans la bobine', () => {
  it('reprend dans une capture plus ancienne ce que la bobine cachait', () => {
    const last = shoot(box(100, 50, 160, 110), pattern, box(120, 70, 140, 90));
    const older = shoot(box(0, 0, 200, 200), pattern, box(10, 10, 30, 30));
    const clean = patchCapture(last, [older]);
    for (let y = 50; y < 110; y++) for (let x = 100; x < 160; x++) expect(at(clean, x, y)).toBe(pattern(x, y));
  });

  it('va chercher plus loin si la première capture la cache aussi', () => {
    const last = shoot(box(0, 0, 60, 60), pattern, box(20, 20, 40, 40));
    const before = shoot(box(0, 0, 60, 60), pattern, box(10, 10, 30, 30));
    const grab = shoot(box(0, 0, 60, 60), pattern, box(45, 45, 55, 55));
    const clean = patchCapture(last, [before, grab]);
    expect(at(clean, 25, 25)).toBe(pattern(25, 25));
    expect(at(clean, 38, 38)).toBe(pattern(38, 38));
  });

  it('comble le reste d’après son entourage, sans trace de la bobine', () => {
    const clean = patchCapture(
      shoot(box(0, 0, 60, 60), (x) => x, box(20, 20, 40, 40)),
      [],
    );
    for (let y = 20; y < 40; y++) {
      for (let x = 20; x < 40; x++) expect(Math.abs(at(clean, x, y) - x)).toBeLessThan(12);
    }
  });

  it('comble aussi un trou au bord de la fenêtre', () => {
    const clean = patchCapture(
      shoot(box(0, 0, 60, 60), () => 80, box(50, -10, 80, 30)),
      [],
    );
    expect(at(clean, 59, 0)).toBe(80);
    expect(at(clean, 52, 28)).toBe(80);
  });
});
