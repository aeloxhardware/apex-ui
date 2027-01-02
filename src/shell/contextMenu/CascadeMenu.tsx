import clsx from 'clsx';
import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { ChevronRight } from '@/lib/icons';
import { FnIcon } from '../fidele/FnIcon';
import menu from '../fidele/Menu.module.scss';
import { MenuItem } from '../fidele/MenuItem';
import { inFrame, type Box } from '../fidele/menuPlace';
import { APPEARANCE, type MenuGroup } from './dictionary';
import { summaryOf } from './familyText';
import { cascadeOf, type CascadeRow } from './layouts';
import { AppearanceButton } from './MenuAppearance';
import { MenuGroups } from './MenuGroups';
import { useHoverIntent, useMenuPlace, type Frame, type MenuViewProps } from './menuView';
import styles from './ContextMenu.module.scss';

const HOVER_MS = 160;

interface Opened {
  name: string;
  box: Box;
  /** `null` : « Apparence du menu ». */
  groups: readonly MenuGroup[] | null;
}

const Submenu: React.FC<{ box: Box; view: Frame; onEnter: () => void; children: React.ReactNode }> = ({ box, view, onEnter, children }) => {
  const { ref, style, placed } = useMenuPlace(box, view);
  return (
    <div
      ref={ref}
      className={clsx(menu.menu, styles.submenu, placed && menu.unfold)}
      role="menu"
      style={style}
      onPointerEnter={onEnter}
      data-apex-chrome-panel
    >
      <div className={menu.list}>{children}</div>
    </div>
  );
};

type SubmenuRowProps = Extract<CascadeRow, { kind: 'submenu' }> & { open: boolean; onOpen: (el: HTMLElement, now: boolean) => void };

/** Entrée qui ouvre un sous-menu, au survol ou au clic. */
const SubmenuRow: React.FC<SubmenuRowProps> = ({ name, icon, groups, open, onOpen }) => (
  <button
    type="button"
    role="menuitem"
    aria-haspopup="menu"
    aria-expanded={open}
    className={clsx(menu.item, open && styles.open)}
    onMouseEnter={(e) => onOpen(e.currentTarget, false)}
    onClick={(e) => onOpen(e.currentTarget, true)}
    {...bottomTip(name, summaryOf(groups))}
  >
    <span className={menu.icon}>
      <FnIcon name={icon} size={16} />
    </span>
    <span className={menu.name}>{name}</span>
    <ChevronRight size={12} aria-hidden />
  </button>
);

/** Menu 1 : une liste et ses sous-menus, dans l'ordre d'Orca Slicer. */
export const CascadeMenu: React.FC<MenuViewProps> = ({ families, at, view, opened, open, appearance }) => {
  const rows = useMemo(() => cascadeOf(families), [families]);
  const { ref, style, placed } = useMenuPlace(at, view);
  const look = useRef<HTMLButtonElement>(null);
  const [sub, setSub] = useState<Opened | null>(null);
  const { later, cancel } = useHoverIntent(HOVER_MS);

  const show = (el: HTMLElement | null, name: string, groups: Opened['groups'], now: boolean) => {
    const change = () => {
      if (!el) return;
      setSub({ name, groups, box: inFrame(el.getBoundingClientRect(), view) });
      open(groups ? null : APPEARANCE.id);
    };
    if (!now) return later(change);
    cancel();
    change();
  };
  const hide = () =>
    later(() => {
      setSub(null);
      open(null);
    });

  // L'apparence vient d'être changée depuis un autre menu : son panneau reste ouvert.
  const reopen = placed && opened === APPEARANCE.id && sub === null;
  useLayoutEffect(() => {
    if (reopen && look.current) setSub({ name: APPEARANCE.name, groups: null, box: inFrame(look.current.getBoundingClientRect(), view) });
  }, [reopen, view]);

  const row = (item: CascadeRow, index: number) => {
    if (item.kind === 'rule') return <hr key={index} className={menu.rule} />;
    if (item.kind === 'item') return <MenuItem key={item.id} id={item.id} onSub={hide} />;
    return (
      <SubmenuRow key={item.name} {...item} open={sub?.name === item.name} onOpen={(el, now) => show(el, item.name, item.groups, now)} />
    );
  };
  return (
    <>
      <div ref={ref} className={clsx(menu.menu, placed && menu.unfold)} role="menu" style={style} data-apex-chrome-panel>
        <div className={menu.list}>{rows.map(row)}</div>
        <div className={styles.foot}>
          <AppearanceButton
            ref={look}
            open={sub?.groups === null}
            onEnter={() => show(look.current, APPEARANCE.name, null, false)}
            onClick={() => show(look.current, APPEARANCE.name, null, true)}
          />
        </div>
      </div>
      {sub && (
        <Submenu key={sub.name} box={sub.box} view={view} onEnter={cancel}>
          {sub.groups ? <MenuGroups groups={sub.groups} /> : appearance}
        </Submenu>
      )}
    </>
  );
};
