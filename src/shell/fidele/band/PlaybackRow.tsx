import React from 'react';
import { ApexSlider } from '@/components/ApexSlider';
import { ApexButton } from '@/components/apex-ui/ApexButton';
import { ApexSelect } from '@/components/apex-ui/ApexSelect';
import { bottomTip, hideBottomTip, showBottomTip } from '@/components/edit-node/bottomTooltip';
import { GCODE_SPEED_OPTIONS, type useGCodePreview } from '@/hooks/use-gcode-preview';
import { Crosshair, Pause, Play } from '@/lib/icons';
import { formatNumber, speedLabel } from './bandFormat';
import styles from './PreviewBand.module.scss';

export type Preview = ReturnType<typeof useGCodePreview>;

// Textes repris mot pour mot de GCodeSpeedSelector.
const SPEED_TIP = {
  title: "Vitesse d'impression",
  desc: 'Vitesse de lecture de la prévisualisation, en multiple de la vitesse réelle de la machine (avances F du G-code).',
};
const PICK_TITLE = 'Sélectionner un point de trajectoire à inspecter';
const PICK_DESC =
  "Cliquez sur un point de la trajectoire, sur le modèle : la lecture saute à l'instant où la tête l'imprime. Échap pour annuler.";
const NOZZLE_DESC = "Affiche ou masque la buse de la tête d'outil pendant la prévisualisation.";
const HEAD_DESC = "Affiche ou masque le corps de la tête d'outil (tout sauf la buse) pendant la prévisualisation.";

const TRACK_TIP = { title: 'Ligne de prévisualisation', desc: 'Avancement de la lecture, point par point. Glisser pour choisir un point.' };

/** La vitesse courante reste affichée même si elle n'est pas un préréglage. */
function speedOptions(speed: number) {
  const values = GCODE_SPEED_OPTIONS.includes(speed) ? GCODE_SPEED_OPTIONS : [...GCODE_SPEED_OPTIONS, speed].sort((a, b) => a - b);
  return values.map((value) => ({ value: String(value), label: speedLabel(value) }));
}

const Progress: React.FC<{ t: number; lastIndex: number; seek: (t: number) => void }> = ({ t, lastIndex, seek }) => {
  const playable = lastIndex > 0;
  return (
    <ApexSlider
      className={styles.progress}
      ariaLabel="Ligne de prévisualisation"
      value={playable ? t : 0}
      min={0}
      max={playable ? lastIndex : 1}
      step={1}
      onChange={(value) => {
        if (playable) seek(value);
      }}
      format={(value) => (playable ? `point ${formatNumber(Math.round(value) + 1)} / ${formatNumber(lastIndex + 1)}` : 'point — / —')}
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

/** Lecture, avancement, vitesse, buse, tête et choix d'un point : la seule rangée visible bande repliée. */
export const PlaybackRow: React.FC<{ preview: Preview }> = ({ preview }) => {
  const { isPlaying, lastIndex, speed, isPickingPoint } = preview;
  const Icon = isPlaying ? Pause : Play;
  const playLabel = isPlaying ? 'Pause' : 'Lecture';
  return (
    <div className={styles.playback}>
      <ApexButton
        icon
        onClick={preview.togglePlay}
        disabled={lastIndex <= 0}
        aria-label={playLabel}
        {...bottomTip(playLabel, 'Lance ou arrête la lecture des trajectoires.')}
      >
        <Icon size={14} />
      </ApexButton>
      <Progress t={preview.t} lastIndex={lastIndex} seek={preview.seek} />
      <ApexSelect
        ariaLabel={SPEED_TIP.title}
        value={String(speed)}
        options={speedOptions(speed)}
        onChange={(value) => preview.setSpeed(Number(value))}
        onPointerEnter={() => showBottomTip(SPEED_TIP)}
        onPointerLeave={hideBottomTip}
      />
      <HeadToggles preview={preview} />
      <ApexButton
        icon
        active={isPickingPoint}
        disabled={!preview.fileInfo}
        onClick={preview.togglePickPoint}
        aria-label={PICK_TITLE}
        {...bottomTip(PICK_TITLE, PICK_DESC)}
      >
        <Crosshair size={15} />
      </ApexButton>
    </div>
  );
};
