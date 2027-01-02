import clsx from 'clsx';
import React from 'react';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { ChevronRight } from '@/lib/icons';
import { unavailableMark } from '@/utils/availability';
import { useCommands, type Action } from './actions';
import { fnOf, helpOf, type Fn } from './catalogue';
import { CommandIcon } from './CommandIcon';
import { StateMark } from './FnButton';
import styles from './Menu.module.scss';

interface MenuItemProps {
  id: string;
  /** Le pointeur est sur l'entrée : le sous-menu qu'elle ouvre, ou `null`. */
  onSub?: (zone: string | null, el: HTMLElement) => void;
  /** Case à grand dessin et petit nom, pour un choix de formes. */
  tile?: boolean | undefined;
}

/** Sous-menu de l'entrée, et si elle ne fait rien en ce moment. */
function stateOf(fn: Fn, action: Action) {
  const sub = action.run ? undefined : fn.menu;
  return { sub, off: (!action.run && !sub) || Boolean(action.off) };
}

/** Fin de ligne d'une entrée : état, raccourci, repère. */
const ItemEnd: React.FC<{ fn: Fn; active: boolean | undefined }> = ({ fn, active }) => (
  <>
    {active && <span className={styles.on}>activé</span>}
    {fn.shortcut && <span className={styles.shortcut}>{fn.shortcut}</span>}
    <StateMark fn={fn} />
  </>
);

/** Dessin et nom d'une entrée ; une icône pâle dit que la commande est éteinte. */
const ItemFace: React.FC<{ id: string; name: string; dim: boolean; tile: boolean }> = ({ id, name, dim, tile }) => (
  <>
    <span className={styles.icon} data-off={dim || undefined}>
      <CommandIcon id={id} size={tile ? 28 : 16} />
    </span>
    <span className={styles.name}>{name}</span>
  </>
);

/** Entrée d'un menu (barre des menus, menu contextuel) : tout vient du catalogue et de `useCommands`. */
export const MenuItem: React.FC<MenuItemProps> = ({ id, onSub, tile = false }) => {
  const { actions, closeMenu } = useCommands();
  const fn = fnOf(id);
  const action = actions[id] ?? {};
  const { sub, off } = stateOf(fn, action);
  const run = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (off) return;
    if (sub) return onSub?.(sub, e.currentTarget);
    closeMenu();
    action.run?.();
  };
  return (
    <button
      type="button"
      role="menuitem"
      className={clsx(styles.item, tile && styles.tile)}
      aria-disabled={off}
      data-apex-soon={unavailableMark(off && fn.unavailable)}
      aria-haspopup={sub ? 'menu' : undefined}
      onClick={run}
      onMouseEnter={(e) => onSub?.(sub ?? null, e.currentTarget)}
      {...bottomTip(fn.name, helpOf(fn, action.off))}
    >
      <ItemFace id={id} name={action.label ?? fn.name} dim={action.active === false} tile={tile} />
      {!tile && <ItemEnd fn={fn} active={action.active} />}
      {sub && <ChevronRight size={12} aria-hidden />}
    </button>
  );
};
