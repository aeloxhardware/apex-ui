import { afterEach, describe, expect, it, vi } from 'vitest';
import { onApex } from '@/events/apexEvents';
import { saveThenStartNewProject, startNewProject } from './newProject';
import { getCurrentProjectPath, isProjectDirty, markProjectDirty, setCurrentProjectPath } from './projectSave';

vi.mock('@/utils/spaceStash', () => ({ stashPeekBytes: async () => null, stashPeekText: async () => null }));

describe('nouveau projet', () => {
  afterEach(() => vi.unstubAllGlobals());

  const setup = (desktop: Record<string, unknown>) => {
    vi.stubGlobal('window', Object.assign(new EventTarget(), { apexDesktop: desktop }));
    const cleared = vi.fn();
    onApex('apex-new-project', cleared);
    onApex('apex-export-plate-3mf', ({ resolve }) => resolve(Promise.resolve(new Uint8Array([1])), 'a.stl'));
    setCurrentProjectPath('C:/p/a.3mf');
    markProjectDirty();
    return cleared;
  };

  it('vide le plateau, oublie le fichier et lève l’état « modifié »', () => {
    const cleared = setup({});
    startNewProject();
    expect(cleared).toHaveBeenCalledTimes(1);
    expect(getCurrentProjectPath()).toBeNull();
    expect(isProjectDirty()).toBe(false);
  });

  it('« Enregistrer » écrit le projet avant de vider', async () => {
    const saveProjectTo = vi.fn(async () => ({ path: 'C:/p/a.3mf' }));
    const cleared = setup({ saveProjectTo });
    expect(await saveThenStartNewProject()).toBe(true);
    expect(saveProjectTo).toHaveBeenCalledTimes(1);
    expect(cleared).toHaveBeenCalledTimes(1);
  });

  it('n’efface rien si l’enregistrement est annulé', async () => {
    const cleared = setup({
      saveProjectTo: async () => {
        throw new Error('absent');
      },
      saveProjectBegin: async () => ({ canceled: true }),
      saveProjectCommit: vi.fn(),
    });
    expect(await saveThenStartNewProject()).toBe(false);
    expect(cleared).not.toHaveBeenCalled();
    expect(isProjectDirty()).toBe(true);
  });
});
