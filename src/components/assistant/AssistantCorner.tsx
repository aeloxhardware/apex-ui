import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { GlassPanel } from '../GlassPanel';
import { CustomTooltip } from '../CustomTooltip';
import { AssistantOrb } from './AssistantOrb';
import { AssistantPill } from './AssistantPill';
import { SliceHud, SLICE_EXTENSION_HEIGHT } from './SliceHud';
import { useSliceWarning } from '@/hooks/useAssistantSlice';
import { ExplorerLayer } from './explorer/ExplorerLayer';
import { useOuting } from './explorer/useOuting';
import type { AssistantPanel } from './useAssistantPanel';
import { assistantBroken, assistantListening, assistantOrbLook } from '@/utils/assistantConversation';
import { useRefusalAlarm } from './useRefusalAlarm';
import { needsComfort } from '@/utils/assistantComfort';
import { assistantHeight, assistantPlacement, type SlicingBox } from '@/utils/assistantLayout';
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

type Side = 'left' | 'right';

/** Ce qui change d'un coin à l'autre : à gauche, tout est en miroir. */
const SIDES = {
  left: { row: 'flex min-h-0 w-full flex-1 flex-row-reverse items-stretch', tip: 'above-start' },
  right: { row: 'flex min-h-0 w-full flex-1 items-stretch', tip: 'above-end' },
} as const;

/** Distance de l'Assistant au bas de son repère : au-dessus du panneau posé au même coin (liste des régions, à gauche), s'il y en a un. */
function useCornerBottom(side: Side): number {
  const [panelHeight, setPanelHeight] = useState(0);
  useEffect(() => onApex('apex-corner-panel', (e) => setPanelHeight(e.height)), []);
  return side === 'left' && panelHeight > 0 ? panelHeight + 2 * MARGIN : MARGIN;
}

/** Une conversation est affichée : la pilule prend sa grande hauteur. */
function isTalking({ assistant, open, confirming }: AssistantPanel): boolean {
  const { phase, turns, partial } = assistant.state;
  return open && !confirming && phase === 'ready' && (turns.length > 0 || partial !== '');
}

/**
 * Taille et place de l'Assistant. La boîte de tranchage ne doit pas être recouverte : la pilule glisse à côté (même courbe
 * de Bézier que son ouverture).
 */
function useAssistantFrame(side: Side, panel: AssistantPanel, warned: boolean) {
  const [box, setBox] = useState<SlicingBox>({ bottom: null, left: 0, viewport: 0, screenWidth: 0 });
  useEffect(() => onApex('apex-slicing-box', setBox), []);
  const bottom = useCornerBottom(side);
  const wanted = (isTalking(panel) ? PILL_HEIGHT_CONVERSATION : SIZE) + (warned ? SLICE_EXTENSION_HEIGHT : 0);
  const width = panel.open ? PILL_WIDTH : SIZE;
  const { offset, maxHeight } = assistantPlacement(box, { side, width, height: wanted, bottom, margin: MARGIN });
  const height = assistantHeight(wanted, SIZE, maxHeight);
  return { width, height, bottom, left: side === 'left' ? offset : 'auto', right: side === 'right' ? offset : 'auto' };
}

/**
 * Coque du cercle de l'Assistant, au coin inférieur gauche ou droit (`side`) : cercle en verre flou (même verre que les panneaux,
 * `GlassPanel`) avec une sphère de `@yogesharc/thinking-orbs` en son centre. Un clic sur la sphère le développe en pilule
 * vers l'intérieur de l'écran (la sphère reste dans le coin) ; un second clic le referme. La sphère change d'animation selon ce que
 * fait l'Assistant. Présentationnelle : l'état et les actions viennent du `panel` (`useAssistantPanel`, ou un faux dans
 * le banc d'essai). Fermé, il laisse aussi sortir la sphère si on la tire assez longtemps (`explorer/`, ADR 0012). Infobulle de souris au-dessus (le bas de l'écran est trop proche) et texte du bandeau du bas.
 */
export const AssistantCorner: React.FC<{ panel: AssistantPanel; side?: Side }> = ({ panel, side = 'right' }) => {
  const corner = SIDES[side];
  const { assistant, open, confirming, toggle, unload, keepLoaded } = panel;
  const alarmed = useRefusalAlarm(assistant.state);
  const glass = useRef<HTMLDivElement>(null);
  const orb = useRef<HTMLDivElement>(null);
  const outing = useOuting({ glass, orb, enabled: !open, toggle });
  const warning = useSliceWarning(open);
  const frame = useAssistantFrame(side, panel, warning !== null);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    outing.press();
  };
  return (
    <motion.div className="fixed z-[1000]" data-assistant-side={side} initial={false} animate={frame} transition={EXPAND}>
      <div ref={glass} style={{ width: '100%', height: '100%' }}>
        <GlassPanel flush radius={SIZE / 2} style={{ width: '100%', height: '100%' }} contentClassName="flex-1 text-white/80">
          <div className="flex h-full w-full flex-col" data-slice-warning={warning ? true : undefined}>
            <SliceHud warning={warning} />
            <div className={corner.row}>
              <div className="min-w-0 flex-1 overflow-hidden" style={{ visibility: open ? 'visible' : 'hidden' }}>
                <AssistantPill
                  assistant={assistant}
                  confirming={confirming}
                  onUnload={unload}
                  onKeepLoaded={keepLoaded}
                  recovering={panel.recovering}
                />
              </div>
              <CustomTooltip
                inline
                content={ASSISTANT_CIRCLE_TIP.title}
                description={ASSISTANT_CIRCLE_TIP.desc}
                placement={corner.tip}
                wrapperStyle={{ width: SIZE, height: SIZE, flex: '0 0 auto', alignSelf: 'flex-end' }}
              >
                <div
                  className="flex items-center justify-center"
                  style={{ width: SIZE, height: SIZE, cursor: 'default' }}
                  role="button"
                  tabIndex={0}
                  aria-expanded={open}
                  onPointerEnter={outing.ready}
                  onPointerDown={outing.onPointerDown}
                  onClick={outing.click}
                  onKeyDown={onKeyDown}
                >
                  <div ref={orb} className="flex" style={{ opacity: outing.from ? 0 : 1 }}>
                    <AssistantOrb
                      look={assistantOrbLook(assistant.state)}
                      size={ORB_SIZE}
                      paused={!open}
                      getSpeechLevels={assistant.speechLevels}
                      listening={assistantListening(assistant.state)}
                      alarmed={alarmed}
                      faulty={assistantBroken(assistant.state)}
                      comfort={needsComfort(assistant.state)}
                    />
                  </div>
                </div>
              </CustomTooltip>
            </div>
          </div>
        </GlassPanel>
      </div>
      {outing.from && <ExplorerLayer ref={outing.layer} from={outing.from} home={outing.home} onMerge={outing.merge} onHome={outing.end} />}
    </motion.div>
  );
};
