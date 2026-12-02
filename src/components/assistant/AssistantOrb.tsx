import React from 'react';
import type { OrbLook } from '@yogesharc/thinking-orbs';
import type { AssistantOrbLook } from '@/utils/assistantConversation';
import type { Levels } from '@/utils/assistantLevels';
import { AudioOrb } from './audioOrb/AudioOrb';
import { MicOffOrb } from './MicOffOrb';
import { RampedOrb } from './RampedOrb';

interface AssistantOrbProps {
  look: AssistantOrbLook;
  size: number;
  /** Fige la sphère sur son image (Assistant fermé). */
  paused?: boolean;
  speed?: number;
  /** Niveaux de la voix de l'Assistant : quand il parle, la sphère est la sphère audio. */
  getSpeechLevels: () => Levels;
  /** En ligne et à l'écoute : orange. Sinon (hors ligne, en chargement, écoute interrompue) : blanche. */
  listening?: boolean;
}

/** Changement de couleur progressif (orange ↔ blanc), comme la vitesse de la sphère. */
const COLOR_TRANSITION = 'color 0.45s cubic-bezier(0.16, 1, 0.3, 1)';

/** État de la bibliothèque correspondant à l'activité (la variante n'existe que pour la recherche : le phare). */
function orbLook(look: Extract<AssistantOrbLook, { kind: 'orb' }>): OrbLook {
  return look.state === 'searching' ? { state: 'searching', variant: look.variant ?? 'default' } : { state: look.state };
}

/**
 * La sphère de l'Assistant : un état de `thinking-orbs` selon ce qu'il fait, le micro barré quand le micro est en panne, et, quand
 * il parle, la sphère audio du visualiseur de l'utilisateur (elle se déforme au rythme de la voix). Orange dans tous ces états.
 */
export const AssistantOrb: React.FC<AssistantOrbProps> = ({
  look,
  size,
  paused = false,
  speed = 0.5,
  getSpeechLevels,
  listening = true,
}) => {
  if (look.kind === 'mic-off') return <MicOffOrb size={size} />;
  // La sphère dessine en `currentColor` : orange (couleur de mise en valeur d'Apex) quand l'Assistant est en ligne et à l'écoute, blanche sinon ; le micro en panne garde son dessin d'alerte.
  return (
    <span style={{ display: 'inline-flex', color: listening ? 'var(--apex-highlight, #f59e0b)' : '#fff', transition: COLOR_TRANSITION }}>
      {look.state === 'background' ? (
        <AudioOrb size={size} getLevels={getSpeechLevels} />
      ) : (
        <RampedOrb look={orbLook(look)} size={size} speed={speed} running={!paused} />
      )}
    </span>
  );
};
