/**
 * Thème de l'interface (Paramètres › Affichage). Un thème est un habillage complet autour de la même vue 3D et du même
 * état : en changer ne ferme rien. Seule la préférence vit ici ; le chargement des thèmes est dans `src/shell/themes.ts`.
 */
import { useSyncExternalStore } from 'react';

/** `fidele` : « Apex x Orca » ; `printbed` : « Apex Printbed ». `precedente` n'est plus proposé. */
export type UiThemeId = 'fidele' | 'printbed' | 'precedente';

export const UI_THEMES: readonly { id: UiThemeId; label: string }[] = [
  { id: 'fidele', label: 'Apex x Orca - disposition type Orca Slicer, parfait pour les ordinateurs' },
  { id: 'printbed', label: 'Apex Printbed - plus adapté à la manipulation 3D et aux écrans tactiles' },
];

export const DEFAULT_UI_THEME = 'fidele' satisfies UiThemeId;
const STORAGE_KEY = 'apex-ui-theme';

export interface UiThemeState {
  /** Thème choisi par l'utilisateur. */
  chosen: UiThemeId;
  /** Thème choisi qui n'a pas pu être chargé : le thème par défaut est affiché à sa place. */
  failed: UiThemeId | null;
}

function readStored(): UiThemeId {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return UI_THEMES.find((t) => t.id === value)?.id ?? DEFAULT_UI_THEME;
  } catch {
    return DEFAULT_UI_THEME; // localStorage indisponible
  }
}

let state: UiThemeState = { chosen: readStored(), failed: null };
const listeners = new Set<() => void>();

function update(next: UiThemeState) {
  state = next;
  listeners.forEach((listener) => listener());
}

const getUiThemeState = (): UiThemeState => state;

export function setUiTheme(chosen: UiThemeId) {
  try {
    localStorage.setItem(STORAGE_KEY, chosen);
  } catch {
    // no-op : localStorage indisponible.
  }
  update({ chosen, failed: null });
}

/** Le thème choisi n'a pas pu être chargé : la préférence reste, l'interface par défaut prend le relais. */
export function reportThemeFailure(failed: UiThemeId) {
  if (state.chosen === failed && state.failed !== failed) update({ ...state, failed });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useUiTheme = (): UiThemeState => useSyncExternalStore(subscribe, getUiThemeState);
