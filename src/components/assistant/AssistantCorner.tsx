import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GlassPanel } from '../GlassPanel';
import { CustomTooltip } from '../CustomTooltip';
import { AssistantOrb } from './AssistantOrb';
import { AssistantPill } from './AssistantPill';
import type { AssistantPanel } from './useAssistantPanel';
import { assistantListening, assistantOrbLook } from '@/utils/assistantConversation';
import { assistantHeight, assistantMaxHeight } from '@/utils/assistantLayout';
import { ASSISTANT_CIRCLE_TIP } from '@/utils/assistantTooltips';
import { onApex } from '@/events/apexEvents';

/** Facteur de taille appliqué à la taille de base du cercle (56 px). La sphère garde sa proportion dans le cercle. */
const SCALE = 1.7;
/** Diamètre du cercle, px. */
const SIZE = Math.round(56 * SCALE);
/** Diamètre de la sphère à l'intérieur, px (proportion de la version précédente : 68 sur 73). */
const ORB_SIZE = Math.round((SIZE * 68) / 73);
/** Largeur de la pilule ouverte, px (même hauteur que le cercle ; le bord droit reste fixe, elle s'étend vers la gauche). */
const PILL_WIDTH = 448;
/**
 * Hauteur de la pilule quand une conversation est affichée, px : elle grandit vers le haut (la sphère reste en bas à
 * droite). Au repos, au chargement et en cas d'erreur, elle garde la hauteur du cercle. À régler ici.
 */
const PILL_HEIGHT_CONVERSATION = 216;
/** Marge au bord de l'écran, px (même que les barres du haut). */
const MARGIN = 12;
const EXPAND = { duration: 0.35, ease: [0.16, 1, 0.3, 1] } as const;

/**
 * Coque du cercle de l'Assistant, au coin inférieur DROIT de l'écran : cercle en verre flou (même verre que les panneaux,
 * `GlassPanel`) avec une sphère de `@yogesharc/thinking-orbs` en son centre. Un clic sur la sphère le développe en pilule
 * vers la gauche (la sphère reste au bord droit) ; un second clic le referme. La sphère change d'animation selon ce que
 * fait l'Assistant. Présentationnelle : l'état et les actions viennent du `panel` (`useAssistantPanel`, ou un faux dans
 * le banc d'essai). Infobulle de souris au-dessus (le bas de l'écran est trop proche) et texte du bandeau du bas.
 */
export const AssistantCorner: React.FC<{ panel: AssistantPanel }> = ({ panel }) => {
  const { assistant, open, confirming, toggle, unload, keepLoaded } = panel;
  const { phase, turns, partial } = assistant.state;
  const talking = open && !confirming && phase === 'ready' && (turns.length > 0 || partial !== '');
  const [slicingBox, setSlicingBox] = useState<{ bottom: number | null; viewport: number }>({ bottom: null, viewport: 0 });
  useEffect(() => onApex('apex-slicing-box', setSlicingBox), []);
  // La boîte de tranchage ne doit pas être recouverte : la pilule se réduit (même courbe de Bézier que son ouverture).
  const maxHeight = assistantMaxHeight(slicingBox.viewport, MARGIN, slicingBox.bottom);
  const height = assistantHeight(talking ? PILL_HEIGHT_CONVERSATION : SIZE, SIZE, maxHeight);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    toggle();
  };
  return (
    <motion.div
      className="fixed z-[1000]"
      style={{ right: MARGIN, bottom: MARGIN }}
      initial={false}
      animate={{ width: open ? PILL_WIDTH : SIZE, height }}
      transition={EXPAND}
    >
      <GlassPanel flush radius={SIZE / 2} style={{ width: '100%', height: '100%' }} contentClassName="flex-1 text-white/80">
        <div className="flex h-full w-full items-stretch">
          <div className="min-w-0 flex-1 overflow-hidden" style={{ visibility: open ? 'visible' : 'hidden' }}>
            <AssistantPill assistant={assistant} confirming={confirming} onUnload={unload} onKeepLoaded={keepLoaded} />
          </div>
          <CustomTooltip
            inline
            content={ASSISTANT_CIRCLE_TIP.title}
            description={ASSISTANT_CIRCLE_TIP.desc}
            placement="above-end"
            wrapperStyle={{ width: SIZE, height: SIZE, flex: '0 0 auto', alignSelf: 'flex-end' }}
          >
            <div
              className="flex items-center justify-center"
              style={{ width: SIZE, height: SIZE, cursor: 'pointer' }}
              role="button"
              tabIndex={0}
              aria-expanded={open}
              onClick={toggle}
              onKeyDown={onKeyDown}
            >
              <AssistantOrb
                look={assistantOrbLook(assistant.state)}
                size={ORB_SIZE}
                paused={!open}
                getSpeechLevels={assistant.speechLevels}
                listening={assistantListening(assistant.state)}
              />
            </div>
          </CustomTooltip>
        </div>
      </GlassPanel>
    </motion.div>
  );
};
