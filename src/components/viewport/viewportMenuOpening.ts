// Ouverture du menu contextuel (`src/shell/contextMenu`) : clic droit franc de la souris, ou appui long du doigt. La vue 3D dit
// seulement où l'on a cliqué et sur quoi ; le contenu et l'apparence du menu ne la regardent pas.
import * as BABYLON from 'babylonjs';
import { emitApex, onApex, type ContextMenuRequest } from '@/events/apexEvents';
import { getPlates, selectPlate, slotAt } from '@/utils/plates';
import { PLATE_SIZE } from './plateDims';
import type { ViewportState } from './viewportState';

/** Au-delà, le clic droit est un glisser (orbite, déplacement de la vue), pas une demande de menu. */
const RIGHT_CLICK_SLOP_PX = 5;
const LONG_PRESS_MS = 450;
/** Un doigt posé tremble plus qu'une souris. */
const LONG_PRESS_SLOP_PX = 10;

const distance = (a: { x: number; y: number }, b: PointerEvent) => Math.hypot(b.clientX - a.x, b.clientY - a.y);

/** Modèle sous le point de la vue (px de la fenêtre). Un modèle supprimé reste dans la scène, désactivé, pour Ctrl+Z. */
function modelAt(st: ViewportState, x: number, y: number): BABYLON.AbstractMesh | null {
  const { canvas, getRootModel, modelsRef, scene } = st;
  const box = canvas.getBoundingClientRect();
  const hit = scene.pick(x - box.left, y - box.top, (m) => m.isEnabled() && modelsRef.current.has(getRootModel(m)));
  return hit?.hit && hit.pickedMesh ? getRootModel(hit.pickedMesh) : null;
}

/** Plaque du projet sous le point de la vue ; `null` à côté. */
function plateAt(st: ViewportState, x: number, y: number): number | null {
  const box = st.canvas.getBoundingClientRect();
  const ray = st.scene.createPickingRay(x - box.left, y - box.top, BABYLON.Matrix.Identity(), st.camera);
  const reach = ray.intersectsPlane(new BABYLON.Plane(0, 1, 0, -st.PLATE_SURFACE_Y));
  if (reach === null) return null;
  const point = ray.origin.add(ray.direction.scale(reach));
  const slot = slotAt(point.x, point.z, PLATE_SIZE);
  return slot !== null && getPlates().slots.includes(slot) ? slot : null;
}

const unitOf = (model: BABYLON.AbstractMesh) => (model.metadata?.apexUnit === 'in' ? 'in' : 'mm');

/** Ce qui est sous le pointeur devient la sélection (modèle) ou la plaque active, comme dans Orca : le menu agit dessus. */
function aimAt(st: ViewportState, x: number, y: number): Pick<ContextMenuRequest, 'over' | 'model'> {
  // En Prévisualisation, les modèles sont masqués et le tracé prend leur place.
  const model = st.gcodePreviewActive ? null : modelAt(st, x, y);
  if (model) {
    if (!st.selectedMeshesRef.current.has(model)) st.selectMesh(model, false);
    return { over: 'object', model: { name: model.name, unit: unitOf(model) } };
  }
  const plate = plateAt(st, x, y);
  if (plate === null) return { over: 'empty', model: null };
  selectPlate(plate);
  return { over: 'plate', model: null };
}

function openMenu(st: ViewportState, x: number, y: number, pointerId: number | null) {
  emitApex('apex-context-menu', { x, y, pointerId, ...aimAt(st, x, y) });
}

/** Clic droit sans glisser. Écouté chez Babylon, qui capte déjà les événements natifs du canvas pour la caméra. */
function watchRightClick(st: ViewportState) {
  let down: { x: number; y: number } | null = null;
  st.scene.onPointerObservable.add(({ type, event }) => {
    const pointer = event as PointerEvent;
    if (pointer.button !== 2) return;
    if (type === BABYLON.PointerEventTypes.POINTERDOWN) down = { x: pointer.clientX, y: pointer.clientY };
    if (type !== BABYLON.PointerEventTypes.POINTERUP) return;
    const dragged = down !== null && distance(down, pointer) > RIGHT_CLICK_SLOP_PX;
    down = null;
    if (!dragged) openMenu(st, pointer.clientX, pointer.clientY, null);
  });
}

/** Le doigt qui a ouvert le menu n'y fait plus tourner la vue ni tracer de sélection ; au relâchement, tout revient. */
function holdForMenu(st: ViewportState) {
  st.touchMenuHeld = true;
  st.selectionDragStart = null;
  st.selectionDragging = false;
  st.setSelectionBox(null);
  st.camera.detachControl();
}

function releaseMenu(st: ViewportState) {
  // Après les autres écouteurs du relâchement : il ne compte pas comme un clic dans la vue.
  window.setTimeout(() => {
    st.touchMenuHeld = false;
    if (!st.scene.isDisposed) st.camera.attachControl(st.canvas, true);
  }, 0);
}

/** Appui long d'un seul doigt, sans bouger. Renvoie la fonction qui retire les écouteurs. */
function watchLongPress(st: ViewportState) {
  let press: { id: number; x: number; y: number; timer: number } | null = null;
  const cancel = () => {
    window.clearTimeout(press?.timer);
    press = null;
  };
  const onDown = (e: PointerEvent) => {
    cancel();
    // Second doigt (zoom, rotation) : ce n'est plus un appui long.
    if (e.pointerType !== 'touch' || !e.isPrimary) return;
    const { clientX: x, clientY: y, pointerId: id } = e;
    const timer = window.setTimeout(() => {
      press = null;
      holdForMenu(st);
      openMenu(st, x, y, id);
    }, LONG_PRESS_MS);
    press = { id, x, y, timer };
  };
  const onMove = (e: PointerEvent) => {
    if (press?.id === e.pointerId && distance(press, e) > LONG_PRESS_SLOP_PX) cancel();
  };
  const onEnd = (e: PointerEvent) => {
    cancel();
    if (st.touchMenuHeld && e.isPrimary) releaseMenu(st);
  };
  st.canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onEnd);
  window.addEventListener('pointercancel', onEnd);
  return () => {
    cancel();
    st.canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', onEnd);
  };
}

export function setupContextMenuOpening(st: ViewportState) {
  st.touchMenuHeld = false;
  watchRightClick(st);
  const offs = [watchLongPress(st), onApex('apex-context-menu-at', ({ x, y }) => openMenu(st, x, y, null))];
  st.scene.onDisposeObservable.addOnce(() => offs.forEach((off) => off()));
}
