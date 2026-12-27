import { useState } from 'react';

/** Panneaux du thème Fidèle que l'utilisateur redimensionne à la souris : panneau latéral et bande du bas. */
export type PanelId = 'dock' | 'band';

/** Taille choisie (px) ; `null` = taille d'origine du thème. */
export type PanelSizes = Record<PanelId, number | null>;

const STORAGE_KEY = 'apex-fidele-panel-sizes';

/** Bornes : contenu encore lisible en bas, vue 3D jamais écrasée en haut (part de la fenêtre). */
const LIMITS: Record<PanelId, { min: number; max: number; share: number }> = {
  dock: { min: 290, max: 600, share: 0.45 },
  band: { min: 130, max: 520, share: 0.55 },
};

/** `windowSpan` : largeur de la fenêtre pour le panneau latéral, hauteur pour la bande. */
export function clampPanelSize(id: PanelId, size: number, windowSpan: number): number {
  const { min, max, share } = LIMITS[id];
  const top = Math.max(min, Math.min(max, Math.round(windowSpan * share)));
  return Math.min(top, Math.max(min, Math.round(size)));
}

export function parsePanelSizes(raw: string | null): PanelSizes {
  const sizes: PanelSizes = { dock: null, band: null };
  try {
    const stored = JSON.parse(raw ?? '{}') as Partial<Record<PanelId, unknown>> | null;
    (Object.keys(sizes) as PanelId[]).forEach((id) => {
      const value = stored?.[id];
      if (typeof value === 'number' && Number.isFinite(value)) sizes[id] = value;
    });
  } catch {
    // Préférence illisible : tailles d'origine.
  }
  return sizes;
}

export function usePanelSizes() {
  const [sizes, setSizes] = useState(() => parsePanelSizes(localStorage.getItem(STORAGE_KEY)));
  const setSize = (id: PanelId, size: number | null) =>
    setSizes((current) => {
      const next = { ...current, [id]: size };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  return { sizes, setSize };
}
