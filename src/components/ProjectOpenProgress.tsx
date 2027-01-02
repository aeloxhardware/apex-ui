import React, { useEffect, useState } from 'react';
import { onApex } from '@/events/apexEvents';
import styles from './ProjectOpenProgress.module.scss';

/** Barre d'avancement de l'ouverture d'un projet (« Lecture du projet… »), au-dessus de tous les espaces. */
export const ProjectOpenProgress: React.FC = () => {
  const [state, setState] = useState<{ label: string; value: number } | null>(null);
  useEffect(() => onApex('apex-project-opening', setState), []);
  if (!state) return null;
  return (
    <div
      className={styles.root}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(state.value * 100)}
      data-apex-tooltip="Ouverture du projet en cours."
    >
      <span className={styles.label}>{state.label}</span>
      <span className={styles.track}>
        <span className={styles.fill} style={{ width: `${Math.round(state.value * 100)}%` }} />
      </span>
    </div>
  );
};
