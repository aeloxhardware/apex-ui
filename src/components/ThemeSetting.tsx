import React from 'react';
import { setUiTheme, UI_THEMES, useUiTheme } from '@/utils/uiThemePrefs';
import { ApexSelect } from './apex-ui';
import { hideBottomTip, showBottomTip } from './edit-node/bottomTooltip';
import styles from './ParamsPanel.module.scss';

// Texte à valider par l'utilisateur.
const THEME_TIP = {
  title: "Thème de l'interface",
  desc: 'Disposition des menus et des panneaux autour de la vue 3D. Le changement est immédiat et ne ferme rien : modèles, réglages et G-code restent en place.',
};

/** Choix du thème (Paramètres › Affichage) ; dit quand le thème choisi n'a pas pu être chargé. */
export const ThemeSetting: React.FC = () => {
  const { chosen, failed } = useUiTheme();
  return (
    <div className={styles.sliderRow} onMouseEnter={() => showBottomTip(THEME_TIP)} onMouseLeave={hideBottomTip}>
      <span className={styles.subtitle}>Thème de l&apos;interface</span>
      <ApexSelect
        block
        value={chosen}
        options={UI_THEMES.map(({ id, label }) => ({ value: id, label }))}
        onChange={setUiTheme}
        ariaLabel="Thème de l'interface"
      />
      {failed && (
        <span className={styles.subtitle} role="alert">
          Ce thème n&apos;a pas pu être chargé : l&apos;interface par défaut est affichée à sa place.
        </span>
      )}
    </div>
  );
};
