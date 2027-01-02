import React, { useSyncExternalStore } from 'react';
import { emitApex } from '@/events/apexEvents';
import { isProjectGCodeSaved, setProjectGCodeSaved, subscribeProjectGCodeSaved } from '@/utils/projectGCodePrefs';
import { OrcaIcon } from '@/lib/icons/orca/OrcaIcon';
import { ApexToggle } from './apex-ui';
import styles from './ParamsPanel.module.scss';

const TOOLTIP = {
  title: 'G-code dans le projet',
  desc: 'Enregistre dans le fichier du projet (.3mf) le G-code affiché en Prévisualisation. Désactivé : le projet ne garde que les modèles, et réenregistrer un projet en retire son G-code. Un G-code présent dans un projet est toujours relu à son ouverture.',
};

/** Section « Projet » des Paramètres. */
export const ProjectSaveSettings: React.FC = () => {
  const saved = useSyncExternalStore(subscribeProjectGCodeSaved, isProjectGCodeSaved);
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>
        <OrcaIcon file="tab_auxiliary_active" size={18} />
        Projet
      </h3>
      <div
        className={styles.checkboxRow}
        onMouseEnter={() => emitApex('apex-set-tooltip', TOOLTIP)}
        onMouseLeave={() => emitApex('apex-reset-tooltip')}
      >
        <ApexToggle checked={saved} onChange={setProjectGCodeSaved} aria-label="Enregistrer le G-code dans le projet" />
        <span>Enregistrer le G-code dans le projet</span>
      </div>
    </section>
  );
};
