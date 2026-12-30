import React from 'react';
import clsx from 'clsx';
import { ApexButton } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import type { AssistantControls } from '@/hooks/useAssistant';
import { awaitingUser, conversationStarted, loadingLabel } from '@/utils/assistantConversation';
import {
  ASSISTANT_CONFIRM_QUESTION,
  ASSISTANT_RETRY_TIP,
  ASSISTANT_UNLOAD_NO_TIP,
  ASSISTANT_UNLOAD_YES_TIP,
} from '@/utils/assistantTooltips';
import { ASSISTANT_FAULT_TEXT } from '@/utils/assistantRecovery';
import { AssistantComposer } from './AssistantComposer';
import { AssistantConversation } from './AssistantConversation';
import { SideControls } from './SideControls';
import styles from './AssistantPill.module.scss';

interface AssistantPillProps {
  assistant: AssistantControls;
  /** Demande de confirmation du déchargement en cours (réglage « confirmer avant de décharger »). */
  confirming: boolean;
  onUnload: () => void;
  onKeepLoaded: () => void;
  /** En panne et sur le point d'être rechargé : on demande de patienter. */
  recovering?: boolean | undefined;
}

const Recovering: React.FC = () => (
  <div className={styles.failure}>
    <p className={styles.error} role="alert">
      {ASSISTANT_FAULT_TEXT}
    </p>
  </div>
);

const Loading: React.FC<{ label: string }> = ({ label }) => (
  <div className={styles.centered}>
    <p className={styles.status} role="status">
      {label}
    </p>
  </div>
);

const Failure: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
  <div className={styles.failure}>
    <p className={styles.error} role="alert">
      {message}
    </p>
    <CustomTooltip inline placement="above-end" content={ASSISTANT_RETRY_TIP.title} description={ASSISTANT_RETRY_TIP.desc}>
      <ApexButton size="sm" variant="field" onClick={onRetry}>
        Réessayer
      </ApexButton>
    </CustomTooltip>
  </div>
);

const Confirmation: React.FC<{ onUnload: () => void; onKeep: () => void }> = ({ onUnload, onKeep }) => (
  <div className={styles.confirm}>
    <p className={styles.status}>{ASSISTANT_CONFIRM_QUESTION}</p>
    <div className={styles.actions}>
      <CustomTooltip inline placement="above-end" content={ASSISTANT_UNLOAD_NO_TIP.title} description={ASSISTANT_UNLOAD_NO_TIP.desc}>
        <ApexButton size="sm" variant="field" onClick={onKeep}>
          Garder en mémoire
        </ApexButton>
      </CustomTooltip>
      <CustomTooltip inline placement="above-end" content={ASSISTANT_UNLOAD_YES_TIP.title} description={ASSISTANT_UNLOAD_YES_TIP.desc}>
        <ApexButton size="sm" variant="accent" onClick={onUnload}>
          Décharger
        </ApexButton>
      </CustomTooltip>
    </div>
  </div>
);

/**
 * Contenu de la pilule de l'Assistant (à gauche de la sphère) : chargement des modèles, erreur, confirmation du
 * déchargement, ou la conversation avec ses commandes. « Micro en panne » s'affiche en rouge au-dessus des commandes.
 */
export const AssistantPill: React.FC<AssistantPillProps> = ({ assistant, confirming, onUnload, onKeepLoaded, recovering = false }) => {
  const { state } = assistant;
  if (confirming) return <Confirmation onUnload={onUnload} onKeep={onKeepLoaded} />;
  if (recovering) return <Recovering />;
  if (state.phase === 'error') return <Failure message={state.error} onRetry={() => void assistant.start()} />;
  if (state.phase !== 'ready') return <Loading label={loadingLabel(state.step)} />;
  const started = conversationStarted(state);
  return (
    <div className={styles.layout}>
      <SideControls
        context={state.context}
        started={started}
        paused={state.mic.paused}
        onNewChat={assistant.clearConversation}
        onPause={assistant.pause}
        onResume={assistant.resume}
      />
      <div className={clsx(styles.conversation, styles.beside)}>
        <AssistantConversation
          turns={state.turns}
          partial={state.partial}
          charsPerS={state.charsPerS}
          awaiting={awaitingUser(state)}
          paused={state.mic.paused}
          getLevels={assistant.speechLevels}
          speakingId={state.speaking ? (state.turns[state.turns.length - 1]?.id ?? null) : null}
        />
        {state.mic.problem && (
          <p className={styles.micError} role="alert">
            Micro en panne
          </p>
        )}
        <AssistantComposer paused={state.mic.paused} full={state.context.full} micLevel={state.mic.level} />
      </div>
    </div>
  );
};
