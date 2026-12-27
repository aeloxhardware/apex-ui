import React from 'react';
import { ApexButton } from '@/components/apex-ui/ApexButton';
import { bottomTip, hideBottomTip } from '@/components/edit-node/bottomTooltip';
import { ChevronDown, ChevronUp } from '@/lib/icons';

export const FoldButton: React.FC<{ folded: boolean; onToggle: () => void }> = ({ folded, onToggle }) => {
  const label = folded ? 'Déplier la bande' : 'Replier la bande';
  const Icon = folded ? ChevronUp : ChevronDown;
  return (
    <ApexButton
      icon
      size="sm"
      aria-label={label}
      aria-expanded={!folded}
      onClick={() => {
        // La bande change de forme sous le pointeur, sans pointerleave.
        hideBottomTip();
        onToggle();
      }}
      {...bottomTip(label, folded ? "Affiche l'ordre d'impression, les inclinaisons et les axes." : 'Ne garde que la rangée de lecture.')}
    >
      <Icon size={13} />
    </ApexButton>
  );
};
