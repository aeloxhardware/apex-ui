import type React from 'react';
import type { useGCodePreview } from '@/hooks/use-gcode-preview';
import type { SidebarTool, TabName } from '@/components/sidebarHooks';

/**
 * Contrat entre l'application (`Index.tsx` : état, vue 3D, fenêtres communes) et un thème (`Shell` : tout ce qui
 * l'entoure). Un thème ne garde aucun état du travail en cours : il le reçoit ici, donc en changer ne perd rien.
 * Toute rupture du contrat augmente `SHELL_CONTRACT` : un thème écrit pour une autre version n'est pas affiché.
 */
export const SHELL_CONTRACT = 1;

export type ActiveTab = '3d-view' | Exclude<TabName, 'box'>;
/** Onglet d'espace, Prévisualisation (`layers`) comprise : c'est un sous-mode de Préparation (`box`). */
export type WorkspaceTab = TabName | 'layers';
type PlateTool = Exclude<SidebarTool, 'layers'>;

export interface WorkspaceTools {
  activeTool: SidebarTool;
  /** Active l'outil, ou revient à la sélection s'il l'était déjà. */
  toggle: (tool: PlateTool) => void;
  arrangeOpen: boolean;
  setArrangeOpen: (open: boolean) => void;
}

/** Prévient un thème d'un changement d'onglet, dans le même rendu que ce changement. */
export type SpaceChangeListener = (tab: TabName, toPreview: boolean) => void;

export interface WorkspaceNav {
  activeTab: ActiveTab;
  isPreviewActive: boolean;
  /** Onglet affiché. */
  current: WorkspaceTab;
  /** Change d'espace, rideau compris. */
  goTo: (tab: WorkspaceTab) => void;
  tools: WorkspaceTools;
  spaceChangeRef: React.RefObject<SpaceChangeListener | null>;
}

export interface PrinterChoice {
  selectedPrinter: string;
  /** Nombre d'axes lu dans le profil ; `null` : inconnu. */
  printerAxes: number | null;
  handleSelectPrinter: (name: string, path?: string) => void;
  selectedFilament: string;
  setSelectedFilament: (name: string) => void;
}

export interface ShellProps {
  nav: WorkspaceNav;
  printer: PrinterChoice;
  preview: ReturnType<typeof useGCodePreview>;
  onSlice: () => void;
  onSaveProject: () => void;
}

export interface ThemeModule {
  contract: number;
  Shell: React.ComponentType<ShellProps>;
}
