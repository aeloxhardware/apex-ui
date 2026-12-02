import React from 'react';
import clsx from 'clsx';
import { CustomTooltip } from '@/components/CustomTooltip';
import { contextPercent, contextWindow, type AssistantContext } from '@/utils/assistantConversation';
import { contextTip } from '@/utils/assistantTooltips';
import styles from './SideControls.module.scss';

/** À partir de cette part, le compteur passe en orange : la conversation approche de sa fin. */
const WARNING_PERCENT = 80;

/**
 * Compteur de contexte : la part de la fenêtre du modèle que la conversation occupe déjà. Il augmente avec le nombre de
 * messages, la quantité de texte et la complexité du contenu (le service compte des jetons). À 100 % la conversation ne peut
 * plus être continuée (pas de compactage) : il faut en démarrer une nouvelle.
 */
export const ContextMeter: React.FC<{ context: AssistantContext }> = ({ context }) => {
  const percent = contextPercent(context);
  const tip = contextTip(contextWindow(context));
  return (
    <CustomTooltip inline wrapperStyle={{ flex: '1.5 1 0', minHeight: 0 }} placement="above-end" content={tip.title} description={tip.desc}>
      <div
        className={clsx(styles.cell, styles.meter, percent >= WARNING_PERCENT && styles.warning, context.full && styles.full)}
        role="meter"
        aria-label={tip.title}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <span className={styles.fill} style={{ height: `${percent}%` }} aria-hidden="true" />
        <span className={styles.value}>
          {percent}
          <small>%</small>
        </span>
      </div>
    </CustomTooltip>
  );
};
