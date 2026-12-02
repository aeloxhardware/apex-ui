import { describe, expect, it } from 'vitest';
import { USING_DOT_COUNT, micOffDots } from './micOffDots';

describe('micOffDots', () => {
  const dots = micOffDots();

  it('reprend la densité de l’état « using » (environ 1 000 points, à 5 % près)', () => {
    expect(dots.length).toBeGreaterThan(USING_DOT_COUNT * 0.95);
    expect(dots.length).toBeLessThan(USING_DOT_COUNT * 1.05);
  });

  it('reste dans le disque unité de la sphère', () => {
    for (const d of dots) expect(Math.hypot(d.x, d.y)).toBeLessThanOrEqual(1);
  });

  it('trace un trait rouge qui suit la diagonale haut gauche → bas droit', () => {
    const slash = dots.filter((d) => d.slash);
    expect(slash.length).toBeGreaterThan(dots.length * 0.05);
    for (const d of slash) expect(Math.abs(d.x - d.y) / Math.SQRT2).toBeLessThanOrEqual(0.056);
    expect(slash.some((d) => d.x < -0.4 && d.y < -0.4)).toBe(true);
    expect(slash.some((d) => d.x > 0.4 && d.y > 0.4)).toBe(true);
  });

  it('dessine le micro : capsule en haut, étrier, pied ; et laisse un vide autour du trait', () => {
    const mic = dots.filter((d) => !d.slash);
    expect(mic.some((d) => Math.abs(d.x) < 0.1 && d.y < -0.4)).toBe(true); // haut de la capsule
    expect(mic.some((d) => d.y > 0.72)).toBe(true); // pied
    expect(mic.some((d) => Math.abs(d.x) > 0.4 && d.y > 0.02 && d.y < 0.3)).toBe(true); // étrier
    for (const d of mic) expect(Math.abs(d.x - d.y) / Math.SQRT2).toBeGreaterThan(0.14);
  });

  it('est déterministe et suit la cible demandée', () => {
    expect(micOffDots()).toEqual(dots);
    expect(micOffDots(400).length).toBeLessThan(dots.length);
  });
});
