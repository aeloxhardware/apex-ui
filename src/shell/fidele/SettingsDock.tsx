import { motion } from 'framer-motion';
import React, { useEffect, useState } from 'react';
import { AmsWithDialogs } from '@/components/ams/AmsWithDialogs';
import { ApexButton, ApexCheckbox, ApexNumberField, ApexSideMenu } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import { SlicingModeList } from '@/components/EngineModeSettings';
import { SlicingLockOverlay } from '@/components/SlicingLockOverlay';
import { ChevronRight } from '@/lib/icons';
import { setAeolisInterLayers, useAeolisInterLayers } from '@/utils/aeolisInterLayers';
import { AEOLIS_NOZZLE_BOUNDS, setAeolisNozzle, useAeolisNozzle } from '@/utils/aeolisNozzle';
import { setArdorSkinEnabled, useArdorSkinEnabled } from '@/utils/ardorSkin';
import { ENGINE_ALGORITHM, SLICING_MODE_LOGOS, useSlicingMode } from '@/utils/slicingMode';
import { fnOf, MULTI_AXIS_PAGE, SETTINGS_PAGES, type Level } from './catalogue';
import { CategoryTabs } from './CategoryTabs';
import { FnButton } from './FnButton';
import { Segments } from './FnGroups';
import { FnIcon } from './FnIcon';
import { ObjectList, usePlateObjects } from './ObjectList';
import { ProcessSettings } from './ProcessSettings';
import rows from './ProcessSettings.module.scss';
import styles from './SettingsDock.module.scss';
import { showSetting, useSettingsTarget } from './settingsTarget';

const FILAMENT_TOOLS: readonly [id: string, text?: string][] = [
  ['s.filmoins'],
  ['s.filchoix'],
  ['s.purge', 'Purge'],
  ['s.modepurge', 'Mode'],
  ['s.filmixte'],
  ['s.syncams'],
  ['s.filmenu'],
];

const SectionTitle: React.FC<{ icon: string; children: string }> = ({ icon, children }) => (
  <h3 className={styles.title}>
    <FnIcon name={icon} size={16} />
    <span>{children}</span>
  </h3>
);

export const PrinterSection: React.FC = () => (
  <section className={styles.section}>
    <SectionTitle icon="o:printer">Imprimante</SectionTitle>
    <div className={styles.line}>
      <FnButton id="s.imprimante" text iconSize={18} look="field" chevron grow />
      <FnButton id="s.imprmod" />
      <FnButton id="s.connex" />
      <FnButton id="s.syncimpr" />
    </div>
    <div className={styles.tightLine}>
      <FnButton id="s.buse" text="Buse inconnue" />
      <FnButton id="s.typebuse" text="Type" />
      <FnButton id="s.plateau" text="Plateau carré" />
    </div>
  </section>
);

export const FilamentSection: React.FC = () => (
  <section className={styles.section}>
    <SectionTitle icon="o:filament">Filaments</SectionTitle>
    <div className={styles.ams}>
      <AmsWithDialogs compact />
    </div>
    <div className={styles.filamentTools}>
      {FILAMENT_TOOLS.map(([id, text]) => (text ? <FnButton key={id} id={id} text={text} /> : <FnButton key={id} id={id} />))}
    </div>
  </section>
);

const ModeRow: React.FC<{ id: string; unit?: string; children: React.ReactNode }> = ({ id, unit, children }) => (
  <CustomTooltip content={fnOf(id).name} description={fnOf(id).help}>
    <div className={rows.row}>
      <span className={rows.label}>{fnOf(id).name}</span>
      {children}
      {unit && <span className={rows.unit}>{unit}</span>}
    </div>
  </CustomTooltip>
);

/** Réglages propres au mode choisi : lissage des surfaces (Ardor), forme de la buse et inter-couches (Aeolis). */
const ModeExtras: React.FC<{ algorithm: string | null | undefined }> = ({ algorithm }) => {
  const nozzle = useAeolisNozzle();
  const skin = useArdorSkinEnabled();
  const interLayers = useAeolisInterLayers();
  if (algorithm === 'element-ardor') {
    return (
      <ModeRow id="y.conf">
        <span className={rows.box}>
          <ApexCheckbox checked={skin} onChange={(e) => setArdorSkinEnabled(e.target.checked)} aria-label={fnOf('y.conf').name} />
        </span>
      </ModeRow>
    );
  }
  if (algorithm !== 'element-aeolis') return null;
  return (
    <>
      <ModeRow id="y.angle" unit="°">
        <ApexNumberField
          className={rows.number}
          value={nozzle.angleDeg}
          onChange={(v) => setAeolisNozzle({ angleDeg: v ?? undefined })}
          {...AEOLIS_NOZZLE_BOUNDS.angleDeg}
          ariaLabel={fnOf('y.angle').name}
        />
      </ModeRow>
      <ModeRow id="y.long" unit="mm">
        <ApexNumberField
          className={rows.number}
          value={nozzle.reachMm}
          onChange={(v) => setAeolisNozzle({ reachMm: v ?? undefined })}
          {...AEOLIS_NOZZLE_BOUNDS.reachMm}
          ariaLabel={fnOf('y.long').name}
        />
      </ModeRow>
      <ModeRow id="y.inter">
        <span className={rows.box}>
          <ApexCheckbox checked={interLayers} onChange={(e) => setAeolisInterLayers(e.target.checked)} aria-label={fnOf('y.inter').name} />
        </span>
      </ModeRow>
    </>
  );
};

