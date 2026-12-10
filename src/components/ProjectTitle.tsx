import React from 'react';
import styles from './Sidebar.module.scss';
import { useProjectDirty, useProjectPath } from './useProjectPath';
import { projectTitle } from '@/utils/projectTitle';

/** Fichier du projet en cours au-dessus des onglets ; une astérisque signale des modifications non enregistrées. */
export const ProjectTitle: React.FC = () => {
  const { label, tooltip } = projectTitle(useProjectPath(), useProjectDirty());
  return (
    <div className={styles.projectTitle} data-apex-tooltip={tooltip}>
      <bdi>{label}</bdi>
    </div>
  );
};
