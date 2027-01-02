import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { hideBottomTip } from '@/components/edit-node/bottomTooltip';
import { usePortalRoot } from '@/components/GpuWarningFrame';
import { emitApex, onApex, type ContextMenuRequest } from '@/events/apexEvents';
import { menuUseOf, useMenuStyle, type MenuStyle, type MenuUse } from '@/utils/contextMenuPrefs';
import { getPlates } from '@/utils/plates';
import { prewarmPracticalModels } from '@/utils/practicalModels';
import { useUiTheme } from '@/utils/uiThemePrefs';
import { CommandsContext, useCommands } from '../fidele/actions';
import { frameOf, onMenuKey } from '../fidele/menuDom';
import { CascadeMenu } from './CascadeMenu';
import { familiesOf, targetOf, type MenuTarget } from './dictionary';
import { MenuAppearance } from './MenuAppearance';
import type { MenuViewProps } from './menuView';
import { modelActions } from './modelActions';
import { PanesMenu } from './PanesMenu';
import { SearchMenu } from './SearchMenu';
import { WheelMenu } from './WheelMenu';
import styles from './ContextMenu.module.scss';

const VIEWS: Record<MenuStyle, React.FC<MenuViewProps>> = { cascade: CascadeMenu, panes: PanesMenu, wheel: WheelMenu, search: SearchMenu };
/** Écho : le clic droit qui ouvre le menu envoie ensuite un `contextmenu` natif, que le menu reçoit déjà. */
const ECHO_MS = 300;

interface Opening {
  request: ContextMenuRequest;
  target: MenuTarget;
  use: MenuUse;
  /** Heure d'ouverture (ms) : distingue deux menus ouverts de suite. */
  since: number;
}

function titleOf({ model }: ContextMenuRequest, target: MenuTarget): string {
  if (model) return model.name;
  const { slots, active } = getPlates();
  return target === 'plate' ? `Plaque ${slots.indexOf(active) + 1}` : 'Vue 3D';
}

/** Clic droit hors du menu : il se referme, et se rouvre à cet endroit si c'est la vue 3D. */
function reopenAt(e: React.MouseEvent, root: HTMLElement) {
  const below = document.elementsFromPoint(e.clientX, e.clientY).find((el) => !root.contains(el));
  if (below?.id === 'babylon-canvas') emitApex('apex-context-menu-at', { x: e.clientX, y: e.clientY });
}

const OpenMenu: React.FC<Opening & { onClose: () => void }> = ({ request, target, use, since, onClose }) => {
  const commands = useCommands();
  const portal = usePortalRoot();
  const root = useRef<HTMLDivElement>(null);
  const [opened, open] = useState<string | null>(null);
  const View = VIEWS[useMenuStyle(use)];
  const place = useMemo(() => {
    const { left, top, width, height } = frameOf(portal);
    const [x, y] = [request.x - left, request.y - top];
    return { view: { left, top, width, height }, at: { left: x, right: x, top: y, bottom: y } };
  }, [portal, request]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => root.current && onMenuKey(e, root.current, onClose);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      hideBottomTip();
    };
  }, [onClose]);

  const onContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const onBackdrop = (e.target as HTMLElement).dataset.backdrop !== undefined;
    if (!onBackdrop || performance.now() - since < ECHO_MS) return;
    onClose();
    reopenAt(e, e.currentTarget);
  };
  const provided = { ...commands, actions: { ...commands.actions, ...modelActions(request.model) }, closeMenu: onClose };
  return createPortal(
    <CommandsContext.Provider value={provided}>
      <div ref={root} className={styles.host} data-touch={use === 'touch' || undefined} onContextMenu={onContextMenu}>
        <div className={styles.backdrop} data-backdrop onClick={onClose} />
        <View
          {...place}
          families={familiesOf(target)}
          title={titleOf(request, target)}
          opened={opened}
          open={open}
          appearance={<MenuAppearance use={use} />}
          pointerId={request.pointerId}
          touch={use === 'touch'}
        />
      </div>
    </CommandsContext.Provider>,
    portal,
  );
};

/** Menu contextuel de la vue 3D, commun à tous les thèmes : monté par `MenuHost`, ouvert par `apex-context-menu`. */
export const ContextMenu: React.FC = () => {
  const [opening, setOpening] = useState<Opening | null>(null);
  const printbed = useUiTheme().chosen === 'printbed';
  const close = React.useCallback(() => setOpening(null), []);
  useEffect(() => {
    const offs = [
      onApex('apex-context-menu', (request) => {
        const target = targetOf(document.documentElement.dataset.apexSpace ?? '', request.over);
        if (!target) return;
        prewarmPracticalModels();
        const coarse = window.matchMedia('(pointer: coarse)').matches;
        setOpening({ request, target, use: menuUseOf({ finger: request.pointerId !== null, coarse, printbed }), since: performance.now() });
      }),
      onApex('apex-space-changed', close),
    ];
    return () => offs.forEach((off) => off());
  }, [printbed, close]);
  return opening && <OpenMenu key={opening.since} {...opening} onClose={close} />;
};
