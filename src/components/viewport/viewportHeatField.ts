// Aperçu de l'étape « field » (Element Ardor) : la chaleur part du contact avec le plateau et gagne le modèle dans
// l'ordre d'impression, des flèches coulant sur sa surface dans le sens de la diffusion (heatFieldShaders.ts). Le moteur
// publie un échantillon du champ (core/preview.py → `apex-slice-field-preview`). Les modèles sont remplacés, le temps de
// l'aperçu, par une copie de leur surface (positions en scène) portant ce shader : aucune géométrie de flèche. L'aperçu
// prend la suite de l'animation des tétraèdres une fois son premier cycle joué (TET_FIRST_CYCLE_MS). Fin du tranchage
// (`apex-slice-tet-preview` null) : tout disparaît, les modèles reviennent.
import * as BABYLON from 'babylonjs';
import { onApex } from '@/events/apexEvents';
import { heatSurface } from '@/utils/heatArrows';
import { HeatFieldIndex, heatStartScene } from '@/utils/heatFieldSurface';
import { HEAT_FIELD_ATTRIBUTES, HEAT_FIELD_FRAGMENT, HEAT_FIELD_UNIFORMS, HEAT_FIELD_VERTEX } from './heatFieldShaders';
import { plateBottom } from './viewportTetPreview';
import { activeOrigin, activePlateModels } from './plateModels';
import type { ViewportState } from './viewportState';

const NAME = 'apexHeatField';
/** Premier cycle de l'animation des tétraèdres (assemblage, arêtes, coupe le long de X, retour le long de Z). */
const TET_FIRST_CYCLE_MS = 32_000;
/** Flèches par diagonale du plateau de modèles (taille d'une cellule de flèche). */
const ARROWS_PER_DIAGONAL = 45;
BABYLON.Effect.ShadersStore[`${NAME}VertexShader`] = HEAT_FIELD_VERTEX;
BABYLON.Effect.ShadersStore[`${NAME}FragmentShader`] = HEAT_FIELD_FRAGMENT;

type FieldDetail = { samples: Float32Array; start: [number, number, number] };

interface HeatRun {
  meshes: BABYLON.Mesh[];
  material: BABYLON.ShaderMaterial;
  observer: BABYLON.Nullable<BABYLON.Observer<BABYLON.Scene>>;
  hidden: BABYLON.AbstractMesh[];
}

/** Copie de la surface d'un maillage, positions et normales en scène (aucune transformation à suivre). */
function surfaceCopy(scene: BABYLON.Scene, source: BABYLON.AbstractMesh, field: HeatFieldIndex, arrowCell: number): BABYLON.Mesh | null {
  const local = source.getVerticesData(BABYLON.VertexBuffer.PositionKind);
  const indices = source.getIndices();
  if (!local || local.length < 9) return null;
  const world = source.computeWorldMatrix(true);
  const positions = new Float32Array(local.length);
  const v = new BABYLON.Vector3();
  for (let i = 0; i < local.length; i += 3) {
    BABYLON.Vector3.TransformCoordinatesFromFloatsToRef(local[i] ?? 0, local[i + 1] ?? 0, local[i + 2] ?? 0, world, v);
    positions.set([v.x, v.y, v.z], i);
  }
  const tris = indices ? Uint32Array.from(indices) : Uint32Array.from({ length: positions.length / 3 }, (_, i) => i);
  const normals = new Float32Array(positions.length);
  BABYLON.VertexData.ComputeNormals(positions, tris, normals);
  const mesh = new BABYLON.Mesh(NAME, scene);
  const { order, anchors, flows, ...surface } = heatSurface({ positions, normals, indices: tris }, field, arrowCell);
  Object.assign(new BABYLON.VertexData(), surface).applyToMesh(mesh, false);
  mesh.setVerticesData('heatOrder', order, false, 1);
  mesh.setVerticesData('anchorA', anchors[0], false, 3);
  mesh.setVerticesData('flowA', flows[0], false, 3);
  mesh.setVerticesData('anchorB', anchors[1], false, 3);
  mesh.setVerticesData('flowB', flows[1], false, 3);
  mesh.isPickable = false;
  return mesh;
}

