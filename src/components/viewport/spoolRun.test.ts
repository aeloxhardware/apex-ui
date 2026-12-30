import * as BABYLON from 'babylonjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { onApex } from '@/events/apexEvents';
import { TOSS_GRAVITY, type FlyingSpool } from '@/utils/spoolToss';
import { planApproach, plateUnder, spoolLens } from './spoolApproach';
import type { PlateTop } from './spoolBody';
import { impactVelocity, startRun, type SpoolRun } from './spoolRun';

vi.mock('./spoolSparks', () => ({ burstSparks: () => ({ stop: () => undefined }) }));

const BOX = { left: 0, top: 0, width: 1600, height: 900 };
const TOP: PlateTop = { x: 0, y: 0, z: 0, halfW: 125, halfD: 125, round: false };

/** Plateau de 250 mm vu de face, un peu de haut, comme à l'ouverture d'Apex. */
function lensOf(beta = 0.75) {
  const eye = new BABYLON.Vector3(0, 620 * Math.cos(beta), -620 * Math.sin(beta));
  const view = BABYLON.Matrix.LookAtLH(eye, BABYLON.Vector3.Zero(), BABYLON.Vector3.Up());
  return spoolLens(view, BABYLON.Matrix.PerspectiveFovLH(0.6, BOX.width / BOX.height, 1, 5000), BOX);
}

/** Lâche une bobine et joue la scène à 60 images par seconde ; rend ce que la vue 3D en a dit et où elle a fini. */
function play(toss: Partial<FlyingSpool>, landing: number, top = TOP, beta?: number) {
  const start = performance.now();
  const engine = new BABYLON.NullEngine();
  const mesh = new BABYLON.Mesh('apexSpool-t', new BABYLON.Scene(engine));
  const lens = lensOf(beta);
  const spool: FlyingSpool = {
    id: 't',
    x: 800,
    y: 300,
    vx: 0,
    vy: 0,
    width: 43,
    height: 78,
    color: '#1fa35b',
    finish: null,
    label: 'PLA',
    start,
    ...toss,
  };
  const to = { x: spool.x + spool.vx * landing, y: spool.y + spool.vy * landing + (TOSS_GRAVITY / 2) * landing ** 2 };
  expect(plateUnder(lens, to.x, to.y, [top])).not.toBeNull();
  const approach = planApproach(lens, { from: spool, to, size: spool, top, pxGravity: TOSS_GRAVITY });
  if (!approach) throw new Error('approche impossible');
  const world = () => ({ gravity: approach.gravity, tops: [top], boxes: [] });
  const seenAt = (p: BABYLON.Vector3) => {
    const at = lens.toScreen(p);
    return at && { ...at, shown: at.x > 0 && at.x < BOX.width && at.y > 0 && at.y < BOX.height };
  };
  const gone: { at: number; fell: boolean }[] = [];
  const off = onApex('apex-spool-gone', ({ fell }) => gone.push({ at: performance.now() - start, fell: fell !== null }));
  const run: SpoolRun = startRun({ spool, mesh, lens, approach, takeOver: 0, landing, world, seenAt });
  while (gone.length === 0 && performance.now() - start < 20000) {
    vi.advanceTimersByTime(1000 / 60);
    run.stage = run.stage(1 / 60) ?? run.stage;
  }
  off();
  engine.dispose();
  return { gone: gone[0], position: run.body.position, radius: approach.radius };
}

describe('bobine dans la vue 3D', () => {
  beforeEach(() => {
    vi.stubGlobal('window', new EventTarget());
    vi.useFakeTimers({ now: 0, toFake: ['performance', 'setTimeout'] });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('lâchée sans élan, elle reste sur le plateau, même au fond, puis disparaît après 3 s d’immobilité', () => {
    for (const y of [260, 300, 380]) {
      const { gone, position } = play({ y }, 0.3);
      expect(gone?.fell).toBe(false);
      expect(gone?.at).toBeGreaterThan(3500);
      expect(gone?.at).toBeLessThan(7000);
      expect(Math.abs(position.x)).toBeLessThan(TOP.halfW);
      expect(Math.abs(position.z)).toBeLessThan(TOP.halfD);
    }
  });

  it('même chose en vue presque de dessus', () => {
    expect(play({ y: 300 }, 0.3, TOP, 0.05).gone?.fell).toBe(false);
  });

  it('lancée fort de côté, elle quitte le plateau et tombe', () => {
    expect(play({ x: 500, vx: 1500, vy: -200 }, 0.3).gone?.fell).toBe(true);
  });

  it('à l’impact, garde l’élan de côté et amortit celui qui vient vers la caméra', () => {
    const v = impactVelocity(new BABYLON.Vector3(300, -500, -400), lensOf().facing);
    expect(v.x).toBeCloseTo(300);
    expect(v.y).toBeCloseTo(-500);
    expect(v.z).toBeCloseTo(-100);
  });
});
