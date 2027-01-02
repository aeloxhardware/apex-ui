import { describe, expect, it, vi } from 'vitest';
import type { WorkspaceTab } from '../shellTypes';
import type { CommandContext } from './commands';

vi.stubGlobal('window', Object.assign(new EventTarget(), {}));
vi.stubGlobal('__APEX_VERSION__', 'alpha-test');
vi.mock('@/utils/openProjectFile', () => ({ pickAndOpenProject: vi.fn() }));
vi.mock('@/utils/importModels', () => ({
  pickAndImportModels: vi.fn(),
  pickAndImportOtherFormats: vi.fn(),
  pickAndImportArchive: vi.fn(),
}));
const { buildActions } = await import('./commands');
const { fnOf, FUNCTIONS } = await import('./catalogue');
const { areModelEdgesShown } = await import('@/utils/modelEdgePrefs');

const context = (current: WorkspaceTab, over: Partial<CommandContext> = {}): CommandContext => ({
  shell: {
    nav: { current, activeTab: current, goTo: vi.fn(), tools: { activeTool: 'move', arrangeOpen: false, toggle: vi.fn() } },
    printer: { selectedPrinter: 'Machine' },
    onSlice: vi.fn(),
    onSaveProject: vi.fn(),
  } as unknown as CommandContext['shell'],
  preview: { exportGCode: vi.fn(), openFilePicker: vi.fn() },
  exportBlocked: null,
  canSave: true,
  hasModels: true,
  newProject: vi.fn(),
  sound: { muted: true, toggle: vi.fn() },
  cube: { orbitOn: false, toggleOrbit: vi.fn() },
  pan: { panPerspective: true, togglePanPerspective: vi.fn() },
  axis: { axisMode: '5-axes', select: vi.fn() },
  page: null,
  setPage: vi.fn(),
  settings: { scope: 'global', setScope: vi.fn(), level: 'simple', setLevel: vi.fn(), axesLevel: 'expert', setAxesLevel: vi.fn() },
  previewTab: { current: 'coloration', set: vi.fn() },
  openPrinters: vi.fn(),
  removeLastFilament: null,
  dialogs: { open: null, show: vi.fn() },
  layout: { leftOpen: true, toggleLeft: vi.fn(), reset: vi.fn(), showSettings: vi.fn() },
  models: { selected: ['a.stl'], unprintable: [], layingFace: false, instanced: [], viewModes: new Set() },
  modelEdges: false,
  ...over,
});

/** Commandes portées par un autre élément qu'un bouton du catalogue (AMS, gizmo, bande de lecture, légende, arbre, menu contextuel). */
const ELSEWHERE = /^(s\.(ams|filplus)|w\.cube|z\.|y\.(mode|conf|angle|long|inter)|l\.|b\.assistant|f\.recent1|mc\.(pouces|mm|pratiques)$)/;

