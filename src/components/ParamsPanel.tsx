import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ApexSlider } from './ApexSlider';
import { EngineSettingsEditor } from './EngineSettingsEditor';
import { HomeBackground } from './HomeBackground';
import { ApexSelect, ApexTabs, type ApexTab } from './apex-ui';
import { OrcaIcon } from '@/lib/icons/orca/OrcaIcon';
import { BACKGROUNDS, setBackground, useBackground } from '@/utils/backgroundPrefs';
import { ThemeSetting } from './ThemeSetting';
import { OrbitDialSettings } from './OrbitDialSettings';
import { ProjectSettingsPanel } from './ProjectSettingsPanel';
import { ProjectSaveSettings } from './ProjectSaveSettings';
import { UninstallPanel } from './UninstallPanel';
import { isColorByDeferred, setColorByDeferred, subscribeColorByDeferred } from '@/utils/gcodeColorByPrefs';
import { isEditJournalEnabled, setEditJournalEnabled, subscribeEditJournal } from '@/utils/editJournalPrefs';
import {
  UI_SCALE_MAX,
  UI_SCALE_MIN,
  UI_SCALE_STEP,
  getUiScale,
  isUiNeutral,
  setUiNeutral,
  setUiScale,
  subscribeUiScale,
} from '@/utils/uiScalePrefs';
import { START_PAGES, setStartPage, useStartPage } from '@/utils/startPagePrefs';
import clsx from 'clsx';
import { AssistantSettings } from './assistant/AssistantSettings';
import styles from './ParamsPanel.module.scss';

import { emitApex } from '@/events/apexEvents';
const BACKGROUND_TOOLTIP = {
  title: "Fond d'écran",
  desc: "Fond de l'Accueil et de Paramètres. Orage numérique : le fond actuel. Grille infinie : un espace 3D sans limite, fixe, avec une grille au sol et une au plafond à petits carreaux qui s'estompent vers l'horizon, comme dans la vue 3D.",
};

const UI_NEUTRAL_TOOLTIP = {
  title: 'Apex Neutral',
  desc: "Adapte l'échelle à la résolution de la fenêtre pour afficher la même quantité d'éléments que sur un écran 2K (2560 × 1440). Le curseur d'échelle se multiplie à ce facteur.",
};

const EDIT_JOURNAL_TOOLTIP = {
  title: 'Historique des modifications',
  desc: "Écrit le journal des modifications de l'onglet Édition dans l'en-tête chiffré du G-code, pour pouvoir annuler après réouverture du fichier. Désactivé : rien n'est écrit, l'annulation ne vaut que pour la session.",
};

const COLOR_BY_DEFER_TOOLTIP = {
  title: 'Coloration G-code différée',
  desc: 'Sur un très gros fichier, recalcule la coloration du tracé une image après le changement de mode plutôt que dans le même instant, pour ne jamais bloquer le clic. Sans effet visible sur un fichier de taille courante.',
};

/** Échelle de l'interface, fond d'écran et Apex Neutral. */
const DisplaySection: React.FC = () => {
  const [, forceRender] = useState(0);
  useEffect(() => subscribeUiScale(() => forceRender((n) => n + 1)), []);
  const uiScale = getUiScale();
  const uiNeutral = isUiNeutral();
  const background = useBackground();
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>Affichage</h3>
      <ThemeSetting />
      <OrbitDialSettings />
      <div className={styles.sliderRow}>
        <ApexSlider
          label="Échelle de l'interface"
          value={uiScale}
          onChange={setUiScale}
          min={UI_SCALE_MIN}
          max={UI_SCALE_MAX}
          step={UI_SCALE_STEP}
          defaultValue={1}
          format={(v) => `${Math.round(v * 100)} %`}
        />
      </div>
      <div
        className={styles.sliderRow}
        onMouseEnter={() => emitApex('apex-set-tooltip', BACKGROUND_TOOLTIP)}
        onMouseLeave={() => emitApex('apex-reset-tooltip')}
      >
        <span className={styles.subtitle}>Fond d'écran</span>
        <ApexSelect
          block
          value={background}
          options={BACKGROUNDS.map((b) => ({ value: b.id, label: b.label }))}
          onChange={setBackground}
          ariaLabel="Fond d'écran"
        />
      </div>
      <label
        className={styles.checkboxRow}
        onMouseEnter={() => emitApex('apex-set-tooltip', UI_NEUTRAL_TOOLTIP)}
        onMouseLeave={() => emitApex('apex-reset-tooltip')}
      >
        <input type="checkbox" className={styles.checkbox} checked={uiNeutral} onChange={(e) => setUiNeutral(e.target.checked)} />
        <span>Apex Neutral</span>
      </label>
    </section>
  );
};

const START_TABS = START_PAGES.map(({ id, label }) => ({ id, label, desc: `Ouvrir Apex Studio sur ${label}.` }));

