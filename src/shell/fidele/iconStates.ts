import type { Action } from './actions';

const lit = (action: Action) => (action.active ? 1 : 0);
const unlit = (action: Action) => (action.active ? 0 : 1);

/** État montré par l'icône d'une commande (`e:nom` dans `iconNames.ts`), d'après ce que fait la commande. */
const STATES: Record<string, (action: Action) => number> = {
  // Rien à enregistrer : la commande est indisponible.
  'b.enreg': (action) => (action.off ? 0 : 1),
  'f.enreg': (action) => (action.off ? 0 : 1),
  'b.sons': unlit,
  'l.imprimable': unlit,
  'w.orbite': lit,
};

export const iconStateOf = (id: string, action: Action | undefined): number => STATES[id]?.(action ?? {}) ?? 0;
