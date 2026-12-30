import { afterEach, describe, expect, it, vi } from 'vitest';
import { onApex } from '@/events/apexEvents';
import {
  getCurrentProjectPath,
  isProjectDirty,
  markProjectClean,
  markProjectDirty,
  projectFileRenamed,
  saveProjectAs,
  saveProject,
  saveProjectInteractive,
  setCurrentProjectPath,
} from './projectSave';

vi.mock('@/utils/spaceStash', () => ({ stashPeekBytes: async () => null, stashPeekText: async () => null }));

describe('saveProject : nom du projet', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('prend le nom du premier modèle importé sur le plateau, sans extension', async () => {
    const save = vi.fn(async () => ({ path: 'x' }));
    vi.stubGlobal('window', Object.assign(new EventTarget(), { apexDesktop: { saveProject: save } }));
    // Un 3MF minimal (zip vide) suffit : seul le nom est examiné.
    const off = onApex('apex-export-plate-3mf', ({ resolve }) => resolve(Promise.resolve(new Uint8Array([1])), 'Benchy.stl'));
    await saveProject();
    off();
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ name: 'Benchy' }));
  });
});

describe('saveProjectAs : boîte « Enregistrer sous »', () => {
  afterEach(() => vi.unstubAllGlobals());

  const withPlate = (saveProjectBegin: (r: { name: string }) => Promise<{ canceled: boolean; path?: string }>) => {
    const saveProjectCommit = vi.fn(async () => ({ saved: true, path: 'C:/x.3mf' }));
    vi.stubGlobal('window', Object.assign(new EventTarget(), { apexDesktop: { saveProjectBegin, saveProjectCommit } }));
    return onApex('apex-export-plate-3mf', ({ resolve }) => resolve(Promise.resolve(new Uint8Array([1])), 'Benchy.stl'));
  };

  it("n'écrit rien sur l'enregistrement du projet quand l'utilisateur annule, et le garde « modifié »", async () => {
    const save = vi.fn(async (_r: { name: string }) => ({ canceled: true }));
    const off = withPlate(save);
    markProjectDirty();
    expect(await saveProjectAs()).toBe('canceled');
    off();
    expect(isProjectDirty()).toBe(true);
  });

  it('propose le nom du premier modèle et lève l’état « modifié » après écriture', async () => {
    const save = vi.fn(async (_r: { name: string }) => ({ canceled: false, path: 'C:/x.3mf' }));
    const off = withPlate(save);
    markProjectDirty();
    expect(await saveProjectAs()).toBe('saved');
    off();
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ name: 'Benchy' }));
    expect(isProjectDirty()).toBe(false);
  });

  it('demande la boîte AVANT que le 3MF soit construit (latence du raccourci)', async () => {
    let release: (bytes: Uint8Array) => void = () => undefined;
    const slowPlate = new Promise<Uint8Array | null>((resolve) => (release = resolve));
    const begin = vi.fn(async (_r: { name: string }) => ({ canceled: false, path: 'C:/x.3mf' }));
    const commit = vi.fn(async () => ({ saved: true, path: 'C:/x.3mf' }));
    vi.stubGlobal('window', Object.assign(new EventTarget(), { apexDesktop: { saveProjectBegin: begin, saveProjectCommit: commit } }));
    const off = onApex('apex-export-plate-3mf', ({ resolve }) => resolve(slowPlate, 'Benchy.stl'));
    const saving = saveProjectAs();
    expect(begin).toHaveBeenCalledWith({ name: 'Benchy' }); // appelée alors que le plateau n'est pas prêt
    expect(commit).not.toHaveBeenCalled();
    release(new Uint8Array([1]));
    expect(await saving).toBe('saved');
    off();
    expect(commit).toHaveBeenCalledTimes(1);
  });

  it('un second Ctrl+S pendant que la boîte est ouverte ne rouvre pas de boîte', async () => {
    const begin = vi.fn(() => new Promise<{ canceled: boolean }>((resolve) => setTimeout(() => resolve({ canceled: true }), 5)));
    vi.stubGlobal('window', Object.assign(new EventTarget(), { apexDesktop: { saveProjectBegin: begin, saveProjectCommit: vi.fn() } }));
    const off = onApex('apex-export-plate-3mf', ({ resolve }) => resolve(Promise.resolve(new Uint8Array([1])), 'Benchy.stl'));
    await Promise.all([saveProjectInteractive(), saveProjectInteractive()]);
    off();
    expect(begin).toHaveBeenCalledTimes(1);
  });

  it('répond « empty » hors application de bureau', async () => {
    vi.stubGlobal('window', Object.assign(new EventTarget(), {}));
    expect(await saveProjectAs()).toBe('empty');
  });
});

