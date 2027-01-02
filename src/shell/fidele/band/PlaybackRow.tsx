import React from 'react';
import { ApexSlider } from '@/components/ApexSlider';
import { ApexButton } from '@/components/apex-ui/ApexButton';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import type { useGCodePreview } from '@/hooks/use-gcode-preview';
import { StateIcon } from '@/lib/icons/StateIcon';
import { formatNumber } from './bandFormat';
import { SpeedControl } from './SpeedControl';
import styles from './PreviewBand.module.scss';

export type Preview = ReturnType<typeof useGCodePreview>;

// Textes repris mot pour mot de GCodeSpeedSelector.
const PICK_TITLE = 'Sélectionner un point de trajectoire à inspecter';
const PICK_DESC =
  "Cliquez sur un point de la trajectoire, sur le modèle : la lecture saute à l'instant où la tête l'imprime. Échap pour annuler.";
const NOZZLE_DESC = "Affiche ou masque la buse de la tête d'outil pendant la prévisualisation.";
const HEAD_DESC = "Affiche ou masque le corps de la tête d'outil (tout sauf la buse) pendant la prévisualisation.";

const TRACK_TIP = { title: 'Ligne de prévisualisation', desc: 'Avancement de la lecture, point par point. Glisser pour choisir un point.' };

/** « point N / M » : valeur du curseur de lecture, reprise en texte quand le curseur est seul sur sa rangée. */
function pointText(index: number, lastIndex: number): string {
  return lastIndex > 0 ? `point ${formatNumber(Math.round(index) + 1)} / ${formatNumber(lastIndex + 1)}` : 'point — / —';
}

export const Progress: React.FC<{ preview: Preview; className?: string }> = ({ preview, className = styles.progress }) => {
  const { t, lastIndex, seek } = preview;
  const playable = lastIndex > 0;
  return (
    <ApexSlider
      className={className}
      ariaLabel="Ligne de prévisualisation"
      value={playable ? t : 0}
      min={0}
      max={playable ? lastIndex : 1}
      step={1}
      onChange={(value) => {
        if (playable) seek(value);
      }}
      format={(value) => pointText(value, lastIndex)}
      tooltip={TRACK_TIP}
    />
  );
};

const HeadToggles: React.FC<{ preview: Preview }> = ({ preview }) => (
  <>
    <ApexButton
      variant="field"
      active={preview.showNozzle}
      onClick={() => preview.setShowNozzle(!preview.showNozzle)}
      {...bottomTip('Buse', NOZZLE_DESC)}
    >
      Buse
    </ApexButton>
    <ApexButton
      variant="field"
      active={preview.showHeadBody}
      onClick={() => preview.setShowHeadBody(!preview.showHeadBody)}
      {...bottomTip("Tête d'outil", HEAD_DESC)}
    >
      Tête
    </ApexButton>
  </>
);

const PlayButton: React.FC<{ preview: Preview }> = ({ preview }) => {
  const playLabel = preview.isPlaying ? 'Pause' : 'Lecture';
  return (
    <ApexButton
      icon
      onClick={preview.togglePlay}
      disabled={preview.lastIndex <= 0}
      aria-label={playLabel}
      {...bottomTip(playLabel, 'Lance ou arrête la lecture des trajectoires.')}
    >
      <StateIcon name="lecture" state={preview.isPlaying ? 1 : 0} size={16} />
    </ApexButton>
  );
};

const PickButton: React.FC<{ preview: Preview }> = ({ preview }) => (
  <ApexButton
    icon
    active={preview.isPickingPoint}
    disabled={!preview.fileInfo}
    onClick={preview.togglePickPoint}
    aria-label={PICK_TITLE}
    {...bottomTip(PICK_TITLE, PICK_DESC)}
  >
    <StateIcon name="viser" state={preview.isPickingPoint ? 1 : 0} size={17} />
  </ApexButton>
);

/** Lecture, buse, tête et choix d'un point, puis le rang du point courant : bande dépliée. */
export const TransportRow: React.FC<{ preview: Preview }> = ({ preview }) => (
  <div className={styles.playback}>
    <PlayButton preview={preview} />
    <HeadToggles preview={preview} />
    <PickButton preview={preview} />
    <span className={styles.counter}>{pointText(preview.t, preview.lastIndex)}</span>
  </div>
);

/** Tout sur une rangée, curseur compris : la seule visible bande repliée. */
export const PlaybackRow: React.FC<{ preview: Preview }> = ({ preview }) => (
  <div className={styles.playback}>
    <PlayButton preview={preview} />
    <Progress preview={preview} />
    <SpeedControl speed={preview.speed} setSpeed={preview.setSpeed} />
    <HeadToggles preview={preview} />
    <PickButton preview={preview} />
  </div>
);
