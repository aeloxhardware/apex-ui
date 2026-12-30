import React from 'react';
import clsx from 'clsx';
import { ApexButton } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import styles from './HomeButton.module.scss';

interface HomeButtonProps {
  /** Nom du bouton ; écrit dessus, sauf si `label` dit autre chose. */
  name: string;
  help: string;
  onClick: () => void;
  /** Texte écrit sur le bouton ; `null` : l'icône seule. */
  label?: string | null;
  icon?: React.ReactNode;
  /** `main` : action principale, en ambre (une par écran). `danger` : supprime. */
  look?: 'main' | 'danger';
  /** Thème pensé pour le doigt : 44 px de haut. */
  touch: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  /** L'infobulle s'ouvre au-dessus : bouton du bas de la fenêtre. */
  above?: boolean;
}

/** Bouton de l'Accueil : celui d'Apex, avec son infobulle. */
export const HomeButton: React.FC<HomeButtonProps> = ({ name, help, label = name, icon, look, touch, above = false, ...button }) => (
  <CustomTooltip inline content={name} description={help} placement={above ? 'above-end' : 'below'}>
    <ApexButton
      variant={look === 'main' ? 'accent' : 'field'}
      size={touch ? 'lg' : 'md'}
      icon={label === null}
      aria-label={label === null ? name : undefined}
      className={clsx(styles.button, look && styles[look])}
      {...button}
    >
      {icon}
      {label}
    </ApexButton>
  </CustomTooltip>
);
