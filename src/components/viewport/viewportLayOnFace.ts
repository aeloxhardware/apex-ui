// « Poser sur une face », comme le gizmo d'OrcaSlicer (GLGizmoFlatten, AGPL-3.0 ; portage : utils/orcaLayOnFace.ts) : les faces sur
// lesquelles le modèle peut reposer sont surlignées, un clic sur l'une d'elles la met contre le plateau.
import * as BABYLON from 'babylonjs';
import { emitApex, onApex } from '@/events/apexEvents';
import { layFaces, type LayFace } from '@/utils/orcaLayOnFace';
import { hullTriangles } from '@/utils/solids';
import { activePlateModels } from './plateModels';
import { overlayMaterial, setupFacePicker } from './viewportFacePick';
import { commitTransforms } from './viewportHistory';
import { worldTriangles } from './viewportMeshParts';
import type { ViewportState } from './viewportState';

/** Écarté de la sélection et de l'infobulle de survol (viewportPointer.ts). */
const FACE_NAME = 'apexLayFace';
const DOWN = new BABYLON.Vector3(0, -1, 0);
/** `FLATTEN_COLOR` et `FLATTEN_HOVER_COLOR` d'OrcaSlicer (GLGizmoBase.cpp). */
const COLOR = { rgb: new BABYLON.Color3(0.96, 0.93, 0.93), alpha: 0.5 };
const HOVER = { rgb: new BABYLON.Color3(1, 1, 1), alpha: 0.75 };

/** Fin d'un changement de pose : historique et champs de position suivent. */
export function finishMove(st: ViewportState) {
  commitTransforms(st);
  st.updateHighlight();
  st.updateSelectedPosition();
  st.updateSelectedRotation();
  st.emitTransformState();
}

/** Tourne le modèle pour amener `from` sur `to` (repère de la scène), autour de son centre, puis le repose sur le plateau. */
export function turnModel(st: ViewportState, model: BABYLON.AbstractMesh, from: BABYLON.Vector3, to: BABYLON.Vector3) {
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

interface FacePatch {
  mesh: BABYLON.Mesh;
  model: BABYLON.AbstractMesh;
  face: LayFace;
}

interface LayTool {
  st: ViewportState;
  patches: FacePatch[];
  materials: { plain: BABYLON.StandardMaterial; hover: BABYLON.StandardMaterial } | null;
  /** Modèles et poses pour lesquels les faces ont été calculées. */
  signature: string;
}

/** Le modèle sélectionné, comme dans Orca ; sans sélection unique, tous ceux du plateau. Les modèles verrouillés sont écartés. */
function targets({ st }: LayTool): BABYLON.AbstractMesh[] {
  const selected = Array.from(st.selectedMeshesRef.current).filter((m) => st.modelsRef.current.has(m));
  const models = selected.length === 1 ? selected : activePlateModels(st);
  return models.filter((m) => m.metadata?.apexLocked !== true);
}

const signatureOf = (models: BABYLON.AbstractMesh[]) =>
  models.map((m) => `${m.uniqueId}:${m.computeWorldMatrix().asArray().join()}`).join('|');

function material(st: ViewportState, name: string, { rgb, alpha }: typeof COLOR) {
  const out = overlayMaterial(st.scene, name, rgb);
  out.alpha = alpha;
  out.backFaceCulling = false;
  return out;
}

/** Le contour est convexe : un éventail suffit. */
function patchMesh(st: ViewportState, { outline }: LayFace): BABYLON.Mesh {
  const mesh = new BABYLON.Mesh(FACE_NAME, st.scene);
  const data = new BABYLON.VertexData();
  data.positions = outline.flat();
  data.indices = outline.slice(2).flatMap((_, i) => [0, i + 1, i + 2]);
  data.applyToMesh(mesh);
  mesh.isPickable = false;
  mesh.alphaIndex = 900;
  return mesh;
}

function clear(tool: LayTool) {
  tool.patches.forEach(({ mesh }) => mesh.dispose());
  tool.patches = [];
  tool.signature = '';
}

async function build(tool: LayTool, models: BABYLON.AbstractMesh[], signature: string) {
  clear(tool);
  tool.signature = signature;
  tool.materials ??= { plain: material(tool.st, 'apexLayPlain', COLOR), hover: material(tool.st, 'apexLayHover', HOVER) };
  for (const model of models) {
    const faces = layFaces(await hullTriangles(worldTriangles(model)));
    // L'outil a été quitté ou la pose a changé pendant le calcul.
    if (tool.signature !== signature) return;
    for (const face of faces) {
      const mesh = patchMesh(tool.st, face);
      mesh.material = tool.materials.plain;
      tool.patches.push({ mesh, model, face });
    }
  }
}

/** À chaque image tant que l'outil est actif : faces recalculées si un modèle a changé, et seules celles tournées vers la caméra. */
function refresh(tool: LayTool) {
  const models = targets(tool);
  const signature = signatureOf(models);
  if (signature !== tool.signature) {
    build(tool, models, signature).catch((error) => console.error('Poser sur une face :', error));
    return;
  }
  const { camera, orthoActive } = tool.st;
  const ahead = camera.getForwardRay().direction;
  for (const { mesh, face } of tool.patches) {
    const normal = BABYLON.Vector3.FromArray([...face.normal]);
    const toEye = orthoActive
      ? ahead.scale(-1)
      : camera.globalPosition.subtract(BABYLON.Vector3.FromArray([...(face.outline[0] ?? face.normal)]));
    mesh.setEnabled(BABYLON.Vector3.Dot(normal, toEye) > 0);
  }
}

function pickPatch(tool: LayTool): FacePatch | null {
  const { scene } = tool.st;
  const hit = scene.pick(scene.pointerX, scene.pointerY, (m) => m.isEnabled() && m.name === FACE_NAME);
  return tool.patches.find((p) => p.mesh === hit.pickedMesh) ?? null;
}

function hover(tool: LayTool, over: FacePatch | null) {
  const { materials } = tool;
  if (!materials) return;
  for (const patch of tool.patches) patch.mesh.material = patch === over ? materials.hover : materials.plain;
  tool.st.canvas.style.cursor = over ? 'pointer' : '';
}

export function setupLayOnFace(st: ViewportState) {
  const tool: LayTool = { st, patches: [], materials: null, signature: '' };
  let active = false;
  const stop = () => active && emitApex('apex-lay-face-mode', { active: false });
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') stop();
  };
  const frame = st.scene.onBeforeRenderObservable.add(() => {
    if (active) refresh(tool);
  });
  window.addEventListener('keydown', onKey);
  const offs = [
    setupFacePicker<FacePatch>(st, {
      isActive: () => active,
      pick: () => pickPatch(tool),
      onHover: (patch) => hover(tool, patch),
      onPick: ({ model, face }) => {
        commitTransforms(st);
        turnModel(st, model, BABYLON.Vector3.FromArray([...face.normal]), DOWN);
        finishMove(st);
        stop();
      },
    }),
    onApex('apex-lay-face-mode', (mode) => {
      active = mode.active;
      if (active) return;
      clear(tool);
      st.canvas.style.cursor = '';
    }),
    onApex('apex-tool-changed', stop),
    onApex('apex-space-changed', stop),
  ];
  return () => {
    st.scene.onBeforeRenderObservable.remove(frame);
    window.removeEventListener('keydown', onKey);
    clear(tool);
    offs.forEach((off) => off());
  };
}
