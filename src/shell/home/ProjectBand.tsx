import React from 'react';
import clsx from 'clsx';
import type { RecentProjects } from '@/components/useRecentProjects';
import { FoldButton } from '../fidele/band/FoldButton';
import { BulkActions } from './BulkActions';
import styles from './ProjectBand.module.scss';
import { ProjectFrieze } from './ProjectFrieze';
import { StartButtons } from './StartButtons';
import type { HomeProjects } from './useHomeProjects';

const FOLD_HELP = {
  fold: 'Ne garde que le titre et les boutons : le projet choisi a plus de place.',
  unfold: 'Affiche les projets récents.',
};

interface ProjectBandProps {
  recent: RecentProjects;
  home: HomeProjects;
  folded: boolean;
  onToggleFold: () => void;
  touch: boolean;
}

/** Boutons de la bande : commencer un projet, ou agir sur ceux qui sont cochés. */
const Actions: React.FC<Pick<ProjectBandProps, 'recent' | 'home' | 'touch'>> = ({ recent, home, touch }) => {
  if (home.selected.length === 0) return <StartButtons touch={touch} />;
  return (
    <BulkActions
      selected={home.selected}
      touch={touch}
      onClear={home.uncheckAll}
      onChanged={recent.reload}
      onRemoved={(paths) => paths.forEach(recent.remove)}
    />
  );
};

/** Bande du bas de l'Accueil : les projets récents et ce qu'on peut en faire. Remplit la place que le thème lui donne. */
export const ProjectBand: React.FC<ProjectBandProps> = ({ recent, home, folded, onToggleFold, touch }) => {
  const { projects, ready } = recent;
  const none = ready && projects.length === 0;
  const content = none ? (
    <p className={styles.none}>Les projets que vous enregistrez apparaissent ici.</p>
  ) : (
    <ProjectFrieze projects={projects} chosen={home.chosen} checked={home.checked} {...home.actions} />
  );
  return (
    <div className={clsx(styles.band, folded && styles.folded, touch && styles.touch)}>
      <header className={styles.head}>
        <h3 className={styles.title}>Projets récents</h3>
        {/* Sans projet, ces boutons sont au centre de la page. */}
        {!none && <Actions recent={recent} home={home} touch={touch} />}
        <FoldButton folded={folded} onToggle={onToggleFold} help={FOLD_HELP} size={touch ? 'lg' : 'sm'} />
      </header>
      {!folded && content}
    </div>
  );
};
