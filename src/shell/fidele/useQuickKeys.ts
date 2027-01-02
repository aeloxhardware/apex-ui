import { useEffect, useRef } from 'react';
import type { WorkspaceTab } from '../shellTypes';
import type { Actions } from './actions';

/**
 * Touche écrite « ctrl+shift+a ». Avec Ctrl, les chiffres sont lus par leur place, car la rangée du haut d'un clavier français donne « è »
 * pour 7 ; sans Ctrl, par leur signe : « - » y est sur la touche 6. « + » s'écrit sans Maj, tenue ou non selon le clavier.
 */
export function comboOf(e: Pick<KeyboardEvent, 'code' | 'key' | 'ctrlKey' | 'metaKey' | 'shiftKey'>): string {
  const ctrl = e.ctrlKey || e.metaKey;
  const key = ctrl && /^Digit\d$/.test(e.code) ? e.code.slice(5) : e.key.toLowerCase();
  return [ctrl && 'ctrl', e.shiftKey && key !== '+' && 'shift', key].filter(Boolean).join('+');
}

/** Raccourcis repris d'OrcaSlicer (déclarés dans `utils/shortcuts.ts`). */
const COMMANDS: Record<string, string> = {
  ' ': 'g.acces',
  'ctrl+f': 's.cherche',
  'ctrl+k': 'ed.cloner',
  'ctrl+shift+a': 'ed.toutplaques',
  'ctrl+e': 'v.etiq',
  'ctrl+shift+enter': 'v.filaire',
  'ctrl+7': 'c.plaque',
  q: 't.orienter',
  'shift+q': 'pq.orient',
  f: 't.poser',
  v: 'l.imprimable',
  b: 't.boolean',
  y: 't.assembler',
  u: 't.mesurer',
  d: 't.deptex',
  '+': 't.plus',
  '-': 't.moins',
};

const FIELDS = 'input, textarea, select, [contenteditable="true"]';

function commandOf(e: KeyboardEvent): string | undefined {
  if (e.altKey || e.repeat) return undefined;
  const combo = comboOf(e);
  const target = e.target instanceof HTMLElement ? e.target : document.body;
  if (combo !== 'ctrl+f' && target.closest(FIELDS)) return undefined;
  // Espace appuie d'abord sur le bouton qui a le focus.
  if (combo === ' ' && target !== document.body && target.id !== 'babylon-canvas') return undefined;
  return COMMANDS[combo];
}

/** Raccourcis des commandes, en Préparation et Prévisualisation. */
export function useQuickKeys(space: WorkspaceTab, actions: Actions) {
  const latest = useRef(actions);
  latest.current = actions;
  const enabled = space === 'box' || space === 'layers';
  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (e: KeyboardEvent) => {
      const id = commandOf(e);
      if (!id || document.querySelector('[aria-modal="true"]')) return;
      e.preventDefault();
      const action = latest.current[id];
      if (!action?.off) action?.run?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
