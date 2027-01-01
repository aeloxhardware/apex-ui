// Modèle de la scène ↔ triangles à plat : lecture en coordonnées de la scène, et maillage neuf fait d'une partie d'un modèle (coupe,
// division en objets).
import * as BABYLON from 'babylonjs';
import { bounds, faceCross, flatNormals } from '@/utils/cutPlane';
import { createOrcaModelMaterial, defaultModelColor } from '../orcaModelMaterial';
import type { ViewportState } from './viewportState';

/** Ajoute les triangles d'un maillage, en coordonnées du monde (sens rétabli si la matrice est un miroir). */
function appendWorldTriangles(mesh: BABYLON.AbstractMesh, out: number[]) {
  const pos = mesh.getVerticesData(BABYLON.VertexBuffer.PositionKind);
  if (!pos) return;
  const world = mesh.computeWorldMatrix(true);
  const indices = mesh.getIndices();
  const count = indices ? indices.length : pos.length / 3;
  const order = world.determinant() < 0 ? [0, 2, 1] : [0, 1, 2];
  const v = new BABYLON.Vector3();
  const corner = indices ? (c: number) => indices[c] ?? 0 : (c: number) => c;
  for (let t = 0; t + 2 < count; t += 3) {
    for (const k of order) {
      const i = 3 * corner(t + k);
      BABYLON.Vector3.TransformCoordinatesFromFloatsToRef(pos[i] as number, pos[i + 1] as number, pos[i + 2] as number, world, v);
      out.push(v.x, v.y, v.z);
    }
  }
}

/** Triangles d'un modèle, parties comprises, en coordonnées de la scène (9 nombres par triangle). */
export function worldTriangles(model: BABYLON.AbstractMesh): number[] {
  model.computeWorldMatrix(true);
  const out: number[] = [];
  for (const mesh of [model, ...model.getChildMeshes(false)]) appendWorldTriangles(mesh, out);
  return out;
}

/** Les trois sommets du triangle `t` (positions locales). */
function localTriangle(pos: ArrayLike<number>, indices: ArrayLike<number> | null, t: number): number[] {
  return [0, 1, 2].flatMap((k) => {
    const i = 3 * (indices ? (indices[t + k] as number) : t + k);
    return [pos[i] as number, pos[i + 1] as number, pos[i + 2] as number];
  });
}

/**
 * Convention des normales du modèle : +1 si elles suivent (b − a) × (c − a), −1 sinon (selon le chargeur, un STL peut
 * arriver dans l'un ou l'autre sens). Lue sur le premier triangle non dégénéré qui porte des normales.
 */
function normalSign(model: BABYLON.AbstractMesh): 1 | -1 {
  for (const mesh of [model, ...model.getChildMeshes(false)]) {
    const sign = meshNormalSign(mesh);
    if (sign !== 0) return sign;
  }
  return 1;
}

/** Convention d'un maillage, ou 0 s'il n'a pas de normales (ou seulement des triangles dégénérés). */
function meshNormalSign(mesh: BABYLON.AbstractMesh): 1 | -1 | 0 {
  const pos = mesh.getVerticesData(BABYLON.VertexBuffer.PositionKind);
  const nor = mesh.getVerticesData(BABYLON.VertexBuffer.NormalKind);
  if (!pos || !nor) return 0;
  const indices = mesh.getIndices();
  const count = Math.min(indices ? indices.length : pos.length / 3, 3000);
  for (let t = 0; t + 2 < count; t += 3) {
    const [x, y, z] = faceCross(localTriangle(pos, indices, t), 0);
    const i = 3 * (indices ? (indices[t] as number) : t);
    const d = x * (nor[i] as number) + y * (nor[i + 1] as number) + z * (nor[i + 2] as number);
    if (Math.abs(d) > 1e-12) return d > 0 ? 1 : -1;
  }
  return 0;
}

/** Matière du morceau : celle du modèle s'il la porte lui-même (STL), sinon la teinte par défaut (les textures d'un glTF ne suivent pas la coupe). */
function partMaterial(st: ViewportState, source: BABYLON.AbstractMesh): BABYLON.Material {
  const own = source.getVerticesData(BABYLON.VertexBuffer.PositionKind) ? source.material : null;
  return own ?? createOrcaModelMaterial('stlDefaultMat', st.scene, defaultModelColor());
}

/** Maillage d'un morceau, pivot au centre de sa boîte englobante (comme un modèle importé). Désactivé jusqu'à sa pose. */
export function buildPart(st: ViewportState, source: BABYLON.AbstractMesh, tris: number[], name: string): BABYLON.Mesh {
  const { min, max } = bounds(tris);
  const center = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  const positions = new Float32Array(tris.length);
  for (let i = 0; i < tris.length; i++) positions[i] = (tris[i] ?? 0) - (center[i % 3] ?? 0);
  const indices = new Uint32Array(tris.length / 3).map((_, i) => i);
  const normals = flatNormals(tris, normalSign(source));
  const data = new BABYLON.VertexData();
  Object.assign(data, { positions, indices, normals });
  const mesh = new BABYLON.Mesh(name, st.scene);
  data.applyToMesh(mesh);
  mesh.position.set(center[0] ?? 0, center[1] ?? 0, center[2] ?? 0);
  mesh.material = partMaterial(st, source);
  mesh.setEnabled(false);
  return mesh;
}
