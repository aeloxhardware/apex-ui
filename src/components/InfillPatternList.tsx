import React, { useState } from 'react';
import { SOON } from '@/utils/availability';
import { ENUM_LABELS, getEngineSetting, getEngineSettingValue, setEngineSettingValue, useEngineSettings } from '@/utils/engineSettings';
import { ENGINE_PATTERN_ICON, WAITING_PATTERNS } from '@/utils/infillPatterns';
import { infillHelp } from '@/utils/infillSheets';
import { ApexButton } from './apex-ui';
import { CustomTooltip } from './CustomTooltip';
import { InfillGuideDialog, type GuidedPattern } from './InfillGuideDialog';
import { InfillPatternIcon } from './InfillPatternIcon';
import styles from './InfillPatternList.module.scss';

const ICON_SIZE = 56;

interface TileProps {
  label: string;
  icon: string;
  active?: boolean;
  /** Absent : motif que le moteur ne réalise pas encore, donc indisponible. */
  onPick?: () => void;
  /** Clic droit : la fiche du motif. */
  onGuide: () => void;
}

/** Un motif : son dessin en grand, son nom en petit dessous. */
const Tile = React.forwardRef<HTMLButtonElement, TileProps>(({ label, icon, active = false, onPick, onGuide }, ref) => (
  <ApexButton
    ref={ref}
    variant="field"
    className={styles.tile}
    active={active}
    unavailable={!onPick}
    onClick={onPick}
    onContextMenu={(e) => {
      e.preventDefault();
      onGuide();
    }}
  >
    <InfillPatternIcon pattern={icon} size={ICON_SIZE} />
    <span className={styles.name}>{label}</span>
  </ApexButton>
));
Tile.displayName = 'Tile';

/** Motifs de remplissage, en tuiles : ceux du moteur, puis ceux de Creality Print qu'il ne réalise pas encore. */
export const InfillPatternList: React.FC<{ onChosen: () => void }> = ({ onChosen }) => {
  useEngineSettings();
  const [guided, setGuided] = useState<GuidedPattern>();
  const setting = getEngineSetting('toolpath2d.infill_pattern');
  if (!setting) return null;
  const current = getEngineSettingValue(setting);
  const pick = (option: string) => {
    setEngineSettingValue(setting, option);
    onChosen();
  };
  return (
    <>
      <ul className={styles.tiles}>
        {setting.enum?.map((option) => {
          const label = ENUM_LABELS[option] ?? option;
          const icon = ENGINE_PATTERN_ICON[option] ?? option;
          return (
            <li key={option}>
              <CustomTooltip content={label} description={infillHelp(option)}>
                <Tile
                  label={label}
                  icon={icon}
                  active={current === option}
                  onPick={() => pick(option)}
                  onGuide={() => setGuided({ key: option, label, icon, waiting: false })}
                />
              </CustomTooltip>
            </li>
          );
        })}
        {WAITING_PATTERNS.map(({ key, label }) => (
          <li key={key}>
            <CustomTooltip
              unavailable
              finalTooltip={{ title: label, desc: infillHelp(key) }}
              unavailableTooltip={{ title: label, desc: `${SOON} dans le moteur d’Apex. ${infillHelp(key)}` }}
            >
              <Tile label={label} icon={key} onGuide={() => setGuided({ key, label, icon: key, waiting: true })} />
            </CustomTooltip>
          </li>
        ))}
      </ul>
      <InfillGuideDialog pattern={guided} onClose={() => setGuided(undefined)} />
    </>
  );
};
