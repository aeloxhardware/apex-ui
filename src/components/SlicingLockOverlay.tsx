import React, { useSyncExternalStore } from 'react';
import { sliceController } from '@/utils/sliceController';
import styles from './SlicingLockOverlay.module.scss';

/**
 * Voile flouté posé sur un panneau de réglages de tranchage tant que le moteur travaille : les réglages ne peuvent plus
 * être modifiés pendant l'opération. Le parent doit être positionné (`position: relative | fixed`) et flouter ses autres
 * enfants par `&:has(> [data-slicing-lock]) > :not([data-slicing-lock]) { filter: blur(4px); pointer-events: none; }` : un
 * `backdrop-filter` imbriqué dans un panneau lui-même en verre flouté ne rend pas, d'où ce flou direct du contenu.
 */
export const SlicingLockOverlay: React.FC<{ silent?: boolean }> = ({ silent = false }) => {
  const running = useSyncExternalStore(sliceController.subscribe, () => sliceController.getState().phase === 'running');
  if (!running) return null;
  return (
    <div className={styles.overlay} data-slicing-lock role="status" data-apex-tooltip="Les réglages sont verrouillés pendant le tranchage.">
      {!silent && (
        <p className={styles.message}>Le traitement est en cours. Vous ne pouvez pas modifier les paramètres pendant l&apos;opération.</p>
      )}
    </div>
  );
};
