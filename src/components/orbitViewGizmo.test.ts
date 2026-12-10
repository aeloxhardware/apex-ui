import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as BABYLON from 'babylonjs';
import { OrbitViewGizmo } from './orbitViewGizmo';
import { emitApex } from '@/events/apexEvents';

// Le bus d'événements et le clavier passent par `window`, absent de l'environnement de test.
beforeAll(() => {
  vi.stubGlobal('window', new EventTarget());
});

/** Croisement des axes, au-dessus de l'origine du monde comme sur le plateau surélevé. */
const CROSSING = new BABYLON.Vector3(0, 65, 0);

/** Gizmo ouvert, vu de biais, sur une scène dont le tampon de rendu vaut 1 / `scaling` fois la taille à l'écran. */
function openGizmo(scaling: number) {
  const engine = new BABYLON.NullEngine();
  // `NullEngine` ignore `setHardwareScalingLevel` : on impose le niveau lu par le gizmo et par les rayons de Babylon.
  vi.spyOn(engine, 'getHardwareScalingLevel').mockReturnValue(scaling);
  const scene = new BABYLON.Scene(engine);
  const camera = new BABYLON.ArcRotateCamera('cam', Math.PI / 4, Math.PI / 3, 300, new BABYLON.Vector3(20, 115, -10), scene);
  const gizmo = new OrbitViewGizmo(scene, camera, () => CROSSING.clone());
  emitApex('apex-orbit-view-mode', { enabled: true });
  scene.render();

  /** Position écran (px CSS, comme `scene.pointerX`) d'un point du monde. */
  const toScreen = (world: BABYLON.Vector3) => {
    const viewport = camera.viewport.toGlobal(engine.getRenderWidth(), engine.getRenderHeight());
    const p = BABYLON.Vector3.Project(world, BABYLON.Matrix.Identity(), scene.getTransformMatrix(), viewport);
    return { x: p.x * scaling, y: p.y * scaling };
  };
  const send = (type: number, at: { x: number; y: number }) => {
    scene.pointerX = at.x;
    scene.pointerY = at.y;
    const event = { button: 0 } as PointerEvent;
    scene.onPointerObservable.notifyObservers(new BABYLON.PointerInfo(type, event, null as unknown as BABYLON.PickingInfo));
  };
  const click = (world: BABYLON.Vector3) => {
    send(BABYLON.PointerEventTypes.POINTERDOWN, toScreen(world));
    scene.render();
  };
  const ringPoint = (index: number, angle: number) => {
    const ring = gizmo['rings'][index];
    if (!ring) throw new Error('anneau absent');
    const radius = ring.root.scaling.x;
    return ring.root.position.add(ring.u.scale(Math.cos(angle) * radius)).add(ring.v.scale(Math.sin(angle) * radius));
  };
  const dispose = () => {
    gizmo.dispose();
    scene.dispose();
    engine.dispose();
  };
  return { gizmo, camera, click, ringPoint, render: () => scene.render(), dispose };
}

describe('gizmo de vue orbitale', () => {
  // 0,8 : Prévisualisation (suréchantillonnage 1,25) ; 1 : Préparation sur un écran à 100 %.
  it.each([1, 0.8, 0.5])('lance l’orbite au clic sur une flèche affichée (échelle de rendu %s)', (scaling) => {
    const view = openGizmo(scaling);
    view.click(view.ringPoint(1, 2));
    expect(view.gizmo['selected']).toBe(1);

    const arrow = view.gizmo['arrows'][1];
    if (!arrow) throw new Error('flèche absente');
    view.click(arrow.mesh.position.clone());
    expect(view.gizmo['orbiting']).toBe(true);
    view.dispose();
  });

  it('un anneau masqué ne capte plus le clic une fois l’axe choisi', () => {
    const view = openGizmo(1);
    view.click(view.ringPoint(1, 2));
    view.click(view.ringPoint(0, 2.5));
    expect(view.gizmo['selected']).not.toBe(0);
    view.dispose();
  });
});

describe("gizmo de vue orbitale : centre de l'orbite", () => {
  it.each([0, 1, 2])("tourne autour de le croisement des axes, qui ne bouge pas à l'écran (axe %s)", (axis) => {
    const view = openGizmo(1);
    const origin = () => BABYLON.Vector3.TransformCoordinates(CROSSING, view.camera.getViewMatrix(true));
    view.click(view.ringPoint(axis, 2));
    const arrow = view.gizmo['arrows'][1];
    if (!arrow) throw new Error('flèche absente');
    vi.spyOn(view.camera.getEngine(), 'getDeltaTime').mockReturnValue(100);
    view.click(arrow.mesh.position.clone());
    const before = origin();
    const alpha = view.camera.alpha;
    const beta = view.camera.beta;
    for (let i = 0; i < 10; i++) view.render();
    expect(Math.abs(view.camera.alpha - alpha) + Math.abs(view.camera.beta - beta)).toBeGreaterThan(0.05);
    expect(BABYLON.Vector3.Distance(origin(), before)).toBeLessThan(1e-3);
    view.dispose();
  });
});
