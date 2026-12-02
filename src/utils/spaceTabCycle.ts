/** Onglets entre lesquels la touche Tab alterne : Préparation et Prévisualisation, rien d'autre. */
export const SPACE_TAB_ORDER = ['box', 'layers'] as const;
export type SpaceTab = (typeof SPACE_TAB_ORDER)[number];

/** Onglet affiché d'après l'onglet de page et l'état de Prévisualisation ; null hors Préparation/Prévisualisation. */
export function currentSpaceTab(activeTab: string, isPreviewActive: boolean): SpaceTab | null {
  if (activeTab === '3d-view') return isPreviewActive ? 'layers' : 'box';
  return null;
}

/** L'autre onglet (Préparation ↔ Prévisualisation). Depuis un autre espace : Préparation. */
export function stepSpaceTab(current: SpaceTab | null): SpaceTab {
  if (current === 'box') return 'layers';
  return 'box';
}
