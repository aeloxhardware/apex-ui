import { expect, it } from 'vitest';
import { simulateBlast } from '@/components/ams/explosion/blastSimulation';
import { thicknessAt } from '@/components/ams/explosion/explosionAir';
import { frameBlast } from '@/components/ams/explosion/explosionTimeline';
import { flightAt, RUSH, stepFlight } from '@/utils/explorer/explorerFlight';
import { refugeFrom } from '@/utils/explorer/smokeRefuge';

const VIEW = { width: 1600, height: 900 };

it('du cœur d’une vraie explosion, il est à l’air libre en moins de deux secondes', () => {
  const at = { x: 800, y: 400, inX: 0, inY: 0 };
  const place = frameBlast(at, VIEW);
  const blast = simulateBlast(place, Math.random);
  const smoke = (p: { x: number; y: number }) => thicknessAt([{ puffs: blast.puffs, at, scale: place.scale, presence: 1 }], p);
  blast.advanceTo(3);
  let flight = flightAt(at);
  expect(smoke(flight)).toBeGreaterThan(0.3);
  let t = 0;
  for (; t < 4 && Math.max(smoke({ ...flight, x: flight.x - 51 }), smoke({ ...flight, x: flight.x + 51 })) >= 0.1; t += 1 / 60) {
    blast.advanceTo(3 + t);
    flight = stepFlight(flight, refugeFrom(flight, VIEW, smoke), RUSH, 1 / 60);
  }
  expect(t).toBeLessThan(2);
});
