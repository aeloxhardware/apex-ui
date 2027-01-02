// Centrer, poser sur la plaque, aligner, distribuer et retourner la sélection (menu contextuel, comme dans Orca Slicer). Chaque
// commande passe par l'historique : un seul Ctrl+Z l'annule. Les modèles verrouillés ne bougent pas.
import * as BABYLON from 'babylonjs';
import { onApex } from '@/events/apexEvents';
import { alignOffsets, distributeOffsets, type PlacementCommand, type PlateAxis, type Span } from '@/utils/alignBoxes';
import { activeOrigin } from './plateModels';
import { commitTransforms } from './viewportHistory';
import { finishMove } from './viewportLayOnFace';
import type { ViewportState } from './viewportState';

/** Axes de la machine dans la scène : Y de la plaque = z, hauteur = y. */
const SCENE_AXIS = { x: 'x', y: 'z', z: 'y' } as const;

const boxOf = (model: BABYLON.AbstractMesh) => {
  model.computeWorldMatrix(true);
  return model.getHierarchyBoundingVectors(true);
};

const spanOf = (model: BABYLON.AbstractMesh, axis: PlateAxis): Span => {
  const { min, max } = boxOf(model);
  return { min: min[SCENE_AXIS[axis]], max: max[SCENE_AXIS[axis]] };
};

function shift(models: BABYLON.AbstractMesh[], axis: PlateAxis, offsets: readonly number[]) {
  models.forEach((model, i) => {
    model.position[SCENE_AXIS[axis]] += offsets[i] ?? 0;
    model.computeWorldMatrix(true);
  });
}

/** La sélection garde sa disposition : c'est son ensemble qui vient au centre de la plaque active. */
function centre(models: BABYLON.AbstractMesh[]) {
  const origin = activeOrigin();
  for (const axis of ['x', 'y'] as const) {
    const spans = models.map((model) => spanOf(model, axis));
    const middle = (Math.min(...spans.map((s) => s.min)) + Math.max(...spans.map((s) => s.max))) / 2;
    const offset = (axis === 'x' ? origin.x : origin.z) - middle;
    shift(
      models,
      axis,
      models.map(() => offset),
    );
  }
}

const drop = (st: ViewportState, models: BABYLON.AbstractMesh[]) =>
  shift(
    models,
    'z',
    models.map((model) => st.PLATE_SURFACE_Y - spanOf(model, 'z').min),
  );

/**
 * Retourne le modèle dans sa boîte. Son échelle devient négative sur son axe X local ; la rotation absorbe le reste, pour que
 * le résultat soit bien le reflet selon l'axe de la machine, même quand le modèle est tourné.
 */
export function mirrorModel(model: BABYLON.AbstractMesh, axis: PlateAxis) {
  const before = boxOf(model);
  const turned = model.rotationQuaternion ?? BABYLON.Quaternion.FromEulerVector(model.rotation);
  const rotation = new BABYLON.Matrix();
  turned.toRotationMatrix(rotation);
  const sceneAxis = SCENE_AXIS[axis];
  const flip = BABYLON.Matrix.Scaling(sceneAxis === 'x' ? -1 : 1, sceneAxis === 'y' ? -1 : 1, sceneAxis === 'z' ? -1 : 1);
  const mirrored = BABYLON.Matrix.Scaling(-1, 1, 1).multiply(rotation).multiply(flip);
  model.rotationQuaternion = BABYLON.Quaternion.FromRotationMatrix(mirrored);
  model.rotation.set(0, 0, 0);
  model.scaling.x *= -1;
  const after = boxOf(model);
  model.position.addInPlace(before.min.subtract(after.min));
  model.computeWorldMatrix(true);
}

function place(st: ViewportState, models: BABYLON.AbstractMesh[], command: PlacementCommand) {
  switch (command.kind) {
    case 'centre':
      return centre(models);
    case 'drop':
      return drop(st, models);
    case 'mirror':
      return models.forEach((model) => mirrorModel(model, command.axis));
    case 'align':
      return shift(
        models,
        command.axis,
        alignOffsets(
          models.map((model) => spanOf(model, command.axis)),
          command.edge,
        ),
      );
    case 'distribute':
      return shift(models, command.axis, distributeOffsets(models.map((model) => spanOf(model, command.axis))));
  }
}

export const setupPlacement = (st: ViewportState) =>
  onApex('apex-place-models', (command) => {
    const models = Array.from(st.selectedMeshesRef.current).filter((m) => st.modelsRef.current.has(m) && m.metadata?.apexLocked !== true);
    if (models.length === 0) return;
    commitTransforms(st);
    place(st, models, command);
    finishMove(st);
  });
