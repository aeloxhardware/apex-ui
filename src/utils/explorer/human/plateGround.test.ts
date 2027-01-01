import { describe, expect, it } from 'vitest';
import { landingOn, plateMap, plateOutline, strollRoom, type PlateView } from './plateGround';

/** Vue par défaut : le fond du plateau est plus étroit et plus haut que l'avant. */
const PLATE: PlateView = {
  corners: [
    { x: 610, y: 715 },
    { x: 1130, y: 715 },
    { x: 1050, y: 365 },
    { x: 665, y: 365 },
  ],
  round: false,
};
const { toScreen, toPlate } = plateMap(PLATE);
const landedAt = (feet: { x: number; y: number }, chest: number) => {
  const spot = landingOn(PLATE, feet, chest);
  return spot && toScreen(spot);
};

describe('plateau comme sol', () => {
  it('va du plateau à l’écran et en revient, coins compris', () => {
    expect(toScreen({ u: 1, v: 1 }).x).toBeCloseTo(1050);
    const { u, v } = toPlate(toScreen({ u: 0.3, v: 0.7 }));
    expect(u).toBeCloseTo(0.3);
    expect(v).toBeCloseTo(0.7);
  });

  it('se pose là où sont ses pieds, au bord s’ils dépassent devant, au milieu s’il est lâché au-dessus', () => {
    expect(landedAt({ x: 850, y: 600 }, 360)?.y).toBeCloseTo(600, 0);
    expect(landedAt({ x: 850, y: 800 }, 560)?.y).toBeGreaterThan(660);
    expect(landedAt({ x: 850, y: 800 }, 560)?.y).toBeLessThan(715);
    expect(landedAt({ x: 850, y: 300 }, 60)?.y).toBeCloseTo(540, 0);
  });

  it('tombe au bas de la fenêtre à côté du plateau, ou plus bas que son bord', () => {
    expect(landingOn(PLATE, { x: 300, y: 600 }, 360)).toBeNull();
    expect(landingOn(PLATE, { x: 850, y: 990 }, 750)).toBeNull();
  });

  it('marche d’un bord à l’autre à sa hauteur, sans en sortir, même rond', () => {
    const [left, right] = strollRoom(PLATE, { x: 850, y: 700 });
    expect(left).toBeGreaterThan(610);
    expect(right).toBeLessThan(1130);
    expect(right - left).toBeGreaterThan(420);
    const [l, r] = strollRoom({ ...PLATE, round: true }, { x: 850, y: 700 });
    expect(r - l).toBeLessThan(right - left);
    expect(plateOutline({ ...PLATE, round: true }).every(({ y }) => y > 364 && y < 716)).toBe(true);
  });
});
