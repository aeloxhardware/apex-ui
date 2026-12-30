// Plateaux autour du plateau actif : surfaces estompées des autres, cage du volume d'impression de l'actif, et choix d'un
// plateau d'un clic. Le plateau actif lui-même (axes, touches, ombre) reste dans viewportFlatPlate.ts.
import * as BABYLON from 'babylonjs';
import { getPlates, selectPlate, slotOrigin, type PlatesState } from '@/utils/plates';
import { createScreenLine } from '../screenLine';
import { PLATE_SIZE } from './plateDims';
import { plateSlotOf } from './plateModels';
import { uiPickPredicate } from './viewportPointer';
import type { ViewportState } from './viewportState';

/** Cage du volume d'impression, à la couleur de mise en valeur : elle désigne le plateau actif. */
export function buildPlateCage(scene: BABYLON.Scene, parent: BABYLON.TransformNode) {
  const root = new BABYLON.TransformNode('flatPlateCage', scene);
  root.parent = parent;
  const [w, d] = [PLATE_SIZE.width / 2, PLATE_SIZE.depth / 2];
  const at = (x: number, y: number, z: number) => new BABYLON.Vector3(x, y, z);
  const ring = (y: number) => [at(-w, y, -d), at(w, y, -d), at(w, y, d), at(-w, y, d), at(-w, y, -d)];
  const posts = [
    ring(PLATE_SIZE.height),
    ...ring(0)
      .slice(1)
      .map((p) => [p, p.add(at(0, PLATE_SIZE.height, 0))]),
  ];
  posts.forEach((points, i) => {
    const line = createScreenLine(scene, `flatPlateCage${i}`, points, BABYLON.Color3.FromHexString('#f59e0b'), 1.6);
    line.parent = root;
  });
  return root;
}

interface SurfaceParts {
  material: BABYLON.Material;
  number: (label: string, parent: BABYLON.TransformNode) => BABYLON.AbstractMesh;
}

/** Surface, bord et numéro d'un plateau qui n'est pas actif. */
function buildIdlePlate(scene: BABYLON.Scene, slot: number, label: string, parts: SurfaceParts) {
  const root = new BABYLON.TransformNode(`flatPlateIdle${slot}`, scene);
  const origin = slotOrigin(slot, PLATE_SIZE);
  root.position.set(origin.x, 0.1, origin.z);
  const top = BABYLON.MeshBuilder.CreateGround(`flatPlate${slot}`, { width: PLATE_SIZE.width, height: PLATE_SIZE.depth }, scene);
  top.material = parts.material;
  top.metadata = { apexPlateSlot: slot };
  top.parent = root;
  const [w, d] = [PLATE_SIZE.width / 2, PLATE_SIZE.depth / 2];
  const at = (x: number, z: number) => new BABYLON.Vector3(x, 0, z);
  const edge = [at(-w, -d), at(w, -d), at(w, d), at(-w, d), at(-w, -d)];
  createScreenLine(scene, `flatPlateEdge${slot}`, edge, BABYLON.Color3.FromHexString('#565c68'), 1.2).parent = root;
  parts.number(label, root);
  return root;
}

/** Les plateaux inactifs, reconstruits quand la liste ou le choix change. */
export function createIdlePlates(scene: BABYLON.Scene, parts: SurfaceParts) {
  let nodes: BABYLON.TransformNode[] = [];
  const bySlot = new Map<number, BABYLON.TransformNode>();
  const clear = () => {
    nodes.forEach((node) => {
      node.getChildMeshes().forEach((mesh) => mesh.dispose(false, mesh.material !== parts.material));
      node.dispose();
    });
    nodes = [];
    bySlot.clear();
  };
  const rebuild = (state: PlatesState, visible: boolean) => {
    clear();
    if (!visible) return;
    state.slots.forEach((slot, i) => {
      if (slot !== state.active) bySlot.set(slot, buildIdlePlate(scene, slot, String(i + 1), parts));
    });
    nodes = [...bySlot.values()];
  };
  const setHeights = (heightOf: (slot: number) => number) => {
    bySlot.forEach((node, slot) => {
      node.position.y = 0.1 + heightOf(slot);
    });
  };
  return { rebuild, clear, setHeights };
}

/** Plateau désigné par le maillage cliqué : celui du modèle touché, sinon le plateau lui-même. */
function clickedSlot(st: ViewportState, mesh: BABYLON.AbstractMesh): number | null {
  const root = st.getRootModel(mesh);
  if (st.modelsRef.current.has(root)) return plateSlotOf(root);
  return (mesh.metadata?.apexPlateSlot as number | undefined) ?? null;
}

/** Un clic (sans glisser) sur un autre plateau, ou sur un de ses modèles, le rend actif. */
export function setupPlateClick(st: ViewportState, enabled: () => boolean) {
  const { scene } = st;
  const models = uiPickPredicate(st);
  return scene.onPointerObservable.add((info) => {
    if (info.type !== BABYLON.PointerEventTypes.POINTERTAP || info.event.button !== 0) return;
    if (!enabled() || getPlates().slots.length === 1) return;
    const pick = scene.pick(scene.pointerX, scene.pointerY, (m) => m.metadata?.apexPlateSlot !== undefined || models(m));
    const slot = pick?.pickedMesh ? clickedSlot(st, pick.pickedMesh) : null;
    if (slot !== null) selectPlate(slot);
  });
}
