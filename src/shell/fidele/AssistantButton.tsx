import React from 'react';
import { AssistantCorner } from '@/components/assistant/AssistantCorner';
import { useAssistantPanel } from '@/components/assistant/useAssistantPanel';
import { ApexButton } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import { AssistantMark } from '@/lib/icons';
import { ASSISTANT_CIRCLE_TIP } from '@/utils/assistantTooltips';
import styles from './Shell.module.scss';

/** Assistant : bouton rond au repos ; ouvert, son panneau habituel prend la place. */
export const AssistantButton: React.FC = () => {
  const panel = useAssistantPanel();
  if (panel.open) {
    return (
      <div className={styles.assistantPanel}>
        <AssistantCorner panel={panel} />
      </div>
    );
  }
  return (
    <div className={styles.assistant}>
      <CustomTooltip content={ASSISTANT_CIRCLE_TIP.title} description={ASSISTANT_CIRCLE_TIP.desc} placement="above-end" inline>
        <ApexButton className={styles.assistantButton} aria-label="Assistant" onClick={panel.toggle}>
          <AssistantMark size={22} />
        </ApexButton>
      </CustomTooltip>
    </div>
  );
};
