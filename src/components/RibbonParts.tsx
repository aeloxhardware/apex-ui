import React from 'react';
import styles from './Sidebar.module.scss';
import { CustomTooltip } from './CustomTooltip';
import { ApexButton } from './apex-ui';

interface RibbonButtonProps {
  icon: React.ReactNode;
  label: string;
  /** Titre et description de l'infobulle (bulle de la souris et bandeau du bas). */
  title: string;
  description: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

/** Bouton du ruban : l'icône au-dessus de son libellé, avec son infobulle. */
export const RibbonButton: React.FC<RibbonButtonProps> = ({
  icon,
  label,
  title,
  description,
  active = false,
  disabled = false,
  onClick,
}) => (
  <CustomTooltip content={title} description={description} inline>
    <ApexButton variant="ribbon" active={active} disabled={disabled} onClick={onClick} aria-label={label}>
      {icon}
      <span>{label}</span>
    </ApexButton>
  </CustomTooltip>
);

/** Groupe du ruban : ses boutons sur une ligne, son nom dessous. `hidden` : gardé monté mais non affiché. */
export const RibbonGroup: React.FC<{ label: string; hidden?: boolean; children: React.ReactNode }> = ({
  label,
  hidden = false,
  children,
}) => (
  <div className={styles.group} style={hidden ? { display: 'none' } : undefined}>
    <div className={styles.groupButtons}>{children}</div>
    <div className={styles.groupLabel}>{label}</div>
  </div>
);
