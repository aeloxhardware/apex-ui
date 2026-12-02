/**
 * Fond d'écran de l'Accueil et de Paramètres : l'orage numérique (défaut) ou une grille infinie (sol et plafond quadrillés
 * fixes, qui s'estompent vers l'horizon). Même patron que startPagePrefs.ts (singleton + localStorage) ; pris en compte tout de suite.
 */
import { useEffect, useState } from 'react';

export type BackgroundKind = 'storm' | 'grid';

export const BACKGROUNDS: { id: BackgroundKind; label: string }[] = [
  { id: 'storm', label: 'Orage numérique' },
  { id: 'grid', label: 'Grille infinie' },
];

const STORAGE_KEY = 'apex-background';
const DEFAULT_BACKGROUND: BackgroundKind = 'storm';

export const parseBackground = (value: string | null): BackgroundKind =>
  BACKGROUNDS.find((b) => b.id === value)?.id ?? DEFAULT_BACKGROUND;

function readStored(): BackgroundKind {
  try {
    return parseBackground(localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_BACKGROUND; // localStorage indisponible
  }
}

let background = readStored();
const listeners = new Set<(kind: BackgroundKind) => void>();

export const getBackground = () => background;

export function setBackground(next: BackgroundKind) {
  background = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // no-op : localStorage indisponible.
  }
  listeners.forEach((listener) => listener(background));
}

function subscribeBackground(listener: (kind: BackgroundKind) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useBackground() {
  const [value, setValue] = useState(getBackground);
  useEffect(() => subscribeBackground(setValue), []);
  return value;
}
