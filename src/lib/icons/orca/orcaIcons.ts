import { FILE_ACCENT as ACCENT, iconSvg } from '../iconFiles';

/** Icônes de la barre d'outils et des touches du plateau, par identifiant de commande du catalogue (fichiers de `iconFiles.ts`). */
const BY_COMMAND: Record<string, string> = {
  't.importer': 'toolbar_open',
  't.plaque': 'toolbar_add_plate',
  't.plus': 'instance_add',
  't.moins': 'instance_remove',
  't.orienter': 'toolbar_orient',
  't.disposer': 'toolbar_arrange',
  't.poser': 'toolbar_flatten',
  't.deplacer': 'toolbar_move',
  't.tourner': 'toolbar_rotate',
  't.echelle': 'toolbar_scale',
  't.couper': 'toolbar_cut',
  't.boolean': 'toolbar_meshboolean',
  't.divobj': 'split_objects',
  't.divpie': 'split_parts',
  't.assembler': 'toolbar_assemble',
  't.vueass': 'toolbar_assembly',
  't.mesurer': 'toolbar_measure',
  't.couleur': 'mmu_segmentation',
  't.supports': 'toolbar_support',
  't.couture': 'toolbar_seam',
  't.irreg': 'toolbar_fuzzy_skin_paint',
  't.deptex': 'toolbar_texture_displacement',
  't.texte': 'toolbar_text',
  't.svg': 'svg_part',
  't.oreilles': 'toolbar_brimears',
  't.hauteurvar': 'toolbar_variable_layer_height',
  't.simplifier': 'apex/simplifier',
  't.texture': 'apex/texture',
  'pa.importer': 'toolbar_open',
  'pa.tout': 'apex/tout-selectionner',
  'pa.suppr': 'apex/tout-supprimer',
  'pa.disposer': 'toolbar_arrange',
  'pq.suppr': 'plate_close',
  'pq.orient': 'plate_orient',
  'pq.disp': 'plate_arrange',
  'pq.verr': 'plate_unlocked',
  'pq.regl': 'plate_settings',
  'pq.groupe': 'plate_set_filament_map',
  'pq.avant': 'plate_move_front',
};
/** Dessin d'une commande allumée, quand il n'est pas celui d'une commande éteinte. */
const WHEN_ON: Record<string, string> = { 'pq.verr': 'plate_locked' };

/** Les couleurs d'Orca : le trait (barre et plaque), l'accent, et le fond de ses boutons de plaque. */
const STROKE = /#(b6b6b6|2b3436|b3b3b3|c4c4c4)/gi;
/** Les touches d'Apex ont déjà leur fond. */
const PLATE_GROUND = /#(54545a|545454)/gi;
/** Le vert d'Orca devient l'orange d'Apex (demande de l'utilisateur, 2026-12-28). */
const APEX_ORANGE = '#f59e0b';

interface Tint {
  stroke: string;
  accent: string;
}

/** Version en couleur : une teinte par famille d'outils, sans l'orange de surbrillance. */
const FAMILIES: { ids: string[]; tint: Tint }[] = [
  { ids: ['pa.importer', 't.importer', 't.plaque', 't.plus', 't.moins'], tint: { stroke: '#fed7aa', accent: APEX_ORANGE } },
  { ids: ['pa.disposer', 't.orienter', 't.disposer', 't.poser'], tint: { stroke: '#bfdbfe', accent: '#3b82f6' } },
  { ids: ['t.deplacer', 't.tourner', 't.echelle', 't.couper'], tint: { stroke: '#ddd6fe', accent: '#8b5cf6' } },
  {
    ids: ['t.boolean', 't.divobj', 't.divpie', 't.assembler', 't.vueass', 't.mesurer'],
    tint: { stroke: '#fbcfe8', accent: '#ec4899' },
  },
];
/** Boutons de la plaque : ardoise. */
const PLATE: Tint = { stroke: '#cbd5e1', accent: '#94a3b8' };
const PAINT: Tint = { stroke: '#fef08a', accent: '#eab308' };

const recolour = (svg: string, id: string) => {
  const tint = FAMILIES.find((family) => family.ids.includes(id))?.tint ?? (id.startsWith('pq.') ? PLATE : PAINT);
  return svg.replace(STROKE, tint.stroke).replace(ACCENT, tint.accent);
};

const dataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** Gris et blanc des traits d'Orca, ramenés au gris clair de la barre d'outils ; les aplats blancs restent. */
const NEUTRALS = /#949494|#6b6b6b|\b(?:gray|black)\b|(?<=stroke[:=]"?)#fff(?:fff)?\b/gi;
const LIGHT = '#b6b6b6';
/** Dessins perdus au milieu d'une vue large : cadrés au carré. */
const SQUARE_VIEW: Record<string, string> = { monitor_camera: '7 0 18 18', sdcard_state_normal: '8 0 22 22' };

function themed(file: string): string | null {
  const svg = iconSvg(file);
  if (!svg) return null;
  const view = SQUARE_VIEW[file];
  const framed = view ? svg.replace(/viewBox="[^"]+"/, `viewBox="${view}"`).replace(/ (width|height)="[^"]+"/, '') : svg;
  return dataUrl(framed.replace(NEUTRALS, LIGHT).replace(ACCENT, APEX_ORANGE));
}

const sources = new Map<string, string | null>();

/** Adresse `data:` d'un dessin (nom de `iconFiles.ts`), aux couleurs d'Apex ; `null` s'il n'existe pas. */
export function orcaFileSrc(file: string): string | null {
  const known = sources.get(file);
  if (known !== undefined) return known;
  const src = themed(file);
  sources.set(file, src);
  return src;
}

/** Adresse `data:` de l'icône d'une commande, allumée ou non ; `null` quand elle n'est pas dans la table. */
export function orcaIconSrc(id: string, coloured: boolean, on = false): string | null {
  const svg = iconSvg((on && WHEN_ON[id]) || (BY_COMMAND[id] ?? ''));
  if (!svg) return null;
  const bare = svg.replace(PLATE_GROUND, 'none');
  return dataUrl(coloured ? recolour(bare, id) : bare.replace(ACCENT, APEX_ORANGE));
}