/** En tête de la page Multi-axes : mode de tranchage, 3 ou 5 axes, puis les réglages du mode. */
export const SlicingMode: React.FC = () => {
  const { mode } = useSlicingMode();
  const logo = `url(${SLICING_MODE_LOGOS[mode]})`;
  const button = (
    <ApexButton variant="field" className={styles.mode} aria-label={fnOf('y.mode').name}>
      <span className={styles.modeLogo} style={{ maskImage: logo, WebkitMaskImage: logo }} aria-hidden />
      <span className={styles.modeName}>{mode.split(' - ')[0]}</span>
      <ChevronRight size={12} aria-hidden />
    </ApexButton>
  );
  return (
    <>
      <div className={styles.line}>
        <CustomTooltip content={fnOf('y.mode').name} description={fnOf('y.mode').help} inline wrapperStyle={{ flex: 1, minWidth: 0 }}>
          <ApexSideMenu title={fnOf('y.mode').name} trigger={button}>
            {(close) => <SlicingModeList onChosen={close} />}
          </ApexSideMenu>
        </CustomTooltip>
        <div className={styles.axes}>
          <Segments ids={['y.ax3', 'y.ax5']} label="Nombre d'axes" />
        </div>
      </div>
      <ModeExtras algorithm={ENGINE_ALGORITHM[mode]} />
    </>
  );
};

/** Durée pendant laquelle le réglage trouvé reste surligné. */
const FOUND_MS = 2500;

/** Page affichée ; un réglage choisi dans la recherche ouvre la sienne. */
function useSettingsPage() {
  const [pageIndex, setPageIndex] = useState(0);
  const target = useSettingsTarget();
  useEffect(() => {
    if (!target) return undefined;
    setPageIndex(target.page);
    const timer = window.setTimeout(() => showSetting(null), FOUND_MS);
    return () => window.clearTimeout(timer);
  }, [target]);
  return { pageIndex, setPageIndex };
}

interface SettingsDockProps {
  scope: 'global' | 'object';
  level: Level;
  /** Niveau propre à la catégorie Multi-axes. */
  axesLevel: Level;
}

export const ProcessSection: React.FC<SettingsDockProps> = ({ scope, level, axesLevel }) => {
  const { pageIndex, setPageIndex } = useSettingsPage();
  const objects = usePlateObjects();
  const page = SETTINGS_PAGES[pageIndex];
  const multiAxis = scope === 'global' && pageIndex === MULTI_AXIS_PAGE;
  return (
    <div className={styles.process}>
      <SlicingLockOverlay />
      <section className={styles.section}>
        <div className={styles.titleLine}>
          <SectionTitle icon="o:process">Traitement</SectionTitle>
          <Segments ids={['s.global', 's.objets']} label="Portée des réglages" compact />
          <span className={styles.push} />
          {!multiAxis && <Segments ids={['s.nsimple', 's.navance', 's.nexpert']} label="Niveau de détail" compact dots />}
          <FnButton id="s.tableau" iconSize={14} className={styles.small} />
          <FnButton id="s.comparer" iconSize={14} className={styles.small} />
        </div>
        <div className={styles.line}>
          <FnButton id="s.prereg" text="0,20 mm standard" look="field" chevron unmarked grow />
          <FnButton id="s.preregsv" />
          <FnButton id="s.preregeff" />
          <FnButton id="s.cherche" />
        </div>
        {scope === 'global' && <CategoryTabs current={pageIndex} onChange={setPageIndex} />}
        {multiAxis && <Segments ids={['y.nsimple', 'y.navance', 'y.nexpert']} label="Niveau de détail de Multi-axes" />}
      </section>
      <div className={styles.settings} role="tabpanel">
        {scope === 'object' && <ObjectList {...objects} />}
        {scope === 'global' && page && (
          <ProcessSettings key={page.title} page={page} level={multiAxis ? axesLevel : level}>
            {multiAxis && <SlicingMode />}
          </ProcessSettings>
        )}
      </div>
    </div>
  );
};

/** Panneau de gauche de Préparation et Prévisualisation, toujours ouvert : imprimante, filaments, réglages. */
export const SettingsDock: React.FC<SettingsDockProps> = (props) => (
  // Glisse hors de l'écran quand il se rétracte, et revient de même (AnimatePresence dans theme.tsx).
  <motion.aside
    initial={{ x: '-100%' }}
    animate={{ x: 0 }}
    exit={{ x: '-100%' }}
    transition={{ duration: 0.24, ease: [0.4, 0, 0.2, 1] }}
    className={styles.dock}
    data-apex-chrome-panel
    data-apex-tooltip="Imprimante, filaments et réglages de découpe."
  >
    <PrinterSection />
    <FilamentSection />
    <ProcessSection {...props} />
  </motion.aside>
);
