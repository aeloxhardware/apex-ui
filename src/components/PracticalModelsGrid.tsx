import clsx from 'clsx';
import React, { useEffect, useState } from 'react';
import { bottomTip } from './edit-node/bottomTooltip';
import { PRACTICAL_MODELS, practicalThumbnail, practicalTitlesHidden, type PracticalModel } from '@/utils/practicalModels';
import styles from './PracticalModelsGrid.module.scss';

/** Écart entre deux images qui apparaissent, quand elles sont déjà dessinées. */
const STAGGER_MS = 24;

const Tile: React.FC<{ model: PracticalModel; rank: number; titled: boolean; onPick: () => void }> = ({ model, rank, titled, onPick }) => {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    practicalThumbnail(model)
      .then((image) => live && setSrc(image))
      .catch((error: unknown) => console.error(`Miniature de ${model.fileName} impossible :`, error));
    return () => {
      live = false;
    };
  }, [model]);
  return (
    <button
      type="button"
      role="menuitem"
      aria-label={model.title}
      className={clsx(styles.tile, src && styles.shown)}
      style={{ transitionDelay: `${rank * STAGGER_MS}ms` }}
      onClick={onPick}
      {...bottomTip(model.title, 'Ajoute ce modèle de test sur le plateau.')}
    >
      <span className={styles.image}>{src && <img src={src} alt="" draggable={false} />}</span>
      {titled && <span className={styles.title}>{model.title}</span>}
    </button>
  );
};

interface PracticalModelsGridProps {
  onPick: (model: PracticalModel) => void;
  /** Modèles montrés ; tous par défaut. */
  shows?: (model: PracticalModel) => boolean;
}

/** Bibliothèque d'images « Ajouter des modèles pratiques » : un rendu gris par modèle, et son titre s'il n'est pas masqué. */
export const PracticalModelsGrid: React.FC<PracticalModelsGridProps> = ({ onPick, shows = () => true }) => {
  const titled = !practicalTitlesHidden.use();
  return (
    <div className={styles.grid}>
      {PRACTICAL_MODELS.filter(shows).map((model, rank) => (
        <Tile key={model.fileName} model={model} rank={rank} titled={titled} onPick={() => onPick(model)} />
      ))}
    </div>
  );
};
