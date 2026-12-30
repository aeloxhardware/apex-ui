import React from 'react';
import { setUiTheme, UI_THEMES, useUiTheme } from '@/utils/uiThemePrefs';
import { ApexSelect, ApexToggle } from './apex-ui';
import { setPlateRound, usePlateRound } from '@/utils/plateRoundPrefs';
import { setToolColour, useToolColour } from '@/utils/toolColourPrefs';
import { hideBottomTip, showBottomTip } from './edit-node/bottomTooltip';
import styles from './ParamsPanel.module.scss';

// Texte à valider par l'utilisateur.
const THEME_TIP = {
  title: "Thème de l'interface",
  desc: 'Disposition des menus et des panneaux autour de la vue 3D. Le changement est immédiat et ne ferme rien : modèles, réglages et G-code restent en place.',
};

const COLOUR_TIP = {
  title: "Icônes d'outils en couleur",
  desc: "Une couleur par famille d'outils. Désactivé : blanc et orange.",
};
const ROUND_TIP = {
  title: 'Touches du plateau arrondies',
  desc: 'Courbe les touches posées autour du plateau, dans tous les thèmes. Désactivé : elles sont droites, parallèles aux bords.',
};

/** Choix du thème (Paramètres › Affichage) ; dit quand le thème choisi n'a pas pu être chargé. */
export const ThemeSetting: React.FC = () => {
  const { chosen, failed } = useUiTheme();
  const round = usePlateRound();
  const colour = useToolColour();
  return (
    <>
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
      <label className={styles.checkboxRow} onMouseEnter={() => showBottomTip(ROUND_TIP)} onMouseLeave={hideBottomTip}>
        <ApexToggle checked={round} onChange={setPlateRound} aria-label="Touches du plateau arrondies" />
        <span>Touches du plateau arrondies</span>
      </label>
      <label className={styles.checkboxRow} onMouseEnter={() => showBottomTip(COLOUR_TIP)} onMouseLeave={hideBottomTip}>
        <ApexToggle checked={colour} onChange={setToolColour} aria-label="Icônes d'outils en couleur" />
        <span>Icônes d'outils en couleur</span>
      </label>
    </>
  );
};
