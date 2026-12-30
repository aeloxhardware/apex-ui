/** Annulation du recentrage : les deux textes du fichier, avant et après. */
export interface RecenterEntry {
  before: string;
  after: string;
}

/** Texte à réafficher, ou null si le G-code affiché n'est plus celui du recentrage (autre fichier, autre modification). */
export function recenterStep(entry: RecenterEntry, shown: string, action: 'undo' | 'redo'): string | null {
  const [from, to] = action === 'undo' ? [entry.after, entry.before] : [entry.before, entry.after];
  return shown === from ? to : null;
}
