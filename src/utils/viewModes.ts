import { useSyncExternalStore } from 'react';

/** Modes d'affichage de la vue 3D, à la manière du menu Affichage d'OrcaSlicer. Valables jusqu'à la fermeture de l'application. */
export type ViewMode = 'labels' | 'overhang' | 'wireframe' | 'xray' | 'focus' | 'mass' | 'autoPerspective';

let modes: ReadonlySet<ViewMode> = new Set();
const listeners = new Set<() => void>();

export const getViewModes = () => modes;

export function toggleViewMode(mode: ViewMode) {
  const next = new Set(modes);
  if (!next.delete(mode)) next.add(mode);
  modes = next;
  listeners.forEach((listener) => listener());
}

export function subscribeViewModes(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useViewModes = () => useSyncExternalStore(subscribeViewModes, getViewModes);

/** Opacité d'un modèle : estompé s'il est exclu du tranchage, hors de la sélection en mode focus, ou vu aux rayons X. */
export function modelOpacity(modes: ReadonlySet<ViewMode>, model: { selected: boolean; printable: boolean; anySelected: boolean }): number {
  if (modes.has('focus') && model.anySelected && !model.selected) return 0.15;
  if (!model.printable) return 0.3;
  return modes.has('xray') ? 0.4 : 1;
}
