import clsx from 'clsx';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { usePortalRoot } from '@/components/GpuWarningFrame';
import { ChevronRight } from '@/lib/icons';
import { CommandsContext, useCommands, type Actions, type DynamicEntry } from './actions';
import { fnOf, zoneOf } from './catalogue';
import { helpOf, soonMark, StateMark } from './FnButton';
import { FnIcon } from './FnIcon';
import { frameOf, menuStyle, onMenuKey } from './menuDom';
import { around, inFrame, placeBeside, placeOnAnchor, type Box, type Fitted, type Size } from './menuPlace';
import styles from './Menu.module.scss';

/** Accroche d'un menu : le bouton qui l'ouvre, ou l'entrée qui ouvre un sous-menu. */
interface Hook {
  box: Box;
  sub: boolean;
  view: Size;
}

/** Marge du menu autour du bouton qu'il entoure. */
const HALO = 4;

/** Accroche d'un élément, dans le repère de la zone de l'interface. */
function useHookOf() {
  const root = usePortalRoot();
  return (el: HTMLElement, sub: boolean): Hook => {
    const frame = frameOf(root);
    return { box: inFrame(el.getBoundingClientRect(), frame), sub, view: { width: frame.width, height: frame.height } };
  };
}

/** Mesure le menu puis le pose ; `null` tant qu'il n'est pas mesuré. */
function useFittedPlace(ref: React.RefObject<HTMLDivElement | null>, { box, sub, view }: Hook) {
  const [fitted, setFitted] = useState<Fitted | null>(null);
  useLayoutEffect(() => {
    const size = ref.current?.getBoundingClientRect();
    if (!size) return;
    setFitted(sub ? placeBeside(box, size, view) : placeOnAnchor(around(box, HALO), size, view));
  }, [ref, box, sub, view]);
  return fitted;
}

/** Le bouton, pris dans son menu : redessiné exactement à sa place, sur le fond sombre du menu ; un clic referme. */
const Title: React.FC<{ anchor: HTMLElement; box: Box }> = ({ anchor, box }) => {
  const { closeMenu } = useCommands();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const copy = anchor.cloneNode(true) as HTMLElement;
    copy.tabIndex = -1;
    copy.removeAttribute('id');
    ref.current?.replaceChildren(copy);
  }, [anchor]);
  const style = { left: box.left, top: box.top, width: box.right - box.left, height: box.bottom - box.top };
  const name = anchor.getAttribute('aria-label') ?? '';
  return (
    <div
      ref={ref}
      className={styles.title}
      style={style}
      onClick={closeMenu}
      data-apex-chrome-panel
      {...bottomTip(name, 'Referme le menu.')}
    />
  );
};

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
      data-apex-soon={soonMark(fn, off)}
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
const Panel: React.FC<{ zone: string; hook: Hook }> = ({ zone, hook }) => {
  const { dynamic } = useCommands();
  const minWidth = hook.sub ? undefined : Math.max(220, hook.box.right - hook.box.left + 2 * HALO);
  const ref = useRef<HTMLDivElement>(null);
  const fitted = useFittedPlace(ref, hook);
  const [sub, setSub] = useState<{ zone: string; hook: Hook } | null>(null);
  const hookOf = useHookOf();
  const onSub = (next: string | null, el: HTMLElement) => {
    if (next === (sub?.zone ?? null)) return;
    setSub(next ? { zone: next, hook: hookOf(el, true) } : null);
  };
  const entries = dynamic[zone];
  return (
    <>
      <div
        ref={ref}
        className={clsx(styles.menu, fitted && styles.unfold, fitted?.up && styles.up)}
        role="menu"
        style={menuStyle(fitted, minWidth)}
        data-apex-chrome-panel
      >
        {!hook.sub && <div className={styles.titleRoom} style={{ height: hook.box.bottom - hook.box.top + 2 * HALO }} />}
        <div className={styles.list}>
          {entries ? (
            <DynamicItems entries={entries} />
          ) : (
            zoneOf(zone).map((id, index) =>
              id === '-' ? <hr key={index} className={styles.rule} /> : <Item key={id} id={id} onSub={onSub} />,
            )
          )}
        </div>
      </div>
      {sub && <Panel key={sub.zone} zone={sub.zone} hook={sub.hook} />}
    </>
  );
};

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
  const hookOf = useHookOf();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<{ zone: string; anchor: HTMLElement; hook: Hook } | null>(null);
  const closeMenu = useCallback(() => setOpen(null), []);
  const openMenu = (zone: string, anchor: HTMLElement) => {
    if (open?.zone === zone) return closeMenu();
    onOpen();
    setOpen({ zone, anchor, hook: hookOf(anchor, false) });
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!rootRef.current?.contains(target) && !open.anchor.contains(target)) closeMenu();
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
            <Panel key={open.zone} zone={open.zone} hook={open.hook} />
            <Title key={`titre-${open.zone}`} anchor={open.anchor} box={open.hook.box} />
          </div>,
          portalRoot,
        )}
    </CommandsContext.Provider>
  );
};
