import * as BABYLON from 'babylonjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setModelEdges } from '@/utils/modelEdgePrefs';
import type { EdgeReply, EdgeRequest } from '@/workers/modelEdges.worker';
import { extractFeatureChains } from '../meshFeatureEdges';
import { setupViewportModelEdges } from './viewportModelEdges';
import type { ViewportState } from './viewportState';

const requests = vi.hoisted(() => ({ count: 0 }));
// Le vrai calcul, sans fil séparé : la réponse arrive tout de suite.
vi.mock('@/workers/modelEdges.worker?worker&inline', () => ({
  default: class {
    onmessage: ((event: { data: EdgeReply }) => void) | null = null;
    postMessage({ id, positions, indices, radius }: EdgeRequest) {
      requests.count += 1;
      this.onmessage?.({ data: { id, chains: extractFeatureChains(positions, indices, radius) } });
    }
    terminate() {}
  },
}));

const scene = new BABYLON.Scene(new BABYLON.NullEngine());
const models = new Set<BABYLON.AbstractMesh>();
const st = { scene, modelsRef: { current: models }, gcodePreviewActive: false } as unknown as ViewportState;
setupViewportModelEdges(st);

/** Deux images : la demande part à la première, le tracé apparaît au plus tard à la seconde. */
const frames = () => [1, 2].forEach(() => scene.onBeforeRenderObservable.notifyObservers(scene));
const outlines = () => scene.meshes.filter((m) => m.name === 'apexModelEdges');

describe('arêtes des modèles en noir', () => {
  let box: BABYLON.Mesh;
  beforeEach(() => {
    requests.count = 0;
    box = BABYLON.MeshBuilder.CreateBox('box', { size: 20 }, scene);
    models.add(box);
  });
  afterEach(() => {
    setModelEdges(false);
    st.gcodePreviewActive = false;
    models.clear();
    frames();
    box.dispose();
  });

  it('ne calcule et ne dessine rien par défaut', () => {
    frames();
    expect(requests.count).toBe(0);
    expect(outlines()).toHaveLength(0);
  });

  it('souligne le modèle, le suit, et disparaît avec le réglage', () => {
    setModelEdges(true);
    frames();
    box.position.x = 50;
    frames();
    const [lines] = outlines();
    expect(lines?.getTotalVertices()).toBe(12 * 4);
    expect(lines?.getWorldMatrix().getTranslation().x).toBe(50);
    expect(lines?.isPickable).toBe(false);
    setModelEdges(false);
    frames();
    expect(outlines()).toHaveLength(0);
  });

  it("partage le calcul entre les copies d'un modèle et retire le tracé d'un modèle supprimé", () => {
    const copy = box.clone('copie');
    models.add(copy);
    setModelEdges(true);
    frames();
    expect(outlines()).toHaveLength(2);
    expect(requests.count).toBe(1);
    models.delete(copy);
    frames();
    expect(outlines()).toHaveLength(1);
    copy.dispose();
  });

  it('suit la transparence du modèle et se cache avec lui', () => {
    setModelEdges(true);
    box.visibility = 0.4;
    frames();
    expect(outlines()[0]?.material?.alpha).toBe(0.4);
    box.setEnabled(false);
    frames();
    expect(outlines()[0]?.isEnabled()).toBe(false);
  });

  it('ne dessine rien en Prévisualisation G-code', () => {
    st.gcodePreviewActive = true;
    setModelEdges(true);
    frames();
    expect(outlines()).toHaveLength(0);
  });
});
