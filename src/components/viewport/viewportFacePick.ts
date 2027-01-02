// Choisir une face d'un modèle au clic gauche (poser sur une face, mesurer, assembler, relief), et les repères dessinés par-dessus la vue.
import * as BABYLON from 'babylonjs';
import type { V3 } from '@/utils/convexHull';
import type { ViewportState } from './viewportState';

/** Déplacement (px) sous lequel un appui reste un clic. */
const CLICK_PX = 5;

export interface FaceHit {
  model: BABYLON.AbstractMesh;
  point: BABYLON.Vector3;
  /** Vers l'extérieur : elle regarde la caméra. */
  normal: BABYLON.Vector3;
  corners: V3[];
}

export const toV3 = (v: BABYLON.Vector3): V3 => [v.x, v.y, v.z];
export const fromV3 = (v: V3) => new BABYLON.Vector3(...v);

/** Taille (mm) d'un pixel de l'écran à la distance du point. */
export function pixelSize(st: ViewportState, at: BABYLON.Vector3): number {
  const { camera, engine } = st;
  const distance = st.orthoActive ? camera.radius : BABYLON.Vector3.Distance(camera.globalPosition, at);
  return (2 * distance * Math.tan(camera.fov / 2) * window.devicePixelRatio) / engine.getRenderHeight();
}

function cornersOf(pick: BABYLON.PickingInfo): V3[] {
  const mesh = pick.pickedMesh;
  const positions = mesh?.getVerticesData(BABYLON.VertexBuffer.PositionKind);
  const indices = mesh?.getIndices();
  if (!mesh || !positions) return [];
  const world = mesh.getWorldMatrix();
  return [0, 1, 2].map((k) => {
    const corner = 3 * pick.faceId + k;
    const i = indices ? (indices[corner] ?? 0) : corner;
    return toV3(BABYLON.Vector3.TransformCoordinates(BABYLON.Vector3.FromArray(positions, 3 * i), world));
  });
}

function pickFace(st: ViewportState): FaceHit | null {
  const { scene, camera } = st;
  const pick = scene.pick(scene.pointerX, scene.pointerY, (m) => m.isEnabled() && st.modelsRef.current.has(st.getRootModel(m)));
  const normal = pick.pickedMesh ? pick.getNormal(true, false) : null;
  if (!pick.pickedMesh || !pick.pickedPoint || !normal) return null;
  const toEye = st.orthoActive ? camera.getForwardRay().direction.scale(-1) : camera.globalPosition.subtract(pick.pickedPoint);
  if (BABYLON.Vector3.Dot(normal, toEye) < 0) normal.scaleInPlace(-1);
  return { model: st.getRootModel(pick.pickedMesh), point: pick.pickedPoint, normal: normal.normalize(), corners: cornersOf(pick) };
}

interface FacePicker<H> {
  isActive: () => boolean;
  onPick: (hit: H) => void;
  onHover?: (hit: H | null) => void;
  /** Ce qui est sous la souris ; par défaut, la face du modèle visé. */
  pick?: () => H | null;
}

/** Tant que l'outil est actif, le clic gauche choisit une face au lieu de sélectionner. Orbite et panoramique restent libres. */
export function setupFacePicker<H = FaceHit>(st: ViewportState, picker: FacePicker<H>): () => void {
  const { isActive, onPick, onHover } = picker;
  const pick = picker.pick ?? (() => pickFace(st) as H | null);
  const { POINTERDOWN, POINTERUP, POINTERTAP, POINTERMOVE } = BABYLON.PointerEventTypes;
  let down: { x: number; y: number } | null = null;
  const release = ({ clientX, clientY }: BABYLON.IMouseEvent) => {
    const hit = down && Math.hypot(clientX - down.x, clientY - down.y) < CLICK_PX ? pick() : null;
    down = null;
    if (hit) onPick(hit);
  };
  // Avant les autres écouteurs, pour leur cacher le clic.
  const observer = st.scene.onPrePointerObservable.add(
    (info) => {
      if (!isActive()) return;
      if (info.type === POINTERMOVE) {
        if (info.event.buttons === 0) onHover?.(pick());
        return;
      }
      if (info.event.button !== 0) return;
      info.skipOnPointerObservable = true;
      if (info.type === POINTERDOWN) down = { x: info.event.clientX, y: info.event.clientY };
      if (info.type === POINTERUP) release(info.event);
    },
    POINTERDOWN | POINTERUP | POINTERTAP | POINTERMOVE,
  );
  return () => {
    st.scene.onPrePointerObservable.remove(observer);
  };
}

/** Matière d'un repère vu à travers les modèles. À peine transparente : seuls les objets transparents sont dessinés après eux. */
export function overlayMaterial(scene: BABYLON.Scene, name: string, color: BABYLON.Color3): BABYLON.StandardMaterial {
  const material = new BABYLON.StandardMaterial(name, scene);
  material.disableLighting = true;
  material.emissiveColor = color;
  material.alpha = 0.99;
  material.disableDepthWrite = true;
  material.depthFunction = BABYLON.Constants.ALWAYS;
  return material;
}

/** Bille repère, cachée au départ. */
export function createMarker(scene: BABYLON.Scene, name: string, diameter: number, material: BABYLON.Material): BABYLON.Mesh {
  const ball = BABYLON.MeshBuilder.CreateSphere(name, { diameter, segments: 16 }, scene);
  ball.material = material;
  ball.alphaIndex = 1000;
  ball.isPickable = false;
  ball.setEnabled(false);
  return ball;
}
