import React from 'react';
import clsx from 'clsx';
import { Check } from '@/lib/icons';
import {
  ENUM_DESCRIPTIONS,
  ENUM_LABELS,
  getEngineSetting,
  getEngineSettingValue,
  setEngineSettingValue,
  useEngineSettings,
} from '@/utils/engineSettings';
import { ENGINE_PATTERN_ICON, ORCA_ONLY_PATTERNS } from '@/utils/orcaInfillPatterns';
import { CustomTooltip } from './CustomTooltip';
import { InfillPatternIcon } from './InfillPatternIcon';
import styles from './CategoriesSidebar.module.scss';

/** Motifs de remplissage : ceux du moteur, puis ceux qu'il ne réalise pas encore, grisés. */
export const InfillPatternList: React.FC<{ onChosen: () => void }> = ({ onChosen }) => {
  useEngineSettings();
  const patternSetting = getEngineSetting('toolpath2d.infill_pattern');
  return (
    <div className={styles.sectionGroup}>
      <h4 className={styles.sectionTitle}>Motifs de remplissage</h4>
      <ul className={styles.itemsList}>
        {patternSetting?.enum?.map((option) => {
          const isSelected = getEngineSettingValue(patternSetting) === option;
          return (
            <CustomTooltip key={option} content={ENUM_LABELS[option] ?? option} description={ENUM_DESCRIPTIONS[option] ?? ''}>
              <li
                className={clsx(styles.patternItem, { [styles.activePattern]: isSelected })}
                onClick={() => {
                  setEngineSettingValue(patternSetting, option);
                  onChosen();
                }}
              >
                <span className={styles.patternName}>
                  <InfillPatternIcon pattern={ENGINE_PATTERN_ICON[option] ?? option} />
                  <span className={styles.itemName}>{ENUM_LABELS[option] ?? option}</span>
                </span>
                {isSelected && <Check size={14} className="text-[#f59e0b] shrink-0" />}
              </li>
            </CustomTooltip>
          );
        })}
        {/* Motifs d'OrcaSlicer que le moteur ne réalise pas encore : proposés, grisés. */}
        {ORCA_ONLY_PATTERNS.map((pattern) => (
          <CustomTooltip
            key={pattern.key}
            content="Arrive bientôt"
            description={`${pattern.label} : motif d’OrcaSlicer pas encore pris en charge par le moteur d’Apex.`}
          >
            <li className={clsx(styles.patternItem, styles.patternItemDisabled)} aria-disabled data-apex-soon>
              <span className={styles.patternName}>
                <InfillPatternIcon pattern={pattern.key} />
                <span className={styles.itemName}>{pattern.label}</span>
              </span>
            </li>
          </CustomTooltip>
        ))}
      </ul>
    </div>
  );
};
