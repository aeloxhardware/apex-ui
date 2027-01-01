// Modes d'affichage de Préparation (utils/viewModes.ts) : rayons X, focus, surplombs, fil de fer, étiquettes, centre de masse. Rien n'est
// ajouté aux modèles eux-mêmes : les repères sont des objets à part, absents des exports et de l'historique.
import * as BABYLON from 'babylonjs';
import { centerOfMass } from '@/utils/meshSoup';
import { getViewModes, modelOpacity, type ViewMode } from '@/utils/viewModes';
import { setOverhangShading } from '../orcaModelMaterial';
import { isPrintable } from './plateModels';
import { worldTriangles } from './viewportMeshParts';
import type { ViewportState } from './viewportState';
import styles from './ModelLabels.module.scss';

const WIRE_COLOR = new BABYLON.Color3(0.08, 0.1, 0.14);
const MASS_COLOR = new BABYLON.Color3(0.96, 0.62, 0.04);
const MASS_SIZE_MM = 4;

const partsOf = (model: BABYLON.AbstractMesh) => [model, ...model.getChildMeshes(false)].filter((m) => m.getTotalVertices() > 0);

function liveModels(st: ViewportState): BABYLON.AbstractMesh[] {
  return Array.from(st.modelsRef.current).filter((m) => !m.isDisposed());
}

function applyOpacity(st: ViewportState, modes: ReadonlySet<ViewMode>) {
  const selection = st.selectedMeshesRef.current;
  for (const model of liveModels(st)) {
    const state = { selected: selection.has(model), anySelected: selection.size > 0, printable: isPrintable(model) };
    const opacity = modelOpacity(modes, state);
    partsOf(model).forEach((part) => (part.visibility = opacity));
  }
}

function flatMaterial(scene: BABYLON.Scene, name: string, color: BABYLON.Color3): BABYLON.StandardMaterial {
  const material = new BABYLON.StandardMaterial(name, scene);
  material.disableLighting = true;
  material.emissiveColor = color;
  return material;
}

/** Fil de fer : un double du maillage (même géométrie) dessiné en arêtes, qui suit la partie qu'il double. */
function createWireframes(st: ViewportState) {
  const { scene } = st;
  const material = flatMaterial(scene, 'apexWireframeMat', WIRE_COLOR);
  material.wireframe = true;
  material.zOffset = -1;
  const doubles = new Map<BABYLON.AbstractMesh, BABYLON.Mesh>();
  const add = (part: BABYLON.AbstractMesh) => {
    if (doubles.has(part) || !(part instanceof BABYLON.Mesh) || !part.geometry) return;
    const double = new BABYLON.Mesh('apexWireframe', scene);
    part.geometry.applyToMesh(double);
    double.material = material;
    double.isPickable = false;
    doubles.set(part, double);
  };
  return {
    update(on: boolean) {
      if (!on && doubles.size === 0) return;
      const wanted = new Set(on ? liveModels(st).flatMap(partsOf) : []);
      doubles.forEach((double, part) => {
        if (wanted.has(part)) return;
        double.dispose();
        doubles.delete(part);
      });
      wanted.forEach(add);
      doubles.forEach((double, part) => {
        double.setEnabled(part.isEnabled() && part.isVisible);
        double.freezeWorldMatrix(part.computeWorldMatrix(true));
      });
    },
    dispose: () => material.dispose(),
  };
}

/** Ce qui change le centre de masse : les modèles pris en compte et leur pose. */
const poseKey = (models: BABYLON.AbstractMesh[]) =>
  models
    .map(
      (m) =>
        `${m.uniqueId}:${m
          .computeWorldMatrix(true)
          .asArray()
          .map((v) => v.toFixed(3))
          .join()}`,
    )
    .join('|');

function massCenterOf(models: BABYLON.AbstractMesh[]): BABYLON.Vector3 | null {
  const sum = new BABYLON.Vector3();
  let volume = 0;
  for (const model of models) {
    const mass = centerOfMass(worldTriangles(model));
    if (!mass) continue;
    sum.addInPlace(new BABYLON.Vector3(...mass.center).scaleInPlace(mass.volume));
    volume += mass.volume;
  }
  return volume > 0 ? sum.scaleInPlace(1 / volume) : null;
}

