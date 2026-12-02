import { useEffect } from 'react';
import { saveProjectInteractive } from '@/utils/projectSave';

/** Ctrl+S (Cmd+S sous macOS), sans Maj ni Alt : la combinaison d'enregistrement du projet. */
export function isSaveShortcut(e: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>): boolean {
  return (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 's';
}

/**
 * Ctrl+S : boîte « Enregistrer sous » du projet, depuis n'importe quel espace. Le raccourci du navigateur
 * (« enregistrer la page ») est toujours neutralisé ; la répétition de touche ne relance rien.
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
