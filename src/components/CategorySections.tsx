import React from 'react';
import clsx from 'clsx';
import { motion } from 'framer-motion';
import { SOON, unavailableMark } from '@/utils/availability';
import type { CategoryItem } from './categoriesData';
import { menuItemEnterVariants } from './categoryMenuMotion';
import { CustomTooltip } from './CustomTooltip';
import { EngineItemRow } from './EngineItemRow';
import styles from './CategoriesSidebar.module.scss';

/** Réglages d'une catégorie : ceux du moteur sont actifs, les autres annoncés « Arrive bientôt ». */
export const CategorySections: React.FC<{ sections: CategoryItem['sections'] }> = ({ sections }) => (
  <>
    {sections.map((section, idx) => (
      <div key={idx} className={styles.sectionGroup}>
        <motion.h4 variants={menuItemEnterVariants} className={styles.sectionTitle}>
          {section.title}
        </motion.h4>
        <ul className={styles.itemsList}>
          {section.items.map((item, iIdx) =>
            item.engine ? (
              <EngineItemRow key={item.engine} path={item.engine} />
            ) : (
              <CustomTooltip
                key={iIdx}
                unavailable
                finalTooltip={{ title: item.label, desc: item.description }}
                unavailableTooltip={{ title: SOON, desc: item.description }}
              >
                <motion.li
                  variants={menuItemEnterVariants}
                  className={clsx(styles.itemRow, styles.itemRowInert)}
                  data-apex-soon={unavailableMark(true, 'motion')}
                >
                  <span className={styles.itemName}>{item.label}</span>
                  <input type="text" defaultValue={item.defaultValue} className={styles.itemInput} readOnly tabIndex={-1} />
                </motion.li>
              </CustomTooltip>
            ),
          )}
        </ul>
      </div>
    ))}
  </>
);

const OWN_SETTINGS_HELP = 'Réglages propres à chaque objet du plateau, qui remplacent les réglages globaux pour cet objet.';

/**
 * Portée des réglages. Les réglages par objet n'existent pas encore côté moteur : « Par objet » est visible mais inactif.
 */
export const SettingsScope: React.FC = () => (
  <>
    <CustomTooltip content="Global" description="Les réglages s'appliquent à tout le plateau.">
      <button type="button" className={clsx(styles.scopeButton, styles.scopeActive)}>
        Global
      </button>
    </CustomTooltip>
    <CustomTooltip
      unavailable
      finalTooltip={{ title: 'Par objet', desc: OWN_SETTINGS_HELP }}
      unavailableTooltip={{ title: SOON, desc: OWN_SETTINGS_HELP }}
    >
      <button
        type="button"
        className={clsx(styles.scopeButton, styles.scopeInert)}
        aria-disabled="true"
        tabIndex={-1}
        data-apex-soon={unavailableMark(true)}
      >
        Par objet
      </button>
    </CustomTooltip>
  </>
);
