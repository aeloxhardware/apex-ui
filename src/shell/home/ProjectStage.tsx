import React from 'react';
import clsx from 'clsx';
import { projectLabel, type RecentProject } from '@/components/useRecentProjects';
import { HomeButton } from './HomeButton';
import { projectDate } from './homeModel';
import styles from './ProjectStage.module.scss';
import type { StageStatus } from './stagePainter';
import { StartButtons } from './StartButtons';
import { useLongPress } from './useLongPress';
import { useStagePainter } from './useStagePainter';

/** Ce que l'étiquette dit quand il n'y a pas de modèle à montrer. */
const PROBLEMS: Partial<Record<StageStatus, string>> = {
  empty: 'Ce projet ne contient aucun modèle.',
  unreadable: 'Ce fichier est illisible.',
  missing: 'Ce fichier est introuvable : il a été déplacé ou supprimé.',
};

interface ShownProjectProps {
  project: RecentProject;
  touch: boolean;
  onOpen: (project: RecentProject) => void;
  onMenu: (project: RecentProject, e: React.MouseEvent) => void;
}

const ShownProject: React.FC<ShownProjectProps> = ({ project, touch, onOpen, onMenu }) => {
  const { canvas, watchSize, state, embeddedUrl, turn } = useStagePainter(project);
  const longPress = useLongPress((e) => onMenu(project, e));
  const { status, progress } = state;
  const name = projectLabel(project.name);
  const drawn = status === 'ready';
  // En attendant la grande image : la miniature, de même vue et de même cadrage.
  const picture = embeddedUrl ?? (status === 'loading' ? project.thumbnail : null);
  const openable = status !== 'missing' && status !== 'unreadable';
  return (
    <>
      <div
        ref={watchSize}
        className={styles.picture}
        data-apex-tooltip="Projet choisi : glissez pour faire tourner le modèle, double-clic pour l'ouvrir, clic droit pour les autres actions."
        onContextMenu={(e) => onMenu(project, e)}
        onDoubleClick={() => openable && onOpen(project)}
        {...turn}
        {...longPress}
      >
        {picture && !drawn && <img src={picture} alt="" draggable={false} />}
        <canvas ref={canvas} className={clsx(!drawn && styles.hidden)} role="img" aria-label={name} />
      </div>
      <div className={styles.label} onContextMenu={(e) => onMenu(project, e)}>
        <div className={styles.names} data-apex-tooltip={name}>
          <h2 className={styles.name}>{name}</h2>
          <p className={styles.note} role="status">
            {PROBLEMS[status] ?? projectDate(project.modified)}
          </p>
        </div>
        <HomeButton
          above
          name="Ouvrir"
          help="Pose les modèles de ce projet sur le plateau."
          touch={touch}
          disabled={!openable}
          onClick={() => onOpen(project)}
        />
        {status === 'loading' && progress > 0 && <span className={styles.progress} style={{ width: `${progress * 100}%` }} aria-hidden />}
      </div>
    </>
  );
};

interface ProjectStageProps extends Omit<ShownProjectProps, 'project'> {
  className?: string | undefined;
  /** `null` : aucun projet récent. */
  project: RecentProject | null;
}

/** Centre de l'Accueil : le projet choisi en grand ; sans projet, de quoi commencer. */
export const ProjectStage: React.FC<ProjectStageProps> = ({ className, project, ...actions }) => (
  <section className={clsx(styles.stage, className)} aria-label="Projet choisi">
    {project ? (
      <ShownProject project={project} {...actions} />
    ) : (
      <div className={styles.empty}>
        <h2>Aucun projet récent.</h2>
        <div className={styles.actions}>
          <StartButtons touch={actions.touch} />
        </div>
      </div>
    )}
  </section>
);
