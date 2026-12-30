// Régions colorées (R-048) : copie du maillage du moteur, une couleur par région ; la région survolée reste vive, les
// autres s'éteignent. Les modèles du plateau sont masqués tant qu'elle est affichée.
import * as BABYLON from 'babylonjs';
import { regionColor, type RegionSet } from '@/utils/regions';
import { regionStore } from '@/utils/regionStore';
import { activeOrigin, activePlateModels } from './plateModels';
import { plateBottom } from './viewportTetPreview';
import type { ViewportState } from './viewportState';

interface Run {
  set: RegionSet;
  mesh: BABYLON.Mesh;
  hidden: BABYLON.AbstractMesh[];
}

function paint(run: Run, hovered: number | null) {
  const colors = new Float32Array(run.set.faces.length * 12).fill(0.5);
  run.set.regions.forEach((region, index) => {
    const color = BABYLON.Color3.FromHexString(regionColor(index));
    const k = hovered === null || hovered === region.id ? 1 : 0.2;
    for (const face of region.faces) {
      for (let v = 0; v < 3; v++) colors.set([color.r * k, color.g * k, color.b * k, 1], face * 12 + v * 4);
    }
  });
  run.mesh.setVerticesData(BABYLON.VertexBuffer.ColorKind, colors, true);
}

function build(st: ViewportState, set: RegionSet): Run {
  const minZ = set.vertices.reduce((min, v) => Math.min(min, v[2]), Infinity);
  const dy = plateBottom(st) - minZ;
  // Sommets non partagés (une couleur franche par face) ; moteur Z en haut → scène Y en haut.
  const positions = new Float32Array(set.faces.length * 9);
  set.faces.forEach((face, f) =>
    face.forEach((index, v) => {
      const [x, y, z] = set.vertices[index] ?? [0, 0, 0];
      positions.set([x, z + dy, y], f * 9 + v * 3);
    }),
  );
  const data = new BABYLON.VertexData();
  data.positions = positions;
  data.indices = Uint32Array.from({ length: positions.length / 3 }, (_, i) => i);
  const normals = new Float32Array(positions.length);
  BABYLON.VertexData.ComputeNormals(positions, data.indices, normals);
  data.normals = normals;

  const mesh = new BABYLON.Mesh('apexRegions', st.scene);
  data.applyToMesh(mesh, true);
  const origin = activeOrigin();
  mesh.position.set(origin.x, 0, origin.z);
  mesh.isPickable = false;
  const material = new BABYLON.StandardMaterial('apexRegions', st.scene);
  material.specularColor = BABYLON.Color3.Black();
  material.emissiveColor = new BABYLON.Color3(0.25, 0.25, 0.25);
  material.backFaceCulling = false;
  mesh.material = material;

  const hidden = activePlateModels(st).filter((model) => model.isEnabled());
  hidden.forEach((model) => model.setEnabled(false));
  return { set, mesh, hidden };
}

export function setupViewportRegions(st: ViewportState) {
  let run: Run | null = null;
  const clear = () => {
    run?.hidden.forEach((model) => {
      if (!model.isDisposed()) model.setEnabled(true);
    });
    run?.mesh.dispose(false, true);
    if (run) st.gcodeLayer?.setEnabled(st.gcodePreviewActive);
    run = null;
  };
  const sync = () => {
    const { set, shown, hovered } = regionStore.getState();
    if (run && (!shown || run.set !== set)) clear();
    if (!shown || !set) return;
    run ??= build(st, set);
    st.gcodeLayer?.setEnabled(false); // le tracé recouvrirait les régions
    paint(run, hovered);
  };
  const unsubscribe = regionStore.subscribe(sync);
  if (regionStore.getState().set) sync(); // remontage : des régions sont déjà chargées
  st.offRegions = () => {
    unsubscribe();
    clear();
  };
}
