// Animation du maillage tétraédrique pendant le tranchage (Element Ardor) : dès que le moteur a fini la
// tétraédralisation, il publie un échantillon du maillage (core/preview.py → `apex-slice-tet-preview`). Les modèles du
// plateau sont masqués et remplacés par ces tétraèdres : assemblage depuis l'éclaté, arêtes, coupe le long de X, retour
// le long de Z (chorégraphie détaillée dans tetPreviewShaders.ts). Fin du tranchage (`null`) : le maillage disparaît, les
// modèles reviennent.
import * as BABYLON from 'babylonjs';
import { onApex } from '@/events/apexEvents';
import { buildTetPreviewBuffers, engineMinZ } from '@/utils/tetPreviewGeometry';
import { TET_PREVIEW_ATTRIBUTES, TET_PREVIEW_FRAGMENT, TET_PREVIEW_UNIFORMS, TET_PREVIEW_VERTEX } from './tetPreviewShaders';
import type { ViewportState } from './viewportState';

const NAME = 'apexTetPreview';
BABYLON.Effect.ShadersStore[`${NAME}VertexShader`] = TET_PREVIEW_VERTEX;
BABYLON.Effect.ShadersStore[`${NAME}FragmentShader`] = TET_PREVIEW_FRAGMENT;

interface TetPreviewRun {
  mesh: BABYLON.Mesh;
  material: BABYLON.ShaderMaterial;
  observer: BABYLON.Nullable<BABYLON.Observer<BABYLON.Scene>>;
  hidden: BABYLON.AbstractMesh[];
}

/** Bas des modèles du plateau (repère scène), sans descendre sous le plateau (le moteur reçoit le modèle coupé). */
function plateBottom(st: ViewportState): number {
  let min = Infinity;
  st.modelsRef.current.forEach((root) => {
    if (!root.isDisposed()) min = Math.min(min, root.getHierarchyBoundingVectors(true).min.y);
  });
  return Number.isFinite(min) ? Math.max(min, st.PLATE_SURFACE_Y) : st.PLATE_SURFACE_Y;
}

function buildMesh(st: ViewportState, coords: Float32Array): TetPreviewRun {
  const { scene } = st;
  const buffers = buildTetPreviewBuffers(coords, plateBottom(st) - engineMinZ(coords));
  const mesh = new BABYLON.Mesh(NAME, scene);
  const data = new BABYLON.VertexData();
  data.positions = buffers.positions;
  data.normals = buffers.normals;
  data.indices = Uint32Array.from({ length: buffers.positions.length / 3 }, (_, i) => i);
  data.applyToMesh(mesh, false);
  // Noms d'attributs : jamais un mot réservé de GLSL ES 3.00 (cf. tetPreviewShaders.ts).
  mesh.setVerticesData('tetCenter', buffers.centroids, false, 3);
  mesh.setVerticesData('tetBary', buffers.barys, false, 3);
  mesh.setVerticesData('tetSeed', buffers.seeds, false, 1);
  mesh.isPickable = false;
  mesh.alwaysSelectAsActiveMesh = true; // les sommets bougent dans le shader : la boîte englobante ne suffit plus

  const material = new BABYLON.ShaderMaterial(NAME, scene, { vertex: NAME, fragment: NAME }, {
    attributes: TET_PREVIEW_ATTRIBUTES,
    uniforms: TET_PREVIEW_UNIFORMS,
  });
  material.backFaceCulling = false;
  const center = new BABYLON.Vector3(
    (buffers.min[0] + buffers.max[0]) / 2, (buffers.min[1] + buffers.max[1]) / 2, (buffers.min[2] + buffers.max[2]) / 2);
  material.setVector3('center', center);
  material.setVector3('boxMin', new BABYLON.Vector3(...buffers.min));
  material.setVector3('boxSize', new BABYLON.Vector3(
    buffers.max[0] - buffers.min[0], buffers.max[1] - buffers.min[1], buffers.max[2] - buffers.min[2]));
  material.setFloat('time', 0);
  mesh.material = material;

  const start = performance.now();
  const observer = scene.onBeforeRenderObservable.add(() => {
    material.setFloat('time', (performance.now() - start) / 1000);
  });
  // Les modèles ne sont masqués qu'une fois le shader compilé : s'il échoue, ils restent visibles.
  const hidden: BABYLON.AbstractMesh[] = [];
  material.onCompiled = () => {
    if (hidden.length || mesh.isDisposed()) return;
    st.modelsRef.current.forEach((root) => {
      if (!root.isDisposed() && root.isEnabled()) {
        root.setEnabled(false);
        hidden.push(root);
      }
    });
  };
  material.onError = (_effect, errors) => {
    console.error('Shader du maillage tétraédrique :', errors);
    mesh.setEnabled(false);
  };
  return { mesh, material, observer, hidden };
}

function disposeRun(st: ViewportState, run: TetPreviewRun | null): void {
  if (!run) return;
  st.scene.onBeforeRenderObservable.remove(run.observer);
  run.mesh.dispose();
  run.material.dispose();
  for (const root of run.hidden) if (!root.isDisposed()) root.setEnabled(true);
}

export function setupViewportTetPreview(st: ViewportState) {
  let run: TetPreviewRun | null = null;
  const off = onApex('apex-slice-tet-preview', (detail) => {
    disposeRun(st, run);
    run = null;
    if (!detail || detail.coords.length < 12 || st.scene.isDisposed) return;
    try {
      run = buildMesh(st, detail.coords);
    } catch (err) {
      console.error('Aperçu du maillage tétraédrique impossible :', err);
    }
  });
  Object.assign(st, {
    offTetPreview: () => {
      off();
      disposeRun(st, run);
      run = null;
    },
  });
}
