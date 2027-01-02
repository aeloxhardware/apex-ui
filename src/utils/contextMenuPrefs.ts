/**
 * Apparence du menu contextuel (ADR 0029). Deux choix distincts : celui de la souris, et celui du doigt, qui vaut aussi pour le
 * thème « Apex Printbed ». Changer l'un ne touche pas à l'autre.
 */
import { useSyncExternalStore } from 'react';

export type MenuStyle = 'cascade' | 'panes' | 'wheel' | 'search';
export type MenuUse = 'mouse' | 'touch';

const STYLES: readonly MenuStyle[] = ['cascade', 'panes', 'wheel', 'search'];
/** Décision de l'utilisateur (2027-01-02) : Deux volets à la souris ; la Roue au doigt et dans Apex Printbed. */
const DEFAULTS: Record<MenuUse, MenuStyle> = { mouse: 'panes', touch: 'wheel' };
const keyOf = (use: MenuUse) => `apex-context-menu-${use}`;

function readStored(use: MenuUse): MenuStyle {
  try {
    const stored = localStorage.getItem(keyOf(use));
    return STYLES.find((style) => style === stored) ?? DEFAULTS[use];
  } catch {
    return DEFAULTS[use]; // localStorage indisponible
  }
}

const chosen: Record<MenuUse, MenuStyle> = { mouse: readStored('mouse'), touch: readStored('touch') };
const listeners = new Set<() => void>();

export function setMenuStyle(use: MenuUse, style: MenuStyle) {
  chosen[use] = style;
  try {
    localStorage.setItem(keyOf(use), style);
  } catch {
    // no-op : le choix vaut pour cette séance.
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getMenuStyle = (use: MenuUse): MenuStyle => chosen[use];
export const useMenuStyle = (use: MenuUse): MenuStyle => useSyncExternalStore(subscribe, () => chosen[use]);

/** Quel choix s'applique : le doigt qui a ouvert le menu, un écran surtout tactile, ou le thème du plateau. */
export const menuUseOf = (by: { finger: boolean; coarse: boolean; printbed: boolean }): MenuUse =>
  by.finger || by.coarse || by.printbed ? 'touch' : 'mouse';
