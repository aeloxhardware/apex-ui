import { expect, it } from 'vitest';
import { simulateBlast } from './blastSimulation';
import { airFor, thicknessAt } from './explosionAir';

it('ramène la souris et l’Assistant dans le repère de l’explosion, y vers le haut', () => {
  const mouse = { x: 600, y: 300, vx: 50, vy: 100 };
  const { mouse: seen, orb } = airFor({ mouse, orb: { ...mouse, radius: 35 } }, { x: 500, y: 500 }, 500);
  expect(seen).toEqual({ x: 0.2, y: 0.4, vx: 0.1, vy: -0.2, radius: 0.044 });
  expect(orb?.radius).toBeCloseTo(0.07);
  expect(airFor({ mouse: null, orb: null }, { x: 0, y: 0 }, 1)).toEqual({ mouse: null, orb: null });
});

it('dit si un point de la fenêtre est dans la fumée', () => {
  const blast = simulateBlast({ axis: [0, 1], ground: 1, wall: false }, Math.random);
  blast.advanceTo(3);
  const cloud = { puffs: blast.puffs, at: { x: 500, y: 500 }, scale: 500, presence: 1 };
  expect(thicknessAt([cloud], { x: 500, y: 450 })).toBeGreaterThan(0.5);
  expect(thicknessAt([cloud], { x: 1500, y: 450 })).toBeLessThan(0.01);
  expect(thicknessAt([], { x: 500, y: 450 })).toBe(0);
});