/** Page de démarrage. */
const StartPageSection: React.FC = () => {
  const startPage = useStartPage();
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>
        <OrcaIcon file="tab_home_active" size={18} />
        Page de démarrage
      </h3>
      <ApexTabs tabs={START_TABS} value={startPage} onChange={setStartPage} ariaLabel="Page de démarrage" />
      <p className={styles.subtitle}>Espace sur lequel l'application s'ouvre ; pris en compte au prochain lancement.</p>
    </section>
  );
};

/** Réglages de la prévisualisation G-code et du mode dev. */
const PreviewSection: React.FC = () => {
  // Miroir React du singleton localStorage (cf. utils/gcodeColorByPrefs.ts, même patron que
  // utils/uiSound.ts) : ce panneau n'est pas la seule source de vérité, il ne fait que refléter et
  // modifier l'état partagé, que gcodeLayer.ts lit directement au moment de recolorer.
  const [colorByDeferred, setColorByDeferredState] = useState(isColorByDeferred);
  useEffect(() => subscribeColorByDeferred(setColorByDeferredState), []);
  const [editJournal, setEditJournalState] = useState(isEditJournalEnabled);
  useEffect(() => subscribeEditJournal(setEditJournalState), []);
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>
        <OrcaIcon file="tab_preview_active" size={18} />
        Prévisualisation G-code
      </h3>
      <label
        className={styles.checkboxRow}
        onMouseEnter={() => emitApex('apex-set-tooltip', COLOR_BY_DEFER_TOOLTIP)}
        onMouseLeave={() => emitApex('apex-reset-tooltip')}
      >
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={colorByDeferred}
          onChange={(e) => setColorByDeferred(e.target.checked)}
        />
        <span>Différer la coloration du tracé sur les très gros fichiers</span>
      </label>
      <label
        className={styles.checkboxRow}
        onMouseEnter={() => emitApex('apex-set-tooltip', EDIT_JOURNAL_TOOLTIP)}
        onMouseLeave={() => emitApex('apex-reset-tooltip')}
      >
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={editJournal}
          onChange={(e) => setEditJournalEnabled(e.target.checked)}
        />
        <span>Enregistrer l'historique des modifications dans le G-code</span>
      </label>
    </section>
  );
};

const AlgorithmSection: React.FC = () => (
  <section className={styles.section}>
    <h3 className={styles.sectionTitle}>
      <OrcaIcon file="process" size={18} />
      Algorithme (avancé)
    </h3>
    <p className={clsx(styles.subtitle, styles.sectionNote)}>
      Réglages du moteur de tranchage, envoyés à chaque tranchage. Survolez un réglage pour savoir à quoi il sert.
    </p>
    <EngineSettingsEditor />
  </section>
);

type ParamsTab = 'display' | 'general' | 'preview' | 'algorithm';

const PARAMS_TABS: readonly ApexTab<ParamsTab>[] = [
  { id: 'display', label: 'Affichage', desc: "Thème, échelle de l'interface et fond d'écran." },
  { id: 'general', label: 'Général', desc: 'Page de démarrage et Assistant.' },
  { id: 'preview', label: 'Prévisualisation', desc: 'Réglages de la prévisualisation du G-code.' },
  { id: 'algorithm', label: 'Algorithme', desc: 'Réglages avancés du moteur de tranchage.' },
];

const TAB_CONTENT: Record<ParamsTab, React.ReactNode> = {
  display: <DisplaySection />,
  general: (
    <>
      <StartPageSection />
      <ProjectSaveSettings />
      <AssistantSettings />
    </>
  ),
  preview: <PreviewSection />,
  algorithm: <AlgorithmSection />,
};

/**
 * Espace Paramètres : le Viewport3D est entièrement démonté (cf. Index.tsx), donc ce panneau
 * est tout ce qui s'affiche sous la barre d'onglets et la barre fichier/son.
 */
export const ParamsPanel: React.FC = () => {
  const [tab, setTab] = useState<ParamsTab>('display');
  return (
    <>
      <HomeBackground />
      <div className={styles.container}>
        <div className={styles.column}>
          <motion.div
            className={styles.panel}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.header}>
              <div>
                <h2 className={styles.title}>Paramètres</h2>
                <p className={styles.subtitle}>Réglages généraux de l'application.</p>
              </div>
              <ApexTabs tabs={PARAMS_TABS} value={tab} onChange={setTab} ariaLabel="Rubriques des paramètres" />
            </div>
            {/* `key` : chaque onglet repart en haut. */}
            <div key={tab} className={styles.body}>
              {TAB_CONTENT[tab]}
            </div>
          </motion.div>
          <UninstallPanel />
        </div>
        <ProjectSettingsPanel />
      </div>
    </>
  );
};
