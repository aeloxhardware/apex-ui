import React, { useState } from 'react';
import clsx from 'clsx';
import { AmsWithDialogs } from '@/components/ams/AmsWithDialogs';
import { ApexButton, ApexCheckbox, ApexNumberField } from '@/components/apex-ui';
import { AxisChangeConfirmDialog } from '@/components/AxisChangeConfirmDialog';
import { CustomTooltip } from '@/components/CustomTooltip';
import { SlicingModeList } from '@/components/EngineModeSettings';
import { SlicingLockOverlay } from '@/components/SlicingLockOverlay';
import type { useAxisMode } from '@/components/useAxisMode';
import { ChevronDown } from '@/lib/icons';
import { AEOLIS_NOZZLE_BOUNDS, setAeolisNozzle, useAeolisNozzle } from '@/utils/aeolisNozzle';
import { setArdorSkinEnabled, useArdorSkinEnabled } from '@/utils/ardorSkin';
import { ENGINE_ALGORITHM, SLICING_MODE_LOGOS, useSlicingMode } from '@/utils/slicingMode';
import { fnOf, SETTINGS_PAGES, type Level } from './catalogue';
import { FnButton } from './FnButton';
import { Segments } from './FnGroups';
import { ObjectList, usePlateObjects } from './ObjectList';
import { ProcessSettings } from './ProcessSettings';
import rows from './ProcessSettings.module.scss';
import styles from './SettingsDock.module.scss';

const FILAMENT_TOOLS: readonly [id: string, text?: string][] = [
  ['s.filmoins'],
  ['s.filchoix'],
  ['s.purge', 'Purge'],
  ['s.modepurge', 'Mode'],
  ['s.filmixte'],
  ['s.syncams'],
  ['s.filmenu'],
];

export const PrinterSection: React.FC = () => (
  <section className={styles.section}>
    <h3 className={styles.title}>Imprimante</h3>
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
    <h3 className={styles.title}>Filaments</h3>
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

/** Réglages propres au mode choisi : lissage des surfaces (Ardor), forme de la buse (Aeolis). */
const ModeExtras: React.FC<{ algorithm: string | null | undefined }> = ({ algorithm }) => {
  const nozzle = useAeolisNozzle();
  const skin = useArdorSkinEnabled();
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
    </>
  );
};

/** En tête de la page Multi-axes : mode de tranchage, 3 ou 5 axes, puis les réglages du mode. */
export const SlicingMode: React.FC = () => {
  const { mode } = useSlicingMode();
  const [open, setOpen] = useState(false);
  const logo = `url(${SLICING_MODE_LOGOS[mode]})`;
  return (
    <>
      <div className={styles.line}>
        <CustomTooltip content={fnOf('y.mode').name} description={fnOf('y.mode').help} inline wrapperStyle={{ flex: 1, minWidth: 0 }}>
          <ApexButton variant="field" className={styles.mode} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <span className={styles.modeLogo} style={{ maskImage: logo, WebkitMaskImage: logo }} aria-hidden />
            <span className={styles.modeName}>{mode.split(' - ')[0]}</span>
            <ChevronDown size={12} aria-hidden />
          </ApexButton>
        </CustomTooltip>
        <div className={styles.axes}>
          <Segments ids={['y.ax3', 'y.ax5']} label="Nombre d'axes" />
        </div>
      </div>
      {open && <SlicingModeList onChosen={() => setOpen(false)} />}
      <ModeExtras algorithm={ENGINE_ALGORITHM[mode]} />
    </>
  );
};

/** Dernière page du catalogue : la seule qui porte le mode de tranchage. */
const MULTI_AXIS_PAGE = SETTINGS_PAGES.length - 1;

export const ProcessSection: React.FC<{ scope: 'global' | 'object'; level: Level }> = ({ scope, level }) => {
  const [pageIndex, setPageIndex] = useState(0);
  const objects = usePlateObjects();
  const page = SETTINGS_PAGES[pageIndex];
  return (
    <div className={styles.process}>
      <SlicingLockOverlay />
      <section className={styles.section}>
        <div className={styles.titleLine}>
          <h3 className={styles.title}>Traitement</h3>
          <FnButton id="s.tableau" />
          <FnButton id="s.comparer" />
        </div>
        <div className={styles.line}>
          <FnButton id="s.prereg" text="0,20 mm standard" look="field" chevron unmarked grow />
          <FnButton id="s.preregsv" />
          <FnButton id="s.preregeff" />
          <FnButton id="s.cherche" />
        </div>
        <div className={styles.scope}>
          <Segments ids={['s.global', 's.objets']} label="Portée des réglages" />
          <Segments ids={['s.nsimple', 's.navance', 's.nexpert']} label="Niveau de détail" />
        </div>
        {scope === 'global' && (
          <div className={styles.categories} role="tablist" aria-label="Catégories de réglages">
            {SETTINGS_PAGES.map((p, index) => (
              <ApexButton
                key={p.title}
                role="tab"
                aria-selected={index === pageIndex}
                className={clsx(styles.category, index === pageIndex && styles.categoryOn)}
                data-apex-tooltip={`Réglages : ${p.title.toLowerCase()}.`}
                onClick={() => setPageIndex(index)}
              >
                {p.title}
              </ApexButton>
            ))}
          </div>
        )}
      </section>
      <div className={styles.settings} role="tabpanel">
        {scope === 'object' && <ObjectList {...objects} />}
        {scope === 'global' && page && (
          <ProcessSettings key={page.title} page={page} level={level}>
            {pageIndex === MULTI_AXIS_PAGE && <SlicingMode />}
          </ProcessSettings>
        )}
      </div>
    </div>
  );
};

interface SettingsDockProps {
  axis: ReturnType<typeof useAxisMode>;
  scope: 'global' | 'object';
  level: Level;
}

/** Panneau de gauche de Préparation et Prévisualisation, toujours ouvert : imprimante, filaments, réglages. */
export const SettingsDock: React.FC<SettingsDockProps> = ({ axis, scope, level }) => (
  <aside className={styles.dock} data-apex-chrome-panel data-apex-tooltip="Imprimante, filaments et réglages de découpe.">
    <PrinterSection />
    <FilamentSection />
    <ProcessSection scope={scope} level={level} />
    <AxisChangeConfirmDialog from={axis.axisMode} to={axis.pendingMode} onConfirm={axis.confirmPending} onCancel={axis.cancelPending} />
  </aside>
);
