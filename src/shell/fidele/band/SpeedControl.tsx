import React from 'react';
import { ApexNumberField } from '@/components/ApexNumberField';
import { ApexSlider } from '@/components/ApexSlider';
import { ApexButton } from '@/components/apex-ui/ApexButton';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { GCODE_SPEED_OPTIONS } from '@/hooks/use-gcode-preview';
import { speedLabel } from './bandFormat';
import styles from './PreviewBand.module.scss';

// Textes repris mot pour mot de GCodeSpeedSelector.
const SPEED_TIP = {
  title: "Vitesse d'impression",
  desc: 'Vitesse de lecture de la prévisualisation, en multiple de la vitesse réelle de la machine (avances F du G-code).',
};
const PRESET_DESC = 'Vitesse de lecture prédéfinie, en multiple de la vitesse réelle de la machine.';

const MIN_SPEED = Math.min(...GCODE_SPEED_OPTIONS);
const MAX_SPEED = Math.max(...GCODE_SPEED_OPTIONS);
const DEFAULT_SPEED = 1;

/** Curseur (échelle logarithmique), zone numérique à flèches et préréglages de la vitesse de lecture. */
export const SpeedControl: React.FC<{ speed: number; setSpeed: (speed: number) => void }> = ({ speed, setSpeed }) => (
  <div className={styles.speed}>
    <ApexSlider
      className={styles.speedSlider}
      ariaLabel={SPEED_TIP.title}
      value={speed}
      onChange={(value) => setSpeed(Number(value.toPrecision(3)))}
      min={MIN_SPEED}
      max={MAX_SPEED}
      scale="log"
      defaultValue={DEFAULT_SPEED}
      format={() => ''}
      tooltip={SPEED_TIP}
    />
    <div className={styles.speedField} {...bottomTip(SPEED_TIP.title, SPEED_TIP.desc)}>
      <ApexNumberField
        ariaLabel={SPEED_TIP.title}
        value={speed}
        onChange={(value) => {
          if (value !== null) setSpeed(value);
        }}
        min={MIN_SPEED}
        max={MAX_SPEED}
        step={speed <= 1 ? 0.1 : 1}
        suffix="×"
      />
    </div>
    <div className={styles.speedPresets}>
      {GCODE_SPEED_OPTIONS.map((option) => (
        <ApexButton
          key={option}
          size="sm"
          active={speed === option}
          onClick={() => setSpeed(option)}
          {...bottomTip(`Vitesse ${speedLabel(option)}`, PRESET_DESC)}
        >
          {speedLabel(option)}
        </ApexButton>
      ))}
    </div>
  </div>
);
