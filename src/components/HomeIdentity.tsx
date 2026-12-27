import React from 'react';
import { motion } from 'framer-motion';
import { CustomTooltip } from './CustomTooltip';
import { ApexButton } from './apex-ui';
import { ApexLogo } from './ApexLogo';
import { homePanelMotion } from './homePanelMotion';
import { APP_TAGLINE } from '@/utils/devModePrefs';
import styles from './HomePanel.module.scss';

interface HomeIdentityProps {
  panelRef: React.RefObject<HTMLDivElement | null>;
  /** Emplacement du logo : l'intro d'Accueil s'y réduit. Caché tant que l'intro n'est pas finie. */
  logoRef: React.RefObject<HTMLDivElement | null>;
  logoHidden: boolean;
  /** Faux pendant l'intro : monté, mais invisible. */
  shown: boolean;
  onShortcuts: () => void;
}

/** Panneau d'identité de la page d'accueil : logo, nom, slogan, raccourcis. */
export const HomeIdentity: React.FC<HomeIdentityProps> = ({ panelRef, logoRef, logoHidden, shown, onShortcuts }) => (
  <motion.div
    ref={panelRef}
    className={styles.panel}
    {...homePanelMotion(shown)}
    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
  >
    <div ref={logoRef} className={styles.logo} style={{ visibility: logoHidden ? 'hidden' : 'visible' }}>
      <ApexLogo className={styles.logoSvg} />
    </div>
    <h2 className={styles.title}>Apex Studio</h2>
    <p className={styles.tagline}>{APP_TAGLINE}</p>
    <p className={styles.by}>Aelox Hardware</p>
    <CustomTooltip inline content="Raccourcis" description="Ouvre la liste de tous les raccourcis clavier d'Apex.">
      <ApexButton size="sm" onClick={onShortcuts}>Raccourcis</ApexButton>
    </CustomTooltip>
  </motion.div>
);
