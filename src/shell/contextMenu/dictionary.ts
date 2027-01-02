import { fnOf } from '../fidele/catalogue';

/**
 * LE dictionnaire du menu contextuel de la vue 3D (ADR 0029) : ce qu'il contient, selon ce qui est sous le pointeur. Cascade,
 * Deux volets, Roue et Recherche le lisent toutes les quatre ; aucune n'a sa propre liste.
 *
 * Ajouter une commande = ajouter son identifiant dans un groupe d'ici, et rien d'autre : elle apparaît dans les quatre menus.
 * Son nom, son aide, son icône et son effet viennent de `fidele/catalogue.json`, `fidele/iconNames.ts` et `fidele/commands.ts`.
 * `dictionary.test.ts` refuse un menu qui oublierait une commande.
 */
export type MenuTarget = 'object' | 'plate' | 'empty' | 'preview' | 'modeling' | 'dev';

export interface MenuGroup {
  title?: string;
  /** Commandes du catalogue. */
  items: readonly string[];
  /** Petites cases avec un grand dessin, pour un choix de formes. */
  tiles?: boolean;
  /** Cascade : sous-menu où le groupe se range ; sans lui, ses commandes sont dans la liste principale. */
  submenu?: string;
  /**
   * Cascade : place dans la liste, celle d'Orca Slicer. Un trait sépare deux dizaines. Sans elle, le groupe suit ceux de sa
   * famille.
   */
  order?: number;
}

/** Un volet, un secteur de la roue, une section de la recherche. */
export interface MenuFamily {
  id: string;
  name: string;
  icon: string;
  groups: readonly MenuGroup[];
}

/** Commande affichée comme une bibliothèque d'images : les modèles pratiques. */
export const MODELS_ITEM = 'mc.pratiques';

/** Famille ajoutée d'office à chaque menu : le choix de son apparence. */
export const APPEARANCE: MenuFamily = { id: 'apparence', name: 'Apparence du menu', icon: 'o:apex/palette', groups: [] };

const SHAPES: MenuGroup = {
  title: 'Primitives',
  items: ['mc.boite', 'mc.pyramide', 'mc.cylindre', 'mc.sphere', 'mc.cone', 'mc.disque', 'mc.tore', 't.texte', 't.svg'],
  tiles: true,
  submenu: 'Ajouter une primitive',
  order: 50,
};
const MODELS: MenuGroup = { title: 'Modèles pratiques', items: [MODELS_ITEM], submenu: fnOf(MODELS_ITEM).name, order: 51 };
const IMPORT: MenuGroup = { items: ['pa.importer', 'ed.coller'], order: 52 };
const ADD = 'o:menu_add_part';

const OBJECT: MenuFamily[] = [
  {
    id: 'objet',
    name: 'Objet',
    icon: 'o:apex/objet',
    groups: [
      { items: ['ed.cloner'], order: 1 },
      { title: 'Instances', items: ['t.plus', 't.moins', 'mc.nombre', 'mc.remplir', 'mc.individuel'], submenu: 'Instances', order: 2 },
      { title: 'Presse-papiers', items: ['ed.copier', 'ed.coller'], order: 3 },
      { title: 'Impression', items: ['l.imprimable', 'mc.poseauto'], order: 72 },
      { items: ['ed.suppr'], order: 30 },
    ],
  },
  {
    id: 'position',
    name: 'Position',
    icon: 'o:apex/centrer',
    groups: [
      { items: ['mc.centrer', 'mc.deposer', 't.orienter', 't.poser'], order: 10 },
      { title: 'Disposition', items: ['mc.disposel', 'mc.verrou'], order: 11 },
      { title: 'Distribuer', items: ['mc.distx', 'mc.disty', 'mc.distz'], submenu: 'Aligner et distribuer', order: 13 },
      {
        title: 'Aligner',
        items: ['mc.aligx0', 'mc.aligx1', 'mc.aligx2', 'mc.aligy0', 'mc.aligy1', 'mc.aligy2', 'mc.aligz0', 'mc.aligz1', 'mc.aligz2'],
        submenu: 'Aligner et distribuer',
        order: 13,
      },
    ],
  },
  {
    id: 'transformer',
    name: 'Transformer',
    icon: 'o:menu_mirror_x',
    groups: [
      { title: 'Symétrie', items: ['mc.mirx', 'mc.miry', 'mc.mirz'], submenu: 'Transformer', order: 12 },
      { title: 'Taille', items: ['mc.adapter'], submenu: 'Transformer', order: 12 },
      { title: 'Unité du fichier', items: ['mc.pouces', 'mc.mm'], submenu: 'Transformer', order: 12 },
    ],
  },
  {
    id: 'modifier',
    name: 'Modifier',
    icon: 'o:edit',
    groups: [
      { title: 'Scinder', items: ['t.divobj', 't.divpie'], submenu: 'Modifier', order: 14 },
      { title: 'Maillage', items: ['t.boolean', 't.simplifier', 'mc.subdiviser', 'l.reparer'], submenu: 'Modifier', order: 14 },
    ],
  },
  {
    id: 'ajouter',
    name: 'Ajouter',
    icon: ADD,
    groups: [
      {
        title: 'À cet objet',
        items: ['mc.piece', 'mc.negative', 'mc.modificateur', 'mc.bloqueur', 'mc.generateur', 'mc.couture', 'l.plage'],
        order: 40,
      },
      SHAPES,
      MODELS,
    ],
  },
  {
    id: 'filament',
    name: 'Filament',
    icon: 'o:menu_filament',
    groups: [{ items: ['l.filobj', 'mc.purge'], order: 70 }],
  },
  {
    id: 'traitement',
    name: 'Traitement',
    icon: 'o:apex/reglages',
    groups: [{ items: ['mc.traitmod', 'mc.traitcop', 'mc.traitcol', 's.tableau'], order: 80 }],
  },
  {
    id: 'fichier',
    name: 'Fichier',
    icon: 'o:apex/menu-fichier',
    groups: [
      { title: 'Disque', items: ['mc.recharger', 'mc.remplacer'], submenu: 'Plus', order: 90 },
      { title: 'Exporter', items: ['e.stl1', 'e.stls', 'e.drc1', 'e.drcs'], submenu: 'Plus', order: 90 },
    ],
  },
];

