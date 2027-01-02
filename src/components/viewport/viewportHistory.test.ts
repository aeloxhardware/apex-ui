import { describe, expect, it, vi } from 'vitest';
import type * as BABYLON from 'babylonjs';
import type { ViewportState } from './viewportState';

vi.stubGlobal('window', new EventTarget());
vi.mock('@/utils/projectSave', () => ({ markProjectDirty: vi.fn() }));
vi.mock('./viewportPoses', () => ({ capturePose: (mesh: unknown) => ({ mesh }), poseChanged: () => false, applyPose: vi.fn() }));
vi.mock('./viewportSelectionActions', () => ({ clearSelection: vi.fn(), describeSubMeshes: () => [] }));
const { recordCreatedModels, removeModels, replaceModels, stepHistory } = await import('./viewportHistory');

function fakeModel(name: string): BABYLON.AbstractMesh {
  let gone = false;
  return { name, setEnabled: vi.fn(), isDisposed: () => gone, dispose: () => (gone = true) } as unknown as BABYLON.AbstractMesh;
}

function plate(...models: BABYLON.AbstractMesh[]) {
  const st = {
    modelsRef: { current: new Set(models) },
    selectedMeshesRef: { current: new Set() },
    currentToolRef: { current: 'select' },
    setSelectedMeshName: vi.fn(),
    updateHighlight: vi.fn(),
    modelHistory: { undo: [], redo: [], baseline: new Map(), settleTimer: null },
  } as unknown as ViewportState;
  return { st, names: () => Array.from(st.modelsRef.current, (m) => m.name) };
}

describe('historique des modèles', () => {
  it('rend un modèle supprimé, rendu, puis supprimé de nouveau', () => {
    const model = fakeModel('a');
    const { st, names } = plate(model);
    for (let i = 0; i < 2; i++) {
      removeModels(st, [model]);
      stepHistory(st, 'undo');
    }
    expect(names()).toEqual(['a']);
    expect(model.isDisposed()).toBe(false);
  });

  it('rend le modèle d’origine après deux remplacements annulés, et détruit le premier résultat', () => {
    const [model, first, second] = [fakeModel('a'), fakeModel('b'), fakeModel('c')];
    const { st, names } = plate(model);
    replaceModels(st, [model], [first]);
    stepHistory(st, 'undo');
    replaceModels(st, [model], [second]);
    expect(first.isDisposed()).toBe(true);
    stepHistory(st, 'undo');
    expect(names()).toEqual(['a']);
  });

  it('garde un modèle supprimé dont la création sort de l’historique', () => {
    const model = fakeModel('a');
    const { st, names } = plate(model);
    recordCreatedModels(st, [model]);
    for (let i = 0; i < 29; i++) recordCreatedModels(st, [fakeModel(`x${i}`)]);
    removeModels(st, [model]);
    stepHistory(st, 'undo');
    expect(names()).toContain('a');
  });
});
