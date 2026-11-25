import { useEffect, useRef } from 'react';
import { currentSpaceTab, stepSpaceTab, type SpaceTab } from '@/utils/spaceTabCycle';

/** Délai minimal entre deux changements d'onglet : le rideau de transition ne doit pas être relancé en pleine course. */
const LOCK_MS = 1200;

/**
 * Touche Tab : jamais de navigation de contrôle en contrôle comme dans un navigateur ; elle change d'onglet d'espace
 * (Maj+Tab : l'onglet précédent). Les champs qui gèrent Tab eux-mêmes (esquisse) arrêtent l'événement avant qu'il
 * n'arrive ici. Pendant une boîte de dialogue, Tab ne fait rien (mais ne déplace toujours pas le focus).
 */
export function useTabKeySwitch(activeTab: string, isPreviewActive: boolean, select: (tab: SpaceTab) => void) {
  const stateRef = useRef({ activeTab, isPreviewActive, select });
  stateRef.current = { activeTab, isPreviewActive, select };
  const lastRef = useRef(0);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      if (e.repeat || document.querySelector('[aria-modal="true"]')) return;
      const now = performance.now();
      if (now - lastRef.current < LOCK_MS) return;
      lastRef.current = now;
      const s = stateRef.current;
      s.select(stepSpaceTab(currentSpaceTab(s.activeTab, s.isPreviewActive), e.shiftKey ? -1 : 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
