import { describe, expect, it } from 'vitest';
import { flightAt } from './explorerFlight';
import { followHand, heldAttitude, letGo, recentre, stepSway, swayAt } from './explorerHold';

/** Souris lue par à-coups (deux lectures, puis aucune), autour d'un geste régulier à 1000 px/s. */
const uneven = (i: number) => ({ x: (1000 * (i + (i % 2))) / 60, y: 0 });

describe('l’Assistant en main', () => {
  it('suit la souris de près : moins de 50 ms de retard', () => {
    let f = flightAt({ x: 0, y: 0 });
    for (let i = 1; i <= 60; i++) f = followHand(f, { x: (1000 * i) / 60, y: 0 }, 1 / 60);
    expect(1000 - f.x).toBeLessThan(50);
    expect(1000 - f.x).toBeGreaterThan(0);
  });
  it('rejoint la souris sans la dépasser, même à 10 images/s', () => {
    for (const dt of [1 / 144, 1 / 60, 1 / 10]) {
      let f = flightAt({ x: 0, y: 0 });
      for (let t = 0; t < 1; t += dt) {
        f = followHand(f, { x: 200, y: 0 }, dt);
        expect(f.x).toBeLessThanOrEqual(200 + 1e-9);
      }
      expect(f.x).toBeCloseTo(200, 1);
    }
  });
  it('fait le même mouvement quel que soit le rythme des images', () => {
    const run = (n: number) =>
      Array.from({ length: n }).reduce<ReturnType<typeof flightAt>>(
        (f) => followHand(f, { x: 300, y: 80 }, 0.05 / n),
        flightAt({ x: 0, y: 0 }),
      );
    expect(run(1).x).toBeCloseTo(run(12).x, 6);
    expect(run(1).vy).toBeCloseTo(run(12).vy, 6);
  });
  it('gomme les à-coups de la souris et ne tremble pas', () => {
    let [f, sway] = [flightAt({ x: 0, y: 0 }), swayAt()];
    for (let i = 1; i <= 90; i++) {
      const next = followHand(f, uneven(i), 1 / 60);
      const lean = stepSway(sway, heldAttitude(next), 1 / 60);
      if (i > 45) expect(Math.abs(lean.at.roll - sway.at.roll)).toBeLessThan(0.02);
      [f, sway] = [next, lean];
    }
    expect(sway.at.roll).toBeGreaterThan(0.25);
  });
  it('l’attitude ne saute pas quand le geste s’inverse', () => {
    let sway = swayAt(heldAttitude({ ...flightAt({ x: 0, y: 0 }), vx: 3000 }));
    for (let i = 0; i < 60; i++) {
      const next = stepSway(sway, heldAttitude({ ...flightAt({ x: 0, y: 0 }), vx: -3000 }), 1 / 60);
      expect(Math.abs(next.at.roll - sway.at.roll)).toBeLessThan(0.14);
      sway = next;
    }
    expect(sway.at.roll).toBeCloseTo(-0.5, 1);
  });
  it('lâché en plein geste, il ne file pas hors de la fenêtre', () => {
    const f = letGo({ ...flightAt({ x: 0, y: 0 }), vx: 4000, vy: 3000 });
    expect(Math.hypot(f.vx, f.vy)).toBeCloseTo(320);
    expect(f.vx / f.vy).toBeCloseTo(4 / 3);
    expect(letGo(flightAt({ x: 5, y: 6 }))).toEqual(flightAt({ x: 5, y: 6 }));
  });
  it('la prise se recentre en un quart de seconde environ', () => {
    let off = { x: 30, y: -10 };
    for (let i = 0; i < 30; i++) off = recentre(off, 1 / 60);
    expect(Math.hypot(off.x, off.y)).toBeLessThan(0.5);
  });
});
