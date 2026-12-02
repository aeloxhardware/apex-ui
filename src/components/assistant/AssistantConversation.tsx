import React, { useRef } from 'react';
import clsx from 'clsx';
import { User } from '@/lib/icons';
import { useStickToBottom } from '@/hooks/useStickToBottom';
import type { AssistantTurn } from '@/utils/assistantConversation';
import type { Levels } from '@/utils/assistantLevels';
import { ASSISTANT_CONVERSATION_TIP, ASSISTANT_PROMPT_PAUSED_TEXT, ASSISTANT_PROMPT_TEXT } from '@/utils/assistantTooltips';
import { AudioOrb } from './audioOrb/AudioOrb';
import { TypewriterText } from './TypewriterText';
import styles from './AssistantConversation.module.scss';

/** Débit d'apparition du titre (phrase dite), qui arrive d'un bloc : pas de débit mesuré pour lui. */
const TITLE_CHARS_PER_S = 70;

interface AssistantConversationProps {
  turns: AssistantTurn[];
  /** Texte provisoire de l'utilisateur pendant qu'il parle. */
  partial: string;
  charsPerS: number;
  /** L'IA a fini de parler : une bulle utilisateur d'attente est affichée en bas. */
  awaiting: boolean;
  /** L'écoute est en pause : la bulle d'attente dit « Saisie interrompue », sans curseur. */
  paused: boolean;
  /** Niveaux de la voix de l'Assistant, pour sa miniature qui s'anime pendant qu'il parle. */
  getLevels: () => Levels;
  /** Réponse dont la voix est en cours (la miniature de son point bouge), ou null. */
  speakingId: number | null;
}

/** Débit d'apparition de l'invite, caractères par seconde. */
const PROMPT_CHARS_PER_S = 40;

/** Taille de la miniature de la sphère de l'Assistant, px. */
const ORB_ICON = 18;

/** Point de la conversation : l'utilisateur (icône orange), ou l'Assistant (miniature blanche de sa sphère, figée quand il se tait). */
const Node: React.FC<{ kind: 'user' | 'ai'; speaking?: boolean; getLevels?: () => Levels }> = ({ kind, speaking = false, getLevels }) => (
  <span className={clsx(styles.node, kind === 'ai' ? styles.nodeAi : styles.nodeUser)} aria-hidden="true">
    {kind === 'ai' && getLevels ? <AudioOrb size={ORB_ICON} getLevels={getLevels} still={!speaking} /> : <User size={16} />}
  </span>
);

const AiEntry: React.FC<{ turn: AssistantTurn; charsPerS: number; speaking: boolean; getLevels: () => Levels }> = ({
  turn,
  charsPerS,
  speaking,
  getLevels,
}) => (
  <li className={clsx(styles.entry, styles.ai)}>
    <Node kind="ai" speaking={speaking} getLevels={getLevels} />
    <div>
      {/* Texte parlé : titre (orange, plus grand, plus gras). Texte écrit : corps de texte en dessous. */}
      <h4 className={styles.title}>
        <TypewriterText text={turn.speech} charsPerS={TITLE_CHARS_PER_S} done={turn.speechDone} />
      </h4>
      {(turn.display !== '' || turn.speech !== '') && (
        <p className={styles.body}>
          <TypewriterText text={turn.display} charsPerS={charsPerS} done={turn.done} />
        </p>
      )}
      {turn.failed && <p className={styles.failed}>{turn.failed}</p>}
    </div>
  </li>
);

/**
 * La conversation : des points reliés par un trait continu, un par prise de parole (utilisateur, puis IA). Elle reste
 * calée sur son bas pendant que la réponse s'écrit.
 */
export const AssistantConversation: React.FC<AssistantConversationProps> = ({
  turns,
  partial,
  charsPerS,
  awaiting,
  paused,
  getLevels,
  speakingId,
}) => {
  const scroller = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  useStickToBottom(scroller, list);
  return (
    <div ref={scroller} className={styles.scroller} data-apex-tooltip={ASSISTANT_CONVERSATION_TIP}>
      <ol ref={list} className={styles.timeline}>
        {turns.map((turn) => (
          <React.Fragment key={turn.id}>
            <li className={clsx(styles.entry, styles.user)}>
              <Node kind="user" />
              <p className={styles.userText}>{turn.user}</p>
            </li>
            <AiEntry turn={turn} charsPerS={charsPerS} speaking={turn.id === speakingId} getLevels={getLevels} />
          </React.Fragment>
        ))}
        {partial && (
          <li className={clsx(styles.entry, styles.user, styles.partial)}>
            <Node kind="user" />
            <p className={styles.userText}>{partial}</p>
          </li>
        )}
        {awaiting && (
          <li className={clsx(styles.entry, styles.user)}>
            <Node kind="user" />
            <p className={styles.prompt}>
              <TypewriterText
                key={paused ? 'paused' : 'listening'}
                text={paused ? ASSISTANT_PROMPT_PAUSED_TEXT : ASSISTANT_PROMPT_TEXT}
                charsPerS={PROMPT_CHARS_PER_S}
                done={paused}
              />
            </p>
          </li>
        )}
      </ol>
    </div>
  );
};
