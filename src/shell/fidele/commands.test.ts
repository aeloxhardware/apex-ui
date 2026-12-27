import { describe, expect, it, vi } from 'vitest';
import type { WorkspaceTab } from '../shellTypes';
import type { CommandContext } from './commands';

vi.stubGlobal('window', Object.assign(new EventTarget(), {}));
vi.stubGlobal('__APEX_VERSION__', 'alpha-test');
vi.mock('@/utils/openProjectFile', () => ({ pickAndOpenProject: vi.fn() }));
vi.mock('@/utils/importModels', () => ({ pickAndImportModels: vi.fn() }));
const { buildActions } = await import('./commands');
const { fnOf, FUNCTIONS } = await import('./catalogue');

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
  settings: { scope: 'global', setScope: vi.fn(), level: 'simple', setLevel: vi.fn() },
  previewTab: { current: 'coloration', set: vi.fn() },
  openPrinters: vi.fn(),
  removeLastFilament: null,
  ...over,
});

/** Commandes portées par un autre élément qu'un bouton du catalogue (AMS, gizmo, bande de lecture, légende, arbre). */
const ELSEWHERE = /^(s\.(ams|filplus)|w\.cube|z\.|y\.(mode|conf|angle|long)|l\.|b\.assistant|f\.recent1)/;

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
