// Cadrage de la Prévisualisation sur le tracé du G-code (demande de l'utilisateur, 2027-01-02) : à l'ouverture d'un
// fichier et à l'entrée dans l'espace, la caméra vise le centre du dépôt et se place pour le voir en entier, sans changer
// l'angle de vue.
import * as BABYLON from 'babylonjs';
import { tipsBox } from '@/utils/gcodeFraming';
import { sliceZoomFraming } from '@/utils/sliceZoomFraming';
import type { GCodeLayer } from '../gcodeLayer';
import type { ViewportState } from './viewportState';

function depositBox(layer: GCodeLayer) {
  const moves = layer.getParsed()?.moves;
  if (!moves) return null;
  const plate = layer.getPlateWorldMatrix();
  const local = new BABYLON.Vector3();
  const world = new BABYLON.Vector3();
  return tipsBox(
    moves.length,
    (k) => moves[k]?.extruding === true,
    (k) => {
      BABYLON.Vector3.TransformCoordinatesToRef(layer.getMoveTip(k, local), plate, world);
      return [world.x, world.y, world.z];
    },
  );
}

export function frameGCode(st: ViewportState, layer: GCodeLayer): void {
  const { camera, engine, scene } = st;
  const box = depositBox(layer);
  if (!camera || !box) return;
  const { center, radius } = sliceZoomFraming(box, camera.fov, engine.getAspectRatio(camera), {
    lower: camera.lowerRadiusLimit ?? 0,
    upper: camera.upperRadiusLimit ?? Number.POSITIVE_INFINITY,
  });
  st.resetLensShift();
  st.pendingZoomLog = st.pendingZoomMm = 0;
  scene.stopAnimation(camera);
  camera.setTarget(new BABYLON.Vector3(...center), false, false, true);
  camera.radius = radius;
}
