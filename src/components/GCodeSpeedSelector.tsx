import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { GCODE_SPEED_OPTIONS } from '@/hooks/use-gcode-preview';
import { ApexSlider } from './ApexSlider';
import { ApexCheckbox } from './ApexCheckbox';
import { ApexButton } from './apex-ui/ApexButton';
import styles from './GCodeSpeedSelector.module.scss';

import { emitApex } from '@/events/apexEvents';
interface GCodeSpeedSelectorProps {
  /** Multiplicateur du temps machine réel (cf. GCODE_SPEED_OPTIONS). */
  speed: number;
  setSpeed: (speed: number) => void;
  /** Buse et corps de la tête d'outil, affichés séparément (cf. apex-gcode-head-visibility). */
  showNozzle: boolean;
  setShowNozzle: (show: boolean) => void;
  showHeadBody: boolean;
  setShowHeadBody: (show: boolean) => void;
  /** Mode « sélectionner un point de trajectoire » actif, sa bascule, et sa disponibilité (G-code chargé). */
  pickingPoint: boolean;
  onTogglePickPoint: () => void;
  canPick: boolean;
}

const TOOLTIP = {
  title: "Vitesse d'impression",
  desc: 'Vitesse de lecture de la prévisualisation, en multiple de la vitesse réelle de la machine (avances F du G-code).',
};

const SEGMENT_TOOLTIP = {
  title: 'Préréglage de vitesse',
  desc: 'Vitesse de lecture prédéfinie, en multiple de la vitesse réelle de la machine. Double-cliquez sur le curseur pour revenir à ×1.',
};

const NOZZLE_TOOLTIP = {
  title: 'Buse',
  desc: "Affiche ou masque la buse de la tête d'outil pendant la prévisualisation.",
};

const HEAD_BODY_TOOLTIP = {
  title: "Tête d'outil",
  desc: "Affiche ou masque le corps de la tête d'outil (tout sauf la buse) pendant la prévisualisation.",
};

const PICK_TOOLTIP = {
  title: 'Sélectionner un point de trajectoire à inspecter',
  desc: "Cliquez sur un point de la trajectoire, sur le modèle : la lecture saute à l'instant où la tête l'imprime. Échap pour annuler.",
};

// Curseur en échelle logarithmique entre le plus petit et le plus grand préréglage : chaque
// préréglage (×4 du précédent) est ainsi à intervalle régulier sur la piste, et les faibles
// vitesses restent précises.
const MIN_SPEED = GCODE_SPEED_OPTIONS[0];
const MAX_SPEED = GCODE_SPEED_OPTIONS[GCODE_SPEED_OPTIONS.length - 1];
// Double-clic sur le curseur : retour à la valeur par défaut (préréglage ×1).
const DEFAULT_SPEED = GCODE_SPEED_OPTIONS[1];

const formatSpeed = (speed: number) => {
  if (speed < 1) return `${speed.toFixed(2)}×`;
  if (speed < 10) return `${speed.toFixed(1)}×`;
  return `${Math.round(speed)}×`;
};

// Apparition à l'entrée dans l'espace Prévisualisation : jamais d'un coup avec le panneau qui le
// porte (cf. previewPanelFooter dans CategoriesSidebar.module.scss) — cases puis curseur+préréglages,
// l'un après l'autre en cascade, même vocabulaire que la cascade de contenu de ModelingSidebar :
// fondu-montée, easing "standard" Material.
const REVEAL_STAGGER_S = 0.09;
const REVEAL_ITEM_DURATION_S = 0.22;
const revealContainerVariants = {
  hidden: { transition: { staggerChildren: REVEAL_STAGGER_S } },
  visible: { transition: { staggerChildren: REVEAL_STAGGER_S } },
};
const revealItemVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: REVEAL_ITEM_DURATION_S, ease: [0.4, 0, 0.2, 1] as const } },
};
// Le curseur ne joue son intro qu'une fois son groupe (troisième de la cascade) pleinement visible.
const SLIDER_GROUP_REVEAL_S = 2 * REVEAL_STAGGER_S + REVEAL_ITEM_DURATION_S;

const CheckboxRow: React.FC<{
  label: string;
  tooltip: { title: string; desc: string };
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ label, tooltip, checked, onChange }) => (
  <label
    className={styles.checkboxRow}
    onMouseEnter={() => emitApex('apex-set-tooltip', tooltip)}
    onMouseLeave={() => emitApex('apex-reset-tooltip')}
  >
    <ApexCheckbox checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span>{label}</span>
  </label>
);

/**
 * Sélecteur de vitesse de lecture de l'espace Prévisualisation, posé au bas du panneau du bas de
 * CategoriesSidebar (cf. `previewLowerContent`) : curseur continu (ApexSlider), contrôle segmenté
 * sur GCODE_SPEED_OPTIONS juste en dessous, puis le bouton « Sélectionner un point de trajectoire à inspecter ».
 */
export const GCodeSpeedSelector: React.FC<GCodeSpeedSelectorProps> = ({
  speed,
  setSpeed,
  showNozzle,
  setShowNozzle,
  showHeadBody,
  setShowHeadBody,
  pickingPoint,
  onTogglePickPoint,
  canPick,
}) => (
  <motion.div className={styles.root} variants={revealContainerVariants} initial="hidden" animate="visible">
    <motion.div className={styles.checkboxes} variants={revealItemVariants}>
      <CheckboxRow label="Afficher la buse" tooltip={NOZZLE_TOOLTIP} checked={showNozzle} onChange={setShowNozzle} />
      <CheckboxRow label="Afficher la tête d'outil" tooltip={HEAD_BODY_TOOLTIP} checked={showHeadBody} onChange={setShowHeadBody} />
    </motion.div>

    <motion.div className={styles.sliderGroup} variants={revealItemVariants}>
      <ApexSlider
        label="Vitesse"
        ariaLabel="Vitesse d'impression"
        value={speed}
        onChange={setSpeed}
        min={MIN_SPEED}
        max={MAX_SPEED}
        scale="log"
        snapPoints={GCODE_SPEED_OPTIONS}
        defaultValue={DEFAULT_SPEED}
        format={formatSpeed}
        tooltip={TOOLTIP}
        intro={{ delayS: SLIDER_GROUP_REVEAL_S }}
      />

      <div className={styles.segments} role="radiogroup" aria-label="Préréglages de vitesse">
        {GCODE_SPEED_OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={speed === option}
            className={clsx(styles.segment, { [styles.active]: speed === option })}
            onClick={() => setSpeed(option)}
            onMouseEnter={() => emitApex('apex-set-tooltip', SEGMENT_TOOLTIP)}
            onMouseLeave={() => emitApex('apex-reset-tooltip')}
          >
            {option}×
          </button>
        ))}
      </div>
    </motion.div>

    <motion.div className={styles.pickRow} variants={revealItemVariants}>
      <ApexButton
        variant="field"
        size="sm"
        active={pickingPoint}
        disabled={!canPick}
        onClick={onTogglePickPoint}
        onMouseEnter={() => emitApex('apex-set-tooltip', PICK_TOOLTIP)}
        onMouseLeave={() => emitApex('apex-reset-tooltip')}
      >
        {pickingPoint ? 'Cliquez un point sur le modèle…' : PICK_TOOLTIP.title}
      </ApexButton>
    </motion.div>
  </motion.div>
);
