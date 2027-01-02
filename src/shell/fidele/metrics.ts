import type { FrameMargins } from '@/utils/plateLook';
import type { ShellInsets } from '../useShellInsets';
import type { WorkspaceTab } from '../shellTypes';
import { clampPanelSize, type PanelSizes } from './panelSizes';

/** Cotes du thème Fidèle (px), égales à celles de `_metrics.scss`. */
export const METRICS = {
  menuRow: 34,
  tabsRow: 44,
  dockWidth: 336,
  dockWidthNarrow: 310,
  helpRow: 28,
  bandHeight: 210,
  bandFolded: 44,
  sheetWidth: 268,
  sheetGap: 10,
  narrow: 1300,
} as const;

/** Place prise par les panneaux fixes, selon l'espace. L'Accueil a une bande en bas, comme la Prévisualisation ; Dev n'a que les rangées et la barre d'aide. */
export function fideleInsets(
  tab: WorkspaceTab,
  view: { width: number; height: number },
  bandFolded: boolean,
  sizes: PanelSizes = { dock: null, band: null },
): ShellInsets {
  const top = METRICS.menuRow + METRICS.tabsRow;
  if (tab === 'developer') return { top, right: 0, bottom: METRICS.helpRow, left: 0 };
  const openBand = clampPanelSize('band', sizes.band ?? METRICS.bandHeight, view.height);
  const band = bandFolded ? METRICS.bandFolded : openBand;
  const dock = view.width <= METRICS.narrow ? METRICS.dockWidthNarrow : METRICS.dockWidth;
  return {
    top,
    right: 0,
    bottom: METRICS.helpRow + (tab === 'layers' || tab === 'home' ? band : 0),
    left: clampPanelSize('dock', sizes.dock ?? dock, view.width),
  };
}

/** Place gardée libre autour du plateau dans la vue 3D : barre d'outils en haut, ou panneau posé à droite. */
export function plateMargins(tab: WorkspaceTab): FrameMargins {
  if (tab !== 'layers') return { left: 40, top: 50, right: 0, bottom: 6 };
  return { left: 40, top: 12, right: METRICS.sheetWidth + METRICS.sheetGap + 14, bottom: 6 };
}
