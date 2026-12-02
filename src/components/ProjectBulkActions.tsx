import React from 'react';
import { Copy, Trash2, X } from '@/lib/icons';
import { ApexButton } from './apex-ui';
import { CustomTooltip } from './CustomTooltip';
import type { RecentProject } from './useRecentProjects';
import styles from './HomeProjects.module.scss';

interface ProjectBulkActionsProps {
  selected: RecentProject[];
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

/** Actions groupées affichées à la place de « Nouveau projet » / « Importer un projet » quand des projets sont cochés. */
export const ProjectBulkActions: React.FC<ProjectBulkActionsProps> = ({ selected, onClear, onChanged, onRemoved }) => {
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
    <div className={styles.actions}>
      <span className={styles.selectionCount}>{count === 1 ? '1 projet sélectionné' : `${count} projets sélectionnés`}</span>
      <CustomTooltip inline content="Dupliquer la sélection" description="Crée une copie de chaque projet sélectionné.">
        <ApexButton variant="glass" onClick={() => void duplicate()}>
          <Copy size={16} /> Dupliquer
        </ApexButton>
      </CustomTooltip>
      <CustomTooltip
        inline
        content="Supprimer la sélection"
        description="Retire les projets sélectionnés de la liste. Les fichiers vont dans la corbeille du système : ils restent récupérables."
      >
        <ApexButton variant="glass" className={styles.dangerAction} onClick={() => void trash()}>
          <Trash2 size={16} /> Supprimer
        </ApexButton>
      </CustomTooltip>
      <CustomTooltip inline content="Désélectionner" description="Décoche tous les projets et rétablit les boutons Nouveau projet et Importer un projet.">
        <ApexButton variant="glass" icon aria-label="Désélectionner" onClick={onClear}>
          <X size={16} />
        </ApexButton>
      </CustomTooltip>
    </div>
  );
};
