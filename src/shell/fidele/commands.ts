import type { useAxisMode } from '@/components/useAxisMode';
import type { useViewCube } from '@/components/useViewCube';
import type { usePanPerspective } from '@/components/usePanPerspective';
import type { PreviewTabId } from '@/components/PreviewUpperTabs';
import { emitApex } from '@/events/apexEvents';
import { pickAndImportModels } from '@/utils/importModels';
import { pickAndOpenProject } from '@/utils/openProjectFile';
import { pressShortcut, type ShortcutKeys } from '@/utils/pressShortcut';
import type { ShellProps, WorkspaceTab } from '../shellTypes';
import type { Action, Actions } from './actions';
import type { Level } from './catalogue';
import { addPlate, getPlates, MAX_PLATES, selectPlate } from '@/utils/plates';

/** Page propre au thème, par-dessus la vue 3D : ses commandes ne sont pas encore branchées. */
export type FidelePage = 'device' | 'project' | 'calibration';

export interface CommandContext {
  shell: Pick<ShellProps, 'nav' | 'printer' | 'onSlice' | 'onSaveProject'>;
  preview: Pick<ShellProps['preview'], 'exportGCode' | 'openFilePicker'>;
  /** Raison pour laquelle l'export est indisponible ; `null` : disponible. */
  exportBlocked: string | null;
  canSave: boolean;
  hasModels: boolean;
  newProject: () => void;
  sound: { muted: boolean; toggle: () => void };
  cube: Pick<ReturnType<typeof useViewCube>, 'orbitOn' | 'toggleOrbit'>;
  pan: Pick<ReturnType<typeof usePanPerspective>, 'panPerspective' | 'togglePanPerspective'>;
  axis: Pick<ReturnType<typeof useAxisMode>, 'axisMode' | 'select'>;
  page: FidelePage | null;
  setPage: (page: FidelePage | null) => void;
  settings: { scope: 'global' | 'object'; setScope: (s: 'global' | 'object') => void; level: Level; setLevel: (l: Level) => void };
  previewTab: { current: PreviewTabId; set: (tab: PreviewTabId) => void };
  openPrinters: () => void;
  removeLastFilament: (() => void) | null;
}

const press = (keys: ShortcutKeys) => () => pressShortcut(keys);
const PREPARE_ONLY = 'Disponible dans l’espace Préparation.';
const ALWAYS_ON = 'Toujours affiché pour l’instant.';

const prepareOnly = (ctx: CommandContext) => (ctx.shell.nav.current === 'box' ? null : PREPARE_ONLY);

function fileActions(ctx: CommandContext): Actions {
  const { nav, onSaveProject } = ctx.shell;
  const importModel = { run: pickAndImportModels, off: prepareOnly(ctx) };
  const exportGCode = { run: ctx.preview.exportGCode, off: ctx.exportBlocked };
  const save = { run: onSaveProject, off: ctx.canSave ? null : 'Le projet n’a pas changé depuis son dernier enregistrement.' };
  return {
    'f.nouveau': { run: ctx.newProject },
    'f.ouvrir': { run: () => void pickAndOpenProject() },
    'f.enreg': save,
    'f.enregsous': { run: onSaveProject },
    'f.prefs': { run: () => nav.goTo('params') },
    'f.quitter': { run: () => window.close() },
    'i.modele': importModel,
    'i.gcode': { run: ctx.preview.openFilePicker, off: nav.current === 'layers' ? null : 'Disponible dans l’espace Prévisualisation.' },
    'e.gcode': exportGCode,
    'a.export': exportGCode,
    'a.sgcode': exportGCode,
    't.importer': importModel,
    'pa.importer': importModel,
    'b.enreg': { run: onSaveProject },
  };
}