/** Centre de masse de la sélection, ou de tous les modèles : une bille vue à travers la matière. */
function createMassMarker(st: ViewportState) {
  const ball = BABYLON.MeshBuilder.CreateSphere('apexMassCenter', { diameter: MASS_SIZE_MM, segments: 16 }, st.scene);
  ball.material = flatMaterial(st.scene, 'apexMassCenterMat', MASS_COLOR);
  // À peine transparente : seuls les objets transparents sont dessinés après les modèles, dans l'ordre d'`alphaIndex`.
  ball.material.alpha = 0.99;
  ball.material.disableDepthWrite = true;
  ball.material.depthFunction = BABYLON.Constants.ALWAYS;
  ball.alphaIndex = 1000;
  ball.isPickable = false;
  ball.setEnabled(false);
  let known = '';
  let center: BABYLON.Vector3 | null = null;
  let pending = false;
  return (on: boolean) => {
    const selected = liveModels(st).filter((m) => st.selectedMeshesRef.current.has(m));
    const models = on ? (selected.length > 0 ? selected : liveModels(st)) : [];
    const key = poseKey(models);
    // Pas de calcul pendant un glissement : le centre est repris une fois la pose stable d'une image à l'autre.
    if (key !== known) [known, center, pending] = [key, null, true];
    else if (pending) [center, pending] = [massCenterOf(models), false];
    ball.setEnabled(center !== null && models.some((m) => m.isEnabled()));
    if (center) ball.position.copyFrom(center);
  };
}

/** Nom de chaque modèle, au-dessus de lui, par-dessus la vue. */
function createLabels(st: ViewportState) {
  const layer = document.createElement('div');
  layer.className = styles.layer ?? '';
  st.canvas.parentElement?.appendChild(layer);
  const tags = new Map<BABYLON.AbstractMesh, HTMLDivElement>();
  const tagOf = (model: BABYLON.AbstractMesh) => {
    const tag = tags.get(model) ?? document.createElement('div');
    if (!tags.has(model)) {
      tag.className = styles.label ?? '';
      layer.appendChild(tag);
      tags.set(model, tag);
    }
    return tag;
  };
  const place = (model: BABYLON.AbstractMesh) => {
    const { scene, engine, camera, canvas } = st;
    const { min, max } = model.getHierarchyBoundingVectors(true);
    const top = new BABYLON.Vector3((min.x + max.x) / 2, max.y, (min.z + max.z) / 2);
    const viewport = camera.viewport.toGlobal(engine.getRenderWidth(), engine.getRenderHeight());
    const p = BABYLON.Vector3.Project(top, BABYLON.Matrix.IdentityReadOnly, scene.getTransformMatrix(), viewport);
    const tag = tagOf(model);
    if (tag.textContent !== model.name) tag.textContent = model.name;
    tag.style.display = model.isEnabled() && p.z > 0 && p.z < 1 ? '' : 'none';
    const x = (p.x * canvas.clientWidth) / engine.getRenderWidth();
    const y = (p.y * canvas.clientHeight) / engine.getRenderHeight();
    tag.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  };
  return {
    update(on: boolean) {
      const models = on ? liveModels(st) : [];
      tags.forEach((tag, model) => {
        if (models.includes(model)) return;
        tag.remove();
        tags.delete(model);
      });
      models.forEach(place);
    },
    dispose: () => layer.remove(),
  };
}

export function setupViewportViewModes(st: ViewportState) {
  const { scene } = st;
  const wireframes = createWireframes(st);
  const labels = createLabels(st);
  const markMass = createMassMarker(st);
  let applied = '';
  const update = () => {
    const modes = st.gcodePreviewActive ? new Set<ViewMode>() : getViewModes();
    const names = (models: Iterable<BABYLON.AbstractMesh>) => Array.from(models, (m) => `${m.uniqueId}${isPrintable(m)}`).join();
    const key = `${[...modes].join()}/${names(st.modelsRef.current)}/${names(st.selectedMeshesRef.current)}`;
    if (key !== applied) applyOpacity(st, modes);
    applied = key;
    setOverhangShading(modes.has('overhang') ? st.PLATE_SURFACE_Y : null);
    wireframes.update(modes.has('wireframe'));
    markMass(modes.has('mass'));
    labels.update(modes.has('labels'));
  };
  const observer = scene.onBeforeRenderObservable.add(update);
  scene.onDisposeObservable.addOnce(() => {
    scene.onBeforeRenderObservable.remove(observer);
    labels.dispose();
    wireframes.dispose();
  });
}
