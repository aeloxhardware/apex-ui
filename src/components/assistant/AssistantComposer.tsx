import React from 'react';
import { ASSISTANT_CONTEXT_FULL_TEXT } from '@/utils/assistantTooltips';
import { VoiceBars } from './VoiceBars';
import styles from './AssistantComposer.module.scss';

interface AssistantComposerProps {
  /** L'écoute est en pause (micro non écouté). */
  paused: boolean;
  /** Le contexte est plein : la conversation ne peut plus être continuée. */
  full: boolean;
  /** Niveau du micro : la voix de l'utilisateur, pour les petits traits. */
  micLevel: number;
}

/**
 * Rangée du bas de la pilule : les petits traits de la voix de l'utilisateur (ou, contexte plein, la consigne de démarrer une
 * nouvelle conversation). Le bouton de parole est dans la colonne latérale (`SideControls`).
 */
export const AssistantComposer: React.FC<AssistantComposerProps> = ({ paused, full, micLevel }) => {
  return (
    <div className={styles.row}>
      {full ? (
        <p className={styles.full} role="status">
          {ASSISTANT_CONTEXT_FULL_TEXT}
        </p>
      ) : (
        <VoiceBars level={micLevel} active={!paused} />
      )}
    </div>
  );
};
