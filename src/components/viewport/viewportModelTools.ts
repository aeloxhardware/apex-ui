// Outils d'objet repris d'OrcaSlicer, sans le moteur : diviser en objets, orienter, poser sur une face, cloner, dupliquer la plaque,
// exclure du tranchage, cadrer. Tout ce qui modifie le plateau passe par l'historique (viewportHistory.ts) : un seul Ctrl+Z l'annule.
import * as BABYLON from 'babylonjs';
import { emitApex, onApex } from '@/events/apexEvents';
import { markProjectDirty } from '@/utils/projectSave';
import { facingOutward, splitConnected } from '@/utils/meshSoup';
import { bestUpDirection } from '@/utils/orcaOrient';
import { addPlate, getPlates, isPlateLocked, MAX_PLATES } from '@/utils/plates';
import { copyModelName, uniqueModelName } from './modelNaming';
import { PLATE_SIZE } from './plateDims';
import { activeOrigin, activePlateModels } from './plateModels';
import { commitTransforms, recordCreatedModels, replaceModels } from './viewportHistory';
import { finishMove, setupLayOnFace, turnModel } from './viewportLayOnFace';
import { buildPart, worldTriangles } from './viewportMeshParts';
import { setupPlacement } from './viewportPlacement';
import type { ViewportState } from './viewportState';

const UP = new BABYLON.Vector3(0, 1, 0);
/** Au-delà, un maillage est fait de débris (triangles sans contact) plutôt que d'objets : on n'en sort pas des centaines de modèles. */
const MAX_SPLIT_PARTS = 200;
const FRAME_MARGIN = 1.15;

const selectedModels = (st: ViewportState) => Array.from(st.selectedMeshesRef.current).filter((m) => st.modelsRef.current.has(m));
const namesOf = (st: ViewportState) => new Set(Array.from(st.modelsRef.current, (m) => m.name));

// --- Diviser en objets -----------------------------------------------------------------------------

function splitModel(st: ViewportState, model: BABYLON.AbstractMesh, names: Set<string>): BABYLON.Mesh[] {
  const parts = splitConnected(worldTriangles(model));
  if (parts.length < 2) return [];
  if (parts.length > MAX_SPLIT_PARTS) {
    console.warn(`${model.name} : ${parts.length} morceaux sans contact, le maillage est abîmé. Rien n'a été divisé.`);
    return [];
  }
  return parts.map((tris) => {
    const name = uniqueModelName(model.name, names);
    names.add(name);
    return buildPart(st, model, tris, name);
  });
}

function splitSelection(st: ViewportState) {
  const names = namesOf(st);
  const divided: BABYLON.AbstractMesh[] = [];
  const parts: BABYLON.Mesh[] = [];
  for (const model of selectedModels(st)) {
    const found = splitModel(st, model, names);
    if (found.length === 0) continue;
    divided.push(model);
    parts.push(...found);
  }
  if (parts.length === 0) return console.warn('Rien à diviser : chaque modèle sélectionné est d’un seul tenant.');
  replaceModels(st, divided, parts);
}

// --- Orienter (poser sur une face : viewportLayOnFace.ts) -----------------------------------------

function orientModels(st: ViewportState, plate: boolean) {
  if (plate && isPlateLocked()) return;
  commitTransforms(st);
  const models = (plate ? activePlateModels(st) : selectedModels(st)).filter((m) => m.metadata?.apexLocked !== true);
  for (const model of models) {
    const up = bestUpDirection(facingOutward(worldTriangles(model)));
    turnModel(st, model, new BABYLON.Vector3(...up), UP);
  }
  finishMove(st);
}

// --- Copies ----------------------------------------------------------------------------------------

function cloneSelection(st: ViewportState, count: number) {
  const sources = selectedModels(st);
  const copies = sources.flatMap((source) => Array.from({ length: count }, () => st.cloneModelToPlate(source)));
  const added = copies.filter((copy) => copy !== null);
  if (added.length > 0) recordCreatedModels(st, added);
  emitApex('apex-request-mesh-list');
}

