// Centre d'orbite (demande de l'utilisateur, 2026-12-28) : à l'appui du clic droit, un rayon part du curseur ; le premier
// endroit touché (modèle, tracé G-code ou plateau) devient le centre de l'orbite, marqué d'un point vert.
import * as BABYLON from 'babylonjs';
import { followOrbit } from './orbitMath';
import { createOrbitOverlay } from './orbitOverlay';
import type { ViewportState } from './viewportState';

const ROTATE_BUTTON = 2;
/** En deçà, c'est un clic : la flèche reste. */
const DRAG_PX = 3;
/** Surfaces des plateaux : non sélectionnables (`isPickable` faux), mais le rayon s'y arrête. */
const PLATE_MESH = /^(flatPlate(\d*|Slab)|glassDisc)$/;

function stopsRay(mesh: BABYLON.AbstractMesh): boolean {
  if (!mesh.isEnabled() || !mesh.isVisible || mesh.visibility <= 0) return false;
  if (mesh.name.startsWith('plateAction') || mesh.name === 'backdrop') return false;
  return mesh.isPickable || PLATE_MESH.test(mesh.name);
}

/** Point de la trace G-code sous le curseur (Prévisualisation), dans le repère monde. */
function gcodeHit(st: ViewportState, ray: BABYLON.Ray): BABYLON.Vector3 | null {
  if (!st.gcodePreviewActive) return null;
  const pxPerUnit = (2 * Math.tan(st.camera.fov / 2)) / Math.max(1, st.engine.getRenderHeight());
  const hit = st.gcodeLayer.pickAt(ray, pxPerUnit, st.orthoActive ? st.camera.radius : undefined);
  return hit && BABYLON.Vector3.TransformCoordinates(hit.local, st.gcodeLayer.getPlateWorldMatrix());
}

/** Premier endroit touché par le rayon du curseur (`x`, `y` en pixels CSS du canvas), null dans le vide. */
export function pickOrbitPoint(st: ViewportState, x: number, y: number): BABYLON.Vector3 | null {
  const ray = st.scene.createPickingRay(x, y, BABYLON.Matrix.Identity(), st.camera);
  const mesh = st.scene.pickWithRay(ray, stopsRay)?.pickedPoint ?? null;
  const trace = gcodeHit(st, ray);
  const depth = (point: BABYLON.Vector3) => BABYLON.Vector3.Dot(point.subtract(ray.origin), ray.direction);
  if (!mesh || !trace) return mesh ?? trace;
  return depth(trace) < depth(mesh) ? trace : mesh;
}

/** Le clic droit en cours et le point qu'il a touché. */
interface RotatePress {
  active: boolean;
  point: BABYLON.Vector3 | null;
  /** Position de la souris dans la page, connue une fois le geste commencé (un simple clic ouvre le menu). */
  pointer: { x: number; y: number } | null;
}

function trackRotatePress(st: ViewportState): RotatePress {
  const press: RotatePress = { active: false, point: null, pointer: null };
  const start = { x: 0, y: 0 };
  const overlay = createOrbitOverlay(st);
  const onDown = (event: PointerEvent) => {
    if (event.button !== ROTATE_BUTTON || st.sketchOrbitLocked) return;
    const box = st.canvas.getBoundingClientRect();
    Object.assign(start, { x: event.clientX, y: event.clientY });
    press.active = true;
    press.point = pickOrbitPoint(st, event.clientX - box.left, event.clientY - box.top);
  };
  const onMove = ({ clientX: x, clientY: y }: PointerEvent) => {
    if (!press.active) return;
    if (press.pointer || Math.hypot(x - start.x, y - start.y) >= DRAG_PX) press.pointer = { x, y };
  };
  const onUp = () => {
    press.active = false;
    press.pointer = null;
    overlay.hide();
  };
  st.canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  const afterRender = st.scene.onAfterRenderObservable.add(() => {
    if (!press.active) return;
    if (press.point) overlay.placeDot(press.point);
    if (press.pointer) overlay.placeCursor(press.pointer.x, press.pointer.y);
  });
  st.scene.onDisposeObservable.addOnce(() => {
    st.canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    st.scene.onAfterRenderObservable.remove(afterRender);
    overlay.remove();
  });
  return press;
}

/**
 * Babylon tourne la caméra autour de sa cible ; la même rotation est appliquée à la cible autour du centre d'orbite, ce
 * qui revient à tourner tout le point de vue autour de lui. Seuls les changements d'alpha/beta faits par les entrées
 * (souris, clavier, inertie) sont concernés : les vues programmées (ViewCube, recadrage) posent leur propre cible.
 * Sans point touché : centre du plateau en Préparation, cible de la caméra en Modélisation.
 */
export function setupOrbitPivot(st: ViewportState): void {
  const { camera } = st;
  const press = trackRotatePress(st);
  const origin = BABYLON.Vector3.Zero();
  const plateCentre = new BABYLON.Vector3(0, st.PLATE_SURFACE_Y, 0);
  const fallback = () => {
    if (st.modelingActive) return null;
    return st.flatPlate ? plateCentre : origin;
  };
  const originalCheckInputs = camera._checkInputs.bind(camera);
  camera._checkInputs = () => {
    const from = { alpha: camera.alpha, beta: camera.beta };
    originalCheckInputs();
    if (camera.alpha === from.alpha && camera.beta === from.beta) {
      // Bouton relâché et inertie éteinte : le point touché ne vaut plus.
      if (!press.active) press.point = null;
      return;
    }
    const pivot = press.point ?? fallback();
    if (!pivot) return;
    const target = followOrbit(camera.target, pivot, from, camera);
    camera.target.set(target.x, target.y, target.z);
  };
}
