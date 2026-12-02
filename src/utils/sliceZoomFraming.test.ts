import { describe, expect, it } from 'vitest';
import { sliceZoomFraming } from './sliceZoomFraming';

const box = { min: [-10, 0, -10] as [number, number, number], max: [10, 20, 10] as [number, number, number] };
const open = { lower: 0, upper: Infinity };

describe('sliceZoomFraming', () => {
  it('vise le centre de la boîte', () => {
    expect(sliceZoomFraming(box, 0.8, 1.6, open).center).toEqual([0, 10, 0]);
  });

  it('recule assez pour que la sphère englobante tienne dans le champ', () => {
    const { radius } = sliceZoomFraming(box, 0.8, 1.6, open);
    const sphere = Math.hypot(20, 20, 20) / 2;
    expect(Math.sin(0.4) * radius).toBeGreaterThan(sphere);
  });

  it('un écran étroit (portrait) recule davantage', () => {
    expect(sliceZoomFraming(box, 0.8, 0.5, open).radius).toBeGreaterThan(sliceZoomFraming(box, 0.8, 1.6, open).radius);
  });

  it('respecte les limites de la caméra', () => {
    expect(sliceZoomFraming(box, 0.8, 1.6, { lower: 500, upper: 600 }).radius).toBe(500);
    expect(sliceZoomFraming(box, 0.8, 1.6, { lower: 0, upper: 10 }).radius).toBe(10);
  });
});
