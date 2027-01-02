// Outils Mesurer et Assembler : tous deux se servent en deux clics, chacun sur une face d'un modèle.
import * as BABYLON from 'babylonjs';
import { emitApex, onApex } from '@/events/apexEvents';
import { faceCenter, measureBetween, snapToCorner, type SurfacePoint } from '@/utils/measure';
import { createMarker, fromV3, overlayMaterial, pixelSize, setupFacePicker, toV3, type FaceHit } from './viewportFacePick';
import { commitTransforms } from './viewportHistory';
import { worldTriangles } from './viewportMeshParts';
import type { ViewportState } from './viewportState';

const COLOR = new BABYLON.Color3(0.96, 0.62, 0.04);
const MARKER_PX = 11;
/** Distance (px) à laquelle un sommet attire le point mesuré. */
const SNAP_PX = 12;

/** Deux repères et le trait qui les joint ; leur taille à l'écran ne change pas avec le zoom. */
function createRuler(st: ViewportState) {
  const { scene } = st;
  const material = overlayMaterial(scene, 'apexRulerMat', COLOR);
  const balls = [0, 1].map((i) => createMarker(scene, `apexRuler${i}`, 1, material));
  let line: BABYLON.LinesMesh | null = null;
  const observer = scene.onBeforeRenderObservable.add(() =>
    balls.forEach((ball) => ball.isEnabled() && ball.scaling.setAll(pixelSize(st, ball.position) * MARKER_PX)),
  );
  return {
    show(points: readonly BABYLON.Vector3[], joined: boolean) {
      balls.forEach((ball, i) => {
        const at = points[i];
        ball.setEnabled(at !== undefined);
        if (at) ball.position.copyFrom(at);
      });
      line?.dispose();
      line = null;
      if (!joined || points.length < 2) return;
      line = BABYLON.MeshBuilder.CreateLines('apexRulerLine', { points: [...points] }, scene);
      line.color = COLOR;
      line.alpha = 0.99;
      line.alphaIndex = 1000;
      line.isPickable = false;
      if (line.material) line.material.depthFunction = BABYLON.Constants.ALWAYS;
    },
    dispose() {
      scene.onBeforeRenderObservable.remove(observer);
      line?.dispose();
      balls.forEach((ball) => ball.dispose());
      material.dispose();
    },
  };
}

type Ruler = ReturnType<typeof createRuler>;

/** Mesurer : deux points, puis un troisième clic recommence. */
function createMeasureTool(st: ViewportState, ruler: Ruler) {
  let points: SurfacePoint[] = [];
  const refresh = () => {
    const [a, b] = points;
    ruler.show(
      points.map((p) => fromV3(p.at)),
      true,
    );
    emitApex('apex-measure-result', { points: points.length, measure: a && b ? measureBetween(a, b) : null });
  };
  return {
    clear() {
      points = [];
      refresh();
    },
    pick({ point, normal, corners }: FaceHit) {
      const at = snapToCorner(toV3(point), corners, pixelSize(st, point) * SNAP_PX);
      points = [...(points.length === 2 ? [] : points), { at, normal: toV3(normal) }];
      refresh();
    },
  };
}

/** Pose la première face contre la seconde, centre contre centre : le premier modèle tourne et se déplace, l'autre ne bouge pas. */
function joinFaces(st: ViewportState, moving: FaceHit, fixed: FaceHit) {
  const target = fixed.normal.scale(-1);
  const axis = BABYLON.Vector3.Cross(moving.normal, target);
  const angle = Math.atan2(axis.length(), BABYLON.Vector3.Dot(moving.normal, target));
  if (axis.length() < 1e-6) axis.copyFrom(Math.abs(moving.normal.x) < 0.9 ? BABYLON.Axis.X : BABYLON.Axis.Z);
  // Directions opposées : l'axe doit être perpendiculaire à la normale.
  axis.subtractInPlace(moving.normal.scale(BABYLON.Vector3.Dot(axis, moving.normal))).normalize();
  const { model } = moving;
  const local = BABYLON.Vector3.TransformCoordinates(moving.point, model.computeWorldMatrix(true).clone().invert());
  commitTransforms(st);
  if (angle > 1e-5) model.rotate(axis, angle, BABYLON.Space.WORLD);
  const now = BABYLON.Vector3.TransformCoordinates(local, model.computeWorldMatrix(true));
  model.position.addInPlace(fixed.point.subtract(now));
  model.computeWorldMatrix(true);
  commitTransforms(st);
  st.updateHighlight();
  st.updateSelectedPosition();
  st.updateSelectedRotation();
  st.emitTransformState();
}

/** Assembler : une face de la pièce à déplacer, puis une face d'une autre pièce. */
function createAssembleTool(st: ViewportState, ruler: Ruler) {
  let first: FaceHit | null = null;
  const refresh = () => {
    ruler.show(first ? [first.point] : [], false);
    emitApex('apex-assemble-step', { moving: first?.model.name ?? null });
  };
  return {
    clear() {
      first = null;
      refresh();
    },
    pick(hit: FaceHit) {
      const point = fromV3(faceCenter(worldTriangles(hit.model), toV3(hit.point), toV3(hit.normal)));
      const face = { ...hit, point };
      const moving = first;
      // Un second clic sur la même pièce change la face choisie.
      if (!moving || moving.model === hit.model || !st.modelsRef.current.has(moving.model)) first = face;
      else {
        joinFaces(st, moving, face);
        first = null;
      }
      refresh();
    },
  };
}

export function setupViewportMeasure(st: ViewportState) {
  const ruler = createRuler(st);
  const tools: Record<string, ReturnType<typeof createMeasureTool>> = {
    measure: createMeasureTool(st, ruler),
    assemble: createAssembleTool(st, ruler),
  };
  let current: string | null = null;
  const use = (tool: string) => {
    const next = tool in tools ? tool : null;
    if (next === null && current === null) return;
    if (current) tools[current]?.clear();
    current = next;
    if (current) tools[current]?.clear();
  };
  const restart = () => current && tools[current]?.clear();
  const offs = [
    setupFacePicker(st, { isActive: () => current !== null, onPick: (hit) => current && tools[current]?.pick(hit) }),
    onApex('apex-tool-changed', ({ tool }) => use(tool)),
    onApex('apex-space-changed', () => use('select')),
    onApex('apex-measure-clear', restart),
    // Un modèle retiré emporterait les points relevés sur lui.
    onApex('apex-mesh-deleted', restart),
    ruler.dispose,
  ];
  st.scene.onDisposeObservable.addOnce(() => offs.forEach((off) => off()));
}
