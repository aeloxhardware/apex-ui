// Outils qui refont un modèle ou en ajoutent : opérations booléennes, simplifier, ajouter ou retirer une instance. Chaque résultat passe par
// l'historique : un seul Ctrl+Z rend les modèles d'origine.
import type * as BABYLON from 'babylonjs';
import { emitApex, onApex, type ApexEventMap } from '@/events/apexEvents';
import { centerOfMass, flipTriangles } from '@/utils/meshSoup';
import { combineSolids } from '@/utils/solids';
import SimplifyWorker from '@/workers/simplify.worker?worker&inline';
import { recordCreatedModels, removeModels, replaceModels } from './viewportHistory';
import { liveModels } from './plateModels';
import { buildPart, worldTriangles } from './viewportMeshParts';
import type { ViewportState } from './viewportState';

const MIN_TRIANGLES = 4;
const NOTHING_TO_SIMPLIFY = 'Aucun triangle ne peut être retiré sans déformer la forme.';

interface ModelMetadata {
  /** Repère commun à un modèle et à ses instances. */
  apexInstance?: number;
}

const selectedModels = (st: ViewportState) => liveModels(st).filter((m) => st.selectedMeshesRef.current.has(m));
const triangleCount = (model: BABYLON.AbstractMesh) =>
  [model, ...model.getChildMeshes(false)].reduce((sum, m) => sum + Math.floor(m.getTotalIndices() / 3), 0);

/** Maillage neuf qui remplacera `source` : même nom, même sens des faces, mêmes options (imprimable, verrou). */
function rebuilt(st: ViewportState, source: BABYLON.AbstractMesh, outward: number[], inverted: boolean): BABYLON.Mesh {
  const part = buildPart(st, source, inverted ? flipTriangles(outward) : outward, source.name);
  const { apexInstance: _instance, ...options } = (source.metadata ?? {}) as ModelMetadata;
  part.metadata = options;
  return part;
}

/**
 * Refait des modèles par un calcul qui dure, puis les remplace d'un coup. Abandonne si l'un d'eux a changé entre-temps : le résultat
 * serait à son ancienne place. `compute` rend des triangles tournés vers l'extérieur, un jeu par modèle refait.
 */
export async function rebuildModels(
  st: ViewportState,
  sources: BABYLON.AbstractMesh[],
  compute: (tris: number[][]) => Promise<number[][]>,
): Promise<void> {
  const pose = () => sources.map((m) => (st.modelsRef.current.has(m) ? m.computeWorldMatrix(true).asArray().join() : 'absent')).join('|');
  const before = pose();
  emitApex('apex-tool-status', { busy: true, error: null });
  try {
    const tris = sources.map(worldTriangles);
    const results = await compute(tris);
    if (st.scene.isDisposed) return;
    if (pose() !== before) throw new Error('Un modèle a bougé pendant le calcul : recommencez.');
    if (results.some((result) => result.length === 0)) throw new Error('Il ne resterait aucune matière : rien n’a été changé.');
    const parts = results.map((result, i) => {
      const source = sources[i] as BABYLON.AbstractMesh;
      return rebuilt(st, source, result, centerOfMass(tris[i] ?? [])?.inverted === true);
    });
    emitApex('apex-tool-status', { busy: false, error: null });
    replaceModels(st, sources, parts);
  } catch (error) {
    console.warn(error);
    emitApex('apex-tool-status', { busy: false, error: error instanceof Error ? error.message : String(error) });
  }
}

function performBoolean(st: ViewportState, { op, base }: ApexEventMap['apex-boolean-perform']) {
  const chosen = selectedModels(st);
  const first = chosen.find((m) => m.name === base);
  if (!first || chosen.length < 2) return;
  void rebuildModels(st, [first, ...chosen.filter((m) => m !== first)], async (tris) => [await combineSolids(op, tris)]);
}

function simplifyInWorker(tris: number[], keep: number): Promise<number[]> {
  const worker = new SimplifyWorker();
  const data = Float32Array.from(tris);
  return new Promise<number[]>((resolve, reject) => {
    worker.onmessage = ({ data: result }: MessageEvent<Float32Array>) => resolve(Array.from(result));
    worker.onerror = (event) => reject(new Error(`Simplification impossible : ${event.message}`));
    worker.postMessage({ tris: data, target: Math.max(MIN_TRIANGLES, Math.round((tris.length / 9) * keep)) }, [data.buffer]);
  }).finally(() => worker.terminate());
}

