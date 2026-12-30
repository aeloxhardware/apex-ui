import * as BABYLON from 'babylonjs';
import { describe, expect, it } from 'vitest';
import { advanceBody, isStill, turnBody, type PlateTop, type SpoolBody, type SpoolWorld } from './spoolBody';

const { Vector3, Quaternion } = BABYLON;
const PLATE: PlateTop = { x: 0, y: 65, z: 0, halfW: 125, halfD: 125, round: false };
const DT = 1 / 60;

/** Bobine de 40 mm au-dessus du plateau, axe horizontal, `scale` fois plus grande que nature. */
function drop(over: Partial<SpoolBody> = {}, scale = 1): SpoolBody {
  return {
    position: new Vector3(0, 65 + 90 * scale, 0),
    velocity: Vector3.Zero(),
    spin: Vector3.Zero(),
    turn: Quaternion.Identity(),
    radius: 20 * scale,
    half: 11 * scale,
    ...over,
  };
}

const world = (over: Partial<SpoolWorld> = {}): SpoolWorld => ({ gravity: 1100, tops: [PLATE], boxes: [], ...over });

/** Avance jusqu'à l'immobilité (0,3 s de suite) ; rend la durée, ou `null` si elle bouge encore après `limit` secondes. */
function settle(body: SpoolBody, w: SpoolWorld, limit = 8, onStep: () => void = () => undefined): number | null {
  let quiet = 0;
  for (let t = 0; t < limit; t += DT) {
    const held = advanceBody(body, w, DT);
    onStep();
    quiet = held && isStill(body, w.gravity) ? quiet + DT : 0;
    if (quiet > 0.3) return t;
  }
  return null;
}

/** Point le plus bas du cylindre. */
function lowest(body: SpoolBody): number {
  const axis = Vector3.Right().applyRotationQuaternion(body.turn);
  return body.position.y - body.half * Math.abs(axis.y) - body.radius * Math.sqrt(Math.max(0, 1 - axis.y ** 2));
}

describe('corps de la bobine', () => {
  it('la rotation suit la même règle que la vitesse des points', () => {
    const body = drop({ spin: new Vector3(0.3, -0.7, 0.5) });
    const arm = new Vector3(3, 5, -2);
    const before = arm.applyRotationQuaternion(body.turn);
    turnBody(body, 1e-4);
    const moved = arm.applyRotationQuaternion(body.turn).subtract(before).scale(1e4);
    expect(Vector3.Distance(moved, Vector3.Cross(body.spin, before))).toBeLessThan(0.02);
  });

  const throws: [string, Partial<SpoolBody>][] = [
    ['lâchée sans élan', {}],
    ['lancée sur le côté', { velocity: new Vector3(150, 50, 40), spin: new Vector3(0, 0, -4) }],
    ['lancée en vrille', { velocity: new Vector3(-60, -200, 80), spin: new Vector3(6, 3, 9) }],
    ['tombée de biais', { turn: Quaternion.FromEulerAngles(0.4, 0.8, 1) }],
    ['tombée à plat', { turn: Quaternion.FromEulerAngles(0, 0, Math.PI / 2) }],
  ];
  it.each(throws)('%s : rebondit, s’immobilise et ne traverse pas le plateau', (_, over) => {
    const body = drop(over);
    let deepest = 0;
    const time = settle(body, world(), 8, () => (deepest = Math.min(deepest, lowest(body) - PLATE.y)));
    expect(time).not.toBeNull();
    expect(time).toBeLessThan(5);
    expect(deepest).toBeGreaterThan(-0.2 * body.radius);
    expect(Math.abs(lowest(body) - PLATE.y)).toBeLessThan(0.05 * body.radius);
  });

  it('rebondit au moins une fois', () => {
    const body = drop();
    let bounced = false;
    settle(body, world(), 8, () => (bounced ||= body.velocity.y > 60));
    expect(bounced).toBe(true);
  });

  it('a la même allure à toute échelle', () => {
    const small = drop({ velocity: new Vector3(90, 0, 30), spin: new Vector3(1, 2, -3) });
    const big = drop({ velocity: new Vector3(900, 0, 300), spin: new Vector3(1, 2, -3) }, 10);
    for (let i = 0; i < 60; i++) {
      advanceBody(small, world(), DT);
      advanceBody(big, world({ gravity: 11000, tops: [{ ...PLATE, halfW: 1250, halfD: 1250 }] }), DT);
    }
    expect((big.position.y - PLATE.y) / 10).toBeCloseTo(small.position.y - PLATE.y, 1);
    expect(big.position.x / 10).toBeCloseTo(small.position.x, 1);
  });

  it('roule hors du plateau et tombe', () => {
    const body = drop({ position: new Vector3(90, 86, 0), velocity: new Vector3(0, 0, 900) });
    for (let i = 0; i < 120; i++) advanceBody(body, world(), DT);
    expect(body.position.y).toBeLessThan(PLATE.y - 4 * body.radius);
  });

  it('ne retient rien au bord d’un plateau rond', () => {
    const round = { ...PLATE, round: true };
    const body = drop({ position: new Vector3(115, 120, 115) });
    for (let i = 0; i < 60; i++) advanceBody(body, world({ tops: [round] }), DT);
    expect(body.position.y).toBeLessThan(PLATE.y);
  });

  it('se pose sur un modèle, ou s’arrête contre lui', () => {
    const box = { min: new Vector3(-40, 65, -40), max: new Vector3(40, 105, 40) };
    const above = drop({ position: new Vector3(0, 170, 0) });
    expect(settle(above, world({ boxes: [box] }))).not.toBeNull();
    expect(lowest(above)).toBeGreaterThan(105 - 0.1 * above.radius);
    const beside = drop({ position: new Vector3(-100, 87, 0), velocity: new Vector3(300, 0, 0) });
    settle(beside, world({ boxes: [box] }));
    expect(beside.position.x).toBeLessThan(-40);
  });
});

describe('corps de la bobine au bord du plateau', () => {
  it('posée à cheval sur le bord, elle ne s’enfonce pas dans le plateau : elle tient ou elle tombe', () => {
    for (const round of [false, true]) {
      for (const z of [-70, -90, -105, -115, -123, -140]) {
        const plate = { ...PLATE, round };
        const body = drop({ position: new Vector3(4, 65 + 70, z), velocity: new Vector3(20, -200, -30) }, 2.4);
        for (let t = 0; t < 6; t += DT) {
          advanceBody(body, world({ tops: [plate] }), DT);
          const above = Math.hypot(body.position.x, body.position.z) < 120 && Math.abs(body.position.z) < 120;
          // Son centre ne passe sous le plateau qu'une fois sorti de son contour.
          if (above) expect(body.position.y).toBeGreaterThan(65 + 0.8 * Math.min(body.radius, body.half));
        }
      }
    }
  });
});
