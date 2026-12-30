import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { ApexTextField } from '@/components/apex-ui';
import { hideBottomTip } from '@/components/edit-node/bottomTooltip';
import { usePortalRoot } from '@/components/GpuWarningFrame';
import { projectLabel } from '@/components/useRecentProjects';
import menu from '../fidele/Menu.module.scss';
import { frameOf, menuStyle, onMenuKey } from '../fidele/menuDom';
import { inFrame, placeOnAnchor, type Fitted } from '../fidele/menuPlace';
import styles from './ProjectMenu.module.scss';
import { projectMenuEntries, renameProject, type ProjectMenuActions } from './projectMenuEntries';
import type { ProjectMenuState } from './useHomeProjects';

/** Pose le menu sur le pointeur, puis l'écarte des bords de la fenêtre. */
function usePointerPlace(ref: React.RefObject<HTMLDivElement | null>, root: HTMLElement, x: number, y: number) {
  const [fitted, setFitted] = useState<Fitted | null>(null);
  useLayoutEffect(() => {
    const size = ref.current?.getBoundingClientRect();
    if (!size) return;
    const frame = frameOf(root);
    setFitted(placeOnAnchor(inFrame({ left: x, top: y, right: x, bottom: y }, frame), size, frame));
  }, [ref, root, x, y]);
  return fitted;
}

/** Un clic ailleurs, Échap ou le départ de la fenêtre referment le menu. */
function useDismiss(ref: React.RefObject<HTMLDivElement | null>, onClose: () => void) {
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => ref.current && onMenuKey(e, ref.current, onClose);
    window.addEventListener('pointerdown', away, true);
    window.addEventListener('keydown', key, true);
    window.addEventListener('blur', onClose);
    return () => {
      window.removeEventListener('pointerdown', away, true);
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('blur', onClose);
      hideBottomTip();
    };
  }, [ref, onClose]);
}

const RenameField: React.FC<{ current: string; onSubmit: (name: string) => void }> = ({ current, onSubmit }) => {
  const [name, setName] = useState(current);
  return (
    <div className={styles.rename}>
      <ApexTextField
        autoFocus
        value={name}
        maxLength={80}
        aria-label="Nouveau nom du projet"
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSubmit(name.trim())}
        onFocus={(e) => e.currentTarget.select()}
      />
    </div>
  );
};

/** Menu du clic droit sur un projet, dans la frise ou au centre : même matière que les menus du thème. */
export const ProjectMenu: React.FC<ProjectMenuState & ProjectMenuActions & { touch: boolean }> = ({ project, x, y, touch, ...actions }) => {
  const root = usePortalRoot();
  const ref = useRef<HTMLDivElement>(null);
  const [renaming, setRenaming] = useState(false);
  const fitted = usePointerPlace(ref, root, x, y);
  const { onClose } = actions;
  useDismiss(ref, onClose);
  const label = projectLabel(project.name);

  const rename = (name: string) => {
    onClose();
    if (name && name !== label) void renameProject(project.path, name, actions);
  };

  return createPortal(
    <div className={menu.host}>
      <div
        ref={ref}
        className={clsx(menu.menu, styles.menu, fitted && menu.unfold, touch && styles.touch)}
        style={menuStyle(fitted)}
        role="menu"
        aria-label={label}
        data-apex-chrome-panel
        onContextMenu={(e) => e.preventDefault()}
      >
        {renaming ? (
          <RenameField current={label} onSubmit={rename} />
        ) : (
          <div className={menu.list}>
            {projectMenuEntries(project, actions, () => setRenaming(true)).map((entry) => (
              <button
                key={entry.label}
                type="button"
                role="menuitem"
                className={clsx(menu.item, entry.danger && styles.danger)}
                onClick={() => void entry.run()}
                {...entry.tip}
              >
                {entry.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>,
    root,
  );
};
