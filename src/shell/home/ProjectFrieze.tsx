import React, { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { ApexButton, ApexCheckbox } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { projectLabel, type RecentProject } from '@/components/useRecentProjects';
import { Box } from '@/lib/icons';
import { projectDate } from './homeModel';
import styles from './ProjectBand.module.scss';
import { useFriezeScroll } from './useFriezeScroll';
import { useLongPress } from './useLongPress';

interface FriezeActions {
  onChoose: (project: RecentProject) => void;
  onOpen: (project: RecentProject) => void;
  onToggle: (project: RecentProject) => void;
  onMenu: (project: RecentProject, e: React.MouseEvent) => void;
}

interface StopProps extends FriezeActions {
  project: RecentProject;
  chosen: boolean;
  checked: boolean;
}

/** Un projet de la frise : son image, son nom, son point sur la ligne du temps et sa date. */
const Stop: React.FC<StopProps> = ({ project, chosen, checked, onChoose, onOpen, onToggle, onMenu }) => {
  const name = projectLabel(project.name);
  const ref = useRef<HTMLLIElement>(null);
  const longPress = useLongPress((e) => onMenu(project, e));
  useEffect(() => {
    if (chosen) ref.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [chosen]);
  return (
    <li
      ref={ref}
      className={clsx(styles.stop, chosen && styles.chosen, checked && styles.checked)}
      onContextMenu={(e) => onMenu(project, e)}
      {...longPress}
    >
      <ApexButton
        variant="pane"
        className={styles.tile}
        aria-current={chosen}
        tabIndex={chosen ? 0 : -1}
        onClick={() => onChoose(project)}
        onDoubleClick={() => onOpen(project)}
        {...bottomTip(name, 'Cliquez pour voir ce projet au centre, double-cliquez pour l’ouvrir. Clic droit : autres actions.')}
      >
        <span className={styles.picture}>
          {project.thumbnail ? <img src={project.thumbnail} alt="" draggable={false} /> : <Box size={24} aria-hidden />}
        </span>
        <span className={styles.name}>{name}</span>
        <span className={styles.point} aria-hidden />
        <span className={styles.date}>{projectDate(project.modified)}</span>
      </ApexButton>
      <label className={styles.check}>
        <CustomTooltip
          inline
          content="Sélectionner le projet"
          description="Coche le projet pour agir sur plusieurs projets à la fois : les actions groupées remplacent alors Nouveau projet et Importer un projet."
          placement="above-start"
        >
          <ApexCheckbox checked={checked} tabIndex={-1} aria-label={`Sélectionner ${name}`} onChange={() => onToggle(project)} />
        </CustomTooltip>
      </label>
    </li>
  );
};

interface ProjectFriezeProps extends FriezeActions {
  projects: readonly RecentProject[];
  chosen: RecentProject | null;
  checked: ReadonlySet<string>;
}

/** Frise des projets récents, du plus récent au plus ancien. */
export const ProjectFrieze: React.FC<ProjectFriezeProps> = ({ projects, chosen, checked, onChoose, onOpen, ...rest }) => {
  const { wasDragged, handlers } = useFriezeScroll();
  return (
    <div className={styles.place}>
      <ul className={styles.frieze} aria-label="Projets récents" data-home-frieze {...handlers}>
        {projects.map((project) => (
          <Stop
            key={project.path}
            project={project}
            chosen={project === chosen}
            checked={checked.has(project.path)}
            onChoose={(p) => !wasDragged() && onChoose(p)}
            onOpen={(p) => !wasDragged() && onOpen(p)}
            {...rest}
          />
        ))}
      </ul>
    </div>
  );
};
