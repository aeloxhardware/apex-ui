import { describe, expect, it } from 'vitest';
import { extractOverlay } from './overlayAlpha';

describe('extractOverlay', () => {
  it('pixel opaque : couleur conservée, opacité pleine', () => {
    const px = new Uint8ClampedArray([100, 150, 200, 255]);
    expect(Array.from(extractOverlay(px, px))).toEqual([100, 150, 200, 255]);
  });

  it('pixel absent : transparent', () => {
    const out = extractOverlay(new Uint8ClampedArray([0, 0, 0, 255]), new Uint8ClampedArray([255, 255, 255, 255]));
    expect(out[3]).toBe(0);
  });

  it('rouge à moitié transparent : couleur et opacité retrouvées', () => {
    const out = extractOverlay(new Uint8ClampedArray([128, 0, 0, 255]), new Uint8ClampedArray([255, 128, 128, 255]));
    expect(out[3]).toBeCloseTo(128, -1);
    expect(out[0]).toBeGreaterThan(245);
    expect(out[1]).toBe(0);
  });
});
