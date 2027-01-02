import React from 'react';
import clsx from 'clsx';
import { Check, ChevronDown } from '@/lib/icons';
import { setAeolisInterLayers, useAeolisInterLayers } from '@/utils/aeolisInterLayers';
import { AEOLIS_NOZZLE_BOUNDS, setAeolisNozzle, useAeolisNozzle } from '@/utils/aeolisNozzle';
import { unavailableMark, type Availability } from '@/utils/availability';
import { setArdorSkinEnabled, useArdorSkinEnabled } from '@/utils/ardorSkin';
import { ENGINE_ALGORITHM, SLICING_MODES, SLICING_MODE_LOGOS, isSlicingModeAvailable, useSlicingMode } from '@/utils/slicingMode';
import { ApexNumberField } from './ApexNumberField';
import { ApexSideMenu, ApexToggle } from './apex-ui';
import { CustomTooltip } from './CustomTooltip';
import styles from './EngineSettingsPanel.module.scss';

/** Emblème d'un mode, teinté par la couleur du texte. */
const ModeLogo: React.FC<{ mode: string }> = ({ mode }) => (
  <span
    className={styles.modeLogo}
    aria-hidden
    style={{ maskImage: `url(${SLICING_MODE_LOGOS[mode]})`, WebkitMaskImage: `url(${SLICING_MODE_LOGOS[mode]})` }}
  />
);

/** Ligne « Mode de tranchage » : le mode choisi ; un clic ouvre ou ferme la liste, à gauche du panneau. */
export const SlicingModeRow: React.FC = () => {
  const { mode } = useSlicingMode();
  const row = (
    <button type="button" className={styles.selectorRow}>
      <ChevronDown size={14} className="shrink-0 text-white/40 rotate-90 mr-2" />
      <span className={styles.selectorLabel}>Mode de tranchage</span>
      <span className={styles.selectorValue}>
        {mode.split(' - ')[0]}
        <ModeLogo mode={mode} />
      </span>
    </button>
  );
  return (
    <CustomTooltip
      content="Mode de tranchage"
      description="Choisissez parmi différents algorithmes de tranchage de couches afin d'assurer une génération adaptée à l'objet."
    >
      <ApexSideMenu title="Mode de tranchage" trigger={row} side="left">
        {(close) => <SlicingModeList onChosen={close} />}
      </ApexSideMenu>
    </CustomTooltip>
  );
};

