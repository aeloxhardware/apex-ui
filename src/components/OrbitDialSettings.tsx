import React from 'react';
import { type Dial, type DialUnit, setOrbitDial, useOrbitDials } from '@/utils/orbitDialPrefs';
import { ApexSelect } from './apex-ui';
import { hideBottomTip, showBottomTip } from './edit-node/bottomTooltip';
import styles from './ParamsPanel.module.scss';

const OPTIONS: { value: DialUnit; label: string }[] = [
  { value: 'off', label: 'Désactivé' },
  { value: 'deg', label: 'Degrés' },
  { value: 'rad', label: 'Radians' },
  { value: 'gon', label: 'Grades' },
];

// Textes à valider par l'utilisateur.
const DIALS: { dial: Dial; title: string; desc: string }[] = [
  {
    dial: 'turn',
    title: 'Cadran de rotation',
    desc: "Pendant que la vue tourne, affiche autour du petit plateau du curseur l'angle de rotation depuis la vue de face.",
  },
  {
    dial: 'tilt',
    title: "Cadran d'inclinaison",
    desc: "Pendant que la vue tourne, affiche à droite du petit plateau du curseur l'inclinaison de la vue : de dessous à dessus.",
  },
];

/** Les deux cadrans du curseur d'orbite, chacun avec son unité (Paramètres › Affichage). */
export const OrbitDialSettings: React.FC = () => {
  const dials = useOrbitDials();
  return DIALS.map(({ dial, title, desc }) => (
    <div key={dial} className={styles.sliderRow} onMouseEnter={() => showBottomTip({ title, desc })} onMouseLeave={hideBottomTip}>
      <span className={styles.subtitle}>{title}</span>
      <ApexSelect block value={dials[dial]} options={OPTIONS} onChange={(unit) => setOrbitDial(dial, unit)} ariaLabel={title} />
    </div>
  ));
};
