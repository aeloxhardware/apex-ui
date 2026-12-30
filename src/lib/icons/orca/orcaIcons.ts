/** Icônes d'Orca Slicer (AGPL-3.0, voir NOTICE.md) de la barre d'outils et des touches du plateau, par identifiant de commande du catalogue. */
const FILES = import.meta.glob<string>('./*.svg', { query: '?raw', import: 'default', eager: true });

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
  'pa.importer': 'toolbar_open',
  'pa.disposer': 'toolbar_arrange',
  'pq.suppr': 'plate_close',
  'pq.orient': 'plate_orient',
  'pq.disp': 'plate_arrange',
  'pq.verr': 'plate_unlocked',
  'pq.regl': 'plate_settings',
  'pq.groupe': 'plate_set_filament_map',
  'pq.avant': 'plate_move_front',
};

/** Les couleurs d'Orca : le trait (barre et plaque), l'accent, et le fond de ses boutons de plaque. */
const STROKE = /#(b6b6b6|2b3436|b3b3b3|c4c4c4)/gi;
/** Les touches d'Apex ont déjà leur fond. */
const PLATE_GROUND = /#(54545a|545454)/gi;
const ACCENT = /#009688/gi;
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

/** Adresse `data:` de l'icône d'une commande ; `null` quand Orca n'en a pas. */
export function orcaIconSrc(id: string, coloured: boolean): string | null {
  const svg = FILES[`./${BY_COMMAND[id]}.svg`];
  if (!svg) return null;
  const bare = svg.replace(PLATE_GROUND, 'none');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(coloured ? recolour(bare, id) : bare.replace(ACCENT, APEX_ORANGE))}`;
}
