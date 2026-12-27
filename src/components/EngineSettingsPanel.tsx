import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SlicingModeExtras, SlicingModeList, SlicingModeRow } from './EngineModeSettings';
import { SlicingLockOverlay } from './SlicingLockOverlay';
import styles from './EngineSettingsPanel.module.scss';

/**
 * Espace Préparation, à droite : panneau « Réglages Apex ». Les réglages du moteur n'y figurent plus (demande de
 * l'utilisateur, 2026-10-29) : ils sont dans Paramètres › Algorithme (avancé), voir EngineSettingsEditor.
 */
export const EngineSettingsPanel: React.FC = () => {
  // Sélecteur vide pour l'instant : même fonctionnement que celui du motif de remplissage (CategoriesSidebar), en miroir
  // (flèche à gauche, liste qui sort à gauche du panneau).
  const [selectorOpen, setSelectorOpen] = useState(false);
  return (
  <div className={styles.container} data-apex-chrome-panel data-apex-no-glow>
    <aside className={styles.panel} aria-label="Réglages Apex"
      data-apex-tooltip="Panneau de réglages propres à Apex.">
      <div className={styles.header}>
        <h2 className={styles.title}>Réglages Apex</h2>
      </div>
      <SlicingLockOverlay />
      <SlicingModeRow open={selectorOpen} onToggle={() => setSelectorOpen((open) => !open)} />
      <SlicingModeExtras />
    </aside>

    <AnimatePresence>
      {selectorOpen && (
        <motion.div
          className={styles.selectorPopup}
          initial={{ scale: 0.95, x: 10 }}
          animate={{ scale: 1, x: 0 }}
          exit={{ scale: 0.95, x: 10 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Le verre fait son propre fondu : un parent translucide désactiverait son flou. */}
          <motion.div className={styles.selectorGlass} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
          <motion.div className={styles.selectorContent} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <h4 className={styles.selectorTitle}>Mode de tranchage</h4>
            <SlicingModeList onChosen={() => setSelectorOpen(false)} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
  );
};