describe('commandes du thème Fidèle', () => {
  it('donne un effet, un menu ou une raison à chaque commande annoncée comme active', () => {
    const actions = buildActions(context('box'));
    const mute = Object.entries(FUNCTIONS)
      .filter(([id, fn]) => fn.state === 'P' && !fn.menu && !ELSEWHERE.test(id))
      .filter(([id]) => !actions[id]?.run && !actions[id]?.off)
      .map(([id]) => id);
    expect(mute).toEqual([]);
  });

  it('ne branche que des commandes du catalogue', () => {
    for (const id of Object.keys(buildActions(context('box')))) expect(fnOf(id).name, id).not.toBe('');
  });

  it('réserve les commandes du plateau à Préparation', () => {
    expect(buildActions(context('box'))['pa.suppr']?.off).toBeNull();
    expect(buildActions(context('layers'))['pa.suppr']?.off).toMatch(/Préparation/);
    expect(buildActions(context('layers'))['b.annuler']?.off).toBeNull();
    expect(buildActions(context('params'))['b.annuler']?.off).toMatch(/Préparation/);
  });

  it("dit pourquoi l'export ou la découpe est indisponible", () => {
    const actions = buildActions(context('box', { exportBlocked: 'Aucun G-code', hasModels: false }));
    expect(actions['a.export']?.off).toBe('Aucun G-code');
    expect(actions['a.trancher']?.off).toMatch(/Importez/);
  });

  it('souligne les arêtes des modèles depuis le cube de vue, sauf en Prévisualisation', () => {
    const edges = buildActions(context('box', { modelEdges: true }))['w.aretes'];
    expect(edges).toMatchObject({ active: true, off: null });
    expect(areModelEdgesShown()).toBe(false);
    edges?.run?.();
    expect(areModelEdgesShown()).toBe(true);
    edges?.run?.();
    expect(areModelEdgesShown()).toBe(false);
    expect(buildActions(context('layers'))['w.aretes']?.off).toMatch(/Prévisualisation/);
  });

  it('la soustraction demande deux modèles, retirer une instance en demande une autre', () => {
    const models = { selected: ['a.stl'], unprintable: [], layingFace: false, instanced: [] as string[], viewModes: new Set<never>() };
    const alone = buildActions(context('box', { models }));
    expect(alone['t.boolean']?.off).toMatch(/deux modèles/);
    expect(alone['t.moins']?.off).toMatch(/instance/);
    expect(alone['t.plus']?.off).toBeNull();
    const more = buildActions(context('box', { models: { ...models, selected: ['a.stl', 'b.stl'], instanced: ['b.stl'] } }));
    expect(more['t.boolean']?.off).toBeNull();
    expect(more['t.moins']?.off).toBeNull();
  });

  it('un outil ouvert peut être refermé même sans modèle', () => {
    const closed = context('box', { hasModels: false });
    expect(buildActions(closed)['t.mesurer']?.off).toMatch(/Aucun modèle/);
    closed.shell.nav.tools.activeTool = 'measure';
    expect(buildActions(closed)['t.mesurer']).toMatchObject({ active: true, off: null });
  });

  it('les outils d’objet demandent une sélection, dans Préparation', () => {
    const none = { selected: [], unprintable: [], layingFace: false, instanced: [], viewModes: new Set<never>() };
    expect(buildActions(context('box', { models: none }))['t.divobj']?.off).toMatch(/Sélectionnez/);
    expect(buildActions(context('layers'))['t.divobj']?.off).toMatch(/Préparation/);
    expect(buildActions(context('box'))['t.divobj']?.off).toBeNull();
  });

  it('« Imprimable » est allumé tant qu’un modèle choisi est tranché', () => {
    const models = { selected: ['a.stl', 'b.stl'], unprintable: ['a.stl'], layingFace: false, instanced: [], viewModes: new Set<never>() };
    expect(buildActions(context('box', { models }))['l.imprimable']?.active).toBe(true);
    const all = { ...models, unprintable: ['a.stl', 'b.stl'] };
    expect(buildActions(context('box', { models: all }))['l.imprimable']?.active).toBe(false);
  });

  it('un onglet ferme la page du thème, et seul l’affiché est allumé', () => {
    const ctx = context('box', { page: 'device' });
    const actions = buildActions(ctx);
    expect(actions['o.prep']?.active).toBe(false);
    expect(actions['o.appareil']?.active).toBe(true);
    actions['o.prep']?.run?.();
    expect(ctx.setPage).toHaveBeenCalledWith(null);
    expect(ctx.shell.nav.goTo).not.toHaveBeenCalled();
  });
});

describe('niveau de détail de Multi-axes', () => {
  it('Multi-axes a son propre niveau de détail', () => {
    const ctx = context('box');
    const actions = buildActions(ctx);
    expect(actions['s.nsimple']?.active).toBe(true);
    expect(actions['y.nexpert']?.active).toBe(true);
    actions['y.navance']?.run?.();
    expect(ctx.settings.setAxesLevel).toHaveBeenCalledWith('advanced');
    expect(ctx.settings.setLevel).not.toHaveBeenCalled();
  });
});

describe('placement des modèles', () => {
  it('aligner demande deux modèles, distribuer trois', () => {
    const models = { unprintable: [], layingFace: false, instanced: [], viewModes: new Set<never>() };
    const withCount = (count: number) => buildActions(context('box', { models: { ...models, selected: ['a', 'b', 'c'].slice(0, count) } }));
    expect(withCount(0)['mc.centrer']?.off).toMatch(/Sélectionnez/);
    expect(withCount(1)['mc.centrer']?.off).toBeNull();
    expect(withCount(1)['mc.aligx0']?.off).toMatch(/deux modèles/);
    expect(withCount(2)['mc.aligx0']?.off).toBeNull();
    expect(withCount(2)['mc.distx']?.off).toMatch(/trois modèles/);
    expect(withCount(3)['mc.distx']?.off).toBeNull();
  });
});
