import { describe, expect, it } from 'vitest';
import { createShield, LAYERS, OPEN_S, PLATES, shieldDots, TIMES } from './shield';

describe('bouclier de points', () => {
  it('s’ouvre à vitesse constante, se verrouille, et se referme de même', () => {
    const shield = createShield();
    shield.step(OPEN_S / 2, true);
    expect(shield.now().open).toBeCloseTo(0.5);
    shield.step(OPEN_S, true);
    expect(shield.now().open).toBe(1);
    shield.step(2 * OPEN_S, false);
    expect(shield.now().open).toBe(0);
  });

  it('ne luit qu’un instant après un choc', () => {
    const shield = createShield();
    expect(shield.now().glow).toBe(0);
    shield.hit();
    expect(shield.now().glow).toBe(1);
    shield.step(1, true);
    expect(shield.now().glow).toBe(0);
  });

  it('chaque lame a ses points, dans son rang et dans sa part du cercle', () => {
    const dots = shieldDots();
    const counts = new Map<string, number>();
    for (let i = 0; i < dots.length; i += 5) {
      const [r = 0, a = 0, layer = 0, plate = 0] = dots.subarray(i, i + 4);
      const [from, to] = LAYERS[layer] ?? [0, 0.2];
      expect(r).toBeGreaterThanOrEqual(from - 1e-5);
      expect(r).toBeLessThanOrEqual(to + 1e-5);
      if (layer >= 0) expect(Math.abs(a)).toBeLessThan(Math.PI / PLATES);
      counts.set(`${layer} ${plate}`, (counts.get(`${layer} ${plate}`) ?? 0) + 1);
    }
    expect(counts.size).toBe(1 + LAYERS.length * PLATES);
    expect(Math.min(...counts.values())).toBeGreaterThan(20);
    expect(dots.length / 5).toBeLessThan(6000);
  });

  it('tout est verrouillé avant la fin de sa course', () => {
    expect(Math.max(TIMES.hub[1], TIMES.fan[1], ...TIMES.slides.map(([, end]) => end))).toBeLessThan(1);
  });
});
