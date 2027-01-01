// L'Assistant en promenade (ADR 0012) regarde les modèles du plateau : la vue 3D lui dit où ils sont à l'écran, les balaie d'un
// trait de lumière en les mesurant, et applique la correction qu'un clic a demandée. Rien ne change sans ce clic, et tout passe
// par l'historique (Ctrl+Z).
import * as BABYLON from 'babylonjs';
import { emitApex, onApex } from '@/events/apexEvents';
import type { PlateView } from '@/utils/explorer/human/plateGround';
import { examineModel, type FixKind, type ModelReport, type PlateRoom } from '@/utils/explorer/modelReport';
import { facing, outlineOf, sliceAt, type Outline } from '@/utils/explorer/scanOutline';
import { PLATE_SIZE } from './plateDims';
import { activeOrigin } from './plateModels';
import { plateTops } from './spoolWorld';
import { commitTransforms } from './viewportHistory';
import type { ViewportState } from './viewportState';

/** Préfixe des noms : le survol et la sélection des modèles l'ignorent (viewportPointer.ts). */
export const SCAN_MESH_PREFIX = 'apexScan';

const VERTEX = `
precision highp float;
attribute vec3 position;
uniform mat4 world;
uniform mat4 viewProjection;
varying vec3 vAt;
void main() {
  vec4 at = world * vec4(position, 1.0);
  vAt = at.xyz;
  gl_Position = viewProjection * at;
}`;

