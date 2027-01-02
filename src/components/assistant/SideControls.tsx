import React from 'react';
import clsx from 'clsx';
import { ApexButton } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import { Plus } from '@/lib/icons';
import { StateIcon } from '@/lib/icons/StateIcon';
import type { AssistantContext } from '@/utils/assistantConversation';
import { ASSISTANT_MIC_PAUSE_TIP, ASSISTANT_MIC_RESUME_TIP, ASSISTANT_NEW_CHAT_TIP } from '@/utils/assistantTooltips';
import { ContextMeter } from './ContextMeter';
import styles from './SideControls.module.scss';

interface SideControlsProps {
  context: AssistantContext;
  /** Une conversation a démarré : nouvelle conversation et compteur s'ajoutent au bouton de parole. */
  started: boolean;
  /** L'écoute est en pause (micro non écouté). */
  paused: boolean;
  onNewChat: () => void;
  onPause: () => void;
  onResume: () => void;
}

// L'infobulle enveloppe chaque case : c'est elle qui est l'enfant de la colonne, donc c'est elle qui doit remplir la hauteur.
const FILL: React.CSSProperties = { flex: '1 1 0', minHeight: 0 };
const ICON_SIZE = 18;

/**
 * Les commandes sur le côté de la pilule. Avant la conversation : le seul bouton de parole, en croissant sur toute la hauteur.
 * Une fois commencée : nouvelle conversation (en haut), compteur de contexte (au milieu), bouton de parole (en bas). Chaque
 * bouton EST sa case (variante `pane`) : une seule pièce. Une conversation pleine ne peut plus écouter.
 */
export const SideControls: React.FC<SideControlsProps> = ({ context, started, paused, onNewChat, onPause, onResume }) => {
  const micTip = paused ? ASSISTANT_MIC_RESUME_TIP : ASSISTANT_MIC_PAUSE_TIP;
  return (
    <div className={styles.column}>
      {started && (
        <>
          <CustomTooltip
            inline
            wrapperStyle={FILL}
            placement="above-end"
            content={ASSISTANT_NEW_CHAT_TIP.title}
            description={ASSISTANT_NEW_CHAT_TIP.desc}
          >
            <div className={clsx(styles.cell, styles.top)}>
              <ApexButton variant="pane" aria-label={ASSISTANT_NEW_CHAT_TIP.title} onClick={onNewChat}>
                <Plus size={ICON_SIZE} />
              </ApexButton>
            </div>
          </CustomTooltip>
          <ContextMeter context={context} />
        </>
      )}
      <CustomTooltip inline wrapperStyle={FILL} placement="above-end" content={micTip.title} description={micTip.desc}>
        <div className={clsx(styles.cell, started ? styles.bottom : styles.alone)}>
          <ApexButton
            variant="pane"
            active={!paused}
            disabled={context.full}
            aria-label={micTip.title}
            onClick={paused ? onResume : onPause}
          >
            <span className={clsx(styles.micIcon, paused && styles.micOff)}>
              <StateIcon name="micro" state={paused ? 1 : 0} size={ICON_SIZE} />
            </span>
          </ApexButton>
        </div>
      </CustomTooltip>
    </div>
  );
};
