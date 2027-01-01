import { describe, expect, it } from 'vitest';
import { createJettison, IMPACT_PX, LIT_S, RETURN_S, type Burst } from './jettison';

const VIEW = { width: 1600, height: 900 };
const DT = 1 / 60;

/** Toute la course, depuis `x` au bas de la fenêtre. */
function run(x: number, chest: { x: number; y: number } | null) {
  const engines = createJettison([{ x: x - 51, y: 850 }, { x: x + 51, y: 850 }], VIEW.width, () => 0.5); // prettier-ignore
  const bursts: (Burst & { t: number })[] = [];
  const seen: { x: number; y: number }[][] = [[], []];
  let warned = 0;
  for (let t = DT; t < 9; t += DT) {
    bursts.push(...engines.step(DT, chest).map((burst) => ({ ...burst, t })));
    engines.at().forEach((at, i) => at && seen[i]?.push({ x: at.x, y: at.y }));
    if (engines.incoming()) warned += DT;
  }
  return { bursts, seen, warned, isOver: engines.isOver() };
}

describe('réacteurs éjectés', () => {
  it('l’un explose au loin, l’autre contre le bouclier, sans que les éclairs se suivent de près', () => {
    for (const x of [90, 500, 800, 1100, 1510]) {
      const { bursts, isOver, warned } = run(x, { x, y: 660 });
      const [far, near] = bursts;
      expect(bursts.map((b) => b.near)).toEqual([false, true]);
      expect((near?.t ?? 0) - (far?.t ?? 0)).toBeGreaterThan(2.5);
      expect(near?.t).toBeCloseTo(RETURN_S, 1);
      expect(Math.hypot((near?.x ?? 0) - x, (near?.y ?? 0) - 660)).toBeCloseTo(IMPACT_PX, -1);
      expect(Math.hypot((far?.x ?? 0) - x, (far?.y ?? 0) - 660)).toBeGreaterThan(230);
      expect(warned).toBeGreaterThan(0.9);
      expect(isOver).toBe(true);
    }
  });

  it('restent dans la fenêtre et volent sans saut', () => {
    for (const x of [110, 800, 1490]) {
      for (const path of run(x, { x, y: 660 }).seen) {
        expect(path.every((p) => p.x > 0 && p.x < VIEW.width && p.y > 0 && p.y < VIEW.height)).toBe(true);
        const steps = path.slice(1).map((p, i) => Math.hypot(p.x - (path[i]?.x ?? 0), p.y - (path[i]?.y ?? 0)));
        expect(Math.max(...steps)).toBeLessThan(25);
        expect(steps[Math.floor(LIT_S / DT) - 8]).toBe(0);
      }
    }
  });

  it('sans personne à atteindre, le second explose au loin lui aussi', () => {
    const { bursts } = run(800, null);
    expect(bursts.map((b) => b.near)).toEqual([false, false]);
  });
});
