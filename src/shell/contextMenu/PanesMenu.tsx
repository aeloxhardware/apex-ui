import clsx from 'clsx';
import React from 'react';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { FnIcon } from '../fidele/FnIcon';
import menu from '../fidele/Menu.module.scss';
import { APPEARANCE } from './dictionary';
import { familyTip } from './familyText';
import { tabsOf } from './layouts';
import { MenuGroups } from './MenuGroups';
import { useHoverIntent, useMenuPlace, type MenuViewProps } from './menuView';
import styles from './ContextMenu.module.scss';

const HOVER_MS = 130;

/** Menu 2 : les familles à gauche, les commandes de la famille choisie à droite. */
export const PanesMenu: React.FC<MenuViewProps> = ({ families, title, at, view, opened, open, appearance }) => {
  const { ref, style, placed } = useMenuPlace(at, view);
  const { later, cancel } = useHoverIntent(HOVER_MS);
  const tabs = tabsOf(families);
  const shown = tabs.find((family) => family.id === opened) ?? tabs[0] ?? APPEARANCE;
  return (
    <div ref={ref} className={clsx(menu.menu, styles.panes, placed && menu.unfold)} role="menu" style={style} data-apex-chrome-panel>
      <div className={styles.tabs}>
        <div className={styles.title}>{title}</div>
        {tabs.map((family) => (
          <button
            key={family.id}
            type="button"
            role="menuitem"
            aria-expanded={family === shown}
            className={clsx(menu.item, styles.tab, family === shown && styles.current)}
            onClick={() => {
              cancel();
              open(family.id);
            }}
            onMouseEnter={() => later(() => open(family.id))}
            onMouseLeave={cancel}
            {...bottomTip(family.name, familyTip(family))}
          >
            <span className={menu.icon}>
              <FnIcon name={family.icon} size={16} />
            </span>
            <span className={menu.name}>{family.name}</span>
          </button>
        ))}
      </div>
      <div className={styles.pane}>
        <div key={shown.id} className={styles.paneScroll}>
          {shown === APPEARANCE ? appearance : <MenuGroups groups={shown.groups} />}
        </div>
      </div>
    </div>
  );
};
