// Zoom cinématique au lancement du tranchage : dès que la découpe démarre (`apex-slicing-started`, émis après la
// confirmation quand la fenêtre « Lancer la découpe » s'est ouverte), la caméra vient cadrer les modèles du plateau en
// vue de trois quarts, avec une légère rotation, sur une courbe de Bézier, pour bien voir l'animation des tétraèdres.
import * as BABYLON from 'babylonjs';
import { onApex } from '@/events/apexEvents';
import {
  SLICE_ZOOM_BETA,
  SLICE_ZOOM_BEZIER,
  SLICE_ZOOM_ORBIT,
  SLICE_ZOOM_SECONDS,
  sliceZoomFraming,
  type Box3,
} from '@/utils/sliceZoomFraming';
import type { ViewportState } from './viewportState';

const FPS = 60;

/** Boîte englobante des modèles du plateau (repère scène), null s'il n'y en a pas. */
function platesBox(st: ViewportState): Box3 | null {
  const box: Box3 = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  st.modelsRef.current.forEach((root) => {
    if (root.isDisposed()) return;
    const { min, max } = root.getHierarchyBoundingVectors(true);
    box.min = [Math.min(box.min[0], min.x), Math.min(box.min[1], min.y), Math.min(box.min[2], min.z)];
    box.max = [Math.max(box.max[0], max.x), Math.max(box.max[1], max.y), Math.max(box.max[2], max.z)];
  });
  return Number.isFinite(box.min[0]) ? box : null;
}

function floatKeys(name: string, property: string, from: number, to: number, ease: BABYLON.EasingFunction): BABYLON.Animation {
  const anim = new BABYLON.Animation(
    name,
    property,
    FPS,
    BABYLON.Animation.ANIMATIONTYPE_FLOAT,
    BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT,
  );
  anim.setKeys([
    { frame: 0, value: from },
    { frame: FPS * SLICE_ZOOM_SECONDS, value: to },
  ]);
  anim.setEasingFunction(ease);
  return anim;
}

function zoomOnModels(st: ViewportState): void {
  const { camera, scene, engine } = st;
  const box = platesBox(st);
  if (!camera || !box) return;
  const { center, radius } = sliceZoomFraming(box, camera.fov, engine.getAspectRatio(camera), {
    lower: camera.lowerRadiusLimit ?? 0,
    upper: camera.upperRadiusLimit ?? Number.POSITIVE_INFINITY,
  });
  st.resetLensShift();
  scene.stopAnimation(camera);
  const ease = new BABYLON.BezierCurveEase(...SLICE_ZOOM_BEZIER);
  const target = new BABYLON.Animation(
    'sliceZoomTarget',
    'target',
    FPS,
    BABYLON.Animation.ANIMATIONTYPE_VECTOR3,
    BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT,
  );
  target.setKeys([
    { frame: 0, value: camera.target.clone() },
    { frame: FPS * SLICE_ZOOM_SECONDS, value: new BABYLON.Vector3(...center) },
  ]);
  target.setEasingFunction(ease);
  scene.beginDirectAnimation(
    camera,
    [
      target,
      floatKeys('sliceZoomRadius', 'radius', camera.radius, radius, ease),
      floatKeys('sliceZoomAlpha', 'alpha', camera.alpha, camera.alpha + SLICE_ZOOM_ORBIT, ease),
      floatKeys('sliceZoomBeta', 'beta', camera.beta, SLICE_ZOOM_BETA, ease),
    ],
    0,
    FPS * SLICE_ZOOM_SECONDS,
    false,
  );
}

export function setupViewportSliceZoom(st: ViewportState) {
  const off = onApex('apex-slicing-started', () => zoomOnModels(st));
  Object.assign(st, { offSliceZoom: off });
}
