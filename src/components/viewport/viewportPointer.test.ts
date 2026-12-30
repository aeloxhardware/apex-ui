import * as BABYLON from 'babylonjs';
import { describe, expect, it } from 'vitest';
import { SPOOL_MESH_PREFIX } from './spoolMesh';
import { uiPickPredicate } from './viewportPointer';
import type { ViewportState } from './viewportState';

/** Scène minimale : caméra face à un cube au centre, repères exclus du clic réduits à des maillages vides. */
function setup() {
  const engine = new BABYLON.NullEngine();
  const scene = new BABYLON.Scene(engine);
  new BABYLON.ArcRotateCamera('cam', -Math.PI / 2, Math.PI / 2, 100, BABYLON.Vector3.Zero(), scene);
  const marker = (name: string) => new BABYLON.Mesh(name, scene);
  const st = {
    backdrop: marker('backdrop'),
    glassDisc: marker('glassDisc'),
    groundPickPlane: marker('groundPickPlane'),
    modelingGrid: [],
    outline: marker('outline'),
    topOutline: marker('topOutline'),
  } as unknown as ViewportState;
  const model = BABYLON.MeshBuilder.CreateBox('vase.stl', { size: 10 }, scene);
  scene.render();
  const pickCenter = () => scene.pick(engine.getRenderWidth() / 2, engine.getRenderHeight() / 2, uiPickPredicate(st));
  return { engine, model, pickCenter };
}

describe('uiPickPredicate', () => {
  it('laisse cliquer un modèle présent sur le plateau', () => {
    const { engine, model, pickCenter } = setup();
    expect(pickCenter()?.pickedMesh).toBe(model);
    engine.dispose();
  });

  it('ne laisse plus cliquer un modèle supprimé (désactivé, gardé pour Ctrl+Z)', () => {
    const { engine, model, pickCenter } = setup();
    model.setEnabled(false);
    expect(pickCenter()?.hit).toBe(false);
    engine.dispose();
  });

  it('ne prend pas le plateau du thème Fidèle pour un modèle', () => {
    const { engine, model, pickCenter } = setup();
    model.name = 'flatPlate';
    expect(pickCenter()?.hit).toBe(false);
    engine.dispose();
  });

  it('ne prend pas une bobine tombée de l’AMS pour un modèle', () => {
    const { engine, model, pickCenter } = setup();
    model.name = `${SPOOL_MESH_PREFIX}-ams-1`;
    expect(pickCenter()?.hit).toBe(false);
    engine.dispose();
  });

  it('ignore aussi les parties d’un modèle dont le parent est supprimé', () => {
    const { engine, model, pickCenter } = setup();
    const root = new BABYLON.Mesh('assemblage.3mf');
    model.parent = root;
    root.setEnabled(false);
    expect(pickCenter()?.hit).toBe(false);
    engine.dispose();
  });
});
