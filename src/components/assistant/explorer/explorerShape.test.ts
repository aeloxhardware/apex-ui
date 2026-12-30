import { describe, expect, it } from 'vitest';
import { gearOut, rotation } from './explorerGl';
import { besideBox } from './explorerPlaces';
import {
  NOZZLE_R,
  NOZZLE_Y,
  ORB_DOTS,
  revolve,
  spherePoints,
  thrusterDonors,
  thrusterDots,
  thrusterProfile,
  WAIST_Y,
} from './explorerShape';

describe('formes de l’Assistant en 3D', () => {
  it('le propulseur descend du sommet arrondi à la tuyère, sans jamais regonfler après la taille', () => {
    const profile = thrusterProfile();
    profile.slice(1).forEach(([, y], i) => expect(y).toBeLessThanOrEqual((profile[i]?.[1] ?? 0) + 1e-9));
    const ogive = profile.filter(([, y]) => y <= WAIST_Y).map(([r]) => r);
    ogive.slice(1).forEach((r, i) => expect(r).toBeLessThanOrEqual(ogive[i] ?? 0));
    expect(profile.at(-1)?.[0]).toBeCloseTo(NOZZLE_R);
    expect(profile.at(-1)?.[1]).toBeCloseTo(NOZZLE_Y);
    expect(Math.max(...profile.map(([r]) => r))).toBeCloseTo(1);
  });
  it('la surface a des normales unitaires tournées vers l’extérieur', () => {
    const { vertices, indices } = revolve(thrusterProfile(), 12);
    expect(Math.max(...indices)).toBeLessThan(vertices.length / 6);
    for (let i = 0; i < vertices.length; i += 6) {
      const [x = 0, , z = 0, nx = 0, ny = 0, nz = 0] = vertices.slice(i, i + 6);
      expect(Math.hypot(nx, ny, nz)).toBeCloseTo(1, 3);
      expect(x * nx + z * nz).toBeGreaterThan(-1e-6);
    }
  });
  it('un propulseur est fait de points bien plus serrés que la sphère, et son dernier cercle est à part', () => {
    const dots = thrusterDots();
    const at = (i: number, k: number) => dots[i * 7 + k] ?? 0;
    const count = dots.length / 7;
    const last = Array.from({ length: count }, (_, i) => i).filter((i) => at(i, 6) === 1);
    expect(last.length).toBeGreaterThan(8);
    last.forEach((i) => expect(Math.hypot(at(i, 0), at(i, 2))).toBeCloseTo(NOZZLE_R));
    const lowest = Math.min(...Array.from({ length: count }, (_, i) => at(i, 1)));
    last.forEach((i) => expect(at(i, 1)).toBeCloseTo(lowest));
    // Écart en rayons de sphère : 0,17 x 0,3 contre environ 0,19 entre deux points de la sphère.
    expect(0.17 * 0.3).toBeLessThan(0.5 * Math.sqrt((4 * Math.PI) / ORB_DOTS));
    expect(count).toBeLessThan(1500);
  });
  it('chaque point d’un propulseur sort d’un point de la sphère, de son côté, le sommet d’abord', () => {
    const dots = thrusterDots();
    const sphere = spherePoints(ORB_DOTS);
    const key = (p: ArrayLike<number>, i: number) => [p[i], p[i + 1], p[i + 2]].join();
    const known = new Set(Array.from({ length: ORB_DOTS }, (_, i) => key(sphere, 3 * i)));
    for (const side of [-1, 1]) {
      const spin = 2;
      const donors = thrusterDonors(dots, sphere, side, spin);
      expect(donors.length / 4).toBe(dots.length / 7);
      const used = new Set<string>();
      for (let i = 0; i < donors.length; i += 4) {
        const [x = 0, , z = 0, turn = -1] = donors.subarray(i, i + 4);
        expect(known.has(key(donors, i))).toBe(true);
        expect((Math.cos(spin) * x + Math.sin(spin) * z) * side).toBeGreaterThan(0.2);
        expect(turn).toBeGreaterThanOrEqual(0);
        expect(turn).toBeLessThanOrEqual(1);
        used.add(key(donors, i));
      }
      expect(used.size).toBeGreaterThan(100);
      // Le premier point du profil est le sommet, les derniers la tuyère.
      expect(donors[3]).toBeLessThan(donors.at(-1) ?? 0);
    }
  });
  it('les points sont sur la sphère', () => {
    const p = spherePoints(50);
    for (let i = 0; i < p.length; i += 3) expect(Math.hypot(p[i] ?? 0, p[i + 1] ?? 0, p[i + 2] ?? 0)).toBeCloseTo(1, 5);
  });
  it('les propulseurs partent de zéro et finissent en place', () => {
    expect(gearOut(0)).toBe(0);
    expect(gearOut(1)).toBe(1);
    expect(gearOut(0.0001)).toBeCloseTo(0, 2);
    expect(gearOut(0.75)).toBeGreaterThan(1);
  });
  it('un roulis positif abaisse la droite', () => {
    const m = rotation(0, 0, -0.3);
    expect(m[1]).toBeLessThan(0); // image de l'axe X : elle descend
  });
  it('se place à côté d’un élément, vers le milieu de la fenêtre', () => {
    const view = { width: 1000, height: 800 };
    expect(besideBox({ x: 0, y: 380, width: 40, height: 40 }, view).x).toBeGreaterThan(100);
    expect(besideBox({ x: 480, y: 0, width: 40, height: 40 }, view).y).toBeGreaterThan(100);
  });
});
