import React, { useRef } from 'react';
import { orbMood } from '@/utils/orbColor';
import { OrbGradientDefs } from './OrbGradient';
import { useOrbPaint } from './useOrbPaint';
import type { OrbLook } from '@yogesharc/thinking-orbs';
import type { AssistantOrbLook } from '@/utils/assistantConversation';
import type { Levels } from '@/utils/assistantLevels';
import { AudioOrb } from './audioOrb/AudioOrb';
import { KindFace } from './KindFace';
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
  /** Refus à l'écran : la sphère reste rose-rouge et hérissée d'épines jusqu'à la fin de la réponse. */
  alarmed?: boolean;
  /** Assistant en panne : sphère rose-rouge, sans épines. */
  faulty?: boolean;
  /** L'utilisateur parle de suicide : les couleurs se rassemblent en un visage bienveillant. */
  comfort?: boolean;
}

/** État de la bibliothèque correspondant à l'activité (la variante n'existe que pour la recherche : le phare). */
function orbLook(look: Extract<AssistantOrbLook, { kind: 'orb' }>): OrbLook {
  return look.state === 'searching' ? { state: 'searching', variant: look.variant ?? 'default' } : { state: look.state };
}

/**
 * La sphère de l'Assistant : un état de `thinking-orbs` selon ce qu'il fait, le micro barré quand le micro est en panne, et, quand
 * il parle, la sphère audio du visualiseur de l'utilisateur (elle se déforme au rythme de la voix). Ses couleurs sont celles
 * d'une IA (vives et fluo, toutes à la fois, qui se déplacent comme des fluides, `OrbGradient`) : ternes quand l'Assistant est hors ligne ou n'écoute pas, qui vibrent avec sa voix
 * quand il parle.
 */
export const AssistantOrb: React.FC<AssistantOrbProps> = (props) => {
  // Le micro en panne garde son dessin d'alerte, sans le dégradé.
  if (props.look.kind === 'mic-off') return <MicOffOrb size={props.size} />;
  if (props.comfort) return <KindFace size={props.size} />;
  return <ColoredOrb {...props} look={props.look} />;
};

const ColoredOrb: React.FC<AssistantOrbProps & { look: Extract<AssistantOrbLook, { kind: 'orb' }> }> = ({
  look,
  size,
  paused = false,
  speed = 0.5,
  getSpeechLevels,
  listening = true,
  alarmed = false,
  faulty = false,
}) => {
  const colored = useRef<HTMLSpanElement>(null);
  const speaking = look.state === 'background';
  // En panne, la sphère garde son éclat : terne, le rouge ne se verrait pas.
  const mood = orbMood(listening || faulty, speaking);
  useOrbPaint(colored, { size, mood, moving: !paused, getLevels: getSpeechLevels, alarmed: alarmed || faulty });
  // Les points sont dessinés pour leur seule transparence : le filtre leur donne leurs couleurs.
  return (
    <span ref={colored} style={{ display: 'inline-flex' }}>
      <OrbGradientDefs size={size} />
      {speaking || alarmed ? (
        <AudioOrb size={size} getLevels={getSpeechLevels} thorny={alarmed} />
      ) : (
        <RampedOrb look={orbLook(look)} size={size} speed={speed} running={!paused} />
      )}
    </span>
  );
};
