/**
 * Joue un raccourci clavier depuis un menu : la même touche, le même écouteur, donc un seul chemin pour chaque commande
 * (annuler, copier, cadre 4K…). `code` : touche physique, pour les écouteurs qui la lisent.
 */
export interface ShortcutKeys {
  key: string;
  code?: string;
  ctrl?: boolean;
  shift?: boolean;
}

export function pressShortcut({ key, code = '', ctrl = false, shift = false }: ShortcutKeys) {
  const init = { key, code, ctrlKey: ctrl, shiftKey: shift, bubbles: true, cancelable: true };
  document.body.dispatchEvent(new KeyboardEvent('keydown', init));
  document.body.dispatchEvent(new KeyboardEvent('keyup', init));
}
