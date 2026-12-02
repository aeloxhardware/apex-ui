import React from 'react';
import { projectLabel, type RecentProject } from './useRecentProjects';
import { ORBIT_HEIGHT, ORBIT_WIDTH } from '@/utils/threeMfThumbnail';
import { useThumbnailOrbit } from './useThumbnailOrbit';
import { ApexCheckbox } from './apex-ui';
import { CustomTooltip } from './CustomTooltip';
import styles from './HomeProjects.module.scss';

const dateOf = (ms: number) => new Date(ms).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

interface ProjectCardProps {
  project: RecentProject;
  onOpen: (project: RecentProject) => void;
  /** Clic droit : le parent affiche le menu du projet à cet endroit. */
  onMenu: (project: RecentProject, x: number, y: number) => void;
  selected: boolean;
  onToggle: (project: RecentProject) => void;
}

/** Carte d'un projet récent : un clic l'ouvre ; le bouton gauche glissé sur la miniature fait tourner le modèle ; la case en bas à droite la sélectionne. */
export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onOpen, onMenu, selected, onToggle }) => {
  const orbit = useThumbnailOrbit(project.path);
  return (
    <div className={styles.cardWrap}>
    <button
      type="button"
      className={selected ? `${styles.card} ${styles.cardSelected}` : styles.card}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation(); // pas le menu contextuel de l'Accueil
        onMenu(project, e.clientX, e.clientY);
      }}
      onClick={() => {
        if (!orbit.consumeDrag()) onOpen(project);
      }}
    >
      <span className={styles.thumb} {...orbit.handlers}>
        {project.thumbnail && !orbit.live ? <img src={project.thumbnail} alt="" draggable={false} /> : null}
        {orbit.live ? <canvas ref={orbit.canvasRef} className={styles.orbit} width={ORBIT_WIDTH} height={ORBIT_HEIGHT} /> : null}
        {!project.thumbnail && !orbit.live ? <span className={styles.placeholder} aria-hidden /> : null}
        {orbit.progress !== null ? (
          <span className={styles.progress} aria-hidden>
            <span className={styles.progressFill} style={{ width: `${Math.round(orbit.progress * 100)}%` }} />
          </span>
        ) : null}
      </span>
      <span className={styles.name}>{projectLabel(project.name)}</span>
      <span className={styles.date}>{dateOf(project.modified)}</span>
    </button>
    <span className={styles.select}>
    <CustomTooltip
      inline
      content="Sélectionner le projet"
      description="Coche le projet pour agir sur plusieurs projets à la fois : les actions groupées remplacent alors Nouveau projet et Importer un projet."
    >
      <ApexCheckbox
        checked={selected}
        aria-label={`Sélectionner ${projectLabel(project.name)}`}
        onChange={() => onToggle(project)}
      />
    </CustomTooltip>
    </span>
    </div>
  );
};
