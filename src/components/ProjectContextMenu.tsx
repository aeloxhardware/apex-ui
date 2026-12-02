import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { emitApex } from '@/events/apexEvents';
import { ApexTextField } from './apex-ui';
import { usePortalRoot } from './GpuWarningFrame';
import styles from './ProjectContextMenu.module.scss';
import { projectLabel, type RecentProject } from './useRecentProjects';

interface ProjectContextMenuProps {
  project: RecentProject;
  /** Position du clic droit, en pixels de la fenêtre. */
  x: number;
  y: number;
  onClose: () => void;
  /** Ouvre le projet sur le plateau. */
  onOpen: (project: RecentProject) => void;
  /** La liste des projets a changé (renommé, dupliqué, mis à la corbeille) : elle doit être relue. */
  onChanged: () => void;
  /** Le projet disparaît de la liste tout de suite, sans attendre la relecture du répertoire (suppression). */
  onRemoved: (project: RecentProject) => void;
}

interface Entry {
  /** Action destructive : entrée rouge. */
  danger?: boolean;
  label: string;
  tip: { title: string; desc: string };
  run: () => void | Promise<void>;
}

const MENU_WIDTH = 200;
const MENU_HEIGHT = 190;

const showTip = (tip: Entry['tip']) => emitApex('apex-set-tooltip', tip);
const hideTip = () => emitApex('apex-reset-tooltip');

/** Mène une action sur le fichier du projet ; la liste est relue ensuite, qu'elle ait réussi ou non. */
async function act(task: () => Promise<unknown> | undefined, onChanged: () => void) {
  try {
    await task();
  } catch (error) {
    console.error('Action sur le projet impossible :', error);
  }
  onChanged();
}

function useEntries(props: ProjectContextMenuProps, startRename: () => void): Entry[] {
  const { project, onClose, onOpen, onChanged, onRemoved } = props;
  const desktop = window.apexDesktop;
  const name = projectLabel(project.name);
  return [
    {
      label: 'Ouvrir',
      tip: { title: 'Ouvrir', desc: 'Pose les modèles de ce projet sur le plateau.' },
      run: () => onOpen(project),
    },
    {
      label: 'Afficher dans le dossier',
      tip: { title: 'Afficher dans le dossier', desc: "Ouvre l'explorateur de fichiers sur le fichier 3MF de ce projet." },
      run: () => void desktop?.revealProject?.(project.path),
    },
    {
      label: 'Renommer',
      tip: { title: 'Renommer', desc: "Change le nom du projet ; sa date d'enregistrement est conservée." },
      run: startRename,
    },
    {
      label: 'Dupliquer',
      tip: { title: 'Dupliquer', desc: 'Crée une copie du projet, qui devient le plus récent de la liste.' },
      run: () => act(() => desktop?.duplicateProject?.(project.path), onChanged),
    },
    {
      label: 'Copier le chemin',
      tip: { title: 'Copier le chemin', desc: 'Copie le chemin complet du fichier 3MF dans le presse-papiers.' },
      run: () => act(() => navigator.clipboard.writeText(project.path), onClose),
    },
    {
      label: 'Supprimer',
      danger: true,
      tip: {
        title: 'Supprimer',
        desc: 'Retire le projet de la liste. Le fichier va dans la corbeille du système : il reste récupérable.',
      },
      run: () => {
        onRemoved(project);
        return act(() => desktop?.trashProject?.(project.path), onChanged);
      },
    },
  ];
}

/** Menu du clic droit sur un projet récent (style commun des menus déroulants d'Apex). */
export const ProjectContextMenu: React.FC<ProjectContextMenuProps> = (props) => {
  const { project, x, y, onClose, onChanged } = props;
  const portalRoot = usePortalRoot();
  const ref = useRef<HTMLDivElement>(null);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(projectLabel(project.name));
  const entries = useEntries(props, () => setRenaming(true));

  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('pointerdown', away, true);
    window.addEventListener('keydown', key);
    window.addEventListener('blur', onClose);
    return () => {
      window.removeEventListener('pointerdown', away, true);
      window.removeEventListener('keydown', key);
      window.removeEventListener('blur', onClose);
      hideTip();
    };
  }, [onClose]);

  const origin = portalRoot === document.body ? null : portalRoot.getBoundingClientRect();
  const left = Math.min(x, window.innerWidth - MENU_WIDTH - 8) - (origin?.left ?? 0);
  const top = Math.min(y, window.innerHeight - MENU_HEIGHT - 8) - (origin?.top ?? 0);

  const submitRename = () => {
    const clean = name.trim();
    if (!clean || clean === projectLabel(project.name)) return onClose();
    void act(() => window.apexDesktop?.renameProject?.(project.path, clean), onChanged);
  };

  return createPortal(
    <div ref={ref} className={styles.menu} style={{ left, top }} role="menu" onContextMenu={(e) => e.preventDefault()}>
      {renaming ? (
        <div className={styles.rename}>
          <ApexTextField
            autoFocus
            value={name}
            maxLength={80}
            aria-label="Nouveau nom du projet"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitRename()}
            onFocus={(e) => e.currentTarget.select()}
          />
        </div>
      ) : (
        entries.map((entry) => (
          <button
            key={entry.label}
            type="button"
            role="menuitem"
            className={entry.danger ? `${styles.item} ${styles.itemDanger}` : styles.item}
            onMouseEnter={() => showTip(entry.tip)}
            onMouseLeave={hideTip}
            onClick={() => void entry.run()}
          >
            {entry.label}
          </button>
        ))
      )}
    </div>,
    portalRoot,
  );
};
