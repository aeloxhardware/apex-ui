import { createContext, useContext } from 'react';

/** Ce que fait une commande du catalogue dans l'interface actuelle. */
export interface Action {
  run?: (() => void) | undefined;
  /** État allumé (outil actif, mode en marche). */
  active?: boolean;
  /** Raison pour laquelle la commande est indisponible en ce moment. */
  off?: string | null | undefined;
  /** Nom affiché à la place de celui du catalogue. */
  label?: string;
}

export type Actions = Record<string, Action>;

/** Entrée d'un menu dont le contenu n'est pas dans le catalogue (projets récents). */
export interface DynamicEntry {
  key: string;
  name: string;
  run: () => void;
}

export interface Commands {
  actions: Actions;
  dynamic: Record<string, DynamicEntry[]>;
  /** Zone du menu ouvert, ou `null`. */
  openZone: string | null;
  openMenu: (zone: string, anchor: HTMLElement) => void;
  closeMenu: () => void;
}

export const CommandsContext = createContext<Commands>({
  actions: {},
  dynamic: {},
  openZone: null,
  openMenu: () => undefined,
  closeMenu: () => undefined,
});

export const useCommands = () => useContext(CommandsContext);
