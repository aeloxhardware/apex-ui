import { bottomTip } from '@/components/edit-node/bottomTooltip';
import type { RecentProject } from '@/components/useRecentProjects';
import { projectFileRenamed } from '@/utils/projectSave';

export interface ProjectMenuActions {
  onClose: () => void;
  /** Ouvre le projet sur le plateau. */
  onOpen: (project: RecentProject) => void;
  /** La liste des projets a changé (renommé, dupliqué, mis à la corbeille) : elle doit être relue. */
  onChanged: () => void;
  /** Le projet disparaît de la liste tout de suite, sans attendre la relecture du répertoire. */
  onRemoved: (project: RecentProject) => void;
  onRenamed: (from: string, to: string) => void;
}

interface Entry {
  label: string;
  tip: ReturnType<typeof bottomTip>;
  /** Action destructive : entrée rouge. */
  danger?: boolean;
  run: () => void | Promise<void>;
}

/** Mène une action sur le fichier du projet, puis `after`, qu'elle ait réussi ou non. */
async function act(task: () => Promise<unknown> | undefined, after: () => void) {
  try {
    await task();
  } catch (error) {
    console.error('Action sur le projet impossible :', error);
  }
  after();
}

/** Renomme le fichier ; s'il s'agit du projet ouvert, celui-ci suit son nouveau nom. */
export const renameProject = (from: string, name: string, { onRenamed, onChanged }: ProjectMenuActions) =>
  act(async () => {
    const renamed = await window.apexDesktop?.renameProject?.(from, name);
    if (!renamed) return;
    projectFileRenamed(from, renamed.path);
    onRenamed(from, renamed.path);
  }, onChanged);

export function projectMenuEntries(project: RecentProject, actions: ProjectMenuActions, startRename: () => void): Entry[] {
  const { onClose, onOpen, onChanged, onRemoved } = actions;
  const desktop = window.apexDesktop;
  /** Referme le menu, puis agit. */
  const closing = (run: () => void | Promise<void>) => () => {
    onClose();
    return run();
  };
  return [
    {
      label: 'Ouvrir',
      tip: bottomTip('Ouvrir', 'Pose les modèles de ce projet sur le plateau.'),
      run: closing(() => onOpen(project)),
    },
    {
      label: 'Afficher dans le dossier',
      tip: bottomTip('Afficher dans le dossier', "Ouvre l'explorateur de fichiers sur le fichier 3MF de ce projet."),
      run: closing(() => void desktop?.revealProject?.(project.path)),
    },
    {
      label: 'Renommer',
      tip: bottomTip('Renommer', "Change le nom du projet ; sa date d'enregistrement est conservée."),
      run: startRename,
    },
    {
      label: 'Dupliquer',
      tip: bottomTip('Dupliquer', 'Crée une copie du projet, qui devient le plus récent de la liste.'),
      run: closing(() => act(() => desktop?.duplicateProject?.(project.path), onChanged)),
    },
    {
      label: 'Copier le chemin',
      tip: bottomTip('Copier le chemin', 'Copie le chemin complet du fichier 3MF dans le presse-papiers.'),
      run: () => act(() => navigator.clipboard.writeText(project.path), onClose),
    },
    {
      label: 'Supprimer',
      danger: true,
      tip: bottomTip('Supprimer', 'Retire le projet de la liste. Le fichier va dans la corbeille du système : il reste récupérable.'),
      run: closing(() => {
        onRemoved(project);
        return act(() => desktop?.trashProject?.(project.path), onChanged);
      }),
    },
  ];
}
