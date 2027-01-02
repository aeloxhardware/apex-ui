import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RibbonIcon } from '@/lib/icons/ribbonIcons';
import { usePortalRoot } from '@/components/GpuWarningFrame';
import { emitApex } from '@/events/apexEvents';
import { isProjectDirty } from '@/utils/projectSave';
import { CustomTooltip } from './CustomTooltip';
import { ApexButton } from './apex-ui';
import { shownTooltip, unavailableMark } from '@/utils/availability';
import { fileMenuEntries, type FileMenuActions, type MenuEntry } from './fileMenuEntries';
import { useSaveShortcuts } from './useSaveShortcuts';
import styles from './FileMenu.module.scss';

const GAP = 8;

/** Bouton « Fichier » du ruban et son menu déroulant, qui s'ouvre en dessous. */
export const FileMenu: React.FC<FileMenuActions> = (props) => {
  const portalRoot = usePortalRoot();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  // « Enregistrer le projet » n'a de sens que si le projet a changé : lu à l'ouverture.
  const [canSave, setCanSave] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggle = () => {
    const button = buttonRef.current;
    const r = button?.getBoundingClientRect();
    // Sous le ruban (pas sous le bouton), aligné sur le bord gauche du bouton.
    const bar = button?.closest('[data-apex-toolbar]')?.getBoundingClientRect() ?? r;
    const root = portalRoot.getBoundingClientRect();
    if (r && bar) setPos({ top: bar.bottom + GAP - root.top, left: r.left - root.left });
    setCanSave(isProjectDirty());
    setOpen((v) => !v);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !buttonRef.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useSaveShortcuts(props.onSaveProject);

  const tip = (entry: MenuEntry) => ({
    onMouseEnter: () =>
      emitApex(
        'apex-set-tooltip',
        shownTooltip({ finalTooltip: { title: entry.label, desc: entry.desc }, unavailable: entry.unavailable }),
      ),
    onMouseLeave: () => emitApex('apex-reset-tooltip'),
  });

  return (
    <>
      <CustomTooltip content="Fichier" description="Ouvre le menu Fichier : projets, import, export et fermeture de l'application." inline>
        <ApexButton
          ref={buttonRef}
          variant="ribbon"
          active={open}
          onClick={toggle}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Fichier"
        >
          <RibbonIcon name="folder" />
          <span>Fichier</span>
        </ApexButton>
      </CustomTooltip>
      {open &&
        createPortal(
          <div ref={menuRef} className={styles.menu} style={{ top: pos.top, left: pos.left }} role="menu" data-apex-chrome-panel>
            {fileMenuEntries(props, canSave).map((entry) => (
              <React.Fragment key={entry.label}>
                {entry.separated && <div className={styles.separator} />}
                <button
                  type="button"
                  role="menuitem"
                  className={styles.item}
                  disabled={entry.disabled}
                  data-apex-soon={unavailableMark(!entry.run)}
                  onClick={() => {
                    setOpen(false);
                    entry.run?.();
                  }}
                  {...tip(entry)}
                >
                  <span className={styles.icon}>{entry.icon}</span>
                  <span className={styles.label}>{entry.label}</span>
                  {entry.shortcut && <span className={styles.shortcut}>{entry.shortcut}</span>}
                  {entry.arrow && <span className={styles.arrow}>›</span>}
                </button>
              </React.Fragment>
            ))}
          </div>,
          portalRoot,
        )}
    </>
  );
};
