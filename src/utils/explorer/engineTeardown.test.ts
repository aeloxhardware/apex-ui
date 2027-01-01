import { expect, it } from 'vitest';
import { createTeardown, PART_COUNT, PART_NAMES, TEARDOWN_S, type Teardown } from './engineTeardown';

const DT = 1 / 60;
function film(hurriedFrom = Infinity) {
  const teardown = createTeardown();
  teardown.start();
  const seen: Teardown[] = [];
  for (let t = 0; t < 2 * TEARDOWN_S; t += DT) {
    teardown.step(DT, t > hurriedFrom);
    const now = teardown.at();
    if (!now) break;
    seen.push(now);
  }
  return seen;
}

it('le réacteur s’éloigne, grossit et s’ouvre, puis tout a repris sa place à la fin', () => {
  const seen = film();
  expect(seen.length * DT).toBeCloseTo(TEARDOWN_S, 1);
  expect(Math.max(...seen.map(({ size }) => size))).toBeCloseTo(0.85);
  expect(Math.max(...seen.map(({ parts }) => parts[0] ?? 0))).toBeGreaterThan(3);
  const last = seen.at(-1);
  expect(last).toMatchObject({ size: expect.closeTo(0.3), away: expect.closeTo(0), tilt: expect.closeTo(0) });
  for (let i = 0; i < PART_COUNT; i++) {
    expect(last?.parts[3 * i]).toBeCloseTo(0);
    expect(last?.parts[3 * i + 1]).toBeCloseTo(0);
  }
});

it('les capots s’ouvrent avant que les pièces sortent, et se referment après leur retour', () => {
  const [cowl, fan] = [3 * PART_NAMES.indexOf('rightCowl') + 1, 3 * PART_NAMES.indexOf('fan')];
  for (const { parts } of film()) if ((parts[fan] ?? 0) > 0.3) expect(parts[cowl]).toBeGreaterThan(1);
});

it('interrompu, il se remonte plus vite', () => {
  expect(film(1).length).toBeLessThan(film().length * 0.6);
});
