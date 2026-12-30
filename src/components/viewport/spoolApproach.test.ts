import * as BABYLON from 'babylonjs';
import { describe, expect, it } from 'vitest';
import { planApproach, plateUnder, spoolLens, type SpoolLens } from './spoolApproach';
import type { PlateTop } from './spoolBody';

const { Vector3, Matrix } = BABYLON;
const BOX = { left: 320, top: 90, width: 1200, height: 800 };
const TOP: PlateTop = { x: 0, y: 65, z: 0, halfW: 125, halfD: 125, round: false };

/** Caméra qui vise le centre du plateau sous l'angle `beta` (0 = vue de dessus), à `distance` mm. */
function look(beta: number, distance: number, ortho = false, shift = { x: 0, y: 0 }): SpoolLens {
  const eye = new Vector3(0, 65 + distance * Math.cos(beta), -distance * Math.sin(beta));
  const view = Matrix.LookAtLH(eye, new Vector3(0, 65, 0), beta === 0 ? Vector3.Forward() : Vector3.Up());
  const half = distance * Math.tan(0.4);
  const projection = ortho
    ? Matrix.OrthoOffCenterLH(-half * 1.5, half * 1.5, -half, half, -10000, 10000)
    : Matrix.PerspectiveFovLH(0.8, 1.5, 1, 10000);
  // Même décalage d'image que la vue 3D (viewportScene.ts).
  const m = Array.from(projection.m);
  for (let row = 0; row < 4; row++) {
    m[row * 4] = (m[row * 4] ?? 0) + shift.x * (m[row * 4 + 3] ?? 0);
    m[row * 4 + 1] = (m[row * 4 + 1] ?? 0) + shift.y * (m[row * 4 + 3] ?? 0);
  }
  return spoolLens(view, Matrix.FromArray(m), BOX);
}

const VIEWS: [string, SpoolLens][] = [
  ['perspective', look(0.7, 500)],
  ['de près', look(0.7, 120)],
  ['de loin', look(1.1, 3000)],
  ['vue de dessus', look(0, 500)],
  ['orthographique', look(0.7, 500, true)],
  ['image décalée', look(0.7, 500, false, { x: 0.3, y: -0.2 })],
  ['orthographique décalée', look(0.7, 500, true, { x: -0.25, y: 0.15 })],
];

describe.each(VIEWS)('vue %s', (_, lens) => {
  const center = lens.toScreen(new Vector3(0, 65, 0)) ?? { x: 0, y: 0 };

  it('passe de l’écran à la scène et retour sans écart', () => {
    const p = lens.toWorld(700, 400, 80);
    expect(lens.toScreen(p)?.x).toBeCloseTo(700, 1);
    expect(lens.toScreen(p)?.y).toBeCloseTo(400, 1);
    expect(lens.depthOf(p)).toBeCloseTo(80, 1);
  });

  it('trouve le plateau sous son centre', () => {
    expect(plateUnder(lens, center.x, center.y, [TOP])).toBe(TOP);
  });

  it('part au-dessus du plateau et arrive posée au point visé', () => {
    const from = { x: center.x - 10, y: center.y - 60 };
    const plan = planApproach(lens, { from, to: center, size: { width: 43, height: 78 }, top: TOP, pxGravity: 2600 });
    if (!plan) throw new Error('approche impossible');
    const start = plan.place(from.x, from.y, 0);
    const end = plan.place(center.x, center.y, 1);
    expect(lens.toScreen(start)?.x).toBeCloseTo(from.x, 1);
    expect(lens.toScreen(start)?.y).toBeCloseTo(from.y, 1);
    expect(start.y - 65).toBeGreaterThan(plan.radius);
    expect(end.y - 65).toBeGreaterThan(0.8 * plan.radius);
    expect(end.y - 65).toBeLessThan(2.6 * plan.radius * plan.startScale);
    // Au départ, exactement la taille de la bobine 2D.
    const shown = (2 * plan.radius * plan.startScale) / lens.mmPerPx(lens.depthOf(start));
    expect(shown).toBeCloseTo(78, 1);
  });
});

describe('spoolApproach', () => {
  it('oriente l’objet face à la caméra', () => {
    const { facing } = look(0.7, 500);
    const right = Vector3.Right().applyRotationQuaternion(facing);
    const up = Vector3.Up().applyRotationQuaternion(facing);
    expect(Vector3.Distance(right, Vector3.Right())).toBeLessThan(1e-4);
    expect(up.y).toBeCloseTo(Math.sin(0.7), 3);
    expect(up.z).toBeCloseTo(Math.cos(0.7), 3);
  });
  it('ne trouve pas de plateau à côté, ni vu de dessous', () => {
    const lens = look(0.7, 500);
    expect(plateUnder(lens, BOX.left + 5, BOX.top + 795, [TOP])).toBeNull();
    const below = look(Math.PI - 0.7, 500);
    expect(plateUnder(below, 920, 490, [TOP])).toBeNull();
  });
  it('plafonne la taille quand le plateau est minuscule à l’écran', () => {
    const lens = look(0.7, 6000);
    const at = lens.toScreen(new Vector3(0, 65, 0)) ?? { x: 0, y: 0 };
    const plan = planApproach(lens, { from: at, to: at, size: { width: 43, height: 78 }, top: TOP, pxGravity: 2600 });
    expect(plan?.radius).toBeCloseTo(0.45 * 125);
    expect(plan?.startScale).toBeGreaterThan(1.5);
  });
});
