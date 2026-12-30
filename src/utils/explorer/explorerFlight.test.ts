import { describe, expect, it } from 'vitest';
import { attitude, flightAt, glide, homingSeconds, insideView, isThere, stepFlight, STROLL, wheelSpeed } from './explorerFlight';

const goal = { x: 900, y: 300 };

describe('vol de l’Assistant', () => {
  it('atteint son but sans le dépasser et s’y arrête', () => {
    let f = flightAt({ x: 100, y: 500 });
    let [t, far] = [0, 0];
    for (; t < 8 && !isThere(f, goal); t += 1 / 60) {
      f = stepFlight(f, goal, STROLL, 1 / 60);
      far = Math.max(far, f.x);
      expect(Math.hypot(f.vx, f.vy)).toBeLessThan(STROLL.cruise * 1.08);
    }
    expect(t).toBeLessThan(6);
    expect(far).toBeLessThan(goal.x + 8);
  });
  it('va au même endroit quel que soit le rythme des images', () => {
    const run = (dt: number) => {
      let f = flightAt({ x: 0, y: 0 });
      for (let t = 0; t < 1 - 1e-6; t += dt) f = stepFlight(f, goal, STROLL, dt);
      return f.x;
    };
    expect(Math.abs(run(0.1) - run(1 / 60))).toBeLessThan(3);
  });
  it('accélère progressivement : ni la vitesse ni la poussée ne sautent', () => {
    let f = flightAt({ x: 0, y: 0 });
    let peak = 0;
    for (let t = 0; t < 4; t += 1 / 60) {
      const next = stepFlight(f, goal, STROLL, 1 / 60);
      expect(Math.hypot(next.ax - f.ax, next.ay - f.ay)).toBeLessThan(32);
      peak = Math.max(peak, Math.hypot(next.ax, next.ay));
      f = next;
      if (t < 0.05) expect(Math.hypot(f.ax, f.ay)).toBeLessThan(110);
    }
    expect(peak).toBeGreaterThan(200);
  });
  it('fait tourner le dernier cercle des propulseurs quand il accélère, pas en croisière', () => {
    expect(wheelSpeed({ ...flightAt(goal), vx: 340 })).toBe(0);
    expect(wheelSpeed({ ...flightAt(goal), ax: 300 })).toBeGreaterThan(wheelSpeed({ ...flightAt(goal), ax: 100 }));
  });
  it('s’incline vers où il part, et pousse davantage du côté opposé', () => {
    const { roll, thrust } = attitude({ x: 0, y: 0, vx: 100, vy: 0, ax: 300, ay: 0 });
    expect(roll).toBeGreaterThan(0.2);
    expect(thrust[0]).toBeGreaterThan(thrust[1]);
    const still = attitude(flightAt(goal));
    expect(still.roll).toBe(0);
    expect(still.thrust[0]).toBe(still.thrust[1]);
  });
  it('rentre d’un seul mouvement : ni saut au départ, ni choc à l’arrivée', () => {
    const start = { x: 1200, y: 200, vx: 150, vy: -60, ax: 80, ay: 40 };
    const home = { x: 400, y: 820 };
    const seconds = homingSeconds(Math.hypot(800, 620));
    expect(glide(start, home, seconds, 0)).toEqual(start);
    let f = start;
    for (let t = 1 / 60; t <= seconds; t += 1 / 60) {
      const next = glide(start, home, seconds, t);
      expect(Math.hypot(next.vx - f.vx, next.vy - f.vy)).toBeLessThan(12);
      expect(Math.hypot(next.x - f.x - next.vx / 60, next.y - f.y - next.vy / 60)).toBeLessThan(0.2);
      f = next;
    }
    const end = glide(start, home, seconds, seconds + 1);
    expect(Math.hypot(end.x - home.x, end.y - home.y)).toBeLessThan(1e-6);
    expect(Math.hypot(end.vx, end.vy, end.ax, end.ay)).toBeLessThan(1e-6);
  });
  it('reste entier dans la fenêtre', () => {
    expect(insideView({ x: -50, y: 9999 }, { width: 800, height: 600 })).toEqual({ x: 70, y: 530 });
  });
});