function modelSurfaces(st: ViewportState): { roots: BABYLON.AbstractMesh[]; parts: BABYLON.AbstractMesh[] } {
  const roots: BABYLON.AbstractMesh[] = [];
  const parts: BABYLON.AbstractMesh[] = [];
  activePlateModels(st).forEach((root) => {
    if (!root.isEnabled()) return;
    roots.push(root);
    for (const part of [root, ...root.getChildMeshes(false)]) if (part.getTotalVertices() > 0 && part.isVisible) parts.push(part);
  });
  return { roots, parts };
}

/** Plus grande diagonale (mm) des boîtes englobantes en scène. */
function largestDiagonal(parts: BABYLON.AbstractMesh[]): number {
  return parts.reduce((longest, part) => {
    part.computeWorldMatrix(true);
    const { maximumWorld, minimumWorld } = part.getBoundingInfo().boundingBox;
    return Math.max(longest, maximumWorld.subtract(minimumWorld).length());
  }, 1);
}

function showHeatField(st: ViewportState, detail: FieldDetail): HeatRun {
  const { scene } = st;
  st.stopTetPreview(); // réaffiche les modèles masqués par les tétraèdres ; leur copie chauffée les remplace aussitôt
  // Le départ est le contact avec le plateau : il se pose sur le bas des modèles, comme les tétraèdres.
  const dy = plateBottom(st) - detail.start[2];
  const origin = activeOrigin();
  const field = new HeatFieldIndex(detail.samples, dy, origin);
  const { roots, parts } = modelSurfaces(st);
  const material = new BABYLON.ShaderMaterial(
    NAME,
    scene,
    { vertex: NAME, fragment: NAME },
    {
      attributes: HEAT_FIELD_ATTRIBUTES,
      uniforms: HEAT_FIELD_UNIFORMS,
    },
  );
  material.backFaceCulling = false;
  const arrowCell = largestDiagonal(parts) / ARROWS_PER_DIAGONAL;
  const meshes = parts.map((part) => surfaceCopy(scene, part, field, arrowCell)).filter((m): m is BABYLON.Mesh => m !== null);
  for (const mesh of meshes) mesh.material = material;
  const heatStart = BABYLON.Vector3.FromArray(heatStartScene(detail.start, dy));
  material.setVector3('heatStart', heatStart.addInPlaceFromFloats(origin.x, 0, origin.z));
  material.setFloat('arrowCell', arrowCell);
  material.setFloat('time', 0);
  // Les modèles ne s'effacent qu'une fois le shader compilé : un échec laisse les modèles, jamais une scène vide.
  material.onCompiled = () => {
    for (const root of roots) if (!root.isDisposed()) root.setEnabled(false);
  };
  material.onError = (_effect, errors) => console.error('Shader de la diffusion de la chaleur :', errors);
  const start = performance.now();
  const observer = scene.onBeforeRenderObservable.add(() => material.setFloat('time', (performance.now() - start) / 1000));
  return { meshes, material, observer, hidden: roots };
}

function disposeRun(st: ViewportState, run: HeatRun | null): void {
  if (!run) return;
  st.scene.onBeforeRenderObservable.remove(run.observer);
  for (const mesh of run.meshes) mesh.dispose();
  run.material.dispose();
  for (const root of run.hidden) if (!root.isDisposed()) root.setEnabled(true);
}

export function setupViewportHeatField(st: ViewportState) {
  let run: HeatRun | null = null;
  let pending = 0;
  const clear = () => {
    window.clearTimeout(pending);
    disposeRun(st, run);
    run = null;
  };
  const offField = onApex('apex-slice-field-preview', (detail) => {
    clear();
    if (detail.samples.length < 7 || st.scene.isDisposed) return;
    const wait = st.tetPreviewStart === null ? 0 : Math.max(0, st.tetPreviewStart + TET_FIRST_CYCLE_MS - performance.now());
    pending = window.setTimeout(() => {
      try {
        run = showHeatField(st, detail);
      } catch (err) {
        console.error('Aperçu de la diffusion de la chaleur impossible :', err);
      }
    }, wait);
  });
  const offEnd = onApex('apex-slice-tet-preview', (detail) => {
    if (detail === null) clear();
  });
  Object.assign(st, {
    offHeatField: () => {
      offField();
      offEnd();
      clear();
    },
  });
}