function announceSimplifyTarget(st: ViewportState) {
  const models = selectedModels(st);
  emitApex('apex-simplify-target', { count: models.length, triangles: models.reduce((sum, m) => sum + triangleCount(m), 0) });
}

// --- Instances -------------------------------------------------------------------------------------

const instanceOf = (model: BABYLON.AbstractMesh) => (model.metadata as ModelMetadata | null)?.apexInstance;

/** Modèles du même groupe que `model`, du plus ancien au plus récent (une annulation remet un modèle en fin de liste : son numéro, lui, reste). */
function siblings(st: ViewportState, model: BABYLON.AbstractMesh): BABYLON.AbstractMesh[] {
  const group = instanceOf(model);
  if (group === undefined) return [model];
  return liveModels(st)
    .filter((m) => instanceOf(m) === group)
    .sort((a, b) => a.uniqueId - b.uniqueId);
}

/** Un modèle par groupe d'instances : deux copies sélectionnées ne comptent que pour une. */
function onePerGroup(st: ViewportState): BABYLON.AbstractMesh[] {
  const chosen = selectedModels(st);
  return chosen.filter((m, i) => chosen.findIndex((other) => siblings(st, m).includes(other)) === i);
}

function addInstances(st: ViewportState) {
  const added = onePerGroup(st).flatMap((model) => {
    model.metadata = { ...(model.metadata ?? {}), apexInstance: instanceOf(model) ?? model.uniqueId };
    const copy = st.cloneModelToPlate(model);
    if (!copy) return [];
    copy.metadata = { ...model.metadata };
    return [copy];
  });
  if (added.length > 0) recordCreatedModels(st, added);
  emitApex('apex-request-mesh-list');
}

function removeInstances(st: ViewportState) {
  const extra = onePerGroup(st).flatMap((model) => {
    const group = siblings(st, model);
    return group.length > 1 ? group.slice(-1) : [];
  });
  const kept = selectedModels(st).find((m) => !extra.includes(m));
  removeModels(st, extra);
  // La suppression vide la sélection : on la rend, pour pouvoir continuer à retirer.
  const next = kept ?? liveModels(st).find((m) => extra.some((gone) => instanceOf(gone) === instanceOf(m)));
  if (next) emitApex('apex-select-model', { name: next.name });
}

/** Annonce les modèles qui ont au moins une autre instance : « Retirer une instance » n'a de sens que pour eux. */
function announceInstances(st: ViewportState) {
  const names = liveModels(st)
    .filter((m) => siblings(st, m).length > 1)
    .map((m) => m.name);
  emitApex('apex-instanced-models', { names });
}

export function setupViewportSolidTools(st: ViewportState) {
  let simplifying = false;
  const offs = [
    onApex('apex-boolean-perform', (request) => performBoolean(st, request)),
    onApex('apex-simplify-perform', ({ keep }) => {
      const compute = async (tris: number[][]) => {
        const results = await Promise.all(tris.map((t) => simplifyInWorker(t, keep)));
        if (results.every((result, i) => result.length === tris[i]?.length)) throw new Error(NOTHING_TO_SIMPLIFY);
        return results;
      };
      // Vers l'extérieur, comme le rend une opération booléenne : `rebuildModels` remet ensuite le sens du modèle.
      const outward = async (tris: number[][]) =>
        (await compute(tris)).map((result) => (centerOfMass(result)?.inverted ? flipTriangles(result) : result));
      const models = selectedModels(st);
      if (models.length > 0) void rebuildModels(st, models, outward);
    }),
    onApex('apex-simplify-target-request', () => announceSimplifyTarget(st)),
    onApex('apex-tool-changed', ({ tool }) => (simplifying = tool === 'simplify')),
    onApex('apex-mesh-selected', () => simplifying && announceSimplifyTarget(st)),
    onApex('apex-add-instance', () => addInstances(st)),
    onApex('apex-remove-instance', () => removeInstances(st)),
    onApex('apex-slice-models', () => announceInstances(st)),
  ];
  st.scene.onDisposeObservable.addOnce(() => offs.forEach((off) => off()));
}
