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
import { buildPart, worldTriangles } from './viewportMeshParts';
import type { ViewportState } from './viewportState';

const DOWN = new BABYLON.Vector3(0, -1, 0);
const UP = new BABYLON.Vector3(0, 1, 0);
/** Au-delà, un maillage est fait de débris (triangles sans contact) plutôt que d'objets : on n'en sort pas des centaines de modèles. */
const MAX_SPLIT_PARTS = 200;
const FRAME_MARGIN = 1.15;
/** Déplacement (px) sous lequel un appui reste un clic. */
const CLICK_PX = 5;

const selectedModels = (st: ViewportState) => Array.from(st.selectedMeshesRef.current).filter((m) => st.modelsRef.current.has(m));
const namesOf = (st: ViewportState) => new Set(Array.from(st.modelsRef.current, (m) => m.name));

/** Fin d'un changement de pose : historique et champs de position suivent. */
function finishMove(st: ViewportState) {
  commitTransforms(st);
  st.updateHighlight();
  st.updateSelectedPosition();
  st.updateSelectedRotation();
  st.emitTransformState();
}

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

// --- Orienter, poser sur une face ------------------------------------------------------------------

/** Tourne le modèle pour amener `from` sur `to` (repère de la scène), autour de son centre, puis le repose sur le plateau. */
function turnModel(st: ViewportState, model: BABYLON.AbstractMesh, from: BABYLON.Vector3, to: BABYLON.Vector3) {
  const before = model.getHierarchyBoundingVectors(true);
  const axis = BABYLON.Vector3.Cross(from, to);
  const angle = Math.atan2(axis.length(), BABYLON.Vector3.Dot(from, to));
  // Directions opposées : n'importe quel axe perpendiculaire convient ; X, sauf si la direction est X elle-même.
  if (axis.length() < 1e-6) axis.copyFrom(Math.abs(from.x) < 0.9 ? BABYLON.Axis.X : BABYLON.Axis.Z);
  if (angle > 1e-5) model.rotate(axis.normalize(), angle, BABYLON.Space.WORLD);
  model.computeWorldMatrix(true);
  const after = model.getHierarchyBoundingVectors(true);
  model.position.x += (before.min.x + before.max.x - after.min.x - after.max.x) / 2;
  model.position.z += (before.min.z + before.max.z - after.min.z - after.max.z) / 2;
  model.position.y += st.PLATE_SURFACE_Y - after.min.y;
  model.computeWorldMatrix(true);
}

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

/** Normale de la face visée, vers l'extérieur ; elle regarde donc la caméra. */
function pickFace(st: ViewportState): { model: BABYLON.AbstractMesh; normal: BABYLON.Vector3 } | null {
  const { scene, camera } = st;
  const pick = scene.pick(scene.pointerX, scene.pointerY, (m) => m.isEnabled() && st.modelsRef.current.has(st.getRootModel(m)));
  const normal = pick.pickedMesh ? pick.getNormal(true, false) : null;
  if (!pick.pickedMesh || !pick.pickedPoint || !normal) return null;
  const toEye = st.orthoActive ? camera.getForwardRay().direction.scale(-1) : camera.globalPosition.subtract(pick.pickedPoint);
  if (BABYLON.Vector3.Dot(normal, toEye) < 0) normal.scaleInPlace(-1);
  return { model: st.getRootModel(pick.pickedMesh), normal: normal.normalize() };
}

function setupLayOnFace(st: ViewportState) {
  let active = false;
  let down: { x: number; y: number } | null = null;
  const lay = () => {
    const face = pickFace(st);
    if (!face) return;
    commitTransforms(st);
    turnModel(st, face.model, face.normal, DOWN);
    finishMove(st);
    emitApex('apex-lay-face-mode', { active: false });
  };
  const onUp = ({ clientX, clientY }: BABYLON.IMouseEvent) => {
    if (down && Math.hypot(clientX - down.x, clientY - down.y) < CLICK_PX) lay();
    down = null;
  };
  // Avant les autres écouteurs : le clic gauche choisit une face au lieu de sélectionner. Orbite et panoramique restent libres.
  const observer = st.scene.onPrePointerObservable.add(
    (info) => {
      if (!active || info.event.button !== 0) return;
      info.skipOnPointerObservable = true;
      if (info.type === BABYLON.PointerEventTypes.POINTERDOWN) down = { x: info.event.clientX, y: info.event.clientY };
      if (info.type === BABYLON.PointerEventTypes.POINTERUP) onUp(info.event);
    },
    BABYLON.PointerEventTypes.POINTERDOWN | BABYLON.PointerEventTypes.POINTERUP | BABYLON.PointerEventTypes.POINTERTAP,
  );
  const onKey = (e: KeyboardEvent) => {
    if (active && e.key === 'Escape') emitApex('apex-lay-face-mode', { active: false });
  };
  window.addEventListener('keydown', onKey);
  const offs = [
    onApex('apex-lay-face-mode', (mode) => {
      active = mode.active;
      down = null;
    }),
    onApex('apex-tool-changed', () => active && emitApex('apex-lay-face-mode', { active: false })),
    onApex('apex-space-changed', () => active && emitApex('apex-lay-face-mode', { active: false })),
  ];
  return () => {
    st.scene.onPrePointerObservable.remove(observer);
    window.removeEventListener('keydown', onKey);
    offs.forEach((off) => off());
  };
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
    onApex('apex-split-models', () => splitSelection(st)),
    onApex('apex-orient-models', ({ plate }) => orientModels(st, plate === true)),
    onApex('apex-clone-models', ({ count }) => cloneSelection(st, count)),
    onApex('apex-duplicate-plate', () => duplicatePlate(st)),
    onApex('apex-set-printable', ({ name, printable }) => setPrintable(st, name, printable)),
    onApex('apex-read-models', ({ reply }) => reply(readModels(st))),
    onApex('apex-frame-view', ({ target }) => frameView(st, target)),
  ];
  st.scene.onDisposeObservable.addOnce(() => offs.forEach((off) => off()));
}