/** Même disposition sur un plateau neuf, qui devient le plateau actif. */
function duplicatePlate(st: ViewportState) {
  if (getPlates().slots.length >= MAX_PLATES) return;
  const models = activePlateModels(st);
  const from = activeOrigin();
  addPlate();
  const to = activeOrigin();
  const names = namesOf(st);
  const copies = models.flatMap((model) => {
    const name = copyModelName(model.name, names);
    const copy = model.clone(name, null, false);
    if (!copy) return [];
    names.add(name);
    copy.computeWorldMatrix(true);
    // Un clone perd le pivot de son original, donc sa place : il est recalé sur la boîte de l'original.
    const wanted = model.getHierarchyBoundingVectors(true).min.add(new BABYLON.Vector3(to.x - from.x, 0, to.z - from.z));
    copy.position.addInPlace(wanted.subtract(copy.getHierarchyBoundingVectors(true).min));
    copy.computeWorldMatrix(true);
    st.modelsRef.current.add(copy);
    return [copy];
  });
  if (copies.length > 0) recordCreatedModels(st, copies);
  emitApex('apex-request-mesh-list');
}

// --- Tranchage, lecture, cadrage -------------------------------------------------------------------

function setPrintable(st: ViewportState, name: string, printable: boolean) {
  const model = Array.from(st.modelsRef.current).find((m) => m.name === name);
  if (!model) return;
  model.metadata = { ...(model.metadata ?? {}), apexPrintable: printable };
  markProjectDirty();
  st.onRequestSliceModels();
}

/** Géométrie d'une partie, en coordonnées de la scène (le miroir éventuel est déjà rétabli par `worldTriangles`). */
function readModels(st: ViewportState) {
  return Array.from(st.modelsRef.current, (model) => {
    const positions = worldTriangles(model);
    const indices = new Uint32Array(positions.length / 3).map((_, i) => i);
    return { name: model.name, parts: [{ positions, indices, mirrored: false }] };
  });
}

function boundsOfModels(models: BABYLON.AbstractMesh[]) {
  const boxes = models.map((m) => m.getHierarchyBoundingVectors(true));
  const [first, ...rest] = boxes;
  if (!first) return null;
  return rest.reduce((all, b) => ({ min: BABYLON.Vector3.Minimize(all.min, b.min), max: BABYLON.Vector3.Maximize(all.max, b.max) }), first);
}

function plateBounds(st: ViewportState) {
  const { x, z } = activeOrigin();
  const [w, d] = [PLATE_SIZE.width / 2, PLATE_SIZE.depth / 2];
  return {
    min: new BABYLON.Vector3(x - w, st.PLATE_SURFACE_Y, z - d),
    max: new BABYLON.Vector3(x + w, st.PLATE_SURFACE_Y, z + d),
  };
}

function frameView(st: ViewportState, target: 'plate' | 'selection') {
  const { camera, engine } = st;
  const selected = selectedModels(st);
  const models = selected.length > 0 ? selected : Array.from(st.modelsRef.current);
  const box = (target === 'selection' && boundsOfModels(models)) || plateBounds(st);
  const radius = BABYLON.Vector3.Distance(box.min, box.max) / 2;
  const halfFov = Math.min(camera.fov / 2, Math.atan(Math.tan(camera.fov / 2) * engine.getScreenAspectRatio()));
  st.resetLensShift();
  st.pendingZoomLog = st.pendingZoomMm = 0;
  camera.setTarget(box.min.add(box.max).scale(0.5), false, false, true);
  camera.radius = Math.max((radius * FRAME_MARGIN) / Math.sin(halfFov), camera.lowerRadiusLimit ?? 0);
}

export function setupViewportModelTools(st: ViewportState) {
  const offs = [
    setupLayOnFace(st),
    setupPlacement(st),
    onApex('apex-split-models', () => splitSelection(st)),
    onApex('apex-orient-models', ({ plate }) => orientModels(st, plate === true)),
    onApex('apex-clone-models', ({ count }) => cloneSelection(st, count)),
    onApex('apex-duplicate-plate', () => duplicatePlate(st)),
    onApex('apex-set-printable', ({ name, printable }) => setPrintable(st, name, printable)),
    onApex('apex-model-names', ({ reply }) => reply([...namesOf(st)])),
    onApex('apex-read-models', ({ reply }) => reply(readModels(st))),
    onApex('apex-frame-view', ({ target }) => frameView(st, target)),
  ];
  st.scene.onDisposeObservable.addOnce(() => offs.forEach((off) => off()));
}
