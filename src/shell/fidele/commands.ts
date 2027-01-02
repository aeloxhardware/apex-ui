import type { useAxisMode } from '@/components/useAxisMode';
import type { useViewCube } from '@/components/useViewCube';
import type { usePanPerspective } from '@/components/usePanPerspective';
import type { PreviewTabId } from '@/components/PreviewUpperTabs';
import { EDGES_OFF } from '@/components/viewCubeTips';
import { emitApex } from '@/events/apexEvents';
import { exportEachStl, exportGenericThreeMf, exportSingleStl } from '@/utils/exportModels';
import { pickAndImportArchive, pickAndImportModels, pickAndImportOtherFormats } from '@/utils/importModels';
import { pickAndOpenProject } from '@/utils/openProjectFile';
import { pressShortcut, type ShortcutKeys } from '@/utils/pressShortcut';
import type { ShellProps, WorkspaceTab } from '../shellTypes';
import type { Action, Actions } from './actions';
import type { Level } from './catalogue';
import { addPlate, getPlates, isPlateLocked, MAX_PLATES, selectPlate, togglePlateLock } from '@/utils/plates';
import type { PlacementCommand, PlateAxis } from '@/utils/alignBoxes';
import type { ObjectTool } from '@/utils/objectTools';
import { toggleModelEdges } from '@/utils/modelEdgePrefs';
import { toggleViewMode, type ViewMode } from '@/utils/viewModes';

/** Page propre au thème, par-dessus la vue 3D : ses commandes ne sont pas encore branchées. */
export type FidelePage = 'device';

/** Boîte ouverte par une commande. */
export type CommandDialog = 'clone' | 'commands' | 'settings';

/** Panneau de gauche et place des panneaux : chaque thème a les siens. */
export interface PanelLayout {
  leftOpen: boolean;
  toggleLeft: () => void;
  /** Remet les panneaux à leur place d'origine. */
  reset: () => void;
  /** Ouvre le panneau qui porte les réglages de Traitement. */
  showSettings: () => void;
}

/** Ce que les commandes doivent savoir des modèles et de l'affichage de la vue 3D. */
export interface ModelState {
  selected: readonly string[];
  unprintable: readonly string[];
  layingFace: boolean;
  /** Modèles qui ont au moins une autre instance. */
  instanced: readonly string[];
  viewModes: ReadonlySet<ViewMode>;
}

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
  settings: {
    scope: 'global' | 'object';
    setScope: (s: 'global' | 'object') => void;
    level: Level;
    setLevel: (l: Level) => void;
    axesLevel: Level;
    setAxesLevel: (l: Level) => void;
  };
  previewTab: { current: PreviewTabId; set: (tab: PreviewTabId) => void };
  openPrinters: () => void;
  removeLastFilament: (() => void) | null;
  dialogs: { open: CommandDialog | null; show: (dialog: CommandDialog | null) => void };
  layout: PanelLayout;
  models: ModelState;
  /** Arêtes des modèles tracées en noir. */
  modelEdges: boolean;
}

const press = (keys: ShortcutKeys) => () => pressShortcut(keys);
const PREPARE_ONLY = 'Disponible dans l’espace Préparation.';
const SELECT_FIRST = 'Sélectionnez d’abord un modèle.';
const NO_MODEL = 'Aucun modèle sur le plateau.';
const ALWAYS_ON = 'Toujours affiché pour l’instant.';

const prepareOnly = (ctx: CommandContext) => (ctx.shell.nav.current === 'box' ? null : PREPARE_ONLY);
const selectionOnly = (ctx: CommandContext) => prepareOnly(ctx) ?? (ctx.models.selected.length > 0 ? null : SELECT_FIRST);

/** Lance un travail sur fichier ; un échec est consigné, comme pour l'import. */
const fileTask = (task: () => Promise<void>) => () => void task().catch((error: unknown) => console.error('Export impossible :', error));

