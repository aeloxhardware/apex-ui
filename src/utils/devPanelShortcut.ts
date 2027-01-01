type KeyInfo = Pick<KeyboardEvent, 'code' | 'ctrlKey' | 'altKey' | 'metaKey' | 'shiftKey' | 'repeat'>;

/** Ctrl + Alt + D : le panneau de développeur. `code` et non `key` : sur AZERTY, Ctrl + Alt vaut AltGr et change le caractère. */
export const isDevPanelShortcut = (e: KeyInfo): boolean =>
  e.code === 'KeyD' && e.ctrlKey && e.altKey && !e.metaKey && !e.shiftKey && !e.repeat;
