import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { usePortalRoot } from '@/components/GpuWarningFrame';
import { ChevronRight } from '@/lib/icons';
import { CommandsContext, useCommands, type Actions, type DynamicEntry } from './actions';
import { fnOf, zoneOf } from './catalogue';
import { helpOf, StateMark } from './FnButton';
import { FnIcon } from './FnIcon';
import styles from './Menu.module.scss';

interface Place {
  left: number;
  top: number;
  /** Bord droit d'accroche, si le menu ne tient pas à droite. */
  flip: number;
}

const EDGE = 8;

/** Pose le menu à sa place, ramené dans la fenêtre. */
function useFittedPlace(ref: React.RefObject<HTMLDivElement | null>, place: Place) {
  const [fitted, setFitted] = useState(place);
  useLayoutEffect(() => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    const overflows = place.left + box.width + EDGE > window.innerWidth;
    const left = overflows ? Math.max(EDGE, place.flip - box.width) : place.left;
    const top = Math.max(EDGE, Math.min(place.top, window.innerHeight - box.height - EDGE));
    setFitted({ ...place, left, top });
  }, [ref, place]);
  return fitted;
}

const Item: React.FC<{ id: string; onSub: (zone: string | null, el: HTMLElement) => void }> = ({ id, onSub }) => {
  const { actions, closeMenu } = useCommands();
  const fn = fnOf(id);
  const action = actions[id] ?? {};
  const sub = action.run ? undefined : fn.menu;
  const off = (!action.run && !sub) || Boolean(action.off);
  const run = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (off) return;
    if (sub) return onSub(sub, e.currentTarget);
    closeMenu();
    action.run?.();
  };
  return (
    <button
      type="button"
      role="menuitem"
      className={styles.item}
      aria-disabled={off}
      aria-haspopup={sub ? 'menu' : undefined}
      onClick={run}
      onMouseEnter={(e) => onSub(sub ?? null, e.currentTarget)}
      {...bottomTip(fn.name, helpOf(fn, action.off))}
    >
      <span className={styles.icon}>
        <FnIcon name={fn.icon} size={16} />
      </span>
      <span className={styles.name}>{action.label ?? fn.name}</span>
      {action.active && <span className={styles.on}>activé</span>}
      {fn.shortcut && <span className={styles.shortcut}>{fn.shortcut}</span>}
      <StateMark fn={fn} />
      {sub && <ChevronRight size={12} aria-hidden />}
    </button>
  );
};

const DynamicItems: React.FC<{ entries: DynamicEntry[] }> = ({ entries }) => {
  const { closeMenu } = useCommands();
  if (entries.length === 0) return <div className={styles.empty}>Aucun projet enregistré pour l&apos;instant.</div>;
  return entries.map((entry) => (
    <button
      key={entry.key}
      type="button"
      role="menuitem"
      className={styles.item}
      onClick={() => {
        closeMenu();
        entry.run();
      }}
      {...bottomTip(entry.name, 'Ouvre ce projet.')}
    >
      <span className={styles.name}>{entry.name}</span>
    </button>
  ));
};

/** Menu d'une zone du catalogue ; un sous-menu s'ouvre au survol de son entrée. */
const Panel: React.FC<{ zone: string; place: Place }> = ({ zone, place }) => {
  const { dynamic } = useCommands();
  const ref = useRef<HTMLDivElement>(null);
  const fitted = useFittedPlace(ref, place);
  const [sub, setSub] = useState<{ zone: string; place: Place } | null>(null);
  const onSub = (next: string | null, el: HTMLElement) => {
    if (next === (sub?.zone ?? null)) return;
    const box = el.getBoundingClientRect();
    setSub(next ? { zone: next, place: { left: box.right + 4, top: box.top - 6, flip: box.left - 4 } } : null);
  };
  const entries = dynamic[zone];
  return (
    <>
      <div ref={ref} className={styles.menu} role="menu" style={{ left: fitted.left, top: fitted.top }} data-apex-chrome-panel>
        {entries ? (
          <DynamicItems entries={entries} />
        ) : (
          zoneOf(zone).map((id, index) =>
            id === '-' ? <hr key={index} className={styles.rule} /> : <Item key={id} id={id} onSub={onSub} />,
          )
        )}
      </div>
      {sub && <Panel key={sub.zone} zone={sub.zone} place={sub.place} />}
    </>
  );
};

const itemsOf = (root: HTMLElement) => [...root.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];

/** Haut et bas dans le menu, Entrée ouvre un sous-menu, Échap referme. */
function onMenuKey(e: KeyboardEvent, root: HTMLElement, close: () => void) {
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

interface MenuHostProps {
  actions: Actions;
  dynamic: Record<string, DynamicEntry[]>;
  /** Appelé à l'ouverture d'un menu (relit ce qui ne se suit pas tout seul). */
  onOpen: () => void;
  children: React.ReactNode;
}

/** Donne aux boutons du thème leurs effets, et affiche le menu ouvert (un seul à la fois). */
export const MenuHost: React.FC<MenuHostProps> = ({ actions, dynamic, onOpen, children }) => {
  const portalRoot = usePortalRoot();
  const rootRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<{ zone: string; place: Place } | null>(null);
  const closeMenu = useCallback(() => setOpen(null), []);
  const openMenu = (zone: string, anchor: HTMLElement) => {
    if (open?.zone === zone) return closeMenu();
    anchorRef.current = anchor;
    const box = anchor.getBoundingClientRect();
    onOpen();
    setOpen({ zone, place: { left: box.left, top: box.bottom + 4, flip: box.right } });
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!rootRef.current?.contains(target) && !anchorRef.current?.contains(target)) closeMenu();
    };
    const onKey = (e: KeyboardEvent) => rootRef.current && onMenuKey(e, rootRef.current, closeMenu);
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [open, closeMenu]);

  return (
    <CommandsContext.Provider value={{ actions, dynamic, openZone: open?.zone ?? null, openMenu, closeMenu }}>
      {children}
      {open &&
        createPortal(
          // Boîte sans taille : `contain: layout` fait de la fenêtre le repère des menus.
          <div ref={rootRef} className={styles.host}>
            <Panel key={open.zone} zone={open.zone} place={open.place} />
          </div>,
          portalRoot,
        )}
    </CommandsContext.Provider>
  );
};
