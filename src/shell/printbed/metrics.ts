import type { ShellInsets } from '../useShellInsets';
import type { WorkspaceTab } from '../shellTypes';
import { METRICS } from '../fidele/metrics';

/** Cotes d'« Apex Printbed » (px), passées à la feuille de style en variables : une seule source. */
export const PRINTBED = { topBar: 56, rail: 76, drawer: 340 } as const;

/** Modélisation et Accueil : leur panneau seul, sans le rail. Ailleurs : le rail, et le tiroir s'il est ouvert. */
function leftInset(tab: WorkspaceTab, drawerOpen: boolean): number {
  if (tab === 'settings' || tab === 'home') return PRINTBED.drawer;
  return PRINTBED.rail + (drawerOpen ? PRINTBED.drawer : 0);
}

/** Place prise par les panneaux : barre du haut, rail et tiroir ouvert à gauche, aide et bande en bas. */
export function printbedInsets(tab: WorkspaceTab, drawerOpen: boolean, bandFolded: boolean): ShellInsets {
  const top = PRINTBED.topBar;
  if (tab === 'developer') return { top, right: 0, bottom: METRICS.helpRow, left: 0 };
  const band = bandFolded ? METRICS.bandFolded : METRICS.bandHeight;
  return {
    top,
    right: 0,
    bottom: METRICS.helpRow + (tab === 'layers' || tab === 'home' ? band : 0),
    left: leftInset(tab, drawerOpen),
  };
}
