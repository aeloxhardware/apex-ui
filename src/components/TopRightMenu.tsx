import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { onApex } from '@/events/apexEvents';
import { GlassPanelBackdrop } from './edit-node/GlassPanelBackdrop';
import { useHelpText } from './useHelpText';
import styles from './TopRightMenu.module.scss';

export const TopRightMenu: React.FC = () => {
  const helpText = useHelpText();
  // En Prévisualisation, la barre d'aide est dans le coin bas gauche : elle y est posée d'un coup, derrière le rideau.
  const [previewActive, setPreviewActive] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);
  useEffect(() => onApex('apex-preview-toggled', ({ active }) => setPreviewActive(active)), []);

  return (
    <div
      className={clsx(styles.container, previewActive && styles.containerPreview)}
      data-apex-chrome-panel
    >
      <GlassPanelBackdrop targetRef={toolbarRef} corner={20} warp={1.8} />
      <div
        ref={toolbarRef}
        data-apex-tooltip="Guide pratique indiquant l'opération réalisée par l'élément couramment survolé de l'interface"
        className={clsx(styles.toolbar, styles.secondaryToolbar)}
      >
        <div className={styles.infoDisplayBottom}>
          {helpText}
        </div>
      </div>
    </div>
  );
};