function fileActions(ctx: CommandContext): Actions {
  const { nav, onSaveProject } = ctx.shell;
  const importModel = { run: pickAndImportModels, off: prepareOnly(ctx) };
  const exportGCode = { run: ctx.preview.exportGCode, off: ctx.exportBlocked };
  const exportOff = prepareOnly(ctx) ?? (ctx.hasModels ? null : NO_MODEL);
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
    'i.autres': { run: pickAndImportOtherFormats, off: prepareOnly(ctx) },
    'i.zip': { run: pickAndImportArchive, off: prepareOnly(ctx) },
    'e.gcode': exportGCode,
    'e.stl1': { run: exportSingleStl, off: exportOff },
    'e.stls': { run: fileTask(exportEachStl), off: exportOff },
    'e.3mf': { run: fileTask(exportGenericThreeMf), off: exportOff },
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
  const { slots } = getPlates();
  const single = slots.length === 1 ? 'Le projet n’a qu’une plaque.' : null;
  const full = slots.length >= MAX_PLATES ? 'Nombre maximal de plaques atteint.' : null;
  return {
    'ed.cloner': { run: () => ctx.dialogs.show('clone'), off: selectionOnly(ctx) },
    'ed.dupplaque': { run: () => emitApex('apex-duplicate-plate'), off: off ?? full },
    'ed.toutplaques': { ...selectAll, off: off ?? single },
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
  const locked = isPlateLocked();
  return {
    'pq.orient': { run: () => emitApex('apex-orient-models', { plate: true }), off: off ?? (locked ? 'La plaque est verrouillée.' : null) },
    'pq.verr': { run: togglePlateLock, active: locked, label: locked ? 'Déverrouiller la plaque' : 'Verrouiller la plaque', off },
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

/** Modes d'affichage, cadrage et place des panneaux. */
function displayActions({ models, layout, page, shell }: CommandContext): Actions {
  const plateShown = page === null && ['box', 'layers'].includes(shell.nav.current);
  const off = plateShown ? null : 'Disponible dans les espaces Préparation et Prévisualisation.';
  const mode = (name: ViewMode) => ({ run: () => toggleViewMode(name), active: models.viewModes.has(name) });
  const framePlate = { run: () => emitApex('apex-frame-view', { target: 'plate' }), off };
  return {
    'v.autopersp': mode('autoPerspective'),
    'v.etiq': mode('labels'),
    'v.surpl': mode('overhang'),
    'v.filaire': mode('wireframe'),
    'v.rayonsx': mode('xray'),
    'v.focus': mode('focus'),
    'v.masse': mode('mass'),
    'v.replier': { run: layout.toggleLeft, label: layout.leftOpen ? 'Replier le panneau de gauche' : 'Déplier le panneau de gauche', off },
    'v.reinitfen': { run: layout.reset },
    'c.plaque': framePlate,
    'w.ajuster': { run: () => emitApex('apex-frame-view', { target: 'selection' }), off },
  };
}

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
    'w.aretes': { run: toggleModelEdges, active: ctx.modelEdges, off: ctx.shell.nav.current === 'layers' ? EDGES_OFF : null },
  };
}

function toolActions(ctx: CommandContext): Actions {
  const { tools } = ctx.shell.nav;
  const tool = (name: 'move' | 'rotate' | 'scale' | 'cut' | 'texture') => ({
    run: () => tools.toggle(name),
    active: !tools.arrangeOpen && tools.activeTool === name,
  });
  const { selected, unprintable, layingFace } = ctx.models;
  const off = selectionOnly(ctx);
  const printable = selected.some((name) => !unprintable.includes(name));
  return {
    't.orienter': { run: () => emitApex('apex-orient-models', {}), off },
    't.poser': {
      run: () => emitApex('apex-lay-face-mode', { active: !layingFace }),
      active: layingFace,
      off: prepareOnly(ctx) ?? (ctx.hasModels ? null : NO_MODEL),
    },
    't.divobj': { run: () => emitApex('apex-split-models'), off },
    'l.imprimable': {
      run: () => selected.forEach((name) => emitApex('apex-set-printable', { name, printable: !printable })),
      active: printable,
      off,
    },
    't.deplacer': tool('move'),
    't.tourner': tool('rotate'),
    't.echelle': tool('scale'),
    't.couper': tool('cut'),
    't.texture': tool('texture'),
    't.disposer': { run: () => tools.setArrangeOpen(!tools.arrangeOpen), active: tools.arrangeOpen },
  };
}

const PAIR = 'Sélectionnez au moins deux modèles (Ctrl + clic).';

/** Placer la sélection et tracer une primitive (menu contextuel). */
function placementActions(ctx: CommandContext): Actions {
  const off = selectionOnly(ctx);
  const count = ctx.models.selected.length;
  const pair = off ?? (count > 1 ? null : PAIR);
  const three = off ?? (count > 2 ? null : 'Sélectionnez au moins trois modèles (Ctrl + clic).');
  const place = (command: PlacementCommand, reason: string | null) => ({ run: () => emitApex('apex-place-models', command), off: reason });
  const onAxis = (axis: PlateAxis): Actions => ({
    [`mc.mir${axis}`]: place({ kind: 'mirror', axis }, off),
    [`mc.dist${axis}`]: place({ kind: 'distribute', axis }, three),
    [`mc.alig${axis}0`]: place({ kind: 'align', axis, edge: 'min' }, pair),
    [`mc.alig${axis}1`]: place({ kind: 'align', axis, edge: 'center' }, pair),
    [`mc.alig${axis}2`]: place({ kind: 'align', axis, edge: 'max' }, pair),
  });
  return {
    'mc.centrer': place({ kind: 'centre' }, off),
    'mc.deposer': place({ kind: 'drop' }, off),
    ...onAxis('x'),
    ...onAxis('y'),
    ...onAxis('z'),
    'mc.disposel': { run: () => emitApex('apex-arrange-selection'), off },
    'mc.verrou': { run: () => emitApex('apex-toggle-lock-models'), off },
    'mc.boite': { run: () => emitApex('apex-primitive-box-start'), off: prepareOnly(ctx) },
    'mc.pyramide': { run: () => emitApex('apex-primitive-pyramid-start'), off: prepareOnly(ctx) },
  };
}

/** Outils d'objet à panneau, et instances. Un outil ouvert peut toujours être refermé. */
function objectToolActions(ctx: CommandContext): Actions {
  const { tools } = ctx.shell.nav;
  const { selected, instanced } = ctx.models;
  const selection = selectionOnly(ctx);
  const onPlate = prepareOnly(ctx) ?? (ctx.hasModels ? null : NO_MODEL);
  const tool = (name: ObjectTool, off: string | null): Action => {
    const active = !tools.arrangeOpen && tools.activeTool === name;
    return { run: () => tools.toggle(name), active, off: active ? null : off };
  };
  const pair = selected.length > 1 ? null : PAIR;
  const copied = selected.some((name) => instanced.includes(name)) ? null : 'Ce modèle n’a pas d’autre instance.';
  return {
    't.boolean': tool('boolean', prepareOnly(ctx) ?? pair),
    't.simplifier': tool('simplify', selection),
    't.mesurer': tool('measure', onPlate),
    't.assembler': tool('assemble', onPlate),
    't.texte': tool('text', onPlate),
    't.svg': tool('svg', onPlate),
    't.deptex': tool('displace', onPlate),
    't.plus': { run: () => emitApex('apex-add-instance'), off: selection },
    't.moins': { run: () => emitApex('apex-remove-instance'), off: selection ?? copied },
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
    'h.dossier': {
      run: () => void window.apexDesktop?.openConfigFolder?.(),
      off: window.apexDesktop?.openConfigFolder ? null : 'Disponible dans l’application installée.',
    },
    'g.acces': { run: () => ctx.dialogs.show('commands') },
    'h.racc': home,
    'h.apropos': { ...home, label: `À propos d'Apex Studio (${__APEX_VERSION__})` },
    'h.maj': { off: 'Apex Studio cherche une mise à jour à chaque lancement de l’application installée.' },
    'b.sons': { run: ctx.sound.toggle, active: !ctx.sound.muted },
  };
}

function sliceActions(ctx: CommandContext): Actions {
  const slice = { run: ctx.shell.onSlice, off: ctx.hasModels ? null : 'Importez un modèle sur le plateau pour pouvoir le découper.' };
  return { 'a.trancher': slice, 'a.plaque': slice };
}

const PRESET_ROW = 'Depuis la ligne des préréglages, dans Traitement.';

function dockActions(ctx: CommandContext): Actions {
  const { settings, axis, previewTab } = ctx;
  const level = (name: Level) => ({ run: () => settings.setLevel(name), active: settings.level === name });
  const axesLevel = (name: Level) => ({ run: () => settings.setAxesLevel(name), active: settings.axesLevel === name });
  const scope = (name: 'global' | 'object') => ({ run: () => settings.setScope(name), active: settings.scope === name });
  const axes = (mode: '3-axes' | '5-axes') => ({ run: () => axis.select(mode), active: axis.axisMode === mode });
  const tab = (name: PreviewTabId) => ({ run: () => previewTab.set(name), active: previewTab.current === name });
  return {
    's.imprimante': { run: ctx.openPrinters, label: ctx.shell.printer.selectedPrinter },
    's.filmoins': { run: ctx.removeLastFilament ?? undefined, off: ctx.removeLastFilament ? null : 'Il ne reste qu’un filament.' },
    's.filchoix': { run: () => emitApex('apex-ams-library') },
    'xf.mod': { off: 'Cliquez une bobine pour ouvrir sa fiche.' },
    'xf.sup': { off: 'Glissez la bobine sur la corbeille pour la retirer.' },
    // Les préréglages agissent depuis leur ligne de Traitement (ProcessPresetBar), qui remplace ces trois entrées.
    's.preregsv': { off: PRESET_ROW },
    's.preregeff': { off: PRESET_ROW },
    's.prsup': { off: PRESET_ROW },
    's.cherche': { run: () => ctx.dialogs.show('settings') },
    's.global': scope('global'),
    's.objets': scope('object'),
    's.nsimple': level('simple'),
    's.navance': level('advanced'),
    's.nexpert': level('expert'),
    'y.nsimple': axesLevel('simple'),
    'y.navance': axesLevel('advanced'),
    'y.nexpert': axesLevel('expert'),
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
  ...displayActions(ctx),
  ...toolActions(ctx),
  ...objectToolActions(ctx),
  ...placementActions(ctx),
  ...spaceActions(ctx),
  ...sliceActions(ctx),
  ...dockActions(ctx),
});