describe('saveProjectInteractive : projet existant', () => {
  afterEach(() => {
    setCurrentProjectPath(null);
    vi.unstubAllGlobals();
  });

  const setup = (desktop: Record<string, unknown>) => {
    vi.stubGlobal('window', Object.assign(new EventTarget(), { apexDesktop: desktop }));
    return onApex('apex-export-plate-3mf', ({ resolve }) => resolve(Promise.resolve(new Uint8Array([1])), 'Benchy.stl'));
  };

  it('réécrit le fichier du projet ouvert, sans boîte « Enregistrer sous »', async () => {
    const saveProjectTo = vi.fn(async () => ({ path: 'C:/p/a.3mf' }));
    const saveProjectAsBox = vi.fn(async () => ({ canceled: false, path: 'C:/autre.3mf' }));
    const off = setup({ saveProjectTo, saveProjectBegin: saveProjectAsBox, saveProjectCommit: vi.fn() });
    setCurrentProjectPath('C:/p/a.3mf');
    markProjectDirty();
    await saveProjectInteractive();
    off();
    expect(saveProjectTo).toHaveBeenCalledWith(expect.objectContaining({ path: 'C:/p/a.3mf' }));
    expect(saveProjectAsBox).not.toHaveBeenCalled();
    expect(isProjectDirty()).toBe(false);
  });

  it("l'enregistrement avant fermeture réécrit lui aussi le projet ouvert, sans créer de fichier horodaté", async () => {
    const saveProjectTo = vi.fn(async () => ({ path: 'C:/p/a.3mf' }));
    const create = vi.fn(async () => ({ path: 'C:/Projets/neuf.3mf' }));
    const off = setup({ saveProjectTo, saveProject: create });
    setCurrentProjectPath('C:/p/a.3mf');
    await saveProject();
    off();
    expect(saveProjectTo).toHaveBeenCalledWith(expect.objectContaining({ path: 'C:/p/a.3mf' }));
    expect(create).not.toHaveBeenCalled();
  });

  it('retombe sur la boîte si le fichier du projet a disparu, et retient le nouveau chemin', async () => {
    const saveProjectTo = vi.fn(async () => {
      throw new Error('absent');
    });
    const saveProjectAsBox = vi.fn(async () => ({ canceled: false, path: 'C:/nouveau.3mf' }));
    const off = setup({
      saveProjectTo,
      saveProjectBegin: saveProjectAsBox,
      saveProjectCommit: vi.fn(async () => ({ saved: true, path: 'C:/nouveau.3mf' })),
    });
    setCurrentProjectPath('C:/p/a.3mf');
    await saveProjectInteractive();
    off();
    expect(saveProjectAsBox).toHaveBeenCalled();
    expect(getCurrentProjectPath()).toBe('C:/nouveau.3mf');
  });
});

describe('projectFileRenamed : fichier renommé depuis l’Accueil', () => {
  afterEach(() => {
    setCurrentProjectPath(null);
    vi.unstubAllGlobals();
  });

  it('Ctrl+S réécrit le projet ouvert sous son nouveau nom, sans boîte', async () => {
    const saveProjectTo = vi.fn(async ({ path }: { path: string }) => {
      if (path !== 'C:/p/b.3mf') throw new Error('absent');
      return { path };
    });
    const begin = vi.fn(async () => ({ canceled: true }));
    vi.stubGlobal(
      'window',
      Object.assign(new EventTarget(), { apexDesktop: { saveProjectTo, saveProjectBegin: begin, saveProjectCommit: vi.fn() } }),
    );
    const off = onApex('apex-export-plate-3mf', ({ resolve }) => resolve(Promise.resolve(new Uint8Array([1])), 'a.stl'));
    setCurrentProjectPath('C:/p/a.3mf');
    projectFileRenamed('c:/P/a.3mf', 'C:/p/b.3mf'); // Windows : même fichier, casse différente
    await saveProjectInteractive();
    off();
    expect(saveProjectTo).toHaveBeenCalledWith(expect.objectContaining({ path: 'C:/p/b.3mf' }));
    expect(begin).not.toHaveBeenCalled();
  });

  it("ne touche pas au projet ouvert quand c'est un autre fichier qui est renommé", () => {
    vi.stubGlobal('window', new EventTarget());
    setCurrentProjectPath('C:/p/a.3mf');
    projectFileRenamed('C:/p/autre.3mf', 'C:/p/b.3mf');
    expect(getCurrentProjectPath()).toBe('C:/p/a.3mf');
  });
});

describe('état « modifié » (astérisque du titre)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it("annonce chaque changement d'état, une seule fois", () => {
    vi.stubGlobal('window', new EventTarget());
    markProjectClean();
    const seen: boolean[] = [];
    const off = onApex('apex-project-dirty', ({ dirty }) => seen.push(dirty));
    markProjectDirty();
    markProjectDirty();
    markProjectClean();
    off();
    expect(seen).toEqual([true, false]);
  });

  it('un déplacement consigné au moment de la demande est enregistré : le projet redevient propre', async () => {
    const saveProjectTo = vi.fn(async () => ({ path: 'C:/p/a.3mf' }));
    vi.stubGlobal('window', Object.assign(new EventTarget(), { apexDesktop: { saveProjectTo } }));
    const off = onApex('apex-export-plate-3mf', ({ resolve }) => {
      markProjectDirty(); // le viewport consigne le geste en attente avant de répondre
      resolve(Promise.resolve(new Uint8Array([1])), 'a.stl');
    });
    setCurrentProjectPath('C:/p/a.3mf');
    markProjectDirty();
    await saveProjectInteractive();
    off();
    setCurrentProjectPath(null);
    expect(saveProjectTo).toHaveBeenCalledTimes(1);
    expect(isProjectDirty()).toBe(false);
  });

  it("reste « modifié » si le projet a changé pendant l'écriture", async () => {
    const write = vi.fn(async () => {
      markProjectDirty();
      return { path: 'x' };
    });
    vi.stubGlobal('window', Object.assign(new EventTarget(), { apexDesktop: { saveProject: write } }));
    const off = onApex('apex-export-plate-3mf', ({ resolve }) => resolve(Promise.resolve(new Uint8Array([1])), 'a.stl'));
    await saveProject();
    off();
    expect(isProjectDirty()).toBe(true);
  });
});
