// Motifs de remplissage creux de Creality Print v8.0.0 (`sparse_infill_pattern`), dans l'ordre de l'option dans
// `src/libslic3r/PrintConfig.cpp` (https://github.com/CrealityOfficial/CrealityPrint, AGPL-3.0). Seules la liste des clés,
// leur ordre et les icônes (`lib/icons/creality`) en viennent ; les libellés sont traduits ici. Crédit : `utils/credits.ts`.
//
// Le moteur d'Apex ne réalise que quatre motifs (`toolpath2d.infill_pattern`, voir `engineSettings.ts`). Tous les autres
// restent proposés mais hachurés, « Arrive bientôt », tant que le moteur ne les publie pas.

interface InfillPattern {
  /** Clé de l'option, et nom du fichier de l'icône. */
  key: string;
  label: string;
}

export const INFILL_PATTERNS: readonly InfillPattern[] = [
  { key: 'concentric', label: 'Concentrique' },
  { key: 'zig-zag', label: 'Rectilinéaire' },
  { key: 'grid', label: 'Grille' },
  { key: 'line', label: 'Ligne' },
  { key: 'cubic', label: 'Cubique' },
  { key: 'triangles', label: 'Triangles' },
  { key: 'tri-hexagon', label: 'Tri-hexagone' },
  { key: 'gyroid', label: 'Gyroïde' },
  { key: 'honeycomb', label: 'Nid d’abeille' },
  { key: 'adaptivecubic', label: 'Cubique adaptatif' },
  { key: 'alignedrectilinear', label: 'Rectilinéaire aligné' },
  { key: '3dhoneycomb', label: 'Nid d’abeille 3D' },
  { key: 'hilbertcurve', label: 'Courbe de Hilbert' },
  { key: 'archimedeanchords', label: 'Cordes d’Archimède' },
  { key: 'octagramspiral', label: 'Spirale octogramme' },
  { key: 'supportcubic', label: 'Cubique de support' },
  { key: 'lightning', label: 'Éclair' },
  { key: 'crosshatch', label: 'Hachures croisées' },
  { key: 'cross', label: 'Croix' },
  { key: 'cross3d', label: 'Croix 3D' },
  { key: 'quarter_cubic', label: 'Cubique quart' },
  { key: 'tetrahedral', label: 'Tétraédrique' },
  { key: 'tpmsd', label: 'TPMS-D' },
  { key: 'tpms_gradual_g', label: 'TPMS-G graduel' },
  { key: 'tpms_gradual_d', label: 'TPMS-D graduel' },
  { key: 'tpms_gradual_fk', label: 'TPMS-FK graduel' },
  { key: 'tpmsfk', label: 'TPMS-FK' },
  { key: 'zig-zag2', label: 'Zigzag' },
  { key: 'cross-zag', label: 'Cross Zag' },
  { key: 'locked-zag', label: 'Locked Zag' },
  { key: 'lateral-honeycomb', label: 'Nid d’abeille latéral' },
  { key: 'lateral-lattice', label: 'Treillis latéral' },
  { key: 'field', label: 'TPMS adaptatif' },
];

/** Motif de Creality Print dont le dessin sert d'icône à chaque motif du moteur. */
export const ENGINE_PATTERN_ICON: Record<string, string> = {
  lines: 'alignedrectilinear',
  grid: 'grid',
  crossed_zigzag: 'zig-zag2',
  oscillating_spiral: 'archimedeanchords',
};

/** Motifs sans équivalent dans le moteur : proposés, hachurés. « Grille » existe côté moteur (même dessin). */
export const WAITING_PATTERNS = INFILL_PATTERNS.filter((pattern) => pattern.key !== 'grid');
