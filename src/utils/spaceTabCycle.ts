/** Onglets d'espace dans l'ordre de la barre du haut (Accueil, le logo, n'en fait pas partie). */
export const SPACE_TAB_ORDER = ['box', 'layers', 'settings', 'developer', 'params'] as const;
export type SpaceTab = (typeof SPACE_TAB_ORDER)[number];

/** Onglet affiché d'après l'onglet de page et l'état de Prévisualisation ; null pour l'Accueil. */
export function currentSpaceTab(activeTab: string, isPreviewActive: boolean): SpaceTab | null {
  if (activeTab === 'settings' || activeTab === 'developer' || activeTab === 'params') return activeTab;
  if (activeTab === '3d-view') return isPreviewActive ? 'layers' : 'box';
  return null;
}

/** Onglet suivant (direction 1) ou précédent (-1), en boucle. Depuis l'Accueil : le premier ou le dernier. */
export function stepSpaceTab(current: SpaceTab | null, direction: 1 | -1): SpaceTab {
  const n = SPACE_TAB_ORDER.length;
  if (current === null) return SPACE_TAB_ORDER[direction === 1 ? 0 : n - 1] as SpaceTab;
  const i = SPACE_TAB_ORDER.indexOf(current);
  return SPACE_TAB_ORDER[(i + direction + n) % n] as SpaceTab;
}
