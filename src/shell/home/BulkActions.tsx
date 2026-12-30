import React from 'react';
import type { RecentProject } from '@/components/useRecentProjects';
import { Copy, Trash2, X } from '@/lib/icons';
import { HomeButton } from './HomeButton';
import styles from './ProjectBand.module.scss';

interface BulkActionsProps {
  selected: RecentProject[];
  touch: boolean;
  onClear: () => void;
  /** La liste doit être relue (copies créées). */
  onChanged: () => void;
  /** Les projets disparaissent de la liste tout de suite (mise à la corbeille). */
  onRemoved: (paths: string[]) => void;
}

/** Mène une action sur chaque projet ; un échec n'arrête pas les suivants. */
async function eachProject(projects: RecentProject[], task: (path: string) => Promise<unknown> | undefined) {
  for (const project of projects) {
    try {
      await task(project.path);
    } catch (error) {
      console.error(`Action impossible sur « ${project.name} » :`, error);
    }
  }
}

/** Actions groupées, à la place de « Nouveau projet » et « Importer un projet » quand des projets sont cochés. */
export const BulkActions: React.FC<BulkActionsProps> = ({ selected, touch, onClear, onChanged, onRemoved }) => {
  const desktop = window.apexDesktop;
  const count = selected.length;

  const duplicate = async () => {
    await eachProject(selected, (path) => desktop?.duplicateProject?.(path));
    onClear();
    onChanged();
  };
  const trash = async () => {
    onRemoved(selected.map((p) => p.path));
    onClear();
    await eachProject(selected, (path) => desktop?.trashProject?.(path));
    onChanged();
  };

  return (
    <>
      <span className={styles.count}>{count === 1 ? '1 projet sélectionné' : `${count} projets sélectionnés`}</span>
      <HomeButton
        above
        name="Dupliquer la sélection"
        help="Crée une copie de chaque projet sélectionné."
        label="Dupliquer"
        icon={<Copy size={14} />}
        touch={touch}
        onClick={() => void duplicate()}
      />
      <HomeButton
        above
        look="danger"
        name="Supprimer la sélection"
        help="Retire les projets sélectionnés de la liste. Les fichiers vont dans la corbeille du système : ils restent récupérables."
        label="Supprimer"
        icon={<Trash2 size={14} />}
        touch={touch}
        onClick={() => void trash()}
      />
      <HomeButton
        above
        name="Désélectionner"
        help="Décoche tous les projets et rétablit les boutons Nouveau projet et Importer un projet."
        label={null}
        icon={<X size={14} />}
        touch={touch}
        onClick={onClear}
      />
    </>
  );
};
