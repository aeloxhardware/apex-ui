import { describe, expect, it } from 'vitest';
import { burstPoint, landingTime, leaveTime, releaseVelocity, takeOverTime, tossAt, TOSS_GRAVITY, type Toss } from './spoolToss';

const VIEW = { width: 1600, height: 900 };
const still = (x: number, y: number): Toss => ({ x, y, vx: 0, vy: 0 });
/** Plateau à l'écran : un rectangle suffit, la forme réelle vient de la vue 3D. */
const onPlate = ({ x, y }: { x: number; y: number }) => x > 600 && x < 1200 && y > 400 && y < 700;

describe('releaseVelocity', () => {
  it('mesure l’élan des dernières millisecondes', () => {
    const samples = [0, 20, 40, 60, 80].map((t) => ({ x: t, y: -2 * t, t }));
    expect(releaseVelocity(samples, 80).vx).toBeCloseTo(1000);
    expect(releaseVelocity(samples, 80).vy).toBeCloseTo(-2000);
  });
  it('ne lance rien quand le pointeur s’est arrêté avant le lâcher', () => {
    const samples = [0, 20, 40].map((t) => ({ x: t * 5, y: 0, t }));
    expect(releaseVelocity(samples, 400)).toEqual({ vx: 0, vy: 0 });
    expect(releaseVelocity([], 10)).toEqual({ vx: 0, vy: 0 });
  });
  it('plafonne la vitesse sans changer la direction', () => {
    const { vx, vy } = releaseVelocity(
      [
        { x: 0, y: 0, t: 0 },
        { x: 3000, y: 4000, t: 50 },
      ],
      50,
    );
    expect(Math.hypot(vx, vy)).toBeCloseTo(3600);
    expect(vy / vx).toBeCloseTo(4 / 3);
  });
});

describe('leaveTime', () => {
  it('lâchée sans élan, la bobine sort par le bas, à la verticale', () => {
    const toss = still(300, 200);
    const out = tossAt(toss, leaveTime(toss, VIEW));
    expect(out.x).toBe(300);
    expect(out.y).toBeCloseTo(900);
  });
  it('lancée sur le côté, elle sort par ce côté', () => {
    const left = { x: 300, y: 200, vx: -3000, vy: 0 };
    const right = { x: 1300, y: 200, vx: 3000, vy: 0 };
    expect(tossAt(left, leaveTime(left, VIEW)).x).toBeCloseTo(0);
    expect(tossAt(right, leaveTime(right, VIEW)).x).toBeCloseTo(1600);
  });
  it('lancée vers le haut, elle retombe au lieu de sortir', () => {
    const toss = { x: 300, y: 200, vx: 0, vy: -3000 };
    const t = leaveTime(toss, VIEW);
    expect(t).toBeGreaterThan((2 * 3000) / TOSS_GRAVITY);
    expect(tossAt(toss, t).y).toBeCloseTo(900);
  });
  it('déjà dehors : tout de suite', () => {
    expect(leaveTime(still(-20, 100), VIEW)).toBe(0);
  });
});

describe('burstPoint', () => {
  it('ramène l’explosion au bord et la tourne vers l’intérieur', () => {
    expect(burstPoint({ x: 300, y: 950 }, VIEW)).toMatchObject({ x: 300, y: 900, inX: 0, inY: -1 });
    expect(burstPoint({ x: -40, y: 300 }, VIEW)).toMatchObject({ x: 0, inX: 1, inY: 0 });
  });
  it('explose dans toutes les directions en pleine fenêtre', () => {
    expect(burstPoint({ x: 300, y: 300 }, VIEW)).toMatchObject({ inX: 0, inY: 0 });
  });
});

describe('landingTime', () => {
  it('lâchée au-dessus du plateau, elle tombe dessus', () => {
    const toss = still(900, 100);
    const t = landingTime(toss, leaveTime(toss, VIEW), onPlate);
    expect(t).not.toBeNull();
    expect(onPlate(tossAt(toss, t ?? 0))).toBe(true);
  });
  it('lâchée à côté, elle ne l’atteint pas', () => {
    const toss = still(300, 100);
    expect(landingTime(toss, leaveTime(toss, VIEW), onPlate)).toBeNull();
  });
  it('ne se pose pas en montant : elle passe devant le plateau puis retombe plus loin', () => {
    const toss = { x: 500, y: 690, vx: 700, vy: -1500 };
    const top = 1500 / TOSS_GRAVITY;
    expect(onPlate(tossAt(toss, 0.15))).toBe(true);
    expect(landingTime(toss, leaveTime(toss, VIEW), onPlate)).toBeGreaterThan(top);
  });
});

describe('takeOverTime', () => {
  it('attend que la bobine ait quitté les panneaux', () => {
    const toss = { x: 200, y: 300, vx: 2000, vy: -400 };
    const t = takeOverTime(toss, 0.5, (p) => p.x > 420);
    expect(tossAt(toss, t ?? 0).x).toBeGreaterThan(420);
    expect(t).toBeLessThan(0.13);
  });
  it('renonce si elle reste cachée jusqu’à l’impact', () => {
    expect(takeOverTime(still(200, 300), 0.4, () => false)).toBeNull();
  });
});
