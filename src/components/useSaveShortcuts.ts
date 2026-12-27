import { useEffect, useRef } from 'react';
import { isProjectDirty } from '@/utils/projectSave';

/** Ctrl+S (si le projet a changé) et Ctrl+Maj+S : actifs quel que soit le menu qui les affiche. */
export function useSaveShortcuts(onSave: (() => void) | undefined) {
  const saveRef = useRef(onSave);
  saveRef.current = onSave;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's') return;
      if (!e.shiftKey && !isProjectDirty()) return;
      e.preventDefault();
      saveRef.current?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
