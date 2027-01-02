import React from 'react';
import { ApexButton, ApexToggle } from '@/components/apex-ui';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { setMenuStyle, useMenuStyle, type MenuStyle, type MenuUse } from '@/utils/contextMenuPrefs';
import { practicalTitlesHidden } from '@/utils/practicalModels';
import { FnIcon } from '../fidele/FnIcon';
import { APPEARANCE } from './dictionary';
import { APPEARANCE_TIP } from './familyText';
import styles from './ContextMenu.module.scss';

/** Textes à valider par l'utilisateur. */
const CHOICES: { style: MenuStyle; name: string; icon: string; desc: string }[] = [
  { style: 'cascade', name: 'Cascade', icon: 'o:apex/menu-cascade', desc: 'Une liste et ses sous-menus, comme dans Orca Slicer.' },
  {
    style: 'panes',
    name: 'Deux volets',
    icon: 'o:apex/menu-volets',
    desc: 'Les familles de commandes à gauche, leurs commandes à droite.',
  },
  {
    style: 'wheel',
    name: 'Roue',
    icon: 'o:apex/menu-roue',
    desc: 'Les familles autour du pointeur. Au doigt : appuyez longuement, puis glissez autour de la roue.',
  },
  { style: 'search', name: 'Recherche', icon: 'o:apex/menu-recherche', desc: 'Toutes les commandes, à retrouver en tapant leur nom.' },
];
const USES: Record<MenuUse, string> = { mouse: 'À la souris', touch: 'Au doigt et dans Apex Printbed' };
const TITLES = 'Titres des modèles pratiques';

/** « Apparence du menu » : la forme du menu, changée sur-le-champ, et les titres des modèles pratiques. */
export const MenuAppearance: React.FC<{ use: MenuUse }> = ({ use }) => {
  const current = useMenuStyle(use);
  const hidden = practicalTitlesHidden.use();
  return (
    <div className={styles.appearance}>
      <div className={styles.groupTitle}>{USES[use]}</div>
      <div className={styles.choices}>
        {CHOICES.map(({ style, name, icon, desc }) => (
          <ApexButton
            key={style}
            variant="field"
            role="menuitem"
            className={styles.choice}
            active={style === current}
            onClick={() => setMenuStyle(use, style)}
            {...bottomTip(name, desc)}
          >
            <FnIcon name={icon} size={44} />
            <span>{name}</span>
          </ApexButton>
        ))}
      </div>
      <label className={styles.option} {...bottomTip(TITLES, 'Affiche le nom de chaque modèle pratique sous son image.')}>
        <span>{TITLES}</span>
        <ApexToggle checked={!hidden} onChange={(shown) => practicalTitlesHidden.set(!shown)} aria-label={TITLES} />
      </label>
    </div>
  );
};

/** Bouton « Apparence du menu » au pied des menus en liste. */
export const AppearanceButton = React.forwardRef<HTMLButtonElement, { open: boolean; onClick: () => void; onEnter?: () => void }>(
  ({ open, onClick, onEnter }, ref) => {
    const tip = bottomTip(APPEARANCE.name, APPEARANCE_TIP);
    return (
      <ApexButton
        ref={ref}
        variant="field"
        role="menuitem"
        className={styles.appearanceButton}
        aria-expanded={open}
        onClick={onClick}
        {...tip}
        onPointerEnter={() => {
          tip.onPointerEnter();
          onEnter?.();
        }}
      >
        <FnIcon name={APPEARANCE.icon} size={16} />
        <span>{APPEARANCE.name}</span>
      </ApexButton>
    );
  },
);
AppearanceButton.displayName = 'AppearanceButton';
