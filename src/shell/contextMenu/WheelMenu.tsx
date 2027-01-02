import clsx from 'clsx';
import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ApexButton } from '@/components/apex-ui';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { X } from '@/lib/icons';
import { useCommands } from '../fidele/actions';
import { FnIcon } from '../fidele/FnIcon';
import menu from '../fidele/Menu.module.scss';
import { APPEARANCE, type MenuFamily } from './dictionary';
import { familyTip } from './familyText';
import { tabsOf } from './layouts';
import { MenuGroups } from './MenuGroups';
import type { MenuViewProps } from './menuView';
import { useWheelSlide } from './useWheelSlide';
import { labelAt, panelPlace, sectorPath, WHEEL, wheelCentre, type Point } from './wheelGeometry';
import styles from './ContextMenu.module.scss';

const SIZE = 2 * WHEEL.outer;

interface RingProps {
  tabs: readonly MenuFamily[];
  shown: number;
  onPick: (index: number) => void;
}

/** Secteurs et leurs noms. Le dessin reçoit la souris et le doigt ; les noms, le clavier. */
const Ring: React.FC<RingProps> = ({ tabs, shown, onPick }) => (
  <>
    <svg className={styles.ring} viewBox={`${-WHEEL.outer} ${-WHEEL.outer} ${SIZE} ${SIZE}`} aria-hidden>
      {tabs.map((family, i) => (
        <path
          key={family.id}
          d={sectorPath(i, tabs.length)}
          className={clsx(i === shown && styles.sectorOn)}
          {...bottomTip(family.name, familyTip(family))}
        />
      ))}
    </svg>
    {tabs.map((family, i) => {
      const { x, y } = labelAt(i, tabs.length);
      return (
        <button
          key={family.id}
          type="button"
          role="menuitem"
          aria-expanded={i === shown}
          className={clsx(styles.sectorName, i === shown && styles.sectorNameOn)}
          style={{ left: WHEEL.outer + x, top: WHEEL.outer + y }}
          onClick={() => onPick(i)}
        >
          <FnIcon name={family.icon} size={22} />
          <span>{family.name}</span>
        </button>
      );
    })}
  </>
);

interface ListProps {
  panel: React.RefObject<HTMLDivElement | null>;
  place: (size: { width: number; height: number }) => Point;
  children: React.ReactNode;
}

/** Commandes du secteur ouvert, posées contre la roue. */
const List: React.FC<ListProps> = ({ panel, place, children }) => {
  const [at, setAt] = useState<Point | null>(null);
  const placeRef = useRef(place);
  placeRef.current = place;
  useLayoutEffect(() => {
    const size = panel.current?.getBoundingClientRect();
    if (size) setAt(placeRef.current(size));
  }, [panel]);
  return (
    <div
      ref={panel}
      className={clsx(menu.menu, styles.wheelList)}
      role="menu"
      style={at ? { left: at.x, top: at.y } : { left: 0, top: 0, visibility: 'hidden' }}
      data-apex-chrome-panel
    >
      <div className={menu.list}>{children}</div>
    </div>
  );
};

/** Menu 3 : les familles en roue autour du pointeur, les commandes contre la roue. */
export const WheelMenu: React.FC<MenuViewProps> = ({ families, at, view, opened, open, appearance, pointerId }) => {
  const { closeMenu } = useCommands();
  const tabs = useMemo(() => tabsOf(families), [families]);
  const centre = useMemo(() => wheelCentre({ x: at.left, y: at.top }, view), [at, view]);
  const panel = useRef<HTMLDivElement>(null);
  const shown = tabs.findIndex((family) => family.id === opened);
  const family = tabs[shown];
  const pick = (index: number) => open(tabs[index]?.id ?? null);
  const start = useWheelSlide({
    centre: { x: centre.x + view.left, y: centre.y + view.top },
    count: tabs.length,
    onSector: pick,
    panel,
    pointerId,
    pressedAt: { x: at.left + view.left, y: at.top + view.top },
  });
  const onRing = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const sector = [...e.currentTarget.querySelectorAll('path')].findIndex((path) => path === e.target);
    if (sector >= 0) pick(sector);
    start(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  return (
    <>
      <div
        className={styles.wheel}
        style={{ left: centre.x - WHEEL.outer, top: centre.y - WHEEL.outer, width: SIZE, height: SIZE }}
        role="menu"
        onPointerDown={onRing}
      >
        <Ring tabs={tabs} shown={shown} onPick={pick} />
        <ApexButton
          icon
          className={styles.hub}
          aria-label="Fermer le menu"
          onClick={closeMenu}
          {...bottomTip('Fermer le menu', 'Referme le menu sans rien faire.')}
        >
          <X size={18} />
        </ApexButton>
      </div>
      {family && (
        <List key={family.id} panel={panel} place={(size) => panelPlace(centre, shown, tabs.length, size, view)}>
          {family === APPEARANCE ? appearance : <MenuGroups groups={family.groups} />}
        </List>
      )}
    </>
  );
};
