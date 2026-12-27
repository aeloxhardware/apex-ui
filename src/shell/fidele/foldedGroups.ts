import { useState } from 'react';

/**
 * Catégories de Traitement repliées par l'utilisateur. Réglage hors projet : la clé `apex-*` est recopiée par
 * l'application de bureau dans `apex-settings.json` (dossier utilisateur), que les mises à jour ne touchent pas.
 */
const STORAGE_KEY = 'apex-fidele-folded-groups';

/** Repère d'une catégorie : sa page et son titre, pour qu'un ajout au catalogue ne décale rien. */
export const groupKey = (page: string, group: string) => `${page}/${group}`;

export function parseFoldedGroups(raw: string | null): string[] {
  try {
    const stored: unknown = JSON.parse(raw ?? '[]');
    return Array.isArray(stored) ? stored.filter((key): key is string => typeof key === 'string') : [];
  } catch {
    return []; // Préférence illisible : tout est déplié.
  }
}

export const toggled = (keys: string[], key: string) => (keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]);

export function useFoldedGroups() {
  const [folded, setFolded] = useState(() => parseFoldedGroups(localStorage.getItem(STORAGE_KEY)));
  const toggle = (key: string) =>
    setFolded((current) => {
      const next = toggled(current, key);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  return { isFolded: (key: string) => folded.includes(key), toggle };
}
