import React from 'react';
import { ApexButton, type ApexButtonProps } from '@/components/apex-ui/ApexButton';
import { bottomTip, hideBottomTip } from '@/components/edit-node/bottomTooltip';
import { ChevronDown, ChevronUp } from '@/lib/icons';

const PREVIEW_HELP = {
  fold: 'Ne garde que la rangée de lecture.',
  unfold: "Affiche l'ordre d'impression, les inclinaisons et les axes.",
};

interface FoldButtonProps {
  folded: boolean;
  onToggle: () => void;
  /** Ce que replier et déplier changent, pour la barre d'aide. */
  help?: { fold: string; unfold: string };
  /** Ce qu'on replie. */
  what?: string;
  size?: NonNullable<ApexButtonProps['size']>;
  /** Le panneau s'ouvre vers le bas (feuille) au lieu du haut (bande). */
  downward?: boolean;
}

export const FoldButton: React.FC<FoldButtonProps> = ({
  folded,
  onToggle,
  help = PREVIEW_HELP,
  what = 'la bande',
  size = 'sm',
  downward = false,
}) => {
  const label = `${folded ? 'Déplier' : 'Replier'} ${what}`;
  const Icon = folded === downward ? ChevronDown : ChevronUp;
  return (
    <ApexButton
      icon
      size={size}
      aria-label={label}
      aria-expanded={!folded}
      onClick={() => {
        // La bande change de forme sous le pointeur, sans pointerleave.
        hideBottomTip();
        onToggle();
      }}
      {...bottomTip(label, folded ? help.unfold : help.fold)}
    >
      <Icon size={13} />
    </ApexButton>
  );
};
