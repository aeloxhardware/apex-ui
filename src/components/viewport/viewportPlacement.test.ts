import * as BABYLON from 'babylonjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mirrorModel } from './viewportPlacement';

let engine: BABYLON.NullEngine;
let scene: BABYLON.Scene;
beforeEach(() => {
  engine = new BABYLON.NullEngine();
  scene = new BABYLON.Scene(engine);
});
afterEach(() => engine.dispose());

/** Sommets dans la scène. */
const worldPoints = (mesh: BABYLON.Mesh) => {
  const positions = mesh.getVerticesData(BABYLON.VertexBuffer.PositionKind) ?? [];
  const world = mesh.computeWorldMatrix(true);
  return Array.from({ length: positions.length / 3 }, (_, i) =>
    BABYLON.Vector3.TransformCoordinates(BABYLON.Vector3.FromArray(positions, 3 * i), world),
  );
};

/** Un tétraèdre sans symétrie, tourné, étiré et déplacé. */
function model() {
  const mesh = new BABYLON.Mesh('m', scene);
  const data = new BABYLON.VertexData();
  data.positions = [0, 0, 0, 10, 0, 0, 0, 4, 0, 1, 2, 7];
  data.indices = [0, 1, 2, 0, 3, 1, 1, 3, 2, 0, 2, 3];
  data.applyToMesh(mesh);
  mesh.position.set(5, 60, -3);
  mesh.rotation.set(0.4, 1.1, -0.3);
  mesh.scaling.set(2, 0.5, 1.5);
  return mesh;
}

describe('symétrie', () => {
  for (const [axis, scene] of [
    ['x', 'x'],
    ['y', 'z'],
    ['z', 'y'],
  ] as const) {
    it(`selon ${axis} : chaque point est reflété, la boîte ne bouge pas`, () => {
      const mesh = model();
      const box = mesh.getHierarchyBoundingVectors(true);
      const before = worldPoints(mesh);
      mirrorModel(mesh, axis);
      const mirror = box.min[scene] + box.max[scene];
      worldPoints(mesh).forEach((point, i) => {
        const wanted = before[i]?.clone() ?? BABYLON.Vector3.Zero();
        wanted[scene] = mirror - wanted[scene];
        expect(BABYLON.Vector3.Distance(point, wanted)).toBeLessThan(1e-3);
      });
    });
  }

  it('deux fois de suite rend le modèle d’origine', () => {
    const mesh = model();
    const before = worldPoints(mesh);
    mirrorModel(mesh, 'y');
    mirrorModel(mesh, 'y');
    worldPoints(mesh).forEach((point, i) => expect(BABYLON.Vector3.Distance(point, before[i] ?? point.negate())).toBeLessThan(1e-3));
  });
});