/** Un trait vif à la hauteur `level`, et au-dessous, déjà vu, un quadrillage qui s'efface. */
const FRAGMENT = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 vAt;
uniform float level;
uniform float span;
uniform float fade;
void main() {
  float under = (level - vAt.y) / span;
  float line = exp(-pow(under * 150.0, 2.0)) + 0.4 * exp(-abs(under) * 26.0);
  // Une face à plat est atteinte tout entière d'un coup : le trait n'y passe pas, elle ne s'allume donc pas en bloc.
  float flatness = abs(normalize(cross(dFdx(vAt), dFdy(vAt))).y);
  line *= 1.0 - smoothstep(0.9, 0.995, flatness);
  float rows = smoothstep(0.86, 1.0, abs(fract((vAt.y / span) * 26.0) * 2.0 - 1.0));
  float trail = step(0.0, under) * exp(-under * 5.0);
  vec3 color = mix(vec3(0.18, 0.36, 1.0), vec3(0.55, 0.93, 1.0), line);
  float alpha = (line * 0.85 + trail * (0.12 + 0.4 * rows)) * fade;
  gl_FragColor = vec4(color, alpha);
}`;

const parts = (root: BABYLON.AbstractMesh) =>
  [root, ...root.getChildMeshes(false)].filter(
    (m): m is BABYLON.Mesh => m instanceof BABYLON.Mesh && m.isVisible && m.getTotalVertices() > 0,
  );

const isShown = (st: ViewportState) =>
  !st.modelingActive &&
  !st.gcodePreviewActive &&
  !st.renderPaused &&
  !st.disposed &&
  document.documentElement.dataset.apexSceneHidden !== '1';

const modelOf = (st: ViewportState, id: number) =>
  [...st.modelsRef.current].find((m) => m.uniqueId === id && !m.isDisposed() && m.isEnabled());

/** Cadre du modèle à l'écran, ou `null` s'il est derrière la caméra ou hors de la vue. */
function screenBox(st: ViewportState, mesh: BABYLON.AbstractMesh) {
  const view = st.canvas.getBoundingClientRect();
  const { min, max } = mesh.getHierarchyBoundingVectors(true);
  const viewport = new BABYLON.Viewport(0, 0, view.width, view.height);
  const matrix = st.scene.getTransformMatrix();
  const corners = [min.x, max.x].flatMap((x) => [min.y, max.y].flatMap((y) => [min.z, max.z].map((z) => new BABYLON.Vector3(x, y, z))));
  const seen = corners.map((c) => BABYLON.Vector3.Project(c, BABYLON.Matrix.IdentityReadOnly, matrix, viewport));
  if (seen.some((p) => p.z < 0 || p.z > 1)) return null;
  const [xs, ys] = [seen.map((p) => p.x), seen.map((p) => p.y)];
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  const box = { x: view.left + left, y: view.top + top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
  const [cx, cy] = [box.x + box.width / 2, box.y + box.height / 2];
  const inside = cx > view.left && cx < view.right && cy > view.top && cy < view.bottom;
  return inside ? box : null;
}

/** Le plateau actif à l'écran : les coins du carré qui le contient ; `null` s'il passe derrière la caméra. */
function plateView(st: ViewportState): PlateView | null {
  const active = activeOrigin();
  const tops = plateTops(st);
  const top = tops.find(({ x, z }) => Math.hypot(x - active.x, z - active.z) < 1) ?? tops[0];
  if (!top) return null;
  const view = st.canvas.getBoundingClientRect();
  const viewport = new BABYLON.Viewport(0, 0, view.width, view.height);
  const matrix = st.scene.getTransformMatrix();
  const corner = (u: number, v: number) => {
    const at = new BABYLON.Vector3(top.x + u * top.halfW, top.y, top.z + v * top.halfD);
    const { x, y, z } = BABYLON.Vector3.Project(at, BABYLON.Matrix.IdentityReadOnly, matrix, viewport);
    return { x: view.left + x, y: view.top + y, z };
  };
  const corners = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)] as const;
  return corners.some(({ z }) => z < 0 || z > 1) ? null : { corners, round: top.round };
}

/** Plateau sous le modèle (le plus proche de son centre). */
function roomUnder(st: ViewportState, mesh: BABYLON.AbstractMesh): PlateRoom {
  const { min, max } = mesh.getHierarchyBoundingVectors(true);
  const [x, z] = [(min.x + max.x) / 2, (min.z + max.z) / 2];
  const far = (t: { x: number; z: number }) => Math.hypot(t.x - x, t.z - z);
  const [first, ...rest] = plateTops(st);
  const top = rest.reduce((a, b) => (a && far(a) <= far(b) ? a : b), first);
  const { width, depth, height } = PLATE_SIZE;
  if (!top) return { minX: -width / 2, maxX: width / 2, minZ: -depth / 2, maxZ: depth / 2, y: st.PLATE_SURFACE_Y, height };
  return { minX: top.x - top.halfW, maxX: top.x + top.halfW, minZ: top.z - top.halfD, maxZ: top.z + top.halfD, y: top.y, height };
}

/** Sommets du modèle, parties réunies, dans le repère de la scène. */
function worldShape(root: BABYLON.AbstractMesh) {
  const pieces = parts(root).flatMap((mesh) => {
    const local = mesh.getVerticesData(BABYLON.VertexBuffer.PositionKind);
    const indices = mesh.getIndices();
    return local && indices ? [{ local, indices, world: mesh.computeWorldMatrix(true) }] : [];
  });
  const positions = new Float32Array(pieces.reduce((n, p) => n + p.local.length, 0));
  const indices = new Uint32Array(pieces.reduce((n, p) => n + p.indices.length, 0));
  let [atVertex, atIndex] = [0, 0];
  const v = new BABYLON.Vector3();
  for (const { local, indices: own, world } of pieces) {
    for (let i = 0; i < local.length; i += 3) {
      BABYLON.Vector3.TransformCoordinatesFromFloatsToRef(local[i] ?? 0, local[i + 1] ?? 0, local[i + 2] ?? 0, world, v);
      positions.set([v.x, v.y, v.z], atVertex + i);
    }
    for (let i = 0; i < own.length; i++) indices[atIndex + i] = (own[i] ?? 0) + atVertex / 3;
    atVertex += local.length;
    atIndex += own.length;
  }
  return { positions, indices };
}

const examine = (st: ViewportState, mesh: BABYLON.AbstractMesh): ModelReport =>
  examineModel(worldShape(mesh), roomUnder(st, mesh), mesh.metadata?.apexUnit === 'in');

function scanMaterial(scene: BABYLON.Scene): BABYLON.ShaderMaterial {
  const material = new BABYLON.ShaderMaterial(
    SCAN_MESH_PREFIX,
    scene,
    { vertexSource: VERTEX, fragmentSource: FRAGMENT },
    { attributes: ['position'], uniforms: ['world', 'viewProjection', 'level', 'span', 'fade'], needAlphaBlending: true },
  );
  material.backFaceCulling = false;
  material.alphaMode = BABYLON.Constants.ALPHA_ADD;
  material.disableDepthWrite = true;
  material.zOffset = -1;
  return material;
}

interface Sweep {
  trace: (rim: readonly { x: number; y: number }[]) => void;
  done: () => void;
}

/** Suit le trait de lumière : rend le contour qu'il éclaire, à l'écran, quand le trait est à `k` de la hauteur du modèle, soit à l'altitude `y`. */
function createTracer(st: ViewportState, model: BABYLON.AbstractMesh) {
  const { min, max } = model.getHierarchyBoundingVectors(true);
  const outline: Outline | null = outlineOf(worldShape(model), min.y, max.y);
  const from = model.getAbsolutePosition().clone();
  return (k: number, y: number) => {
    const eye = st.scene.activeCamera?.globalPosition;
    if (!outline || !eye) return [];
    const view = st.canvas.getBoundingClientRect();
    const viewport = new BABYLON.Viewport(0, 0, view.width, view.height);
    const matrix = st.scene.getTransformMatrix();
    const moved = model.getAbsolutePosition().subtract(from);
    const slice = sliceAt(outline, k).map((p) => ({ ...p, x: p.x + moved.x, z: p.z + moved.z }));
    return facing(slice, eye).map((p) => {
      const at = BABYLON.Vector3.Project(new BABYLON.Vector3(p.x, y, p.z), BABYLON.Matrix.IdentityReadOnly, matrix, viewport);
      return { x: view.left + at.x, y: view.top + at.y };
    });
  };
}

/**
 * Fait passer le trait de lumière du bas en haut du modèle. Les copies partagent sa géométrie et suivent sa pose, sans en être les
 * enfants : il garde ses mesures, son enregistrement et son export intacts.
 */
function sweep(st: ViewportState, model: BABYLON.AbstractMesh, seconds: number, { trace, done }: Sweep): () => void {
  const { scene } = st;
  const material = scanMaterial(scene);
  const copies = parts(model).map((source) => {
    const copy = new BABYLON.Mesh(`${SCAN_MESH_PREFIX}-${source.name}`, scene);
    source.geometry?.applyToMesh(copy);
    copy.material = material;
    copy.isPickable = false;
    return { source, copy };
  });
  const tracer = createTracer(st, model);
  let age = 0;
  let observer: BABYLON.Nullable<BABYLON.Observer<BABYLON.Scene>> = null;
  const stop = () => {
    if (!observer) return;
    scene.onBeforeRenderObservable.remove(observer);
    observer = null;
    copies.forEach(({ copy }) => copy.dispose());
    material.dispose();
  };
  observer = scene.onBeforeRenderObservable.add(() => {
    age += Math.min(0.1, scene.getEngine().getDeltaTime() / 1000);
    if (age >= seconds || model.isDisposed() || !model.isEnabled()) {
      stop();
      done();
      return;
    }
    const { min, max } = model.getHierarchyBoundingVectors(true);
    const span = Math.max(1e-3, max.y - min.y);
    const k = age / seconds;
    material.setFloat('span', span);
    const level = 1.15 * k * k * (3 - 2 * k) - 0.05;
    material.setFloat('level', min.y + span * level);
    const lit = Math.min(1, Math.max(0, level));
    trace(tracer(lit, min.y + span * lit));
    material.setFloat('fade', Math.min(1, age * 5, (seconds - age) * 4));
    copies.forEach(({ source, copy }) => copy.freezeWorldMatrix(source.computeWorldMatrix(true)));
  });
  return stop;
}

/** Ramène le bas du modèle sur le plateau. */
function drop(mesh: BABYLON.AbstractMesh, room: PlateRoom) {
  mesh.computeWorldMatrix(true);
  mesh.position.y += room.y - mesh.getHierarchyBoundingVectors(true).min.y;
  mesh.computeWorldMatrix(true);
}

/** Remet au même endroit, vu de dessus, un modèle qui vient de tourner ou de changer de taille, sans dépasser du plateau. */
function settle(mesh: BABYLON.AbstractMesh, room: PlateRoom, centre: BABYLON.Vector3) {
  mesh.computeWorldMatrix(true);
  const { min, max } = mesh.getHierarchyBoundingVectors(true);
  const slide = (from: number, to: number, low: number, high: number, wanted: number) => {
    const half = (to - from) / 2;
    const at = Math.min(Math.max(wanted, low + half), high - half);
    return (half * 2 > high - low ? (low + high) / 2 : at) - (from + to) / 2;
  };
  mesh.position.x += slide(min.x, max.x, room.minX, room.maxX, centre.x);
  mesh.position.z += slide(min.z, max.z, room.minZ, room.maxZ, centre.z);
  drop(mesh, room);
}

function layFlat(mesh: BABYLON.AbstractMesh, normal: readonly [number, number, number]) {
  const from = BABYLON.Vector3.FromArray([...normal]).normalize();
  const turn = BABYLON.Quaternion.Identity();
  BABYLON.Quaternion.FromUnitVectorsToRef(from, BABYLON.Vector3.DownReadOnly.clone(), turn);
  const now = mesh.rotationQuaternion ?? BABYLON.Quaternion.FromEulerVector(mesh.rotation);
  mesh.rotationQuaternion = turn.multiply(now);
}

/** Applique une correction ; faux si elle ne s'applique plus (modèle verrouillé, déplacé entre-temps…). */
function fixModel(st: ViewportState, mesh: BABYLON.AbstractMesh, fix: FixKind): boolean {
  if (fix === 'arrange') {
    emitApex('apex-arrange-models');
    return true;
  }
  if (mesh.metadata?.apexLocked) return false;
  if (fix === 'inches') {
    emitApex('apex-set-model-unit', { name: mesh.name, unit: 'in' });
    return true;
  }
  const report = examine(st, mesh);
  const room = roomUnder(st, mesh);
  const { min, max } = mesh.getHierarchyBoundingVectors(true);
  const centre = min.add(max).scale(0.5);
  if (fix === 'lay-flat') {
    if (!report.flat) return false;
    layFlat(mesh, report.flat);
  }
  if (fix === 'shrink') mesh.scaling.scaleInPlace(0.99 * report.fit);
  if (fix === 'drop') drop(mesh, room);
  else settle(mesh, room, centre);
  commitTransforms(st);
  st.updateHighlight();
  st.updateSelectedPosition();
  st.emitTransformState();
  return true;
}

export function setupViewportScan(st: ViewportState) {
  let stop: () => void = () => undefined;
  const offs = [
    onApex('apex-explorer-look', ({ reply }) => {
      if (!isShown(st)) return;
      const models = [...st.modelsRef.current].filter((m) => !m.isDisposed() && m.isEnabled());
      reply(models.flatMap((m) => ((box) => (box ? [{ id: m.uniqueId, box }] : []))(screenBox(st, m))));
    }),
    onApex('apex-explorer-plate', ({ reply }) => {
      const plate = isShown(st) ? plateView(st) : null;
      if (plate) reply(plate);
    }),
    onApex('apex-explorer-scan', ({ id, seconds, trace, done }) => {
      const model = isShown(st) ? modelOf(st, id) : undefined;
      stop();
      if (!model) {
        done(null);
        return;
      }
      stop = sweep(st, model, seconds, {
        trace,
        done: () => done(model.isDisposed() || !model.isEnabled() ? null : examine(st, model)),
      });
    }),
    onApex('apex-explorer-fix', ({ id, fix, done }) => {
      const model = isShown(st) ? modelOf(st, id) : undefined;
      done(model !== undefined && fixModel(st, model, fix));
    }),
  ];
  st.scene.onDisposeObservable.addOnce(() => {
    offs.forEach((off) => off());
  });
}