function editActions(ctx: CommandContext): Actions {
  const off = prepareOnly(ctx);
  const undoOff = ctx.shell.nav.current === 'layers' ? null : off;
  const undo = { run: press({ key: 'z', ctrl: true }), off: undoOff };
  const redo = { run: press({ key: 'y', ctrl: true }), off: undoOff };
  // Menus : tout le projet ; touches du plateau : le plateau actif seulement.
  const selectAll = { run: () => emitApex('apex-select-all-models'), off };
  const deleteAll = { run: () => emitApex('apex-delete-all-models'), off };
  const selectOnPlate = { run: () => emitApex('apex-select-all-models', { plateOnly: true }), off };
  const deleteOnPlate = { run: () => emitApex('apex-delete-all-models', { plateOnly: true }), off };
  const arrange = { run: () => emitApex('apex-arrange-models'), off };
  return {
    'ed.annuler': undo,
    'b.annuler': undo,
    'ed.retablir': redo,
    'b.retablir': redo,
    'ed.couper': { run: press({ key: 'x', ctrl: true }), off },
    'ed.copier': { run: press({ key: 'c', ctrl: true }), off },
    'ed.coller': { run: press({ key: 'v', ctrl: true }), off },
    'ed.suppr': { run: press({ key: 'Delete' }), off },
    'ed.toutsuppr': deleteAll,
    'pa.suppr': deleteOnPlate,
    'ed.tout': selectAll,
    'pa.tout': selectOnPlate,
    'ed.rien': { off: 'Cliquez à côté des modèles pour tout désélectionner.' },
    'ed.select': { run: () => ctx.shell.nav.tools.toggle('select'), active: ctx.shell.nav.tools.activeTool === 'select', off },
    'pa.disposer': arrange,
    'pq.disp': arrange,
  };
}

function plateActions(ctx: CommandContext): Actions {
  const off = prepareOnly(ctx);
  const { slots, active } = getPlates();
  const single = slots.length === 1 ? 'Le projet n’a qu’une plaque.' : null;
  const next = slots[(slots.indexOf(active) + 1) % slots.length] ?? active;
  return {
    't.plaque': { run: addPlate, off: off ?? (slots.length >= MAX_PLATES ? 'Nombre maximal de plaques atteint.' : null) },
    'pq.suppr': { run: () => emitApex('apex-remove-plate'), off: off ?? single },
    'pn.liste': { run: () => selectPlate(next), off: off ?? single },
  };
}

const turn = (alpha: number, beta: number): Action => ({ run: () => emitApex('apex-set-camera-custom', { alpha, beta }) });
const POLE = 0.01;

/** Un cran de molette au centre de la vue : même zoom que la souris. */
const wheel = (deltaY: number): Action => ({
  run: () => {
    const canvas = document.getElementById('babylon-canvas');
    const box = canvas?.getBoundingClientRect();
    if (!canvas || !box) return;
    const at = { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 };
    canvas.dispatchEvent(new PointerEvent('pointermove', { ...at, bubbles: true }));
    canvas.dispatchEvent(new WheelEvent('wheel', { ...at, deltaY, bubbles: true, cancelable: true }));
  },
});

function viewActions(ctx: CommandContext): Actions {
  const { cube, pan } = ctx;
  const home = { run: () => emitApex('apex-reset-camera') };
  const setPerspective = (on: boolean) => ({
    run: () => {
      if (pan.panPerspective !== on) pan.togglePanPerspective();
    },
    active: pan.panPerspective === on,
  });
  const half = Math.PI / 2;
  return {
    'v.persp': setPerspective(true),
    'v.ortho': setPerspective(false),
    'v.nav': { off: ALWAYS_ON },
    'v.grille': { off: ALWAYS_ON },
    'v.axes': { off: ALWAYS_ON },
    'v.contour': { off: ALWAYS_ON },
    'v.4k': { run: press({ key: '4', code: 'Digit4', ctrl: true, shift: true }) },
    'v.flou': { off: 'Sans effet sur ce plateau, qui n’est pas en verre.' },
    'c.defaut': home,
    'w.accueil': home,
    'c.dessus': turn(-half, POLE),
    'c.dessous': turn(-half, Math.PI - POLE),
    'c.face': turn(-half, half),
    'c.arriere': turn(half, half),
    'c.gauche': turn(Math.PI, half),
    'c.droite': turn(0, half),
    'c.zoomp': wheel(-120),
    'c.zoomm': wheel(120),
    'w.orbite': { run: cube.toggleOrbit, active: cube.orbitOn },
    'w.persp': { run: pan.togglePanPerspective },
  };
}

