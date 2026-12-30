import * as BABYLON from 'babylonjs';
import { describe, expect, it } from 'vitest';
import { focusZoomOn, surfaceRadiusFloor, ZOOM_SURFACE_MIN_MM } from './zoomFocus';

function makeCamera() {
  const scene = new BABYLON.Scene(new BABYLON.NullEngine());
  const camera = new BABYLON.ArcRotateCamera('cam', -Math.PI / 2, Math.PI / 3, 20, BABYLON.Vector3.Zero(), scene);
  camera.getViewMatrix(true);
  return camera;
}

describe('focusZoomOn', () => {
  it('reporte la visée à la profondeur de la surface sans déplacer la caméra', () => {
    const camera = makeCamera();
    const position = camera.position.clone();
    const forward = camera.target.subtract(position).normalize();
    // Surface 200 mm devant la caméra, bien au-delà de la visée (20 mm) : c'était la butée.
    focusZoomOn(camera, position.add(forward.scale(200)));
    camera.getViewMatrix(true);
    expect(camera.radius).toBeCloseTo(200, 6);
    expect(BABYLON.Vector3.Distance(camera.position, position)).toBeLessThan(1e-6);
  });

  it('ignore un point situé derrière la caméra', () => {
    const camera = makeCamera();
    const behind = camera.position.scale(2);
    focusZoomOn(camera, behind);
    expect(camera.radius).toBe(20);
  });
});

describe('surfaceRadiusFloor', () => {
  it('arrête le zoom juste devant la surface, sans repousser une caméra déjà plus proche', () => {
    expect(surfaceRadiusFloor(100, 0)).toBe(ZOOM_SURFACE_MIN_MM);
    expect(surfaceRadiusFloor(0.5, 0)).toBe(0.5);
  });
});
