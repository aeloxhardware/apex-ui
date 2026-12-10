type KeyInfo = Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey' | 'repeat' | 'target'>;

const isTextEntry = (target: EventTarget | null) => {
  const element = target as Partial<HTMLElement> | null;
  return !!element && (!!element.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(element.tagName ?? ''));
};

/** Touche A seule, hors saisie de texte : disposer tous les modèles. Ctrl+A reste « Tout sélectionner ». */
export function isArrangeShortcut(e: KeyInfo): boolean {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.repeat) return false;
  return e.key.toLowerCase() === 'a' && !isTextEntry(e.target);
}
