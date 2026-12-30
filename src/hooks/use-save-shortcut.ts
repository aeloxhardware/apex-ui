import { useEffect } from 'react';
import { saveProjectInteractive } from '@/utils/projectSave';

/** Ctrl+S (Cmd+S sous macOS), sans Maj ni Alt : la combinaison d'enregistrement du projet. */
export function isSaveShortcut(e: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>): boolean {
  return (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 's';
}

/**
 * Ctrl+S, depuis n'importe quel espace : le projet qui a déjà un fichier est réécrit sans boîte, sinon la boîte
 * « Enregistrer sous » s'ouvre. Le raccourci du navigateur (« enregistrer la page ») est toujours neutralisé ; la répétition de touche ne relance rien.
 */
export function useSaveShortcut() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isSaveShortcut(e)) return;
      e.preventDefault();
      if (!e.repeat) void saveProjectInteractive();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
