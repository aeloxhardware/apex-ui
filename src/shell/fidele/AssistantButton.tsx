import React from 'react';
import { AssistantMount } from '@/components/assistant/AssistantMount';
import styles from './Shell.module.scss';

/** Assistant : la bulle en verre et sa sphère animée, au coin inférieur gauche de la vue 3D ; elle se développe en pilule vers la droite. */
export const AssistantButton: React.FC = () => (
  <div className={styles.assistantPanel}>
    <AssistantMount side="left" />
  </div>
);
