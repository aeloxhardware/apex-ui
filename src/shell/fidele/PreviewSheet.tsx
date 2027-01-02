import React from 'react';
import clsx from 'clsx';
import { ApexButton, ApexCheckbox, ApexSelect } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { COLOR_BY_LABELS } from '@/components/gcodeColormap';
import type { ColorByMode } from '@/components/gcodeLayer';
import { LINE_TYPES } from '@/components/gcodeLineTypes';
import { GCodeConversionCard } from '@/components/GCodeConversionCard';
import { GCodeInfoPanel } from '@/components/GCodeInfoPanel';
import { GCodeLineTypeLegend } from '@/components/GCodeLineTypeLegend';
import { useFilamentIndex } from '@/components/ams/amsSamples';
import { PreviewUpperTabs, usePreviewTab } from '@/components/PreviewUpperTabs';
import { getSelectedFilamentKey } from '@/utils/filamentCatalog';
import { filamentCost, formatCost, massOf } from '@/utils/filamentCost';
import type { ShellProps } from '../shellTypes';
import { unavailableMark } from '@/utils/availability';
import { fnOf, helpOf, zoneOf } from './catalogue';
import { FnButton, StateMark } from './FnButton';
import { Segments } from './FnGroups';
import { FnIcon } from './FnIcon';
import { iconNameOf } from './iconNames';
import styles from './PreviewSheet.module.scss';

type Preview = ShellProps['preview'];

const MODES: { value: ColorByMode; label: string }[] = [
  { value: 'lineType', label: 'Type de ligne' },
  ...(Object.entries(COLOR_BY_LABELS) as [Exclude<ColorByMode, 'lineType'>, string][]).map(([value, label]) => ({ value, label })),
];

/** Types de ligne : couleur, nom, affiché ou masqué. */
const LineTypes: React.FC<{ preview: Preview }> = ({ preview }) => (
  <div>
    {LINE_TYPES.map((type) => (
      <label key={type.id} className={styles.type} {...bottomTip(type.label, type.description)}>
        <span className={styles.swatch} style={{ background: type.color }} />
        <span className={styles.typeName}>{type.label}</span>
        <ApexCheckbox checked={preview.lineVisibility[type.id]} onChange={(e) => preview.setLineVisible(type.id, e.target.checked)} />
      </label>
    ))}
  </div>
);

/** Grandeur continue (vitesse, débit…) : échelle, portée et précision de la légende commune. */
const Scale: React.FC<{ preview: Preview }> = ({ preview }) => (
  <div className={styles.scale}>
    <GCodeLineTypeLegend
      fileInfo={preview.fileInfo}
      visibility={preview.lineVisibility}
      onToggle={preview.setLineVisible}
      colorBy={preview.colorBy}
      setColorBy={preview.setColorBy}
      activeColorByScope={preview.activeColorByScope}
      setColorByScope={preview.setColorByScope}
      renderPrecisionBounds={preview.renderPrecisionBounds}
      activeRenderPrecisionMm={preview.activeRenderPrecisionMm}
      setRenderPrecision={preview.setRenderPrecision}
      currentType={null}
    />
  </div>
);

const RowName: React.FC<{ id: string }> = ({ id }) => (
  <span className={styles.rowName}>
    <FnIcon name={iconNameOf(id)} />
    {fnOf(id).name}
  </span>
);

/** Ligne d'une commande qui n'agit pas encore. */
const Waiting: React.FC<{ id: string }> = ({ id }) => {
  const fn = fnOf(id);
  return (
    <div className={styles.waiting} data-apex-soon={unavailableMark(fn.unavailable)} {...bottomTip(fn.name, helpOf(fn))}>
      <RowName id={id} />
      <StateMark fn={fn} />
    </div>
  );
};

const Coloration: React.FC<{ preview: Preview }> = ({ preview }) => (
  <>
    <div className={styles.mode}>
      <CustomTooltip content={fnOf('z.mode').name} description={fnOf('z.mode').help}>
        <ApexSelect
          className={styles.modeSelect}
          value={preview.colorBy}
          options={MODES}
          onChange={preview.setColorBy}
          ariaLabel={fnOf('z.mode').name}
        />
      </CustomTooltip>
      <FnButton id="z.gcode" />
    </div>
    {preview.colorBy === 'lineType' ? <LineTypes preview={preview} /> : <Scale preview={preview} />}
    <h4 className={styles.group}>Affichage du tracé</h4>
    <Waiting id="z.temps" />
  </>
);

/** Prix de la matière du G-code affiché, au prix au kilo du filament actif. */
const Cost: React.FC<{ fileInfo: NonNullable<Preview['fileInfo']> }> = ({ fileInfo }) => {
  const profile = useFilamentIndex().get(getSelectedFilamentKey());
  const fn = fnOf('z.cout');
  const known = filamentCost(massOf(fileInfo.lineStats), profile?.cost);
  const text = known === null ? 'Prix du filament inconnu' : formatCost(known);
  return (
    <div className={styles.waiting} {...bottomTip(fn.name, profile ? `${fn.help} Filament : ${profile.name}.` : fn.help)}>
      <RowName id="z.cout" />
      <span>{text}</span>
    </div>
  );
};

const NoFile: React.FC<{ onOpen: () => void }> = ({ onOpen }) => (
  <>
    <p className={styles.note}>Aucun G-code chargé : découpez le plateau, ou ouvrez un fichier.</p>
    <ApexButton variant="field" className={styles.open} data-apex-tooltip="Ouvre un G-code enregistré." onClick={onOpen}>
      Ouvrir un G-code…
    </ApexButton>
  </>
);

/** Panneau posé à droite de Prévisualisation : Coloration, Édition ou Fonction, puis le fichier et sa conversion. */
export const PreviewSheet: React.FC<Pick<ShellProps, 'preview' | 'printer'> & { bandFolded: boolean }> = ({
  preview,
  printer,
  bandFolded,
}) => {
  const tab = usePreviewTab();
  // Un G-code 3 axes ne demande une conversion polaire que pour une machine à axes rotatifs (4 ou 5).
  const convertible = printer.printerAxes !== null && printer.printerAxes >= 4;
  return (
    <aside
      className={clsx(styles.sheet, tab === 'edition' && styles.wide)}
      data-apex-chrome-panel
      data-apex-tooltip="Panneau de l'espace Prévisualisation : onglets Coloration, Édition et Fonction pour analyser et modifier le G-code affiché."
    >
      <div className={styles.scroll}>
        <Segments ids={zoneOf('q.onglets')} label="Panneau de Prévisualisation" />
        <div className={tab === 'edition' ? styles.edition : styles.body}>
          {/* Bande dépliée : elle montre déjà la position de chaque axe. */}
          <PreviewUpperTabs coloration={<Coloration preview={preview} />} showAxes={bandFolded} />
        </div>
        {tab !== 'edition' && (
          <>
            <h4 className={styles.group}>Fichier</h4>
            {preview.fileInfo ? <GCodeInfoPanel fileInfo={preview.fileInfo} /> : <NoFile onOpen={preview.openFilePicker} />}
            {preview.fileInfo && <Cost fileInfo={preview.fileInfo} />}
            <Waiting id="z.toutes" />
          </>
        )}
      </div>
      <div className={styles.conversion}>
        <GCodeConversionCard
          docked
          source={convertible ? preview.conversionSource : null}
          conversion={preview.conversion}
          onConvert={preview.convert}
          onHighlightOffPlate={preview.setOffPlateHighlight}
          available={preview.conversionAvailable}
        />
      </div>
    </aside>
  );
};