function toolActions(ctx: CommandContext): Actions {
  const { tools } = ctx.shell.nav;
  const tool = (name: 'move' | 'rotate' | 'scale' | 'cut' | 'texture') => ({
    run: () => tools.toggle(name),
    active: !tools.arrangeOpen && tools.activeTool === name,
  });
  return {
    't.deplacer': tool('move'),
    't.tourner': tool('rotate'),
    't.echelle': tool('scale'),
    't.couper': tool('cut'),
    't.texture': tool('texture'),
    't.disposer': { run: () => tools.setArrangeOpen(!tools.arrangeOpen), active: tools.arrangeOpen },
  };
}

function spaceActions(ctx: CommandContext): Actions {
  const { nav } = ctx.shell;
  const space = (tab: WorkspaceTab) => ({
    run: () => {
      ctx.setPage(null);
      if (nav.current !== tab) nav.goTo(tab);
    },
    active: ctx.page === null && nav.current === tab,
  });
  const page = (name: FidelePage) => ({ run: () => ctx.setPage(name), active: ctx.page === name });
  const home = { run: () => nav.goTo('home'), off: nav.current === 'home' ? 'L’Accueil est déjà ouvert.' : null };
  return {
    'o.accueil': space('home'),
    'o.prep': space('box'),
    'o.previ': space('layers'),
    'o.model': space('settings'),
    'o.params': space('params'),
    'o.dev': space('developer'),
    'o.appareil': page('device'),
    'o.projet': page('project'),
    'o.calib': page('calibration'),
    'h.racc': home,
    'h.apropos': { ...home, label: `À propos d'Apex (${__APEX_VERSION__})` },
    'h.maj': { off: 'Apex cherche une mise à jour à chaque lancement de l’application installée.' },
    'b.sons': { run: ctx.sound.toggle, active: !ctx.sound.muted },
  };
}

function sliceActions(ctx: CommandContext): Actions {
  const slice = { run: ctx.shell.onSlice, off: ctx.hasModels ? null : 'Importez un modèle sur le plateau pour pouvoir le découper.' };
  return { 'a.trancher': slice, 'a.plaque': slice };
}

function dockActions(ctx: CommandContext): Actions {
  const { settings, axis, previewTab } = ctx;
  const level = (name: Level) => ({ run: () => settings.setLevel(name), active: settings.level === name });
  const scope = (name: 'global' | 'object') => ({ run: () => settings.setScope(name), active: settings.scope === name });
  const axes = (mode: '3-axes' | '5-axes') => ({ run: () => axis.select(mode), active: axis.axisMode === mode });
  const tab = (name: PreviewTabId) => ({ run: () => previewTab.set(name), active: previewTab.current === name });
  return {
    's.imprimante': { run: ctx.openPrinters, label: ctx.shell.printer.selectedPrinter },
    's.filmoins': { run: ctx.removeLastFilament ?? undefined, off: ctx.removeLastFilament ? null : 'Il ne reste qu’un filament.' },
    's.filchoix': { run: () => emitApex('apex-ams-library') },
    'xf.mod': { off: 'Cliquez une bobine pour ouvrir sa fiche.' },
    'xf.sup': { off: 'Glissez la bobine sur la corbeille pour la retirer.' },
    's.global': scope('global'),
    's.objets': scope('object'),
    's.nsimple': level('simple'),
    's.navance': level('advanced'),
    's.nexpert': level('expert'),
    'y.ax3': axes('3-axes'),
    'y.ax5': axes('5-axes'),
    'zo.color': tab('coloration'),
    'zo.edition': tab('edition'),
    'zo.fonction': tab('fonction'),
  };
}

/** Effet de chaque commande dans l'état actuel. Une commande absente n'agit pas encore : son repère d'état le dit. */
export const buildActions = (ctx: CommandContext): Actions => ({
  ...fileActions(ctx),
  ...editActions(ctx),
  ...plateActions(ctx),
  ...viewActions(ctx),
  ...toolActions(ctx),
  ...spaceActions(ctx),
  ...sliceActions(ctx),
  ...dockActions(ctx),
});
