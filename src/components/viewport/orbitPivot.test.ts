import * as BABYLON from 'babylonjs';
import { afterEach, describe, expect, it } from 'vitest';
import { pickOrbitPoint } from './orbitPivot';
import type { ViewportState } from './viewportState';

const engines: BABYLON.Engine[] = [];
afterEach(() => engines.splice(0).forEach((engine) => engine.dispose()));

/** Caméra à la verticale du centre, au-dessus d'un plateau non sélectionnable comme dans la vue réelle. */
function setup() {
  const engine = new BABYLON.NullEngine();
  engines.push(engine);
  const scene = new BABYLON.Scene(engine);
  const camera = new BABYLON.ArcRotateCamera('cam', -Math.PI / 2, 0.01, 100, BABYLON.Vector3.Zero(), scene);
  const plate = BABYLON.MeshBuilder.CreateGround('flatPlate', { width: 200, height: 200 }, scene);
  plate.isPickable = false;
  const st = { engine, scene, camera, gcodePreviewActive: false } as unknown as ViewportState;
  const centre = () => {
    scene.render();
    return pickOrbitPoint(st, engine.getRenderWidth() / 2, engine.getRenderHeight() / 2);
  };
  return { scene, plate, centre };
}

describe('pickOrbitPoint', () => {
  it('prend le plateau quand rien ne le masque', () => {
    expect(setup().centre()?.y).toBeCloseTo(0, 3);
  });

  it('prend le premier endroit touché : le dessus du modèle, avant le plateau', () => {
    const { scene, centre } = setup();
    BABYLON.MeshBuilder.CreateBox('vase.stl', { size: 10 }, scene);
    expect(centre()?.y).toBeCloseTo(5, 3);
  });

  it('ne s’arrête ni sur un modèle supprimé ni sur un bouton du plateau', () => {
    const { scene, centre } = setup();
    BABYLON.MeshBuilder.CreateBox('vase.stl', { size: 10 }, scene).setEnabled(false);
    BABYLON.MeshBuilder.CreateBox('plateActionDelete', { size: 20 }, scene);
    expect(centre()?.y).toBeCloseTo(0, 3);
  });

  it('ne rend rien quand le rayon part dans le vide', () => {
    const { plate, centre } = setup();
    plate.setEnabled(false);
    expect(centre()).toBeNull();
  });
});
