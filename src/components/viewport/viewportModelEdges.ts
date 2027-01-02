// Arêtes des modèles tracées en noir (bouton du cube de vue, désactivé par défaut). Comme les modes d'affichage, le tracé est un
// objet à part qui suit la partie qu'il souligne : absent des exports, du tranchage et de l'historique.
import * as BABYLON from 'babylonjs';
import { areModelEdgesShown } from '@/utils/modelEdgePrefs';
import type { EdgeReply, EdgeRequest } from '@/workers/modelEdges.worker';
import EdgeWorker from '@/workers/modelEdges.worker?worker&inline';
import { createScreenLines } from '../screenLine';
import { liveModels, partsOf } from './plateModels';
import type { ViewportState } from './viewportState';

const EDGE_WIDTH_PX = 1.5;

type Chains = number[][];

function edgeRequest(id: number, part: BABYLON.AbstractMesh): EdgeRequest {
  const positions = Float32Array.from(part.getVerticesData(BABYLON.VertexBuffer.PositionKind) ?? []);
  const shared = part.getIndices();
  const indices = shared?.length ? Uint32Array.from(shared) : Uint32Array.from({ length: positions.length / 3 }, (_, i) => i);
  return { id, positions, indices, radius: part.getBoundingInfo().boundingSphere.radius };
}

/** Arêtes de chaque géométrie, calculées une seule fois : les copies d'un modèle partagent la sienne. */
function createEdgeFinder() {
  let worker: Worker | null = null;
  const found = new WeakMap<BABYLON.Geometry, Chains | 'pending'>();
  const waiting = new Map<number, BABYLON.Geometry>();
  const start = () => {
    const started = new EdgeWorker();
    started.onmessage = ({ data }: MessageEvent<EdgeReply>) => {
      const geometry = waiting.get(data.id);
      waiting.delete(data.id);
      if (geometry) found.set(geometry, data.chains);
    };
    started.onerror = (event) => console.warn(`Arêtes du modèle non calculées : ${event.message}`);
    return started;
  };
  return {
    /** Arêtes de la partie, ou `null` tant que le calcul n'est pas fini. */
    chainsOf(part: BABYLON.Mesh, geometry: BABYLON.Geometry): Chains | null {
      const known = found.get(geometry);
      if (known) return known === 'pending' ? null : known;
      found.set(geometry, 'pending');
      waiting.set(geometry.uniqueId, geometry);
      const request = edgeRequest(geometry.uniqueId, part);
      worker ??= start();
      worker.postMessage(request, [request.positions.buffer, request.indices.buffer]);
      return null;
    },
    dispose: () => worker?.terminate(),
  };
}

const toPoints = (flat: number[]) => Array.from({ length: flat.length / 3 }, (_, i) => BABYLON.Vector3.FromArray(flat, i * 3));

interface Outline {
  geometry: BABYLON.Geometry;
  lines: BABYLON.Mesh;
}

/** Le tracé suit la pose, la présence et l'opacité (rayons X, apparition) de sa partie. */
function follow(part: BABYLON.AbstractMesh, { lines }: Outline) {
  lines.setEnabled(part.isEnabled() && part.isVisible && part.visibility > 0);
  lines.freezeWorldMatrix(part.computeWorldMatrix(true));
  if (lines.material) lines.material.alpha = part.visibility;
}

export function setupViewportModelEdges(st: ViewportState) {
  const { scene } = st;
  const finder = createEdgeFinder();
  const outlines = new Map<BABYLON.AbstractMesh, Outline>();
  const add = (part: BABYLON.AbstractMesh) => {
    if (outlines.has(part) || !(part instanceof BABYLON.Mesh) || !part.geometry) return;
    const chains = finder.chainsOf(part, part.geometry);
    if (!chains?.length) return;
    const lines = createScreenLines(scene, 'apexModelEdges', chains.map(toPoints), BABYLON.Color3.Black(), EDGE_WIDTH_PX);
    outlines.set(part, { geometry: part.geometry, lines });
  };
  const update = () => {
    const shown = areModelEdgesShown() && !st.gcodePreviewActive;
    if (!shown && outlines.size === 0) return;
    const wanted = new Set(shown ? liveModels(st).flatMap(partsOf) : []);
    outlines.forEach(({ geometry, lines }, part) => {
      if (wanted.has(part) && (part as BABYLON.Mesh).geometry === geometry) return;
      lines.dispose(false, true);
      outlines.delete(part);
    });
    wanted.forEach(add);
    outlines.forEach((outline, part) => follow(part, outline));
  };
  const observer = scene.onBeforeRenderObservable.add(update);
  scene.onDisposeObservable.addOnce(() => {
    scene.onBeforeRenderObservable.remove(observer);
    finder.dispose();
  });
}