/** Réglages propres au mode choisi. */
export const SlicingModeExtras: React.FC = () => {
  const { mode } = useSlicingMode();
  const nozzle = useAeolisNozzle();
  const skinOn = useArdorSkinEnabled();
  const interLayers = useAeolisInterLayers();
  const isAeolis = ENGINE_ALGORITHM[mode] === 'element-aeolis';
  const isArdor = ENGINE_ALGORITHM[mode] === 'element-ardor';
  return (
    <>
      {isArdor && (
        <CustomTooltip
          content="Surface-conformal"
          description="Suit adaptativement la forme des surfaces pour éviter au maximum l'effet d'escalier."
        >
          <div className={styles.settingRow}>
            <span className={styles.selectorLabel}>Surface-conformal</span>
            <ApexToggle checked={skinOn} onChange={setArdorSkinEnabled} aria-label="Surface-conformal" />
          </div>
        </CustomTooltip>
      )}
      {isAeolis && (
        <>
          <CustomTooltip
            content="Angle max. buse-paroi"
            description="Pente maximale, depuis l'horizontale, de la surface déjà imprimée autour de la pointe de la buse (0° : épaule plate, 90° : aiguille). Détermine ce que la tête peut atteindre sans toucher la matière voisine : Element Aeolis ne garde le tranchage « surface en hauteur » que si les couches respectent cette limite. Par défaut 10° (très bas, pour ne pas casser une imprimante à conduits de ventilation serrés) ; à relever pour une tête dégagée."
          >
            <div className={styles.settingRow}>
              <span className={styles.selectorLabel}>Angle max. buse-paroi</span>
              <ApexNumberField
                className={styles.settingField}
                value={nozzle.angleDeg}
                onChange={(v) => setAeolisNozzle({ angleDeg: v ?? undefined })}
                min={AEOLIS_NOZZLE_BOUNDS.angleDeg.min}
                max={AEOLIS_NOZZLE_BOUNDS.angleDeg.max}
                step={AEOLIS_NOZZLE_BOUNDS.angleDeg.step}
                suffix="°"
                ariaLabel="Angle max. buse-paroi"
              />
            </div>
          </CustomTooltip>
          <CustomTooltip
            content="Longueur de la buse"
            description="Longueur maximale atteignable par la buse : longueur de buse sous le conduit de ventilation, c'est-à-dire le dénivelé maximal toléré entre la pointe et la matière voisine plus haute. Avec l'angle de la buse, elle borne les couches qu'Element Aeolis peut trancher en surface en hauteur ; au-delà, le moteur passe au tranchage général. Par défaut 2 mm."
          >
            <div className={styles.settingRow}>
              <span className={styles.selectorLabel}>Longueur de la buse</span>
              <ApexNumberField
                className={styles.settingField}
                value={nozzle.reachMm}
                onChange={(v) => setAeolisNozzle({ reachMm: v ?? undefined })}
                min={AEOLIS_NOZZLE_BOUNDS.reachMm.min}
                max={AEOLIS_NOZZLE_BOUNDS.reachMm.max}
                step={AEOLIS_NOZZLE_BOUNDS.reachMm.step}
                suffix="mm"
                ariaLabel="Longueur de la buse"
              />
            </div>
          </CustomTooltip>
          <CustomTooltip
            content="Inter-couches"
            description="Ajoute des couches locales là où l'écart entre deux couches dépasse l'épaisseur maximale. Désactivé, le nombre de couches est fixé par la partie la plus haute de la pièce."
          >
            <div className={styles.settingRow}>
              <span className={styles.selectorLabel}>Inter-couches</span>
              <ApexToggle checked={interLayers} onChange={setAeolisInterLayers} aria-label="Inter-couches" />
            </div>
          </CustomTooltip>
        </>
      )}
    </>
  );
};

/** Infobulles d'un mode : indisponible tant que le moteur n'a pas son algorithme. */
function modeAvailability(option: string, available: boolean): Availability {
  const algorithm = ENGINE_ALGORITHM[option];
  const tip = (rest: string) => ({ title: option, desc: `Mode de tranchage « ${option} »${rest}` });
  const inUse = available ? ` : le moteur le lance (algorithme ${algorithm}).` : ' : réservé au mode dev en 3 axes, donc inactif.';
  return {
    unavailable: !algorithm,
    finalTooltip: tip(algorithm ? inUse : '.'),
    unavailableTooltip: tip(' : pas encore implémenté dans le moteur, donc inactif.'),
  };
}

/** Les modes de tranchage ; ceux que le moteur ne sait pas encore faire sont inactifs. */
export const SlicingModeList: React.FC<{ onChosen: () => void }> = ({ onChosen }) => {
  const { mode, setMode } = useSlicingMode();
  const chooseMode = (next: string) => {
    if (!isSlicingModeAvailable(next)) return;
    setMode(next);
    onChosen();
  };
  return (
    <ul className={styles.selectorList}>
      {SLICING_MODES.map((option) => {
        const available = isSlicingModeAvailable(option);
        return (
          <CustomTooltip key={option} {...modeAvailability(option, available)}>
            <li
              className={clsx(styles.selectorItem, {
                [styles.selectorItemActive]: mode === option,
                [styles.selectorItemDisabled]: !available,
              })}
              aria-disabled={!available}
              data-apex-soon={unavailableMark(!ENGINE_ALGORITHM[option])}
              onClick={() => chooseMode(option)}
            >
              <span className={styles.modeLabel}>
                <ModeLogo mode={option} />
                {option}
              </span>
              {mode === option && <Check size={14} className="text-[#f59e0b] shrink-0" />}
            </li>
          </CustomTooltip>
        );
      })}
    </ul>
  );
};
