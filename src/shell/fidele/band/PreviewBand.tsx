import React, { useCallback, useMemo, useRef } from 'react';
import clsx from 'clsx';
import { stateAt } from '@/components/gcodeParse';
import { DEFAULT_PRINTER_PROFILE, machineFacts } from '@/utils/machineProfile';
import { AxesColumn } from './AxesColumn';
import { axisRows, machineRanges } from './bandAxes';
import { formatNumber } from './bandFormat';
import { buildBandModel, friezeRatio, unitAt, type BandModel } from './bandModel';
import { useBandFile, type BandFile } from './bandSource';
import { FoldButton } from './FoldButton';
import { Frieze } from './Frieze';
import { PlaybackRow, type Preview } from './PlaybackRow';
import { TiltColumn } from './TiltColumn';
import styles from './PreviewBand.module.scss';

const PRINTER_RANGES = machineRanges(
  machineFacts(DEFAULT_PRINTER_PROFILE).plateSizeMm,
  (DEFAULT_PRINTER_PROFILE as { printable_height?: unknown }).printable_height,
);

interface PreviewBandProps {
  preview: Preview;
  folded: boolean;
  onToggleFold: () => void;
}

function counterText(model: BandModel, t: number, z: number): string {
  const layer =
    model.unit === 'layer'
      ? `${formatNumber(unitAt(model, t) + 1)} sur ${formatNumber(model.count)}`
      : 'Rang de couche indisponible (fichier polaire)';
  return `${layer} · Z ${formatNumber(z, 1)} mm`;
}

/** `seek` change à chaque rendu du hook : version stable pour les colonnes mémoïsées. */
function useStableSeek(seek: (index: number) => void) {
  const ref = useRef(seek);
  ref.current = seek;
  return useCallback((index: number) => ref.current(index), []);
}

interface ColumnsProps extends PreviewBandProps {
  file: BandFile;
  model: BandModel;
}

const Columns: React.FC<ColumnsProps> = ({ preview, onToggleFold, file, model }) => {
  const seek = useStableSeek(preview.seek);
  const head = stateAt(file.moves, preview.t);
  return (
    <div className={styles.grid}>
      <section className={styles.column}>
        <header className={styles.head}>
          <span className={styles.title}>Ordre d'impression</span>
          <span className={styles.counter}>{counterText(model, preview.t, head.z)}</span>
          <FoldButton folded={false} onToggle={onToggleFold} />
        </header>
        <Frieze model={model} t={preview.t} ratio={friezeRatio(model, preview.t, file.moves.length)} seek={seek} />
        <PlaybackRow preview={preview} />
      </section>
      <TiltColumn model={model} seek={seek} />
      <AxesColumn rows={axisRows(file.kind === 'polar', head, PRINTER_RANGES)} />
    </div>
  );
};

/** Bande du bas de l'espace Prévisualisation. Remplit son parent, qui la place et lui donne sa hauteur. */
export const PreviewBand: React.FC<PreviewBandProps> = (props) => {
  const { preview, folded, onToggleFold } = props;
  const loaded = useBandFile();
  const file = preview.fileInfo ? loaded : null;
  const model = useMemo(() => (file ? buildBandModel(file) : null), [file]);

  if (folded) {
    return (
      <div className={clsx(styles.band, styles.folded)}>
        <PlaybackRow preview={preview} />
        <FoldButton folded onToggle={onToggleFold} />
      </div>
    );
  }
  if (!file || !model) {
    return (
      <div className={clsx(styles.band, styles.empty)}>
        <p>Aucun G-code chargé : déposez un fichier .gcode sur la fenêtre.</p>
        <div className={styles.emptyFold}>
          <FoldButton folded={false} onToggle={onToggleFold} />
        </div>
      </div>
    );
  }
  return (
    <div className={styles.band}>
      <Columns {...props} file={file} model={model} />
    </div>
  );
};
