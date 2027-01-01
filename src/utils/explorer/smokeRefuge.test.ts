import { describe, expect, it } from 'vitest';
import { clearSpot, hiddenFall, refugeFrom } from './smokeRefuge';

const VIEW = { width: 1600, height: 900 };
/** Nuage rond aux bords francs. */
const ball = (cx: number, cy: number, r: number) => (p: { x: number; y: number }) => (Math.hypot(p.x - cx, p.y - cy) < r ? 1 : 0);
const still = (x: number, y: number) => ({ x, y, vx: 0, vy: 0 });

describe('se sauver de la fumée', () => {
  it('sort sur le côté, où sa chute se voit jusqu’en bas', () => {
    const smoke = ball(800, 400, 220);
    for (const from of [still(800, 400), still(760, 330), still(850, 250), still(800, 560)]) {
      const goal = refugeFrom(from, VIEW, smoke);
      expect(smoke(goal)).toBe(0);
      expect(hiddenFall(goal, VIEW, smoke)).toBe(0);
    }
  });

  it('prend la sortie la plus proche, ou continue droit devant s’il est lancé', () => {
    const smoke = ball(800, 400, 220);
    expect(refugeFrom(still(700, 400), VIEW, smoke).x).toBeLessThan(580);
    expect(refugeFrom({ x: 780, y: 400, vx: 340, vy: 0 }, VIEW, smoke).x).toBeGreaterThan(1020);
  });

  it('ne sort pas par le bas : il lui faut de la hauteur pour tomber', () => {
    expect(refugeFrom(still(860, 500), VIEW, ball(800, 400, 220)).y).toBeLessThan(560);
  });

  it('reste dans la fenêtre, même sans issue', () => {
    for (const smoke of [ball(60, 400, 300), () => 1]) {
      const goal = refugeFrom(still(80, 400), VIEW, smoke);
      expect(goal.x).toBeGreaterThanOrEqual(70);
      expect(goal.x).toBeLessThanOrEqual(VIEW.width - 70);
      expect(goal.y).toBeLessThanOrEqual(VIEW.height - 70);
    }
  });
});

describe('humain, respirer plus loin', () => {
  const ground = { left: 60, right: 1540 };
  const cloud = (from: number, to: number) => (x: number) => (x > from && x < to ? 1 : 0);
  it('sort du côté le plus proche, et s’en écarte', () => {
    const left = clearSpot(700, ground, cloud(600, 1100));
    expect(left).toBeLessThanOrEqual(500);
    expect(left).toBeGreaterThan(380);
    expect(clearSpot(1000, ground, cloud(600, 1100))).toBeGreaterThan(1150);
  });
  it('coincé, il va là où la fumée est la plus fine', () => {
    expect(clearSpot(700, ground, (x) => 1 - x / 3000)).toBe(ground.right);
  });
});