const PLATE: MenuFamily[] = [
  {
    id: 'selection',
    name: 'Sélection',
    icon: 'o:apex/tout-selectionner',
    groups: [
      { items: ['pa.tout', 'ed.toutplaques'], order: 1 },
      { items: ['pa.suppr'], order: 10 },
    ],
  },
  {
    id: 'disposer',
    name: 'Disposer',
    icon: 'o:toolbar_arrange',
    groups: [
      { items: ['pq.disp', 'pq.orient', 'mc.trier'], order: 20 },
      { items: ['mc.reparer'], order: 21 },
    ],
  },
  {
    id: 'plaque',
    name: 'Plaque',
    icon: 'o:apex/plaque-une',
    groups: [
      { items: ['mc.renommer', 'pq.verr', 't.plaque', 'ed.dupplaque'], order: 30 },
      { items: ['pq.suppr'], order: 31 },
    ],
  },
  { id: 'ajouter', name: 'Ajouter', icon: ADD, groups: [SHAPES, MODELS, IMPORT] },
  {
    id: 'fichier',
    name: 'Fichier',
    icon: 'o:apex/menu-fichier',
    groups: [{ items: ['mc.rechargertout', 'mc.remplacertout'], order: 60 }],
  },
];

const EMPTY: MenuFamily[] = [
  { id: 'primitives', name: 'Primitives', icon: 'o:menu_obj_cube', groups: [SHAPES] },
  { id: 'pratiques', name: 'Modèles pratiques', icon: ADD, groups: [MODELS] },
  { id: 'importer', name: 'Importer', icon: 'o:toolbar_open', groups: [IMPORT] },
  {
    id: 'affichage',
    name: 'Affichage',
    icon: 'o:apex/menu-affichage',
    groups: [{ items: ['v.etiq', 'w.ajuster', 'c.defaut'], order: 60 }],
  },
];

const VIEW: MenuFamily = {
  id: 'vue',
  name: 'Vue',
  icon: 'o:apex/camera',
  groups: [{ items: ['c.defaut', 'c.dessus', 'c.face', 'c.droite', 'v.persp', 'v.ortho'], submenu: 'Vue', order: 90 }],
};

const PREVIEW: MenuFamily[] = [
  {
    id: 'lecture',
    name: 'Lecture',
    icon: 'e:lecture',
    groups: [{ items: ['mc.pasprec', 'mc.passuiv', 'mc.debut'] }],
  },
  {
    id: 'trace',
    name: 'Tracé',
    icon: 'o:apex/edition-trace',
    groups: [{ items: ['z.unecouche', 'mc.avide', 'mc.parvitesse', 'mc.distance', 'mc.durees'] }],
  },
  { id: 'exporter', name: 'Exporter', icon: 'o:apex/exporter', groups: [{ items: ['e.gcode', 'mc.capture'] }] },
  VIEW,
];

const MODELING: MenuFamily[] = [
  {
    id: 'ajouter',
    name: 'Ajouter',
    icon: ADD,
    groups: [{ items: ['mc.sphere', 'mc.cylindre', 'mc.cone', 'mc.tore'], tiles: true }],
  },
  { id: 'esquisse', name: 'Esquisse', icon: 'o:apex/espace-modelisation', groups: [{ items: ['mc.esquisse', 'mc.extruder'] }] },
  {
    id: 'operations',
    name: 'Opérations',
    icon: 'o:toolbar_meshboolean',
    groups: [{ items: ['mc.symetrie', 'mc.union', 'mc.soustraction', 'mc.conge'] }],
  },
  VIEW,
];

const DEV: MenuFamily[] = [
  {
    id: 'diagnostic',
    name: 'Diagnostic',
    icon: 'o:apex/espace-dev',
    groups: [{ items: ['mc.logs', 'mc.fps', 'mc.rendu', 'mc.erreur'] }],
  },
  {
    id: 'scene',
    name: 'Scène',
    icon: 'o:apex/cube',
    groups: [{ items: ['mc.scene', 'mc.normales', 'mc.collisions', 'mc.etatscene'] }],
  },
  { id: 'donnees', name: 'Données', icon: 'o:apex/valeur-origine', groups: [{ items: ['mc.cache', 'mc.reinit'] }] },
  VIEW,
];

const TARGETS: Record<MenuTarget, readonly MenuFamily[]> = {
  object: OBJECT,
  plate: PLATE,
  empty: EMPTY,
  preview: PREVIEW,
  modeling: MODELING,
  dev: DEV,
};

export const MENU_TARGETS = Object.keys(TARGETS) as MenuTarget[];

/** Familles du menu, sans « Apparence du menu », que chaque menu place à sa façon. */
export const familiesOf = (target: MenuTarget): readonly MenuFamily[] => TARGETS[target];

/** Hors de Préparation, le menu dépend de l'espace et non de ce qui est sous le pointeur ; `null` : pas de menu dans cet espace. */
export function targetOf(space: string, over: 'object' | 'plate' | 'empty'): MenuTarget | null {
  if (space === 'preparation') return over;
  return MENU_TARGETS.find((target) => target === space) ?? null;
}
