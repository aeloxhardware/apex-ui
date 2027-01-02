import React from 'react';
import { SlicingModeExtras, SlicingModeRow } from './EngineModeSettings';
import { SlicingLockOverlay } from './SlicingLockOverlay';
import styles from './EngineSettingsPanel.module.scss';

/**
 * Espace Préparation, à droite : panneau « Réglages Apex ». Les réglages du moteur n'y figurent plus (demande de
 * l'utilisateur, 2026-10-29) : ils sont dans Paramètres › Algorithme (avancé), voir EngineSettingsEditor.
 */
export const EngineSettingsPanel: React.FC = () => {
  return (
    <div className={styles.container} data-apex-chrome-panel data-apex-no-glow>
      <aside className={styles.panel} aria-label="Réglages Apex" data-apex-tooltip="Panneau de réglages propres à Apex.">
        <div className={styles.header}>
          <h2 className={styles.title}>Réglages Apex</h2>
        </div>
        <SlicingLockOverlay />
        <SlicingModeRow />
        <SlicingModeExtras />
      </aside>
    </div>
  );
};
