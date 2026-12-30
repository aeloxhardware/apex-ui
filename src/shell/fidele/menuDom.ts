import type React from 'react';
import type { Fitted } from './menuPlace';

/** Zone de l'interface où les menus sont en position fixe : la fenêtre, ou sa partie sous la barre de titre. */
export function frameOf(root: HTMLElement) {
  return root === document.body ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight } : root.getBoundingClientRect();
}

/** Place et départ du déploiement, passés à la feuille de style ; invisible tant que le menu n'est pas mesuré. */
export function menuStyle(fitted: Fitted | null, minWidth?: number): React.CSSProperties {
  if (!fitted) return { minWidth, left: 0, top: 0, visibility: 'hidden' };
  const [top, right, bottom, left] = fitted.from.map((value) => `${value}px`);
  const from = { '--from-top': top, '--from-right': right, '--from-bottom': bottom, '--from-left': left };
  return { ...from, minWidth, left: fitted.left, top: fitted.top, maxHeight: fitted.maxHeight };
}

const itemsOf = (root: HTMLElement) => [...root.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];

/** Haut et bas dans le menu, Entrée ouvre un sous-menu, Échap referme. */
export function onMenuKey(e: KeyboardEvent, root: HTMLElement, close: () => void) {
  if (e.key === 'Escape') {
    e.stopPropagation();
    close();
    return;
  }
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  e.stopPropagation();
  const items = itemsOf(root);
  const at = items.findIndex((item) => item === document.activeElement);
  items[(at + step + items.length) % items.length]?.focus();
}
